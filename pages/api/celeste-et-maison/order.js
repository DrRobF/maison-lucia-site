const {database}=require('../../../lib/portal-db');
const {config:settingsFor,orderStatus}=require('../../../lib/celeste-checkout');
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');res.setHeader('Referrer-Policy','no-referrer');
 if(req.method!=='GET')return res.status(405).json({error:'Method not allowed.'});
 try{const settings=settingsFor();if(!settings)return res.status(503).json({error:'Order service is awaiting setup.'});return res.json(await orderStatus(database(),req.query.key,settings.live));}
 catch(e){return res.status(e.status||503).json({error:e.status?e.message:'Order status temporarily unavailable.'});}
}
