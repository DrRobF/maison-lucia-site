const {database}=require('../../../lib/portal-db');
const {config:settingsFor,stripeClient,reconcileEvent}=require('../../../lib/celeste-checkout');
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='POST')return res.status(405).json({error:'Method not allowed.'});
 const settings=settingsFor();if(!settings)return res.status(503).json({error:'Jewelry Stripe connection not configured.'});
 let stripe,event;
 try{const chunks=[];let size=0;for await(const chunk of req){size+=chunk.length;if(size>1048576)return res.status(413).end();chunks.push(chunk);}stripe=stripeClient(settings);event=stripe.webhooks.constructEvent(Buffer.concat(chunks),req.headers['stripe-signature'],settings.secret);}
 catch{return res.status(400).json({error:'Invalid Stripe signature.'});}
 try{await reconcileEvent(database(),stripe,settings,event);return res.json({received:true});}
 catch(e){console.error('Celeste checkout webhook:',e.code||e.name);return res.status(503).json({error:'Order reconciliation pending.'});}
}
export const config={api:{bodyParser:false}};
