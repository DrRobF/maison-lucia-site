import Head from "next/head";
import { useEffect, useState } from "react";
import {trackActivity} from "../lib/celeste-activity-client";

// Editorial gallery labels describe photographed designs, not confirmed SKU names.
const pieces = [
  {
    "name": "Ocean Stack",
    "category": "Coastal Blues",
    "alt": "Colorful layered bracelets beside turquoise water",
    "image": "/celeste-et-maison/photos/ocean-stack.webp"
  },
  {
    "name": "Cobalt Eye",
    "category": "Coastal Blues",
    "alt": "Cobalt blue marbled beads with a blue eye charm",
    "image": "/celeste-et-maison/photos/cobalt-eye.webp"
  },
  {
    "name": "Color & Pearl",
    "category": "Pearls & Gold",
    "alt": "White pearl-like beads with colorful accents and charms",
    "image": "/celeste-et-maison/photos/colorful-pearls.webp"
  },
  {
    "name": "Blue Lagoon",
    "category": "Coastal Blues",
    "alt": "Layered blue and turquoise bracelets with gold-tone accents",
    "image": "/celeste-et-maison/photos/blue-lagoon.webp"
  },
  {
    "name": "Turquoise Charm",
    "category": "Charms & Symbols",
    "alt": "Turquoise-colored beads with an ornate gold-tone hand charm",
    "image": "/celeste-et-maison/photos/turquoise-hamsa.webp"
  },
  {
    "name": "Dragonfly Coast",
    "category": "Coastal Blues",
    "alt": "White and turquoise-colored bead strands with dragonfly charms",
    "image": "/celeste-et-maison/photos/dragonfly-coast.webp"
  },
  {
    "name": "Sea Glass Colors",
    "category": "Coastal Blues",
    "alt": "Teal and clear bead bracelets on a blue botanical backdrop",
    "image": "/celeste-et-maison/photos/sea-glass.webp"
  },
  {
    "name": "Seaside Muse",
    "category": "Coastal Blues",
    "alt": "Bracelet stack beside a seashell and blue water",
    "image": "/celeste-et-maison/photos/seaside-muse.webp"
  },
  {
    "name": "Pastel Party",
    "category": "Statement Stacks",
    "alt": "Pastel beads and a gold-tone hand charm",
    "image": "/celeste-et-maison/photos/pastel-charm.webp"
  },
  {
    "name": "Metallic Muse",
    "category": "Pearls & Gold",
    "alt": "Purple, white and metallic-tone layered bracelets",
    "image": "/celeste-et-maison/photos/metallic-muse.webp"
  },
  {
    "name": "Sunflower Glow",
    "category": "Statement Stacks",
    "alt": "Purple bead bracelet displayed on a yellow sunflower",
    "image": "/celeste-et-maison/photos/sunflower-purple.webp"
  },
  {
    "name": "Crimson & Gold",
    "category": "Pearls & Gold",
    "alt": "Red beads, pearl-like beads and a gold-tone bangle",
    "image": "/celeste-et-maison/photos/red-gold.webp"
  },
  {
    "name": "Afternoon Stack",
    "category": "Statement Stacks",
    "alt": "Layered bracelets in metallic, blue and cream tones",
    "image": "/celeste-et-maison/photos/afternoon-stack.webp"
  },
  {
    "name": "Garden of Charms",
    "category": "Charms & Symbols",
    "alt": "Colorful charm bracelets displayed on a pink plate",
    "image": "/celeste-et-maison/photos/pink-plate.webp"
  },
  {
    "name": "Ocean Eye",
    "category": "Coastal Blues",
    "alt": "White, clear and blue bracelets with an eye charm",
    "image": "/celeste-et-maison/photos/ocean-eye.webp"
  },
  {
    "name": "Midnight & Gold",
    "category": "Statement Stacks",
    "alt": "Black beads and gold-tone hand charm and bangle",
    "image": "/celeste-et-maison/photos/midnight-gold.webp"
  },
  {
    "name": "Gilded Eye",
    "category": "Charms & Symbols",
    "alt": "Clear bead bracelet with blue eye charm on an ornate plate",
    "image": "/celeste-et-maison/photos/gilded-eye.webp"
  },
  {
    "name": "Sunflower Pearl",
    "category": "Pearls & Gold",
    "alt": "White bead bracelet with blue accent beside a sunflower",
    "image": "/celeste-et-maison/photos/sunflower-pearl.webp"
  },
  {
    "name": "Owl & Moon",
    "category": "Charms & Symbols",
    "alt": "Gold-tone owl and moon-like charms with teal and white beads",
    "image": "/celeste-et-maison/photos/owl-moon.webp"
  },
  {
    "name": "Pink Sunshine",
    "category": "Statement Stacks",
    "alt": "Pink and yellow beads with a bold pink accent",
    "image": "/celeste-et-maison/photos/pink-sunshine.webp"
  },
  {
    "name": "Carnival Colors",
    "category": "Statement Stacks",
    "alt": "Red, yellow and blue beads with a gold-tone hand charm",
    "image": "/celeste-et-maison/photos/carnival.webp"
  },
  {
    "name": "Elephant & Owl",
    "category": "Charms & Symbols",
    "alt": "Gold-tone elephant and owl charms with warm and white beads",
    "image": "/celeste-et-maison/photos/elephant-owl.webp"
  },
  {
    "name": "Pink Owl",
    "category": "Statement Stacks",
    "alt": "Bright pink and white bracelets with a gold-tone owl charm",
    "image": "/celeste-et-maison/photos/pink-owl.webp"
  },
  {
    "name": "Turquoise Pendant",
    "category": "Charms & Symbols",
    "alt": "Ornate gold-tone pendant with turquoise-colored center",
    "image": "/celeste-et-maison/photos/turquoise-pendant.webp"
  },
  {
    "name": "Heart Pendant",
    "category": "Charms & Symbols",
    "alt": "Faceted pink and blue heart pendant",
    "image": "/celeste-et-maison/photos/heart-pendant.webp"
  }
];
const categories = ["All", "Coastal Blues", "Pearls & Gold", "Statement Stacks", "Charms & Symbols"];
const instagram = "https://www.instagram.com/celesteetmaison/";

