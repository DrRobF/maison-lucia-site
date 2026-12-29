const { lengthsFor } = require('./celeste-lengths');
const { randomUUID, createHash, createHmac } = require('node:crypto');
const { isIP }=require('node:net');
const { uuid, fail } = require('./arm-party-store');
const ACCOUNT = 'acct_1UpUpbRtGVvgVTdJ';
const TAX_CODE = 'txcd_30060007'; // Stripe's Jewelry code, verified in its tax-code catalog.
const PRODUCTION = 'https://www.maisonluciallc.com';
const EVENTS = new Set(['checkout.session.completed','checkout.session.async_payment_succeeded','checkout.session.async_payment_failed','checkout.session.expired','charge.refunded']);
function config(env=process.env) {
 const mode=env.CELESTE_CHECKOUT_MODE;
 if(!['test','live'].includes(mode))return null;
 const live=mode==='live';
 const account=live?ACCOUNT:env.CELESTE_STRIPE_TEST_ACCOUNT_ID;
 const key=env[live?'CELESTE_STRIPE_LIVE_SECRET_KEY':'CELESTE_STRIPE_TEST_SECRET_KEY']?.trim();
 const secret=env[live?'CELESTE_STRIPE_LIVE_WEBHOOK_SECRET':'CELESTE_STRIPE_TEST_WEBHOOK_SECRET']?.trim();
 if(!key||!new RegExp(`^(rk|sk)_${mode}_`).test(key)||!/^whsec_[a-zA-Z0-9_]+$/.test(secret||'')||!/^acct_[a-zA-Z0-9]+$/.test(account||''))return null;
 if(live&&env.VERCEL_ENV!=='production')return null;
 // Never expose a test flow to the production storefront or use production inventory during testing.
 if(!live&&(env.VERCEL_ENV==='production'||env.CELESTE_ISOLATED_TEST_DB!=='true'||account===ACCOUNT))return null;
 let origin;
 try{origin=new URL(live?PRODUCTION:env.CELESTE_TEST_ORIGIN);if(origin.protocol!=='https:'||origin.username||origin.password||origin.pathname!=='/'||origin.search||origin.hash)return null;}catch{return null;}
 if(!live&&origin.origin===PRODUCTION)return null;
 return {live,key,secret,account,origin:origin.origin,rateSecret:env.CELESTE_RATE_LIMIT_SECRET||''};
}
function ready(env=process.env){const cfg=config(env);return !!cfg&&env.CELESTE_CHECKOUT_OPEN==='true'&&cfg.rateSecret.length>=32&&(!cfg.live||env.CELESTE_TAX_VERIFIED==='true');}
function stripeClient(settings){const Stripe=require('stripe-celeste');return new Stripe(settings.key,{apiVersion:'2026-11-18.endive',maxNetworkRetries:2,timeout:15000});}
async function confirmAccount(stripe,settings){const account=await stripe.accounts.retrieve();if(account.id!==settings.account)fail('Jewelry checkout account could not be verified.',503);if(settings.live&&!account.charges_enabled)fail('Jewelry card payments are not active yet.',503);}
function visitorHash(req,secret){const ip=String(req.headers['x-vercel-forwarded-for']||'').split(',')[0].trim();if(!isIP(ip)||secret.length<32)fail('Unable to verify checkout request.',403);return createHmac('sha256',secret).update(ip).digest('hex');}
// Current promotion: new domestic orders ship free, regardless of subtotal.
// Existing reserved sessions retain their saved shipping amount for reconciliation.
function moneyShipping(){return 0;}
function normalizeCart(body){
 if(!uuid.test(body?.cartKey||'')||!Array.isArray(body?.items)||!body.items.length||body.items.length>20)fail('Choose up to 20 jewelry designs.');
 const items=body.items.map(x=>{if(!uuid.test(x?.id||'')||!Number.isSafeInteger(x.quantity)||x.quantity<1||x.quantity>20)fail('Invalid item or quantity.');const id=x.id.toLowerCase(), options=lengthsFor(id);
   if(options.length ? !options.includes(x.lengthInches) : x.lengthInches!==undefined)
     fail('Please choose a valid length for each adjustable piece in your bag.');
   return {id,quantity:x.quantity,...(options.length?{lengthInches:x.lengthInches}:{})};}).sort((a,b)=>a.id.localeCompare(b.id));
 if(new Set(items.map(x=>x.id)).size!==items.length)fail('Duplicate items in bag.');
 return {key:body.cartKey.toLowerCase(),items,fingerprint:createHash('sha256').update(JSON.stringify(items)).digest('hex')};
}
function buildParams(order,settings,expires){
 return {mode:'payment',ui_mode:'hosted_page',origin_context:'web',integration_identifier:'hosted_web_0001',adaptive_pricing:{enabled:false},
  line_items:order.lines.map(l=>({quantity:l.quantity,price_data:{currency:'usd',unit_amount:l.unit_cents,tax_behavior:'exclusive',product_data:{name:l.name,tax_code:TAX_CODE,metadata:{product_id:l.id}}}})),
  shipping_address_collection:{allowed_countries:['US']},shipping_options:[{shipping_rate_data:{type:'fixed_amount',display_name:order.shipping_cents?'US shipping':'Free US shipping',fixed_amount:{amount:order.shipping_cents,currency:'usd'},tax_behavior:'exclusive',tax_code:'txcd_92010001'}}],
  automatic_tax:{enabled:true},client_reference_id:order.id,metadata:{brand:'celeste-et-maison',order_id:order.id},payment_intent_data:{metadata:{brand:'celeste-et-maison',order_id:order.id}},expires_at:expires,
  success_url:`${settings.origin}/celeste-et-maison/order?key=${order.cart_key}`,cancel_url:`${settings.origin}/celeste-et-maison/order?key=${order.cart_key}`};
}
async function tx(db,fn){const c=await db.connect();try{await c.query('BEGIN');const result=await fn(c);await c.query('COMMIT');return result;}catch(e){await c.query('ROLLBACK');throw e;}finally{c.release();}}
async function reserve(db,cart,settings,now=Date.now(),visitor=null){
 return tx(db,async c=>{
  await c.query('SELECT pg_advisory_xact_lock(hashtext($1))',[`celeste:${cart.key}`]);
  const prior=(await c.query('SELECT * FROM ap_checkout_orders WHERE cart_key=$1',[cart.key])).rows[0];
  if(prior){if(prior.cart_fingerprint!==cart.fingerprint||prior.livemode!==settings.live)fail('This checkout reference belongs to another bag.',409);return prior;}
  const visitorId=visitor||cart.key;
  await c.query('SELECT pg_advisory_xact_lock(hashtext($1))',[`celeste-visitor:${visitorId}`]);
  const limit=(await c.query("SELECT count(*) FILTER (WHERE created_at > now()-interval '1 hour')::int AS recent, count(*) FILTER (WHERE state IN ('creating','open','processing','review'))::int AS active FROM ap_checkout_orders WHERE visitor_hash=$1",[visitorId])).rows[0];
  if(limit.recent>=6||limit.active>=2)fail('Too many recent checkouts. Resume an existing order or try again later.',429);
  const r=await c.query('SELECT id,name,price_cents,quantity,published FROM ap_products WHERE id=ANY($1::uuid[]) ORDER BY id FOR UPDATE',[cart.items.map(i=>i.id)]);
  const lines=cart.items.map(item=>{const row=r.rows.find(p=>p.id===item.id);if(!row||!row.published||row.quantity<item.quantity||row.price_cents<1)fail('A piece is no longer available. Refresh the collection.',409);return {id:item.id,name:item.lengthInches ? row.name+' — '+item.lengthInches+' in' : row.name,...(item.lengthInches?{lengthInches:item.lengthInches}:{}),unit_cents:row.price_cents,quantity:item.quantity};});
  const subtotal=lines.reduce((n,l)=>n+l.unit_cents*l.quantity,0);if(subtotal<50||subtotal>10000000)fail('The bag total is outside the supported range.');
  const order={id:randomUUID(),cart_key:cart.key,lines,subtotal_cents:subtotal,shipping_cents:moneyShipping(subtotal)};
  // Exact request is saved before any Stripe network call, so retries use identical parameters and expiry.
  const expiry=Math.floor(now/1000)+45*60,params=buildParams(order,settings,expiry);
  const inserted=(await c.query(`INSERT INTO ap_checkout_orders(id,cart_key,cart_fingerprint,livemode,state,lines,subtotal_cents,shipping_cents,stripe_parameters,expires_at,visitor_hash) VALUES($1,$2,$3,$4,'creating',$5::jsonb,$6,$7,$8::jsonb,to_timestamp($9),$10) RETURNING *`,[order.id,cart.key,cart.fingerprint,settings.live,JSON.stringify(lines),subtotal,order.shipping_cents,JSON.stringify(params),expiry,visitorId])).rows[0];
  for(const l of lines){const u=await c.query('UPDATE ap_products SET quantity=quantity-$2,version=version+1,updated_at=now() WHERE id=$1 AND quantity >= $2 RETURNING id',[l.id,l.quantity]);if(!u.rows[0])fail('Stock changed; refresh the bag.',409);}
  return inserted;
 });
}
function validSession(order,session){
 return !!session&&session.client_reference_id===order.id&&session.metadata?.brand==='celeste-et-maison'&&session.metadata?.order_id===order.id&&session.livemode===order.livemode&&session.currency==='usd'&&session.mode==='payment'&&(!order.stripe_session_id||order.stripe_session_id===session.id)&&session.amount_subtotal===order.subtotal_cents;
}
function checkoutUrl(url){try{const u=new URL(url);return u.protocol==='https:'&&u.hostname==='checkout.stripe.com'&&!u.username&&!u.password?u.href:null;}catch{return null;}}
async function createOrResume(db,stripe,settings,cart,visitor=null){
 await confirmAccount(stripe,settings);
 const order=await reserve(db,cart,settings,Date.now(),visitor);
 if(order.state==='paid'||order.state==='processing'||order.state==='released'||order.state==='review')return {state:order.state,key:order.cart_key};
 // Retry the very same Stripe request, including its original expiry, if the session response was lost.
 // After the idempotency retention window, never risk making a second session. A human must reconcile it.
 if(!order.stripe_session_id&&Date.now()-new Date(order.created_at).getTime()>23*3600000)fail('Checkout is awaiting staff review. Please contact the shop.',503);
 let session;
 try{session=order.stripe_session_id?await stripe.checkout.sessions.retrieve(order.stripe_session_id):await stripe.checkout.sessions.create(order.stripe_parameters,{idempotencyKey:`celeste-order-${order.id}`});}catch{fail('Checkout is temporarily unavailable. Retry this same bag; your payment has not been confirmed.',503);}
 if(!validSession(order,session))fail('Checkout could not be verified.',503);
 // A webhook may have already arrived. Do not downgrade a completed/expired order.
 if(session.status==='open'){
  const url=checkoutUrl(session.url);if(!url)fail('Checkout link could not be verified.',503);
  const row=(await db.query(`UPDATE ap_checkout_orders SET stripe_session_id=$2,checkout_url=$3,state=CASE WHEN state='creating' THEN 'open' ELSE state END,updated_at=now() WHERE id=$1 AND (stripe_session_id IS NULL OR stripe_session_id=$2) RETURNING state`,[order.id,session.id,url])).rows[0];
  if(!row)fail('Checkout reference conflict.',503);
  return {state:row.state,key:order.cart_key,...(row.state==='open'?{url}: {})};
 }
 const state=await reconcileSession(db,order.id,session,null);
 return {state,key:order.cart_key};
}
function outcome(session,type){
 if(session.status==='complete'&&session.payment_status==='paid')return 'paid';
 if(session.status==='expired'&&session.payment_status!=='paid')return 'released';
 if(session.status==='complete'&&session.payment_status==='unpaid'){
  // A confirmed async failure is safe to release only after checking the current PaymentIntent.
  const pi=session.payment_intent;
  if(type==='checkout.session.async_payment_failed'&&typeof pi==='object'&&['canceled','requires_payment_method'].includes(pi?.status))return 'released';
  return 'processing';
 }
 return 'open';
}
async function reconcileSession(db,id,session,event){
 return tx(db,async c=>{
  const row=(await c.query('SELECT * FROM ap_checkout_orders WHERE id=$1 FOR UPDATE',[id])).rows[0];
  if(!row||!validSession(row,session))fail('Order or Stripe reference mismatch.',409);
  if(event){const prior=await c.query('SELECT event_id FROM ap_checkout_events WHERE event_id=$1',[event.id]);if(prior.rows[0])return row.state;}
  const current=outcome(session,event?.type),paymentIntent=typeof session.payment_intent==='string'?session.payment_intent:session.payment_intent?.id||null;
  const mark=async (state,reason)=>{await c.query('UPDATE ap_checkout_orders SET state=$2,review_reason=$3,stripe_session_id=$4,updated_at=now() WHERE id=$1',[id,state,reason,session.id]);};
  const finishEvent=async()=>{if(event)await c.query('INSERT INTO ap_checkout_events(event_id,order_id) VALUES($1,$2) ON CONFLICT DO NOTHING',[event.id,id]);};
  let state=row.state;
  if(current==='paid'){
   const tax=session.total_details?.amount_tax,shipping=session.total_details?.amount_shipping;
   const address=session.collected_information?.shipping_details||session.shipping_details;
   if(row.stripe_payment_intent&&row.stripe_payment_intent!==paymentIntent||!Number.isSafeInteger(tax)||tax<0||shipping!==row.shipping_cents||session.amount_total!==row.subtotal_cents+row.shipping_cents+tax||session.automatic_tax?.status!=='complete'||!paymentIntent||address?.address?.country!=='US'||!session.customer_details?.email){state='review';await mark(state,'Paid session requires manual verification; do not fulfill.');}
   else if(row.state==='released'){state='review';await mark(state,'Payment arrived after inventory was released; do not fulfill automatically.');}
   else if(row.state!=='paid'&&row.state!=='review'){state='paid';await c.query(`UPDATE ap_checkout_orders SET state='paid',stripe_session_id=$2,stripe_payment_intent=$3,tax_cents=$4,total_cents=$5,customer_email=$6,shipping_details=$7::jsonb,paid_at=now(),updated_at=now(),checkout_url=NULL WHERE id=$1`,[id,session.id,paymentIntent,tax,session.amount_total,session.customer_details.email,JSON.stringify(address)]);}
  }else if(current==='released'&&['creating','open','processing'].includes(row.state)){
   // Physical stock is returned exactly once, atomically with the terminal order transition.
   for(const l of [...row.lines].sort((a,b)=>a.id.localeCompare(b.id)))await c.query('UPDATE ap_products SET quantity=quantity+$2,version=version+1,updated_at=now() WHERE id=$1',[l.id,l.quantity]);
   state='released';await mark(state,null);
  }else if(['creating','open','processing'].includes(row.state)&&current==='processing'){state='processing';await mark(state,null);}
  else if(row.state==='creating'&&current==='open'){state='open';await mark(state,null);}
  await finishEvent();return state;
 });
}
async function reconcileEvent(db,stripe,settings,event){
 if(!EVENTS.has(event.type))return {ignored:true};
 if(event.livemode!==settings.live)fail('Incorrect Stripe event mode.');
 if(event.type==='charge.refunded')return reconcileRefund(db,stripe,settings,event);
 const object=event.data?.object,id=object?.metadata?.order_id;
 if(object?.metadata?.brand!=='celeste-et-maison')return {ignored:true};
 if(!uuid.test(id||''))fail('Invalid Stripe order reference.');
 const session=await stripe.checkout.sessions.retrieve(object.id,{expand:['payment_intent']});
 return {state:await reconcileSession(db,id,session,event)};
}
async function reconcileRefund(db,stripe,settings,event){
 const object=event.data?.object;if(!object?.id)return {ignored:true};
 const charge=await stripe.charges.retrieve(object.id),intentId=typeof charge.payment_intent==='string'?charge.payment_intent:charge.payment_intent?.id;
 if(!intentId)return {ignored:true};
 const intent=await stripe.paymentIntents.retrieve(intentId);if(intent.metadata?.brand!=='celeste-et-maison')return {ignored:true};
 const id=intent.metadata?.order_id;if(!uuid.test(id||'')||charge.livemode!==settings.live||intent.livemode!==settings.live||charge.currency!=='usd')fail('Refund reference mismatch.',409);
 return tx(db,async c=>{
  const row=(await c.query('SELECT * FROM ap_checkout_orders WHERE id=$1 FOR UPDATE',[id])).rows[0];
  if(!row||row.livemode!==settings.live||row.stripe_payment_intent!==intent.id||row.state!=='paid')fail('Order must be reconciled before refund.',409);
  if(!Number.isSafeInteger(charge.amount_refunded)||charge.amount_refunded<0||charge.amount_refunded>row.total_cents||charge.amount!==row.total_cents)fail('Refund amounts could not be verified.',409);
  const prior=(await c.query('SELECT event_id FROM ap_checkout_events WHERE event_id=$1',[event.id])).rows[0];if(prior)return {state:'paid',refund:true};
  await c.query('UPDATE ap_checkout_orders SET refunded_cents=GREATEST(refunded_cents,$2),updated_at=now() WHERE id=$1',[id,charge.amount_refunded]);
  await c.query('INSERT INTO ap_checkout_events(event_id,order_id) VALUES($1,$2)',[event.id,id]);return {state:'paid',refund:true};
 });
}
async function orderStatus(db,key,live){
 if(!uuid.test(key||''))fail('Order not found.',404);
 const row=(await db.query('SELECT id,cart_key,state,checkout_url,subtotal_cents,shipping_cents,tax_cents,total_cents,refunded_cents,created_at,expires_at FROM ap_checkout_orders WHERE cart_key=$1 AND livemode=$2',[key,live])).rows[0];
 if(!row)fail('Order not found.',404);
 return {...(live&&row.state==='paid'?{purchaseEventId:row.id}:{}),state:row.state,subtotal:row.subtotal_cents,shipping:row.shipping_cents,tax:row.tax_cents,total:row.total_cents,refunded:row.refunded_cents,...(row.state==='open'&&Date.now()<new Date(row.expires_at).getTime()&&checkoutUrl(row.checkout_url)?{url:checkoutUrl(row.checkout_url)}:{})};
}
module.exports={ACCOUNT,TAX_CODE,EVENTS,config,ready,stripeClient,confirmAccount,visitorHash,moneyShipping,normalizeCart,buildParams,reserve,createOrResume,validSession,outcome,reconcileSession,reconcileEvent,orderStatus,tx};
async function holdMarket(db,{id,productId,quantity}){
 if(!uuid.test(id||'')||!uuid.test(productId||'')||!Number.isSafeInteger(quantity)||quantity<1||quantity>10000)fail('Invalid market reservation.');
 return tx(db,async c=>{
  await c.query('SELECT pg_advisory_xact_lock(hashtext($1))',[`market:${id}`]);
  const old=(await c.query('SELECT * FROM ap_market_holds WHERE id=$1',[id])).rows[0];
  if(old){if(old.product_id!==productId||old.quantity!==quantity)fail('Market reservation reference conflict.',409);return old;}
  const r=(await c.query('UPDATE ap_products SET quantity=quantity-$2,version=version+1,updated_at=now() WHERE id=$1 AND quantity >= $2 RETURNING name',[productId,quantity])).rows[0];
  if(!r)fail('This piece is not available. Refresh inventory before taking payment.',409);
  return (await c.query("INSERT INTO ap_market_holds(id,product_id,product_name,quantity,state) VALUES($1,$2,$3,$4,'held') RETURNING *",[id,productId,r.name,quantity])).rows[0];
 });
}
async function finishMarket(db,id,state,total){
 if(!uuid.test(id||'')||!['completed','released'].includes(state)||state==='completed'&&(!Number.isSafeInteger(total)||total<0||total>100000000))fail('Invalid market sale.');
 return tx(db,async c=>{
  const hold=(await c.query('SELECT * FROM ap_market_holds WHERE id=$1 FOR UPDATE',[id])).rows[0];if(!hold)fail('Market reservation not found.',404);
  if(hold.state===state){if(state==='completed'){const old=(await c.query('SELECT total_cents FROM ap_market_sales WHERE id=$1',[id])).rows[0];if(old?.total_cents!==total)fail('The sale already has a different total.',409);}return {saved:true,duplicate:true};}
  if(hold.state!=='held')fail('This reservation is already closed.',409);
  if(state==='completed')await c.query('INSERT INTO ap_market_sales(id,product_id,quantity,total_cents,product_name) VALUES($1,$2,$3,$4,$5)',[id,hold.product_id,hold.quantity,total,hold.product_name]);
  else await c.query('UPDATE ap_products SET quantity=quantity+$2,version=version+1,updated_at=now() WHERE id=$1',[hold.product_id,hold.quantity]);
  await c.query('UPDATE ap_market_holds SET state=$2,updated_at=now() WHERE id=$1',[id,state]);return {saved:true};
 });
}
module.exports.holdMarket=holdMarket;module.exports.finishMarket=finishMarket;
