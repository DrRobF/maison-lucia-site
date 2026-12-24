import {useEffect,useState} from 'react';
export default function CelesteActivity({styles:s}){
 const [days,setDays]=useState(7),[report,setReport]=useState(null),[error,setError]=useState(''),[loading,setLoading]=useState(true),[refresh,setRefresh]=useState(0);
 useEffect(()=>{let active=true;setLoading(true);setError('');setReport(null);
  fetch('/api/celeste-et-maison/activity?days='+days,{cache:'no-store'}).then(async r=>{if(!r.ok)throw Error('Shopping activity is temporarily unavailable.');return r.json();}).then(d=>{if(active)setReport(d);}).catch(e=>{if(active)setError(e.message);}).finally(()=>{if(active)setLoading(false);});return()=>{active=false;};
 },[days,refresh]);
 const t=report?.totals;
 const money=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(Number(n)/100);
 return <section aria-labelledby="celeste-activity-heading" style={{margin:'24px 0',padding:'20px',border:'1px solid #d8c9b2',borderRadius:12,background:'#fffaf1'}}>
  <h2 id="celeste-activity-heading" style={{marginTop:0}}>Shopping activity</h2>
  <div className={s.actions}><label>Period <select value={days} onChange={e=>setDays(Number(e.target.value))}><option value={1}>Last 24 hours</option><option value={7}>Last 7 days</option><option value={30}>Last 30 days</option></select></label><button className={s.secondary} onClick={()=>setRefresh(x=>x+1)}>Refresh activity</button></div>
  {loading?<p>Loading shopping activity…</p>:error?<p role="alert">{error}</p>:t?<>
   <p className={s.small}>{report.firstActivity?'Tracking records begin '+new Date(report.firstActivity).toLocaleDateString()+'.':'No shopper activity has been recorded yet.'} Counts are anonymous shopping sessions, not unique people. Owner visits and privacy opt-outs are excluded.</p>
   <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(145px,1fr))',gap:10,margin:'16px 0'}}>
    {[[t.landing_sessions,'Landing page sessions'],[t.shop_sessions,'Shop sessions'],[t.viewed_sessions,'Viewed jewelry'],[t.bag_sessions,'Added to bag'],[t.abandoned_bags,'Left bag before checkout'],[t.attempted_sessions,'Attempted checkout'],[report.orders?.checkouts??'—','Stripe checkouts created'],[report.orders?.purchases??'—','Confirmed paid orders'],[report.orders?money(report.orders.merchandise_cents):'—','Merchandise sales before refunds']].map(([value,label])=><div key={label} style={{padding:12,background:'white',border:'1px solid #e2d7c6',borderRadius:8}}><strong style={{display:'block',fontSize:24}}>{value}</strong><span>{label}</span></div>)}
   </div>
   <p className={s.small}>A bag is counted as left before checkout after 30 minutes of inactivity when it still holds jewelry and no successful checkout opening was recorded. Stripe totals come from verified order records and are not attributed to individual visits. Tracking does not recover earlier bag activity.</p>
   <h3>Jewelry interest</h3>
   {report.products.length?<div style={{overflowX:'auto'}}><table style={{width:'100%',textAlign:'left',borderCollapse:'collapse'}}><thead><tr><th>Piece</th><th>Details opened</th><th>Bag adds</th><th>Bag sessions</th></tr></thead><tbody>{report.products.map(p=><tr key={p.id}><td style={{padding:'8px 4px',borderTop:'1px solid #e2d7c6'}}>{p.name}</td><td>{p.views}</td><td>{p.adds}</td><td>{p.bag_sessions}</td></tr>)}</tbody></table></div>:<p>No recorded product views or bag additions in this period.</p>}
  </>:null}
 </section>;
}