const marketPhotos = [
  {
    "title": "The market table",
    "alt": "Gold-tone tiered stand displaying colorful bracelets beside a festive plate",
    "image": "/celeste-et-maison/photos/market-gold-stand-featured.webp"
  },
  {
    "title": "A touch of gold",
    "alt": "Gold-tone bangles and red, blue and purple bead bracelets on a white plate",
    "image": "/celeste-et-maison/photos/market-white-plate-bangles.webp"
  },
  {
    "title": "Statement necklaces",
    "alt": "Colorful necklaces and pendants on a white display cloth beside red cardinal decor",
    "image": "/celeste-et-maison/photos/market-necklaces-cardinal-close.webp"
  },
  {
    "title": "Coastal color",
    "alt": "Layered colorful necklaces and pendants hanging on a shell-textured display",
    "image": "/celeste-et-maison/photos/market-shell-cone-necklaces.webp"
  },
  {
    "title": "Holiday sparkle",
    "alt": "Four colorful charm bracelets on a festive plaid place setting",
    "image": "/celeste-et-maison/photos/market-holiday-plaid-bracelets.webp"
  },
  {
    "title": "Little treasures",
    "alt": "Purple, yellow and green bracelets on a tiered white serving stand",
    "image": "/celeste-et-maison/photos/market-tiered-stand.webp"
  },
  {
    "title": "Playful details",
    "alt": "Turquoise, black and iridescent bead and wire bracelets on a white plate",
    "image": "/celeste-et-maison/photos/market-white-plate-mixed.webp"
  },
  {
    "title": "Mix and match",
    "alt": "An assortment of bracelets on a gold-tone display stand in the sunshine",
    "image": "/celeste-et-maison/photos/market-gold-stand-overview.webp"
  },
  {
    "title": "At the table",
    "alt": "Wide view of the necklace display and festive red cardinal decor at the market",
    "image": "/celeste-et-maison/photos/market-necklaces-cardinal-wide.webp"
  }
];

const looks = [
  { number: "01", name: "Barefoot & Beautiful", label: "THE COASTAL EDIT", description: "Salt air, sun-kissed skin and a little color. Effortless style for days that drift into evenings.", type: "coast" },
  { number: "02", name: "Everyday Muse", label: "THE EVERYDAY EDIT", description: "A touch of personality for your favorite jeans, a white shirt, or an afternoon out.", type: "day" },
  { number: "03", name: "After Hours", label: "THE EVENING EDIT", description: "A little drama, a little glamour. For candlelit dinners, dressed-up nights and everything worth celebrating.", type: "night" },
];

