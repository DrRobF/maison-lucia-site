const { database }=require('../../../lib/portal-db');
const { config:settingsFor,ready,stripeClient,normalizeCart,createOrResume,visitorHash }=require('../../../lib/celeste-checkout');
const { fail }=require('../../../lib/arm-party-store');
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');res.setHeader('Referrer-Policy','no-referrer');
 try{
  if(req.method!=='POST')fail('Method not allowed.',405);
  const settings=settingsFor();if(!settings||!ready())fail('Online checkout is not open yet.',503);
  if(req.headers.origin!==settings.origin||!String(req.headers['content-type']||'').startsWith('application/json'))fail('Request not allowed.',403);
  const db=database();const cart=normalizeCart(req.body);
  const result=await createOrResume(db,stripeClient(settings),settings,cart,visitorHash(req,settings.rateSecret));return res.json(result);
 }catch(e){const status=e.status||503;if(status>=500)console.error('Celeste checkout:',e.code||e.name);return res.status(status).json({error:e.status?e.message:'Checkout temporarily unavailable. Please retry the same bag.'});}
}
export const config={api:{bodyParser:{sizeLimit:'32kb'}}};
