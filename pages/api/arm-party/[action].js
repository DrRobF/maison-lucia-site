const { database }=require('../../../lib/portal-db');
const { hash }=require('../../../lib/portal-model');
const { uuid,fail,integer,product,validatePublish,schema,serialize,randomUUID }=require('../../../lib/arm-party-store');
const {ready:checkoutReady,config:checkoutSettings,holdMarket,finishMarket}=require('../../../lib/celeste-checkout');
const fields='id,name,description,category,price_cents,quantity,published,version,updated_at,jsonb_array_length(photos) AS photo_count';
async function owner(db,req){
 const token=String(req.headers.cookie||'').split(';').map(x=>x.trim()).find(x=>x.startsWith('ml_portal='))?.slice(10)||'';
 if(!/^[a-f0-9]{64}$/.test(token))fail('Sign in as a Maison Lucia owner.',401);
 const r=await db.query("SELECT role FROM ml_sessions WHERE token_hash=$1 AND expires_at>now()",[hash(token)]);
 if(r.rows[0]?.role!=='admin')fail('Owner access required.',403);
}
async function transaction(db,fn){const client=await db.connect();try{await client.query('BEGIN');const out=await fn(client);await client.query('COMMIT');return out;}catch(e){await client.query('ROLLBACK');throw e;}finally{client.release();}}
function sameOrigin(req){let url;try{url=new URL(req.headers.origin);}catch{fail('Request not allowed.',403);}if(url.host!==req.headers.host||!['https:','http:'].includes(url.protocol))fail('Request not allowed.',403);}
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');
 const action=req.query.action;
 try{
  const read=['catalog','photo','owner'];
  if(read.includes(action)?req.method!=='GET':req.method!=='POST')fail('Method not allowed.',405);
  if(req.method==='POST'){sameOrigin(req);if(!String(req.headers['content-type']||'').startsWith('application/json'))fail('JSON required.',415);}
  const db=database();
  if(action==='catalog'){
   try{const r=await db.query('SELECT '+fields+' FROM ap_products WHERE published=true ORDER BY created_at DESC LIMIT 500');let checkoutEnabled=false;if(checkoutReady()){const check=await db.query("SELECT to_regclass('public.ap_checkout_orders') AS orders,to_regclass('public.ap_checkout_events') AS events,to_regclass('public.ap_market_holds') AS holds");checkoutEnabled=!!check.rows[0]?.orders&&!!check.rows[0]?.events&&!!check.rows[0]?.holds;}return res.json({ready:true,checkoutEnabled,products:r.rows.map(serialize)});}
   catch(e){if(e.code==='42P01')return res.json({ready:false,checkoutEnabled:false,products:[]});throw e;}
  }
  if(action==='photo'){
   const id=req.query.id,index=Number(req.query.index);if(!uuid.test(id||'')||!Number.isInteger(index)||index<0||index>2)fail('Photo not found.',404);
   let r=await db.query('SELECT published,photos->>$2::int AS photo FROM ap_products WHERE id=$1',[id,index]);
   const row=r.rows[0];if(!row?.photo)fail('Photo not found.',404);
   if(!row.published)await owner(db,req);
   res.setHeader('Content-Type','image/jpeg');return res.send(Buffer.from(row.photo.slice(23),'base64'));
  }
  await owner(db,req);
  if(action==='setup'){
   await transaction(db,async c=>{await c.query('SELECT pg_advisory_xact_lock(8427013)');await c.query(schema);});
   return res.json({ready:true});
  }
  if(action==='owner'){
   try{const r=await db.query('SELECT '+fields+' FROM ap_products ORDER BY created_at DESC LIMIT 500');
    const s=await db.query('SELECT id,product_name,quantity,total_cents,created_at FROM ap_market_sales ORDER BY created_at DESC LIMIT 100');
    const tables=await db.query("SELECT to_regclass('public.ap_checkout_orders') AS orders,to_regclass('public.ap_market_holds') AS holds");const orders=tables.rows[0]?.orders?(await db.query("SELECT id,state,lines,subtotal_cents,shipping_cents,tax_cents,total_cents,refunded_cents,customer_email,shipping_details,created_at,paid_at,fulfilled_at,review_reason FROM ap_checkout_orders WHERE livemode=$1 ORDER BY created_at DESC LIMIT 100",[checkoutSettings()?.live??true])).rows:[];const holds=tables.rows[0]?.holds?(await db.query("SELECT * FROM ap_market_holds WHERE state='held' ORDER BY created_at LIMIT 100")).rows:[];return res.json({ready:true,products:r.rows.map(serialize),sales:s.rows,orders,holds,marketHoldsEnabled:!!tables.rows[0]?.holds,checkoutEnabled:checkoutReady()&&!!tables.rows[0]?.orders&&!!tables.rows[0]?.holds});}
   catch(e){if(e.code==='42P01')return res.json({ready:false,products:[],sales:[]});throw e;}
  }
  const body=req.body||{};
  if(action==='market-hold'){return res.json(await holdMarket(db,{id:body.id,productId:body.productId,quantity:body.quantity}));}
  if(action==='market-finish'){return res.json(await finishMarket(db,body.id,body.state,body.totalCents));}
  if(action==='mark-shipped'){if(!uuid.test(body.id||''))fail('Order not found.',404);const r=await db.query("UPDATE ap_checkout_orders SET fulfilled_at=COALESCE(fulfilled_at,now()),updated_at=now() WHERE id=$1 AND livemode=$2 AND state='paid' AND refunded_cents=0 RETURNING id",[body.id,checkoutSettings()?.live??true]);if(!r.rows[0])fail('Only confirmed paid orders can be marked shipped.',409);return res.json({saved:true});}
  if(action==='save'){
   const p=product(body);
   if(!body.id){
    const images=p.photos||[];validatePublish(p,images.length);
    const r=await db.query('INSERT INTO ap_products(id,name,description,category,price_cents,quantity,published,photos) VALUES($1,$2,$3,$4,$5,$6,$7,$8::jsonb) RETURNING '+fields,[randomUUID(),p.name,p.description,p.category,p.priceCents,p.quantity,p.published,JSON.stringify(images)]);
    return res.status(201).json({product:serialize(r.rows[0])});
   }
   if(!uuid.test(body.id))fail('Product not found.',404);
   const version=integer(body.version,1,2147483646);
   const saved=await transaction(db,async c=>{
    const r=await c.query('SELECT version,jsonb_array_length(photos) AS photo_count FROM ap_products WHERE id=$1 FOR UPDATE',[body.id]);
    const row=r.rows[0];if(!row)fail('Product not found.',404);if(row.version!==version)fail('This item changed. Refresh before editing.',409);
    validatePublish(p,p.photos===undefined?row.photo_count:p.photos.length);
    const u=await c.query('UPDATE ap_products SET name=$2,description=$3,category=$4,price_cents=$5,quantity=$6,published=$7,photos=COALESCE($8::jsonb,photos),version=version+1,updated_at=now() WHERE id=$1 RETURNING '+fields,[body.id,p.name,p.description,p.category,p.priceCents,p.quantity,p.published,p.photos===undefined?null:JSON.stringify(p.photos)]);
    return serialize(u.rows[0]);
   });return res.json({product:saved});
  }
  if(action==='market-sale'){
   if(!uuid.test(body.id||'')||!uuid.test(body.saleId||''))fail('Invalid sale.');
   const quantity=integer(body.quantity,1,10000),total=integer(body.totalCents,0,100000000);
   const result=await transaction(db,async c=>{
    await c.query('SELECT pg_advisory_xact_lock(hashtext($1))',[body.saleId]);
    const prior=await c.query('SELECT product_id,quantity,total_cents FROM ap_market_sales WHERE id=$1',[body.saleId]);
    if(prior.rows[0]){const p=prior.rows[0];if(p.product_id!==body.id||p.quantity!==quantity||p.total_cents!==total)fail('Sale reference already used.',409);return {saved:true,duplicate:true};}
    const r=await c.query('UPDATE ap_products SET quantity=quantity-$2,version=version+1,updated_at=now() WHERE id=$1 AND quantity >= $2 RETURNING name',[body.id,quantity]);
    if(!r.rows[0])fail('Not enough stock. Refresh inventory.',409);
    await c.query('INSERT INTO ap_market_sales(id,product_id,quantity,total_cents,product_name) VALUES($1,$2,$3,$4,$5)',[body.saleId,body.id,quantity,total,r.rows[0].name]);
    return {saved:true};
   });return res.json(result);
  }
  fail('Not found.',404);
 }catch(e){const status=e.status|| (e.code==='42P01'?503:500);if(status>=500)console.error('Celeste et Maison store:',e.code||e.name);return res.status(status).json({error:e.status?e.message:status===503?'Initialize the store from the owner page.':'The store is temporarily unavailable. Please try again.'});}
}
export const config={api:{bodyParser:{sizeLimit:'3mb'}}};