export default function CelesteEtMaison() {
  useEffect(()=>{trackActivity('landing_view');},[]);
  const [showMarket, setShowMarket] = useState(false);
  const [shareStatus, setShareStatus] = useState("");
  const [category, setCategory] = useState("All");
  const [shopPreview, setShopPreview] = useState([]);
  const visiblePieces = category === "All" ? pieces : pieces.filter(piece => piece.category === category);
  const editPhotos = {coast:"seaside-muse",day:"pastel-charm",night:"midnight-gold"};
  const editAlts = {coast:"Jewelry beside a seashell and turquoise water",day:"Pastel charm bracelets",night:"Black and gold-tone bracelet stack"};
  useEffect(() => {
    setShowMarket(Date.now() < Date.parse("2026-12-14T00:00:00-05:00"));
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/celeste-et-maison/catalog", {cache:"no-store", signal:controller.signal})
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        if (!Array.isArray(data?.products)) return;
        const available = data.products.filter(p => p.quantity > 0 && p.photo_count > 0);
        const picks = ["Bracelets", "Necklaces", "Earrings"].map(type => available.find(p => p.category === type)).filter(Boolean);
        setShopPreview([...picks, ...available.filter(p => !picks.includes(p))].slice(0, 4));
      }).catch(() => {});
    return () => controller.abort();
  }, []);
  async function share() {
    const url = "https://www.maisonluciallc.com/celeste-et-maison";
    try {
      if (navigator.share) { await navigator.share({ title: "Celeste et Maison | Handmade Jewelry", url }); return; }
      if (navigator.clipboard) { await navigator.clipboard.writeText(url); setShareStatus("Link copied!"); return; }
      setShareStatus(url);
    } catch (error) { if (error.name !== "AbortError") setShareStatus(url); }
  }
  return (
    <div className="ap">
      <Head>
        <title>Celeste et Maison | Handmade Jewelry in Vero Beach</title>
        <meta name="description" content="Discover Celeste et Maison, handmade jewelry with coastal soul and a touch of glamour. From beach days to beautiful nights in Vero Beach, Florida."/>
        <meta property="og:title" content="Celeste et Maison | Handmade Jewelry"/>
        <meta property="og:description" content="Coastal soul. A little sparkle. A lot of you."/>
        <meta property="og:type" content="website"/>
        <meta property="og:image" content="https://www.maisonluciallc.com/celeste-et-maison/photos/ocean-stack.webp"/>
        <meta property="og:url" content="https://www.maisonluciallc.com/celeste-et-maison"/>
        <meta name="theme-color" content="#67491f"/>
        <link rel="canonical" href="https://www.maisonluciallc.com/celeste-et-maison"/>
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Allura&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Jost:wght@400;500;600&display=swap"/>
      </Head>
      {showMarket && <a className="ap-announcement" href="#market">VERO BEACH POP-UP <span>·</span> SUNDAY, DECEMBER 13 <span>↗</span></a>}
      <header className="ap-header">
        <a className="ap-brand" href="/celeste-et-maison" aria-label="Celeste et Maison home"><img src="/celeste-wordmark.png" alt="Céleste et Maison" width="1090" height="390" /></a>
        <nav aria-label="Celeste et Maison navigation"><a href="#edits">The Edits</a><a href="#collection">Inspiration</a><a href="#story">Our Story</a><a href="#market-photos">Market Photos</a>{showMarket && <a href="#market">Pop-up</a>}</nav>
        <a className="ap-header-shop" href="/celeste-et-maison/shop">Shop now <span aria-hidden="true">↗</span></a>
      </header>
      {shareStatus && <div className="ap-status" role="status">{shareStatus}</div>}
      <main>
        <section className="ap-hero" aria-labelledby="ap-title">
          <div className="ap-hero-copy">
            <span className="ap-kicker"><i/> MADE BY HAND · VERO BEACH, FL</span>
            <h1 id="ap-title">Quietly<br/><em>unforgettable.</em></h1>
            <p>Handcrafted jewelry inspired by the coast, the warmth of gold and the beauty of everyday moments.</p>
            <a className="ap-button ap-hero-shop" href="/celeste-et-maison/shop">Shop jewelry now <span aria-hidden="true">↗</span></a>
            <p className="ap-shop-info">Bracelets, necklaces &amp; earrings · Secure online checkout</p>
          </div>
          <div className="ap-hero-visual">
            
            <img className="ap-hero-photo" src="/celeste-et-maison/photos/ocean-stack.webp" alt="Celeste et Maison bracelets layered on a wrist beside turquoise ocean water" fetchPriority="high"/>
            <div className="ap-visual-bottom"><span>From sunlight to starlight.</span></div>
          </div>
        </section>
        <div className="ap-marquee"><span>HANDCRAFTED IN FLORIDA</span><b>✧</b><span>ONE-OF-A-KIND STYLE</span><b>✧</b><span>FREE US SHIPPING · NO MINIMUM</span></div>
        <section className="ap-shop-preview" aria-labelledby="ap-shop-heading">
          <div className="ap-section-top">
            <div><div className="ap-kicker">AVAILABLE TO SHOP</div><h2 id="ap-shop-heading">Find your <em>next favorite.</em></h2></div>
            <a className="ap-button ap-preview-button" href="/celeste-et-maison/shop">Browse all jewelry <span aria-hidden="true">↗</span></a>
          </div>
          {shopPreview.length > 0 && <a className="ap-preview-grid" href="/celeste-et-maison/shop" aria-label="Browse available jewelry in the shop">
            {shopPreview.map(product => <article className="ap-preview-piece" key={product.id}>
              <img src={"/api/celeste-et-maison/photo?id="+encodeURIComponent(product.id)+"&index=0&v="+encodeURIComponent(product.version)} alt={product.name} loading="lazy"/>
              <h3>{product.name}</h3>
              <p>{new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format(product.price_cents/100)}</p>
            </article>)}
          </a>}
        </section>
        <section className="ap-edits" id="edits">
          <div className="ap-section-top"><div><div className="ap-kicker">THE CELESTE ET MAISON MOOD</div><h2>Make every day <em>beautiful.</em></h2></div><p>One style doesn't fit every day. Explore three moods, from ocean breezes to evening elegance.</p></div>
          <div className="ap-grid">{looks.map(look => <article className="ap-edit" key={look.type}><div className={"ap-edit-image "+look.type}><div className="ap-card-label">{look.label}</div><img className="ap-edit-photo" src={"/celeste-et-maison/photos/"+editPhotos[look.type]+".webp"} alt={editAlts[look.type]} loading="lazy"/></div><h3>{look.name}</h3><p>{look.description}</p></article>)}</div>
        </section>
        <section className="ap-collection" id="collection">
          <div className="ap-kicker">DESIGN INSPIRATION</div><h2>A little something <em>extraordinary.</em></h2>
          <p>Explore real Celeste et Maison designs — ocean-inspired color, playful charms, luminous beads and statement stacks. A little inspiration for every mood.</p>
          <a className="ap-button ap-collection-shop" href="/celeste-et-maison/shop">Shop available jewelry <span>↗</span></a>
          <div className="ap-filters" role="group" aria-label="Filter jewelry gallery">{categories.map(item => <button key={item} type="button" aria-pressed={category===item} onClick={()=>setCategory(item)}>{item}</button>)}</div>
          <div className="ap-gallery-count" aria-live="polite">{visiblePieces.length} gallery photographs</div>
          <div className="ap-grid ap-photo-grid">{visiblePieces.map(piece=><article className="ap-product" key={piece.image}><a href={piece.image} target="_blank" rel="noopener noreferrer" aria-label={"View larger photo: "+piece.name}><img src={piece.image} alt={piece.alt} width="373" height="495" loading="lazy"/></a><div className="ap-kicker">{piece.category}</div><h3>{piece.name}</h3></article>)}</div>
          <p className="ap-gallery-note">A gallery of current and past designs. Visit the shop to see pieces currently available for purchase.</p>
          <a className="ap-button" href={instagram} target="_blank" rel="noopener noreferrer">Follow us on Instagram <span>↗</span></a>
        </section>
        {showMarket && <section className="ap-market" id="market"><div><div className="ap-kicker">COME SAY HELLO</div><h2>Discover <em>Celeste et Maison.</em></h2><p>Find us at a local Vero Beach market on Sunday, December 13. Come discover our handmade jewelry in person, find your favorites and meet the people behind the brand.</p></div><div className="ap-market-date"><span>SUNDAY</span><strong>13</strong><span>DECEMBER · VERO BEACH</span></div></section>}
        <section className="ap-story" id="story"><div className="ap-story-art"><div>Celeste et Maison</div><span>A LITTLE SPARKLE GOES A LONG WAY.</span></div><div className="ap-story-copy"><div className="ap-kicker">OUR STORY</div><h2>Jewelry with <em>a personality.</em></h2><p>Celeste et Maison is our handmade jewelry brand, rooted in the playful, beautiful spirit of coastal Florida. We believe getting dressed should feel like an expression of who you are, not a set of rules.</p><p>Wear what makes you smile. Mix the pieces you love. Make the everyday feel like a special occasion.</p><a className="ap-text-link" href="/celeste-et-maison/shop">Discover the collection ↗</a></div></section>
        <section className="ap-edits ap-market-gallery" id="market-photos" aria-labelledby="ap-market-heading">
          <div className="ap-section-top"><div><div className="ap-kicker">VERO BEACH · DECEMBER 13, 2026</div><h2 id="ap-market-heading">{showMarket ? "Live from" : "Scenes from"} <em>the market.</em></h2></div><p>Handmade treasures in the Florida sunshine. Explore our festive display of bracelets, necklaces and colorful charms, photographed at our Vero Beach pop-up.</p></div>
          <div className="ap-grid ap-market-photo-grid">{marketPhotos.map(photo=><figure key={photo.image} className="ap-market-figure"><a href={photo.image} target="_blank" rel="noopener noreferrer" aria-label={"Enlarge market photo: "+photo.title}><img src={photo.image} alt={photo.alt} width="675" height="900" loading="lazy"/></a><figcaption>{photo.title}</figcaption></figure>)}</div>
          <div className="ap-market-gallery-footer"><p>See something you love? Message us to ask about availability and pricing.</p><a className="ap-button" href={instagram} target="_blank" rel="noopener noreferrer">Connect with Celeste et Maison <span>↗</span></a></div>
        </section>
      </main>
      <footer className="ap-footer"><a className="ap-brand" href="/celeste-et-maison"><img src="/celeste-wordmark.png" alt="Céleste et Maison" width="1090" height="390" /></a><div>Vero Beach, Florida<br/><small>Handmade. Worn your way.</small></div><div><a href="/celeste-et-maison/shop">Shop Celeste et Maison</a><br/><a href={instagram} target="_blank" rel="noopener noreferrer">Instagram ↗</a><br/><a href="/">Maison Lucia</a><br/><button onClick={share}>Share Celeste et Maison ↗</button></div><small className="ap-copyright">© 2026 Celeste et Maison<a className="ap-studio-link" href="/celeste-et-maison/manage">Studio</a></small></footer>
      <style jsx global>{`
        .ap{--ink:#402e1c;--teal:#67491f;--gold:#c4a16e;--paper:#fcf9f6;--serif:"Cormorant Garamond",Georgia,serif;--sans:"Jost",Arial,sans-serif;background:var(--paper);color:var(--ink);font-family:var(--sans);font-size:16px;line-height:1.6;overflow:hidden}
        .ap *{box-sizing:border-box}.ap a{text-decoration:none;color:inherit}.ap button{font:inherit;cursor:pointer}.ap button:focus-visible,.ap a:focus-visible{outline:2px solid #a8743b;outline-offset:5px}.ap h1,.ap h2,.ap h3{font-family:var(--serif);font-weight:500;line-height:.98;letter-spacing:-.035em;margin:0}.ap em{font-weight:400}.ap p{margin:0;color:#805b25;line-height:1.75}.ap section{scroll-margin-top:20px}
        .ap-announcement{display:flex;align-items:center;justify-content:center;gap:12px;padding:9px 12px;text-align:center;background:#402e1c;color:#fff5df!important;font-size:10px;font-weight:500;letter-spacing:.18em}.ap-announcement span{color:#e4c18d}
        .ap-header{display:flex;align-items:center;justify-content:space-between;gap:28px;padding:18px clamp(20px,5vw,76px);border-bottom:1px solid #e7ded0;background:#fcf9f6}.ap-brand{display:inline-flex;flex-direction:column;align-items:center;flex-shrink:0;line-height:1}.ap-brand>span{font-family:var(--serif);font-size:clamp(32px,3.2vw,46px);white-space:nowrap;letter-spacing:-.035em}.ap-brand small{font-size:9px;font-weight:500;letter-spacing:.22em;margin-top:3px}.ap-header nav{display:flex;flex-wrap:wrap;justify-content:center;gap:clamp(14px,3vw,40px);font-size:12px}.ap-header nav a:hover,.ap-text-link:hover{text-decoration:underline;text-underline-offset:5px}.ap-share{border:1px solid #c6bba5;padding:9px 16px;background:transparent;color:var(--ink);font-size:12px!important;white-space:nowrap}.ap-status{padding:8px;text-align:center;background:#f7efe2;overflow-wrap:anywhere}
        .ap-hero{display:grid;grid-template-columns:1fr 1fr;min-height:620px}.ap-hero-copy{padding:clamp(54px,8vw,124px) clamp(25px,6vw,96px);display:flex;align-items:flex-start;flex-direction:column;justify-content:center}.ap-kicker{font-size:10px;letter-spacing:.23em;font-weight:600;text-transform:uppercase;display:block}.ap-kicker i{display:inline-block;width:20px;height:1px;background:var(--gold);vertical-align:middle;margin-right:8px}.ap h1{font-size:clamp(66px,7.2vw,112px);margin:26px 0 24px}.ap h1 em{color:#805b25}.ap-hero-copy p{max-width:430px;font-size:19px;margin-bottom:31px}.ap-button{display:inline-flex;align-items:center;justify-content:space-between;gap:28px;background:var(--ink);color:#fff7e8!important;padding:16px 21px;font-size:13px;letter-spacing:.05em}.ap-button:hover{background:#805b25}.ap-button span{color:#e1c08b}.ap-hero-note{margin-top:35px;color:#805b25;font-size:9px;letter-spacing:.15em}.ap-hero-visual{position:relative;display:flex;align-items:center;justify-content:center;min-height:480px;isolation:isolate;background:radial-gradient(ellipse at 26% 16%,#ede1cd 0,transparent 52%),radial-gradient(ellipse at 80% 92%,#402e1c 0,transparent 65%),linear-gradient(135deg,#dbc49e,#805b25 54%,#67491f);overflow:hidden;color:#fff6df}.ap-hero-visual:after{content:"";position:absolute;inset:22px;border:1px solid #f5e7c855;pointer-events:none;z-index:1}.ap-art{width:100%;max-height:100%;display:block;filter:drop-shadow(0 13px 20px #402e1c26)}.ap-hero-visual .ap-art{max-width:660px;width:94%;margin:30px 0}.ap-visual-caption{position:absolute;top:38px;left:39px;right:39px;display:flex;justify-content:space-between;font-size:9px;letter-spacing:.2em}.ap-visual-bottom{position:absolute;bottom:40px;left:39px;right:39px;display:flex;align-items:flex-end;justify-content:space-between;gap:16px}.ap-visual-bottom>span{font-family:var(--serif);font-size:32px;font-style:italic;line-height:1}.ap-visual-bottom small{font-size:8px;letter-spacing:.17em;text-align:right}
        .ap-marquee{padding:15px 20px;display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:clamp(14px,3vw,46px);background:#e9dfcf;font-size:9px;font-weight:600;letter-spacing:.18em}.ap-marquee b{color:#976a36;font-size:17px;font-weight:400}
        .ap-edits{max-width:1500px;margin:auto;padding:clamp(55px,7vw,105px) clamp(22px,6vw,90px)}.ap-section-top{display:flex;justify-content:space-between;align-items:flex-end;gap:25px;margin-bottom:30px}.ap h2{font-size:clamp(48px,5.2vw,78px);margin-top:12px}.ap-section-top>p{max-width:330px;font-size:15px}.ap-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:22px}.ap-edit-image{aspect-ratio:4/4.2;position:relative;display:flex;align-items:center;overflow:hidden}.ap-edit-image.coast{background:linear-gradient(145deg,#f7efe2,#dbc49e 70%,#ab8144)}.ap-edit-image.day{background:linear-gradient(145deg,#f5ede1,#d8b79d)}.ap-edit-image.night{background:radial-gradient(ellipse at 30% 18%,#805b25,#402e1c 65%,#402e1c);color:#f4e5c9}.ap-card-label{position:absolute;top:17px;left:17px;right:17px;display:flex;justify-content:space-between;font-size:9px;font-weight:600;letter-spacing:.15em}.ap-card-note{position:absolute;bottom:15px;left:17px;font-size:8px;letter-spacing:.18em;opacity:.8}.ap-edit h3,.ap-product h3{font-size:35px;margin:16px 0 8px}.ap-edit p{font-size:15px}.ap-product img{width:100%;aspect-ratio:1;object-fit:cover}
        .ap-collection{text-align:center;background:#f7efe2;padding:clamp(55px,7vw,100px) 22px}.ap-collection>p{max-width:540px;margin:22px auto 0}.ap-divider{display:flex;align-items:center;justify-content:center;gap:15px;color:#967341;margin:24px auto}.ap-divider span{height:1px;background:#dbc49e;width:65px}.ap-outline{border:1px solid #67491f;background:transparent;padding:12px 19px;color:var(--ink);font-size:13px!important}.ap-outline:hover{background:#f7efe2}.ap-collection .ap-grid{max-width:1100px;margin:30px auto}
        .ap-market{display:grid;grid-template-columns:1fr 230px;gap:40px;align-items:center;background:#67491f;color:#fff6e5;padding:clamp(45px,6vw,85px) clamp(22px,8vw,125px)}.ap-market p{color:#f7efe2;max-width:650px;margin-top:22px}.ap-market .ap-kicker{color:#e6c794}.ap-market-date{text-align:center;border:1px solid #bba378;padding:20px 12px;display:flex;flex-direction:column;align-items:center}.ap-market-date span{font-size:10px;letter-spacing:.15em;color:#e6c794}.ap-market-date strong{font-family:var(--serif);font-size:110px;line-height:1;font-weight:400}
        .ap-story{display:grid;grid-template-columns:1fr 1fr;max-width:1500px;margin:auto;padding:clamp(55px,7vw,100px) clamp(22px,6vw,90px);gap:clamp(28px,6vw,100px);align-items:center}.ap-story-art{min-height:340px;background:radial-gradient(ellipse at 35% 5%,#f7efe2 0,transparent 60%),radial-gradient(ellipse at 95% 90%,#ab8144 0,transparent 70%),linear-gradient(155deg,#ede1cd,#dbc49e 50%,#f7efe2);display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;padding:30px;position:relative}.ap-story-art:after{content:"";position:absolute;inset:16px;border:1px solid #fff9e5aa;pointer-events:none}.ap-story-art>div{font-family:var(--serif);font-size:clamp(52px,5.7vw,88px);line-height:1;color:#67491f}.ap-story-art>span{font-size:9px;letter-spacing:.16em}.ap-story-copy p{margin-top:18px}.ap-text-link{display:inline-block;margin-top:22px;border-bottom:1px solid #af9265;padding-bottom:4px;font-size:13px}
        .ap-footer{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:26px;background:#402e1c;color:#f4e9d6;padding:35px clamp(22px,6vw,90px);font-size:13px}.ap-footer small{color:#d0cfb7}.ap-footer button{border:0;padding:0;background:none;color:inherit;font-size:13px}.ap-footer button:hover,.ap-footer a:hover{text-decoration:underline}.ap-studio-link{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 12px;font-size:14px;text-decoration:underline;text-underline-offset:4px}.ap-copyright{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;width:100%;border-top:1px solid #ffffff26;padding-top:15px;font-size:11px}
        @media(max-width:800px){.ap-header{flex-wrap:wrap;gap:10px;padding:15px 20px}.ap-header nav{order:3;width:100%;padding-top:9px;border-top:1px solid #e7ded0;gap:20px}.ap-brand>span{font-size:36px}.ap-hero{grid-template-columns:1fr;min-height:auto}.ap-hero-copy{padding:48px 24px 46px}.ap h1{font-size:clamp(65px,13vw,95px)}.ap-hero-visual{min-height:340px;aspect-ratio:1.12}.ap-hero-visual .ap-art{max-height:440px}.ap-section-top{display:block}.ap-section-top>p{margin-top:13px}.ap-grid{gap:14px}.ap-edit h3{font-size:28px}.ap-edit p{font-size:14px}.ap-story{gap:25px}.ap-story-art{min-height:280px}}
        @media(max-width:540px){.ap-brand>span{font-size:29px}.ap-header{gap:8px}.ap-announcement{font-size:9px;letter-spacing:.1em;gap:8px}.ap-header nav{gap:15px;font-size:11px}.ap-hero-copy p{font-size:17px}.ap-hero-visual:after{inset:14px}.ap-visual-caption{top:27px;left:27px;right:27px;font-size:8px}.ap-visual-bottom{bottom:26px;left:27px;right:27px}.ap-visual-bottom>span{font-size:26px}.ap-visual-bottom small{font-size:7px}.ap-marquee{gap:7px 15px;font-size:8px}.ap-marquee b{font-size:12px}.ap-grid{grid-template-columns:1fr;gap:30px}.ap-edit-image{aspect-ratio:1.18}.ap-edit-image .ap-art{max-height:100%}.ap-edit h3{font-size:36px}.ap-market{grid-template-columns:1fr;gap:25px}.ap-market-date{max-width:220px;width:100%}.ap-story{grid-template-columns:1fr}.ap-footer{align-items:flex-start;gap:22px}.ap-footer>.ap-brand{width:100%;align-items:flex-start}.ap-footer>.ap-brand small{margin-left:5px}}
        .ap-hero-photo{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:60% 65%;z-index:-2}.ap-hero-visual:before{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(180deg,#402e1c77 0,transparent 24%,transparent 70%,#402e1cbb 100%)}.ap-hero-visual:after{border-color:#fff6df88}.ap-visual-caption,.ap-visual-bottom{z-index:2;text-shadow:0 1px 5px #402e1c}.ap-edit-photo{width:100%;height:100%;object-fit:cover;object-position:center;display:block}.ap-edit-image{aspect-ratio:3/3.65}.ap-card-label,.ap-card-note{z-index:1;color:white;text-shadow:0 1px 4px #0009;background:#402e1caa;padding:6px 9px}.ap-card-note{font-size:8px}.ap-filters{display:flex;justify-content:center;flex-wrap:wrap;gap:8px;margin:27px auto 12px}.ap-filters button{border:1px solid #dbc49e;background:transparent;color:#402e1c;padding:9px 16px;font-size:12px;border-radius:30px}.ap-filters button[aria-pressed="true"]{background:#402e1c;color:#fff8e9;border-color:#402e1c}.ap-gallery-count{font-size:12px;color:#805b25}.ap-collection .ap-photo-grid{max-width:1240px;grid-template-columns:repeat(4,minmax(0,1fr));gap:24px 18px;text-align:left}.ap-product a{display:block;overflow:hidden;background:#ede1cd}.ap-product img{display:block;aspect-ratio:3/4;width:100%;height:auto;object-fit:cover;transition:transform .25s ease}.ap-product a:hover img{transform:scale(1.035)}.ap-product .ap-kicker{margin-top:12px;font-size:9px;letter-spacing:.13em}.ap-product h3{font-size:28px;margin:5px 0 0}.ap-collection .ap-gallery-note{font-size:13px;margin:26px auto 18px}.ap-collection .ap-button{margin:0 auto}.ap-product a:focus-visible{outline-offset:3px}@media(max-width:800px){.ap-collection .ap-photo-grid{grid-template-columns:repeat(3,minmax(0,1fr))}.ap-hero-photo{object-position:50% 64%}}@media(max-width:540px){.ap-collection .ap-photo-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:20px 10px}.ap-product h3{font-size:24px}.ap-filters button{padding:8px 11px;font-size:11px}.ap-hero-visual{aspect-ratio:1;min-height:350px}.ap-hero-photo{object-position:50% 67%}.ap-edit-image{aspect-ratio:3/3.2}}.ap-market-gallery{max-width:none;background:#f2eadc;border-bottom:1px solid #dfd4c1}.ap-market-gallery .ap-section-top,.ap-market-gallery .ap-market-photo-grid,.ap-market-gallery-footer{max-width:1320px;margin-left:auto;margin-right:auto}.ap-market-photo-grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:24px}.ap-market-figure{margin:0;min-width:0}.ap-market-figure a{display:block;background:#e5ddd0;overflow:hidden}.ap-market-figure img{display:block;width:100%;height:auto;aspect-ratio:3/4;object-fit:cover}.ap-market-figure figcaption{font-family:var(--serif);font-size:25px;line-height:1.15;margin-top:9px}.ap-market-gallery-footer{display:flex;align-items:center;justify-content:space-between;gap:20px;margin-top:32px}.ap-market-gallery-footer p{font-size:14px}@media(max-width:650px){.ap-market-photo-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:18px 12px}.ap-market-figure figcaption{font-size:22px}.ap-market-gallery-footer{flex-direction:column;align-items:flex-start}}@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
        /* Warm coastal editorial styling, inspired by the launch campaign. */
        .ap{--ink:#67491f;--teal:#67491f;--gold:#b48a53;--paper:#fcf9f6;background:var(--paper)}
        .ap-header{background:#fcf9f6;border-color:#e3d5c2;padding-top:22px;padding-bottom:22px}.ap-brand>span{letter-spacing:.005em}.ap-header nav{font-size:13px;gap:clamp(12px,2vw,30px)}.ap-nav-shop{border-bottom:1px solid #b48a53;font-weight:600}.ap-share{border-color:#b59a73}
        .ap-hero{grid-template-columns:1.04fr 1fr;min-height:570px;background:linear-gradient(115deg,#fcf9f6 0%,#f3e5d0 68%,#e7d2b4 100%)}
        .ap-hero-copy{padding:clamp(55px,7.4vw,112px) clamp(24px,5.8vw,88px)}.ap-hero-copy .ap-kicker{color:#786344}.ap h1{font-size:clamp(52px,6.1vw,94px);letter-spacing:-.055em;line-height:.99;color:#392c21;margin:24px 0}.ap h1 em{color:#87613f}.ap-hero-copy p{color:#67491f;font-size:18px;max-width:420px}.ap-hero-copy .ap-text-link{margin-top:19px;color:#675039}
        .ap-hero-visual{margin:22px 22px 22px 0;min-height:520px;background:#dbc49e}.ap-hero-visual:after{inset:14px;border-color:#f7ebd3aa}.ap-hero-photo{object-position:50% 60%}.ap-hero-visual:before{background:linear-gradient(180deg,transparent 50%,#402e1ca3 100%)}.ap-visual-bottom{bottom:31px;left:30px;right:30px}.ap-visual-bottom>span{font-size:32px}
        .ap-button{background:#67491f;border:1px solid #67491f;letter-spacing:.07em;padding:15px 22px}.ap-button:hover{background:#805b25}.ap-marquee{background:#67491f;color:#f8edd9;padding:17px 18px;letter-spacing:.13em}.ap-marquee b{color:#d4b37b}
        .ap h2 em{color:#87613f}.ap-edits .ap-section-top .ap-kicker,.ap-collection>.ap-kicker,.ap-story-copy .ap-kicker{color:#836a46}.ap-edit-image{border:1px solid #e0ceb5}.ap-card-label{left:12px;right:auto;top:12px;background:#fbf7edee;color:#493b2c;text-shadow:none;font-size:10px;padding:8px 10px;letter-spacing:.11em}.ap-edit h3{color:#3e3026}.ap-edit p{color:#67491f}
        .ap-collection{background:linear-gradient(180deg,#f3eee1,#f7efe2);border-top:1px solid #e5dac9;border-bottom:1px solid #ede1cd}.ap-collection .ap-collection-shop{margin-top:24px}.ap-filters button{border-color:#dbc49e}.ap-product a{border:1px solid #cdbfa6}.ap-product .ap-kicker{color:#776347}
        .ap-story-art{background:linear-gradient(135deg,#f9ebd5,#e2c7a4 62%,#ede1cd)}.ap-story-art>div{color:#594831}.ap-story-art:after{border-color:#fff8e4}.ap-story-copy .ap-text-link{color:#5c4933}
        .ap-market-gallery{background:#f3ece0;border-top:1px solid #dfd0b8}.ap-market-gallery .ap-market-photo-grid{grid-template-columns:repeat(3,minmax(0,1fr))}.ap-market-figure a{border:1px solid #d7c6a9}.ap-market-figure figcaption{color:#544532}.ap-footer{background:#67491f}
        @media(max-width:800px){.ap-hero{grid-template-columns:1fr;min-height:0}.ap-hero-copy{padding:48px 24px 38px}.ap h1{font-size:clamp(54px,10.8vw,83px)}.ap-hero-visual{margin:0 16px 16px;min-height:0;aspect-ratio:1.18}.ap-header nav{font-size:12px;gap:15px}.ap-story-art{min-height:250px}}
        @media(max-width:540px){.ap-header nav{font-size:11px;gap:10px 15px}.ap h1{font-size:clamp(47px,10.9vw,58px)}.ap-hero-copy p{font-size:17px}.ap-hero-visual{aspect-ratio:1.04}.ap-visual-bottom>span{font-size:25px}.ap-market-gallery .ap-market-photo-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.ap-market-figure figcaption{font-size:21px}}
        @media(prefers-reduced-motion:reduce){.ap-product img{transition:none}}
        /* Make the store entrance unmistakable, without changing the boutique aesthetic. */
        .ap{overflow:clip}.ap section{scroll-margin-top:120px}
        .ap-header{position:sticky;top:0;z-index:30;box-shadow:0 3px 16px #392c210c}
        .ap-header-shop{flex-shrink:0;background:#67491f;color:#fff7e8!important;border:1px solid #67491f;padding:12px 20px;display:inline-flex;align-items:center;gap:20px;font-size:14px;font-weight:600;letter-spacing:.045em;white-space:nowrap}
        .ap-header-shop:hover,.ap-hero-shop:hover{background:#805b25}.ap-header-shop span,.ap-hero-shop span{color:#e6c794}
        .ap-hero-copy .ap-hero-shop{width:min(100%,350px);font-size:clamp(17px,1.7vw,21px);font-weight:600;min-height:62px;box-shadow:0 5px 16px #67491f26;border-bottom:3px solid #b48a53;padding:15px 22px}
        .ap-hero-copy .ap-shop-info{font-size:13px;color:#655841;margin:13px 0 0;line-height:1.45}
        .ap-shop-preview{max-width:1500px;margin:auto;padding:clamp(42px,5vw,75px) clamp(22px,6vw,90px);border-bottom:1px solid #e5dac9}
        .ap-shop-preview .ap-kicker{color:#836a46}.ap-shop-preview .ap-section-top{align-items:center;gap:20px;margin-bottom:24px}
        .ap-preview-button{font-size:15px;white-space:nowrap}.ap-preview-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px}
        .ap-preview-piece{min-width:0}.ap-preview-piece img{display:block;width:100%;aspect-ratio:4/5;object-fit:cover;background:#e8dfd1;border:1px solid #e5dac9;filter:brightness(1.08) saturate(1.06)}
        .ap-preview-piece h3{font-size:clamp(22px,2vw,30px);margin:12px 0 4px;font-weight:500;line-height:1.12;color:#392c21}.ap-preview-piece p{font-size:15px;font-weight:500;color:#67491f}.ap-preview-grid:hover .ap-preview-piece h3{text-decoration:underline;text-underline-offset:3px}
        @media(max-width:800px){.ap-header{padding:12px 18px}.ap-header-shop{padding:10px 15px;gap:12px}.ap-header nav{padding-top:7px}.ap-hero-copy{padding:34px 24px 30px}.ap-shop-preview .ap-section-top{display:flex;flex-wrap:wrap}.ap-preview-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:20px 14px}}
        @media(max-width:540px){.ap-brand>span{font-size:clamp(22px,6.3vw,28px)}.ap-header{padding:10px 14px;gap:7px}.ap-header-shop{font-size:13px;padding:10px 12px;gap:8px}.ap-header nav{gap:9px 15px;padding-top:7px}.ap-hero-copy{padding:26px 22px 30px}.ap-hero-copy h1{margin:17px 0}.ap-hero-copy p{margin-bottom:22px}.ap-hero-copy .ap-hero-shop{width:100%}.ap-preview-button{width:100%}.ap-shop-preview .ap-section-top{margin-bottom:20px}}
        .ap-brand img{display:block;width:clamp(144px,17vw,204px);height:auto}.ap-footer .ap-brand img{padding:9px;background:#fcf9f6}
      `}</style>
    </div>
  );
}
