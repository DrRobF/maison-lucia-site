const {uuid,fail}=require('./arm-party-store');
const events=new Set(['landing_view','shop_view','product_view','bag_add','bag_remove','checkout_attempt','checkout_started']);
const productEvents=new Set(['product_view','bag_add','bag_remove']);
const schema=`
CREATE TABLE IF NOT EXISTS public.ap_shop_activity (
 session_id uuid NOT NULL, seq integer NOT NULL CHECK(seq BETWEEN 1 AND 10000),
 event text NOT NULL CHECK(event IN ('landing_view','shop_view','product_view','bag_add','bag_remove','checkout_attempt','checkout_started')),
 product_id uuid, bag_count integer NOT NULL CHECK(bag_count BETWEEN 0 AND 10000),
 created_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY(session_id,seq),
 CHECK((event IN ('product_view','bag_add','bag_remove'))=(product_id IS NOT NULL))
);
CREATE INDEX IF NOT EXISTS ap_shop_activity_created ON public.ap_shop_activity(created_at);
ALTER TABLE public.ap_shop_activity ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.ap_shop_activity FROM PUBLIC;
DO $ap$ DECLARE r text; BEGIN FOREACH r IN ARRAY ARRAY['anon','authenticated'] LOOP
 IF EXISTS(SELECT 1 FROM pg_roles WHERE rolname=r) THEN
 EXECUTE format('REVOKE ALL ON TABLE public.ap_shop_activity FROM %I',r);
 END IF;
END LOOP; END $ap$;
`;
let initialized;
function ensureActivity(db){
 if(!initialized)initialized=(async()=>{
  const exists=await db.query("SELECT to_regclass('public.ap_shop_activity') AS activity");
  if(exists.rows[0]?.activity)return;
  const c=await db.connect();
  try{await c.query('BEGIN');await c.query('SELECT pg_advisory_xact_lock(8427014)');await c.query(schema);await c.query('COMMIT');}
  catch(e){await c.query('ROLLBACK');throw e;}finally{c.release();}
 })().catch(e=>{initialized=null;throw e;});
 return initialized;
}
function validate(body){
 const {session,seq,event,productId,bagCount}=body||{};
 if(typeof session!=='string'||!uuid.test(session)||!Number.isInteger(seq)||seq<1||seq>10000||!events.has(event)||!Number.isInteger(bagCount)||bagCount<0||bagCount>10000)fail('Invalid activity.');
 if(productEvents.has(event)?typeof productId!=='string'||!uuid.test(productId):productId!=null)fail('Invalid activity product.');
 return {session:session.toLowerCase(),seq,event,productId:productId||null,bagCount};
}
async function record(db,body){
 const v=validate(body);await ensureActivity(db);
 const c=await db.connect();
 try{
  await c.query('BEGIN');
  // An isolated, short transaction bounds anonymous telemetry writes without affecting checkout.
  await c.query('SELECT pg_advisory_xact_lock(8427015)');
  const limits=(await c.query("SELECT (SELECT count(*) FROM public.ap_shop_activity WHERE created_at>now()-interval '1 day') AS daily,(SELECT count(*) FROM public.ap_shop_activity WHERE session_id=$1) AS session",[v.session])).rows[0];
  if(Number(limits.daily)<20000&&Number(limits.session)<300){
   await c.query(`INSERT INTO public.ap_shop_activity(session_id,seq,event,product_id,bag_count)
    SELECT $1,$2,$3,$4,$5 WHERE $4::uuid IS NULL OR EXISTS(SELECT 1 FROM public.ap_products WHERE id=$4 AND published)
    ON CONFLICT(session_id,seq) DO NOTHING`,[v.session,v.seq,v.event,v.productId,v.bagCount]);
  }
  await c.query('COMMIT');
 }catch(e){await c.query('ROLLBACK');throw e;}finally{c.release();}
}
async function report(db,days,live){
 await ensureActivity(db);
 const q=await db.query(`
  WITH recent AS (SELECT * FROM public.ap_shop_activity WHERE created_at>=now()-($1::int*interval '1 day')),
  sessions AS (SELECT session_id,bool_or(event='landing_view') landing,bool_or(event='shop_view') shop,
    bool_or(event='product_view') viewed,bool_or(event='bag_add') added,
    bool_or(event='checkout_attempt') attempted,bool_or(event='checkout_started') started,
    max(created_at) last_at,(array_agg(bag_count ORDER BY seq DESC) FILTER(WHERE event IN ('bag_add','bag_remove')))[1] last_bag
    FROM recent GROUP BY session_id)
  SELECT count(*)::int sessions,count(*) FILTER(WHERE landing)::int landing_sessions,
    count(*) FILTER(WHERE shop)::int shop_sessions,count(*) FILTER(WHERE viewed)::int viewed_sessions,
    count(*) FILTER(WHERE added)::int bag_sessions,count(*) FILTER(WHERE attempted)::int attempted_sessions,
    count(*) FILTER(WHERE started)::int started_sessions,
    count(*) FILTER(WHERE added AND NOT started AND last_bag>0 AND last_at<now()-interval '30 minutes')::int abandoned_bags
  FROM sessions`,[days]);
 const products=await db.query(`
  SELECT p.id,p.name,p.category,
  count(*) FILTER(WHERE a.event='product_view')::int views,
  count(*) FILTER(WHERE a.event='bag_add')::int adds,
  count(DISTINCT a.session_id) FILTER(WHERE a.event='bag_add')::int bag_sessions
  FROM public.ap_shop_activity a JOIN public.ap_products p ON p.id=a.product_id
  WHERE a.created_at>=now()-($1::int*interval '1 day') AND a.event IN ('product_view','bag_add')
  GROUP BY p.id,p.name,p.category ORDER BY adds DESC,views DESC,p.name LIMIT 100`,[days]);
 const available=await db.query("SELECT to_regclass('public.ap_checkout_orders') AS orders");
 let orders=null;
 if(available.rows[0]?.orders)orders=(await db.query(`
  SELECT count(*) FILTER(WHERE created_at>=now()-($1::int*interval '1 day') AND stripe_session_id IS NOT NULL)::int checkouts,
  count(*) FILTER(WHERE paid_at>=now()-($1::int*interval '1 day'))::int purchases,
  COALESCE(sum(subtotal_cents) FILTER(WHERE paid_at>=now()-($1::int*interval '1 day')),0)::bigint merchandise_cents
  FROM public.ap_checkout_orders WHERE livemode=$2`,[days,live])).rows[0];
 const first=(await db.query('SELECT min(created_at) AS first_activity FROM public.ap_shop_activity')).rows[0]?.first_activity;
 return {days,firstActivity:first,totals:q.rows[0],products:products.rows,orders};
}
module.exports={validate,record,report,schema};
