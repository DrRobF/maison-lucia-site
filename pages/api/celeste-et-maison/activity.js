const {database}=require('../../../lib/portal-db');
const {hash}=require('../../../lib/portal-model');
const {fail}=require('../../../lib/arm-party-store');
const {record,report}=require('../../../lib/celeste-activity');
const {config:checkoutSettings}=require('../../../lib/celeste-checkout');
async function isOwner(db,req){
 const token=String(req.headers.cookie||'').split(';').map(x=>x.trim()).find(x=>x.startsWith('ml_portal='))?.slice(10)||'';
 if(!/^[a-f0-9]{64}$/.test(token))return false;
 const r=await db.query("SELECT role FROM ml_sessions WHERE token_hash=$1 AND expires_at>now()",[hash(token)]);
 return r.rows[0]?.role==='admin';
}
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');
 try{
  if(req.method==='GET'){
   const db=database();if(!await isOwner(db,req))fail('Owner sign-in required.',401);
   const days=Number(req.query.days||7);if(![1,7,30].includes(days))fail('Invalid reporting period.');
   return res.json(await report(db,days,checkoutSettings()?.live??true));
  }
  if(req.method!=='POST')fail('Method not allowed.',405);
  let origin;try{origin=new URL(req.headers.origin);}catch{fail('Request not allowed.',403);}
  if(origin.host!==req.headers.host||origin.protocol!=='https:'||!String(req.headers['content-type']||'').startsWith('application/json'))fail('Request not allowed.',403);
  if(process.env.VERCEL_ENV!=='production'||req.headers['sec-gpc']==='1'||req.headers.dnt==='1')return res.status(204).end();
  const db=database();if(await isOwner(db,req))return res.status(204).end();
  await record(db,req.body);return res.status(204).end();
 }catch(e){const status=e.status||503;if(status>=500)console.error('Celeste activity:',e.code||e.name);return res.status(status).json({error:e.status?e.message:'Activity temporarily unavailable.'});}
}
export const config={api:{bodyParser:{sizeLimit:'2kb'}}};
