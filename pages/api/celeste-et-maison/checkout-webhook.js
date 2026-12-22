const {database}=require('../../../lib/portal-db');
const {config:settingsFor,stripeClient,reconcileEvent,tx}=require('../../../lib/celeste-checkout');
const origin='https://www.maisonluciallc.com';
const money=c=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(c/100);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeId=s=>/^[a-f0-9-]{36}$/i.test(s||'');
const emailPattern=/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;
const paidEvents=new Set(['checkout.session.completed','checkout.session.async_payment_succeeded']);

function message(order,kind){
 const owner=kind==='owner';
 const sender=String(process.env.PORTAL_INVITE_FROM||'').trim();
 const address=(sender.match(/<([^<>]+)>$/)?.[1]||sender).trim();
 const recipients=owner?[...new Set(String(process.env.CELESTE_ORDER_ALERT_EMAILS||'').split(',').map(x=>x.trim()).filter(Boolean))]:[order.customer_email];
 if(!process.env.RESEND_API_KEY||!emailPattern.test(address)||!recipients.length||recipients.some(x=>!emailPattern.test(x||'')))throw new Error('Order email not configured');
 const link=owner?origin+'/celeste-et-maison/manage':origin+'/celeste-et-maison/order?key='+encodeURIComponent(order.cart_key);
 const heading=owner?'You have a new paid jewelry order!':'Thank you for your order!';
 const intro=owner?'Payment confirmed. Your order is ready for fulfillment.':'Your payment has been confirmed. Thank you for shopping with Celeste et Maison.';
 const ship=order.shipping_details||{},a=ship.address||{};
 const shipping=[ship.name,a.line1,a.line2,[a.city,a.state,a.postal_code].filter(Boolean).join(' '),a.country].filter(Boolean);
 const totals=[['Subtotal',order.subtotal_cents],['Shipping',order.shipping_cents],['Sales tax',order.tax_cents],['Total paid',order.total_cents]];
 const itemText=order.lines.map(l=>l.quantity+' × '+l.name+' — '+money(l.unit_cents*l.quantity));
 const itemHtml=order.lines.map(l=>'<li style="margin-bottom:12px">'+(owner&&safeId(l.id)?'<img alt="" width="64" style="vertical-align:middle;margin-right:12px" src="'+origin+'/api/celeste-et-maison/photo?id='+encodeURIComponent(l.id)+'&amp;index=0">':'')+esc(l.quantity)+' × '+esc(l.name)+' — '+money(l.unit_cents*l.quantity)+'</li>').join('');
 const shippingText=owner?'\n\nShip to:\n'+shipping.join('\n')+'\nCustomer email: '+order.customer_email:'';
 const shippingHtml=owner?'<h2>Ship to</h2><p>'+shipping.map(esc).join('<br>')+'<br>Customer email: '+esc(order.customer_email)+'</p>':'';
 const linkLabel=owner?'Open Owner Studio':'View your order';
 return {from:'Celeste et Maison <'+address+'>',to:recipients,subject:owner?'Celeste et Maison — New paid order':'Celeste et Maison — Order confirmation',
 text:heading+'\n\n'+intro+'\nOrder: '+order.id+'\n\n'+itemText.join('\n')+'\n\n'+totals.map(([k,v])=>k+': '+money(v)).join('\n')+shippingText+'\n\n'+linkLabel+': '+link+'\n\nCeleste et Maison',
 html:'<div style="font-family:Georgia,serif;color:#283d3e;max-width:600px;margin:auto"><p style="letter-spacing:3px">CELESTE ET MAISON</p><h1>'+heading+'</h1><p>'+intro+'</p><p>Order: '+esc(order.id)+'</p><ul>'+itemHtml+'</ul><p>'+totals.map(([k,v])=>esc(k)+': '+money(v)).join('<br>')+'</p>'+shippingHtml+'<p><a href="'+link+'">'+linkLabel+'</a></p><p>Celeste et Maison</p></div>'};
}

// Journal accepted notifications independently from Stripe events. The per-message lock
// and provider idempotency key prevent duplicate alerts when Stripe retries a webhook.
async function notifyOrder(db,id,sessionId,kind){
 const marker='celeste:notification:'+kind+':'+id;
 return tx(db,async c=>{
  await c.query('SELECT pg_advisory_xact_lock(hashtext($1))',[marker]);
  if((await c.query('SELECT event_id FROM ap_checkout_events WHERE event_id=$1',[marker])).rows[0])return;
  const order=(await c.query("SELECT * FROM ap_checkout_orders WHERE id=$1 AND stripe_session_id=$2 AND livemode=true AND state='paid' AND refunded_cents=0",[id,sessionId])).rows[0];
  if(!order)return;
  const payload=message(order,kind);
  const response=await fetch('https://api.resend.com/emails',{
   method:'POST',headers:{Authorization:'Bearer '+process.env.RESEND_API_KEY,'Content-Type':'application/json','Idempotency-Key':'celeste-order/'+id+'/'+kind},
   body:JSON.stringify(payload),signal:AbortSignal.timeout(8000)
  });
  const result=await response.json();
  if(!response.ok||!result.id)throw new Error('Order email not accepted');
  await c.query('INSERT INTO ap_checkout_events(event_id,order_id) VALUES($1,$2) ON CONFLICT DO NOTHING',[marker,id]);
 });
}

export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='POST')return res.status(405).json({error:'Method not allowed.'});
 const settings=settingsFor();if(!settings)return res.status(503).json({error:'Jewelry Stripe connection not configured.'});
 let stripe,event;
 try{const chunks=[];let size=0;for await(const chunk of req){size+=chunk.length;if(size>1048576)return res.status(413).end();chunks.push(chunk);}stripe=stripeClient(settings);event=stripe.webhooks.constructEvent(Buffer.concat(chunks),req.headers['stripe-signature'],settings.secret);}
 catch{return res.status(400).json({error:'Invalid Stripe signature.'});}
 try{
  const db=database(),result=await reconcileEvent(db,stripe,settings,event),object=event.data?.object;
  if(settings.live&&event.livemode===true&&paidEvents.has(event.type)&&result.state==='paid'&&object?.metadata?.brand==='celeste-et-maison'&&safeId(object.metadata.order_id)){
   // Payment/inventory reconciliation is already committed. Retry delivery separately.
   const notifications=await Promise.allSettled(['owner','customer'].map(kind=>notifyOrder(db,object.metadata.order_id,object.id,kind)));
   if(notifications.some(n=>n.status==='rejected'))throw new Error('Order email pending');
  }
  return res.json({received:true});
 }
 catch(e){console.error('Celeste checkout webhook:',e.code||e.name);return res.status(503).json({error:'Order reconciliation or notification pending.'});}
}
export const config={api:{bodyParser:false}};
