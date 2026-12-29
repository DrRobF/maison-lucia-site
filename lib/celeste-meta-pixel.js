// Use a direct pixel request so order access keys never enter a third-party script.
const pixelId='1201446839153592';
const shop='https://www.maisonluciallc.com/celeste-et-maison/shop';
const pending=new Set();

export function sendShopPixel(event,order){
 if(location.origin!=='https://www.maisonluciallc.com'||navigator.globalPrivacyControl||navigator.doNotTrack==='1'||window.doNotTrack==='1')return;
 const query=new URLSearchParams({id:pixelId,ev:event,dl:shop,noscript:'1'});
 let key;
 if(event==='Purchase'){
  if(!order?.purchaseEventId||order.state!=='paid'||order.refunded>0||!Number.isSafeInteger(order.total)||order.total<=0)return;
  key='celeste-meta:'+order.purchaseEventId;
  if(pending.has(key))return;
  try{if(localStorage.getItem(key))return;}catch{}
  pending.add(key);
  query.set('eid',order.purchaseEventId);
  query.set('cd[currency]','USD');
  query.set('cd[value]',(order.total/100).toFixed(2));
 }else if(event==='PageView'){
  const click=new URLSearchParams(location.search).get('fbclid');
  if(click&&/^[A-Za-z0-9_-]{1,500}$/.test(click))query.set('dl',shop+'?fbclid='+click);
 }else return;
 const beacon=new Image();
 beacon.referrerPolicy='no-referrer';
 beacon.onload=()=>{if(key){try{localStorage.setItem(key,'1');}catch{}pending.delete(key);}};
 beacon.onerror=()=>{if(key)pending.delete(key);};
 beacon.src='https://www.facebook.com/tr?'+query;
}
