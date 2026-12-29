import {lengthsFor} from '../../lib/celeste-lengths';
import Head from 'next/head';
import {useEffect,useRef,useState} from 'react';
import s from '../../styles/ArmPartyStore.module.css';
import {trackActivity} from '../../lib/celeste-activity-client';

const categories=['All','Bracelets','Necklaces','Earrings','Other'];
const money=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(n/100);
const image=(p,i=0)=>'/api/celeste-et-maison/photo?id='+p.id+'&index='+i+'&v='+p.version;

// Non-destructive storefront photo enhancement; stored originals are unchanged.
function JewelryPhoto({product,index=0,style,loading='lazy'}){
 const [brightness,setBrightness]=useState(1.14);
 const src=image(product,index);
 useEffect(()=>setBrightness(1.14),[src]);
 function correctExposure(e){
  const img=e.currentTarget;
  try{
   const c=document.createElement('canvas');c.width=48;c.height=48;
   const ctx=c.getContext('2d',{willReadFrequently:true});if(!ctx)return;
   ctx.drawImage(img,0,0,48,48);
   const pixels=ctx.getImageData(0,0,48,48).data,values=[];
   let total=0;
   for(let i=0;i<pixels.length;i+=4){const y=.2126*pixels[i]+.7152*pixels[i+1]+.0722*pixels[i+2];values.push(y);total+=y;}
   values.sort((a,b)=>a-b);
   const mean=total/values.length,high=values[Math.floor(values.length*.95)];
   // Brighten every photo; give darker frames a little more lift, while protecting bright highlights.
   const desired=mean<115?Math.min(1.25,1.14+(115-mean)/350):1.14;
   setBrightness(Math.max(1.07,Math.min(desired,245/Math.max(high,1))));
  }catch{setBrightness(1.14);}
 }
 return <img key={src} src={src} alt={product.name+(index?' photo '+(index+1):'')} loading={loading} onLoad={correctExposure} style={{...style,filter:'brightness('+brightness+') saturate(1.12) contrast(0.98)'}}/>;
}

const shopUrl='https://www.maisonluciallc.com/celeste-et-maison/shop';
const productUrl=p=>shopUrl+'?piece='+encodeURIComponent(p.id);

export async function getServerSideProps({query,res}){
 const {database}=require('../../lib/portal-db');
 try{
  const {rows}=await database().query('SELECT id,name,description,category,price_cents,quantity,version,jsonb_array_length(photos) AS photo_count FROM ap_products WHERE published=true ORDER BY created_at DESC LIMIT 500');
  const landing=rows.find(item=>item.id===query.piece)||null;
  if(query.piece&&!landing)return {notFound:true};
  return {props:{initialItems:rows,landing}};
 }catch{
  res.statusCode=503;
  res.setHeader('Retry-After','60');
  return {props:{initialItems:[],landing:null}};
 }
}

