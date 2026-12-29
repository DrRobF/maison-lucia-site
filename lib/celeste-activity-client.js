import {sendShopPixel} from './celeste-meta-pixel';
// A short-lived, anonymous per-tab shopping session. No shopper identity or payment data.
const key='celesteActivitySession';
export function trackActivity(event,productId=null,bagCount=0){
 try{
  if(navigator.globalPrivacyControl||navigator.doNotTrack==='1'||window.doNotTrack==='1')return;
  if(event==='shop_view')sendShopPixel('PageView');
  const now=Date.now();let state=JSON.parse(sessionStorage.getItem(key)||'null');
  if(!state?.id||now-state.last>30*60*1000||state.seq>=10000)state={id:crypto.randomUUID(),seq:0};
  state.seq++;state.last=now;sessionStorage.setItem(key,JSON.stringify(state));
  void fetch('/api/celeste-et-maison/activity',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({session:state.id,seq:state.seq,event,productId,bagCount:Math.min(10000,Math.max(0,bagCount))}),keepalive:true}).catch(()=>{});
 }catch{} // Analytics must never interrupt a purchase or customer interaction.
}