export default function Shop({initialItems,landing}){
 const title=landing ? landing.name+' | Handmade '+landing.category+' | Céleste et Maison' : 'Handmade Necklaces & Bracelets in Vero Beach | Céleste et Maison';
 const description=landing ? landing.description : 'Shop one-of-a-kind beaded necklaces and bracelets handcrafted in Vero Beach, Florida. Free standard US shipping. Orders ship within 24 hours.';
 const canonical=landing?productUrl(landing):shopUrl;
 const shareImage=landing?.photo_count?'https://www.maisonluciallc.com'+image(landing):'https://www.maisonluciallc.com/celeste-et-maison/photos/market-shell-cone-necklaces.webp';
 const structured=landing?{'@context':'https://schema.org','@type':'Product',name:landing.name,description,image:shareImage,sku:landing.id,brand:{'@type':'Brand',name:'Céleste et Maison'},offers:{'@type':'Offer',url:canonical,priceCurrency:'USD',price:(landing.price_cents/100).toFixed(2),availability:'https://schema.org/'+(landing.quantity?'InStock':'OutOfStock')}}:null;
 const [items,setItems]=useState(initialItems),[category,setCategory]=useState('All'),[loading,setLoading]=useState(true),[error,setError]=useState(''),[cart,setCart]=useState({}),[selected,setSelected]=useState(null),[photo,setPhoto]=useState(0),[panel,setPanel]=useState(null);
 const [checkoutEnabled,setCheckoutEnabled]=useState(false),[paying,setPaying]=useState(false),[checkoutError,setCheckoutError]=useState(''),[pendingKey,setPendingKey]=useState('');
 const [sizes,setSizes]=useState({});
 function lengthPicker(p){
   const options=lengthsFor(p.id);
   if(!options.length||!p.quantity)return null;
   return <div style={{margin:'12px 0',minWidth:0}}>
    <label style={{display:'block',fontSize:15}}>Finished length
     <select required aria-label={p.name+' length in inches'} disabled={paying}
       style={{display:'block',marginTop:5,width:'100%',padding:'10px 6px',background:'white',color:'#402e1c',border:'1px solid #ad9678',fontSize:16}}
       value={sizes[p.id]||''} onChange={e=>{const value=Number(e.target.value);setSizes(old=>({...old,[p.id]:value}));setCheckoutError('');}}>
       <option value="">Choose length</option>
       {options.map(n=><option value={n} key={n}>{n} inches</option>)}
     </select>
    </label>
    {p.category==='Necklaces'&&<details style={{marginTop:8}}>
      <summary style={{cursor:'pointer',padding:'8px 0',color:'#60462d',textDecoration:'underline',textUnderlineOffset:3}}>See necklace length guide</summary>
      <figure style={{margin:'4px 0 12px',maxWidth:400}}>
       <img src="/celeste-et-maison/necklace-length-guide.svg" width="400" height="385" loading="lazy" style={{display:'block',width:'100%',height:'auto'}} alt="Seven necklace lengths on the same neck. From highest to lowest: 16, 18, 20, 22, 24, 26 and 28 inches."/>
       <figcaption style={{fontSize:14,lineHeight:1.45,marginTop:8}}>Placement varies with your neck size and the shape of the necklace. For your best fit, lay a necklace you like flat and measure it end to end, including the clasp.</figcaption>
      </figure>
    </details>}
    {options[0]===6&&<small>Outside 6–8 inches? <a href="https://www.instagram.com/celesteetmaison/" target="_blank" rel="noopener noreferrer">Contact us</a> before ordering.</small>}
   </div>;
 }
 const checkoutLock=useRef(false);
 useEffect(()=>{trackActivity('shop_view');},[]);
 const dialog=useRef(null),previousFocus=useRef(null),closeButton=useRef(null);
 useEffect(()=>{fetch('/api/celeste-et-maison/catalog',{cache:'no-store'}).then(async r=>{if(!r.ok)throw Error();return r.json()}).then(d=>{setItems(d.products);setCheckoutEnabled(d.checkoutEnabled===true);}).catch(()=>setError('The collection is temporarily unavailable.')).finally(()=>setLoading(false));},[]);
 useEffect(()=>{try{const stored=JSON.parse(sessionStorage.getItem('celesteCheckout')||'null');if(stored?.key)setPendingKey(stored.key);}catch{}},[]);
 const selectedItem=items.find(p=>p.id===selected),visible=items.filter(p=>category==='All'||p.category===category);
 const featured=items.filter(p=>p.category==='Necklaces'&&p.quantity>0&&p.photo_count>0).sort((a,b)=>{const rank=p=>p.name==='Midnight Tide'?0:p.name==='Seaside Dusk'?1:2;return rank(a)-rank(b);}).slice(0,2);
 const openedLanding=useRef(false);
 useEffect(()=>{
  if(openedLanding.current || !items.length)return;
  const productId=new URLSearchParams(window.location.search).get('piece');
  const product=items.find(item=>item.id===productId);
  if(!product)return;
  openedLanding.current=true;
  previousFocus.current=document.activeElement;
  setSelected(product.id);
  setPhoto(product.photo_count>1?product.photo_count-1:0);
  setPanel('details');
  trackActivity('product_view',product.id,0);
 },[items]);
 const lines=items.filter(p=>cart[p.id]).map(p=>({...p,count:Math.min(cart[p.id],p.quantity)})).filter(p=>p.count>0);
 const count=lines.reduce((n,p)=>n+p.count,0),subtotal=lines.reduce((n,p)=>n+p.count*p.price_cents,0);
 useEffect(()=>{
  const el=dialog.current;if(!el)return;
  if(panel){if(!el.open)el.showModal();el.scrollTop=0;closeButton.current?.focus();}
  else if(el.open){el.close();}
 },[panel]);
 function openPanel(next){if(!panel)previousFocus.current=document.activeElement;setPanel(next);}
 function closePanel(){setPanel(null);}
 function onDialogClose(){setPanel(null);previousFocus.current?.focus();}
 function showDetails(p){trackActivity('product_view',p.id,count);setSelected(p.id);setPhoto(0);openPanel('details');}
 function add(p){if(!p.quantity||inBag(p))return;trackActivity('bag_add',p.id,count+1);setCart(old=>({...old,[p.id]:Math.min((old[p.id]||0)+1,p.quantity)}));openPanel('bag');}
 const needsLength=lines.some(p=>lengthsFor(p.id).length&&!sizes[p.id]);
 async function startCheckout(){
  if(needsLength||checkoutLock.current||!checkoutEnabled||!lines.length)return;checkoutLock.current=true;setPaying(true);setCheckoutError('');trackActivity('checkout_attempt',null,count);
  try{const items=lines.map(p=>({id:p.id,quantity:p.count,...(sizes[p.id]?{lengthInches:sizes[p.id]}:{})})).sort((a,b)=>a.id.localeCompare(b.id));const fingerprint=JSON.stringify(items);let stored;try{stored=JSON.parse(sessionStorage.getItem('celesteCheckout')||'null');}catch{}
   const key=stored?.fingerprint===fingerprint?stored.key:crypto.randomUUID();sessionStorage.setItem('celesteCheckout',JSON.stringify({key,fingerprint}));setPendingKey(key);
   const r=await fetch('/api/celeste-et-maison/checkout',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({cartKey:key,items})});const d=await r.json();if(!r.ok)throw Error(d.error||'Checkout unavailable.');
   if(d.url){trackActivity('checkout_started',null,count);window.location.assign(d.url);}else window.location.assign('/celeste-et-maison/order?key='+encodeURIComponent(d.key));
  }catch(e){setCheckoutError(e.message||'Please retry this bag.');checkoutLock.current=false;setPaying(false);}
 }
 function remove(p){if(!cart[p.id])return;trackActivity('bag_remove',p.id,Math.max(0,count-1));setCart(old=>({...old,[p.id]:Math.max(0,(old[p.id]||0)-1)}));}
 const inBag=p=>(cart[p.id]||0)>=p.quantity;
 return <div className={s.shell}>
 <Head><title>{title}</title>
 <meta name="description" content={description}/><link rel="canonical" href={canonical}/>
 <meta property="og:title" content={title}/><meta property="og:description" content={description}/>
 <meta property="og:url" content={canonical}/><meta property="og:image" content={shareImage}/>
 {structured&&<script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(structured).replace(/</g,'\\u003c')}}/>}
 </Head>
 <style>{`.cm-pair{position:relative;display:block}
.cm-worn{display:none;pointer-events:none;background:#faf6ef}
.cm-pair:hover .cm-worn,.cm-pair:focus-visible .cm-worn{display:block}
.cm-worn img{object-fit:contain!important;aspect-ratio:auto!important;height:100%}
@media (hover:hover) and (pointer:fine){
 .cm-worn{position:absolute;z-index:8;left:100%;top:0;width:115%;height:100%;border:4px solid white;box-sizing:border-box;box-shadow:0 6px 22px #36241538}
 article:nth-child(even) .cm-worn{left:auto;right:100%}
}
@media (hover:none),(pointer:coarse){
 .cm-pair .cm-worn{display:block;margin-top:4px}
 .cm-worn img{height:auto}
}`}</style>
 <header className={s.header}><nav className={s.links}><a href="/celeste-et-maison">Home & gallery</a><button type="button" className={s.secondary} onClick={()=>openPanel('bag')}>Bag ({count})</button></nav></header>
 <main className={s.main}>
 {landing&&<noscript><h1>{landing.name}</h1><p>{landing.description}</p><p>{money(landing.price_cents)} · {landing.quantity?'Available':'Sold out'}</p></noscript>}
 <section className={s.shopHero} aria-labelledby="shop-title">
 <div className={s.heroCopy}>
 <div className={s.kicker}>Handmade jewelry · Vero Beach</div>
 <h1 id="shop-title"><img src="/celeste-wordmark.png" alt="Céleste et Maison" width="1090" height="390" /></h1>
 <p>One-of-a-kind jewelry, handcrafted with a coastal spirit. Necklaces $35 · Bracelets $20.</p>
 <div className={s.heroOffer}><strong>Free US shipping</strong><span>Standard shipping on every order. Ships within 24 hours of ordering.</span></div>
 <a className={s.button} href="#collection" onClick={()=>setCategory('Necklaces')}>Explore necklaces</a>
 </div>
 <div className={s.heroPhotos}>
 {featured.length?featured.map(p=><button type="button" key={p.id} className={s.heroPhoto} aria-label={'Explore '+p.name} onClick={()=>showDetails(p)}><JewelryPhoto product={p} loading="eager"/></button>):<img className={s.heroFallback} src="/celeste-et-maison/photos/market-shell-cone-necklaces.webp" alt="Handcrafted Celeste et Maison necklaces" />}
 </div>
 </section>
 {!checkoutEnabled&&!loading&&<div className={s.notice}>Our online boutique is getting ready. Browse the collection and save pieces in your bag; online checkout is not open yet. For purchases now, <a href="https://www.instagram.com/celesteetmaison/" target="_blank" rel="noreferrer">message Celeste et Maison</a>.</div>}
 {pendingKey&&<p><a href={'/celeste-et-maison/order?key='+encodeURIComponent(pendingKey)}>Check your recent checkout</a></p>}
 <div className={s.filters} id="collection">{categories.map(c=><button key={c} className={category===c?s.button:s.secondary} aria-pressed={category===c} onClick={()=>setCategory(c)}>{c}</button>)}</div>
 {loading&&!items.length?<p>Opening the collection…</p>:error?<p role="alert">{error}</p>:!visible.length?<p>New pieces will appear here as they are added. <a href="/celeste-et-maison#collection">Explore our jewelry gallery.</a></p>:<div className={s.grid}>{visible.map(p=><article className={s.card} key={p.id}>
 {p.photo_count>0&&<button className={s.secondary+' cm-pair'} style={{padding:0,border:0,width:'100%'}} onClick={()=>showDetails(p)} aria-label={'View '+p.name}><JewelryPhoto product={p}/>
 {p.photo_count>1&&<span className="cm-worn" aria-hidden="true"><JewelryPhoto product={p} index={p.photo_count-1}/></span>}</button>}
 <h3><a href={productUrl(p)} onClick={e=>{if(!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){e.preventDefault();showDetails(p);}}}>{p.name}</a></h3><p>{money(p.price_cents)}</p><p className={s.small}>{p.quantity?'Available':'Sold out'}</p>
 <div className={s.actions}><button className={s.secondary} onClick={()=>showDetails(p)}>Details</button><button className={s.button} disabled={!p.quantity||paying} onClick={()=>inBag(p)?openPanel('bag'):add(p)}>{p.quantity&&inBag(p)?'View bag':'Add to bag'}</button></div>
 </article>)}</div>}
 <footer className="ap-shop-footer"><a className="ap-studio-link" href="/celeste-et-maison/manage">Studio</a></footer>
 <button type="button" className={s.button} style={{position:'fixed',bottom:'max(16px, env(safe-area-inset-bottom))',right:16,zIndex:20,boxShadow:'0 3px 18px #402e1c33'}} onClick={()=>openPanel('bag')}>View bag ({count})</button>
 <dialog ref={dialog} className="ap-shop-dialog" aria-labelledby="ap-dialog-title" onClose={onDialogClose} onCancel={e=>{e.preventDefault();closePanel();}} onClick={e=>{if(e.target===e.currentTarget)closePanel();}}>
 <div className="ap-dialog-body">
 <button ref={closeButton} type="button" className={s.secondary} style={{float:'right',marginLeft:12}} onClick={closePanel} aria-label="Close">Close ×</button>
 {panel==='details'&&selectedItem&&<>
 <h2 id="ap-dialog-title">{selectedItem.name}</h2>
 <p><strong>{money(selectedItem.price_cents)}</strong> · {selectedItem.quantity?'Available':'Sold out'} · Free standard US shipping</p>
 <p>Ships within 24 hours of ordering.</p>
 {selectedItem.photo_count>0&&<><JewelryPhoto key={selectedItem.id+':'+photo} product={selectedItem} index={photo} loading="eager" style={{width:'100%',maxHeight:'48vh',objectFit:'contain',display:'block',background:'#f3eee6'}}/>
 {selectedItem.photo_count>1&&<div className={s.actions}>{Array.from({length:selectedItem.photo_count},(_,i)=><button key={i} className={photo===i?s.button:s.secondary} aria-pressed={photo===i} onClick={()=>setPhoto(i)}>Photo {i+1}</button>)}</div>}</>}
 <p>{selectedItem.description}</p>
 {['Necklaces','Bracelets'].includes(selectedItem.category)&&<p><strong>Necklace &amp; bracelet materials</strong><br/>We use nylon-coated inner wire except in pieces made with stainless steel wire. Our clasps are made of iron.</p>}
 {lengthPicker(selectedItem)}
 <button className={s.button} disabled={!selectedItem.quantity||paying} onClick={()=>inBag(selectedItem)?openPanel('bag'):add(selectedItem)}>{selectedItem.quantity&&inBag(selectedItem)?'View bag':'Add to bag'}</button>
 </>}
 {panel==='bag'&&<>
 <h2 id="ap-dialog-title">Your bag ({count})</h2>
 {lines.length?lines.map(p=><div key={p.id}><div className={s.cartRow}>
 {p.photo_count>0&&<JewelryPhoto product={p} style={{width:60,height:75,objectFit:'cover',flexShrink:0}}/>}
 <div style={{flex:1,minWidth:0}}>{p.name} × {p.count}<br/>{money(p.price_cents*p.count)}</div><button className={s.secondary} disabled={paying} onClick={()=>remove(p)}>Remove</button>
 </div>{lengthPicker(p)}</div>):<p>Your bag is empty.</p>}
 <p><strong>Subtotal: {money(subtotal)}</strong></p>{count>0&&<p>Free standard US shipping. Ships within 24 hours of ordering.{checkoutEnabled?' · Applicable sales tax calculated at checkout':''}</p>}
 <div className={s.actions}><button className={s.secondary} onClick={closePanel}>Continue shopping</button>{lines.length>0&&(checkoutEnabled?<button type="button" className={s.button} disabled={paying||needsLength} onClick={startCheckout}>{paying?'Opening checkout…':'Secure checkout'}</button>:<a className={s.button} href="https://www.instagram.com/celesteetmaison/" target="_blank" rel="noreferrer">Message to purchase</a>)}</div>
 {needsLength&&<p role="status">Choose a length for each adjustable piece to continue.</p>}
 {checkoutError&&<p role="alert" className={s.error}>{checkoutError}</p>}<p className={s.small}>{checkoutEnabled?'The bag alone does not reserve pieces. Starting secure checkout temporarily reserves available jewelry. Stripe collects your payment and shipping address.':'Online checkout is not open yet. Items in your bag are not reserved. No payment will be collected here.'} Free US shipping on every order, no minimum.</p>
 </>}
 </div></dialog>
 <style jsx>{`
 .ap-shop-footer{margin-top:32px;padding-top:10px;border-top:1px solid #dfd4c5;text-align:center}
 .ap-studio-link{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 12px;font-size:14px;text-decoration:underline;text-underline-offset:4px}
 .ap-shop-dialog{width:min(560px,calc(100vw - 24px));max-height:calc(100dvh - 32px);box-sizing:border-box;padding:0;border:1px solid #dfd4c5;background:#fcf9f6;color:#402e1c;overflow:auto;overscroll-behavior:contain}
 .ap-shop-dialog::backdrop{background:rgba(16,39,36,.64)}
 .ap-dialog-body{padding:20px;min-width:0}
 .ap-dialog-body h2{margin:0 0 20px;font-size:28px;line-height:1.15}
 `}</style>
 </main></div>;
}
