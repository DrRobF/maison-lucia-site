import Head from "next/head";
import { useEffect, useState } from "react";

// Add real product photography here as it becomes available.
// Each entry: { name, image, alt, description, category }
const pieces = [];

const looks = [
  { number: "01", name: "Barefoot & Beautiful", label: "THE COASTAL EDIT", description: "Salt air, sun-kissed skin and a little color. Effortless style for days that drift into evenings.", type: "coast" },
  { number: "02", name: "Everyday Muse", label: "THE EVERYDAY EDIT", description: "A touch of personality for your favorite jeans, a white shirt, or an afternoon out.", type: "day" },
  { number: "03", name: "After Hours", label: "THE EVENING EDIT", description: "A little drama, a little glamour. For candlelit dinners, dressed-up nights and everything worth celebrating.", type: "night" },
];

function JewelryArt({ type = "hero" }) {
  const dark = type === "night";
  const coast = type === "coast";
  const day = type === "day";
  const id = "ap-" + type;
  const colors = dark ? ["#f1d9a4","#bd9361","#f9efdb"] : coast ? ["#e8c798","#f8eee0","#208d8b"] : day ? ["#aa7843","#dbaaa0","#fff5df"] : ["#e5c48e","#fff0cf","#58b0a9"];
  return (
    <svg viewBox="0 0 600 560" role="img" aria-label="Decorative abstract jewelry illustration, not a product photograph" className="ap-art">
      <defs>
        <linearGradient id={id+"-metal"} x1="0" y1="0" x2="1" y2="1"><stop stopColor={colors[0]}/><stop offset=".28" stopColor={colors[1]}/><stop offset=".5" stopColor="#a2773e"/><stop offset=".75" stopColor={colors[1]}/><stop offset="1" stopColor={colors[0]}/></linearGradient>
        <radialGradient id={id+"-light"}><stop stopColor="#fff5dc" stopOpacity={dark?".17":".65"}/><stop offset="1" stopColor="#fff5dc" stopOpacity="0"/></radialGradient>
      </defs>
      <ellipse cx="300" cy="270" rx="270" ry="250" fill={"url(#"+id+"-light)"}/>
      <g fill="none" stroke={dark?"#d7b877":"#f5e7c8"} opacity=".33" strokeWidth="1">
        <circle cx="300" cy="280" r="218"/><circle cx="300" cy="280" r="239"/>
        <path d="M-20 410 Q170 270 340 412 T650 392 M-20 429 Q170 289 340 431 T650 411"/>
      </g>
      <g transform={coast?"rotate(-24 300 280)":day?"rotate(17 300 280)":"rotate(-22 300 280)"}>
        <ellipse cx="300" cy="264" rx="169" ry="112" fill="none" stroke="#173c3a" opacity=".18" strokeWidth="19" transform="translate(5 9)"/>
        <ellipse cx="300" cy="264" rx="169" ry="112" fill="none" stroke={"url(#"+id+"-metal)"} strokeWidth="13"/>
        <ellipse cx="300" cy="289" rx="153" ry="106" fill="none" stroke={colors[2]} strokeWidth="9" strokeDasharray="1 17" strokeLinecap="round"/>
        <ellipse cx="300" cy="313" rx="144" ry="98" fill="none" stroke={"url(#"+id+"-metal)"} strokeWidth="6"/>
        <ellipse cx="300" cy="313" rx="144" ry="98" fill="none" stroke={colors[1]} strokeWidth="1.5" opacity=".9"/>
        <path d="M300 410 v22" stroke={colors[0]} strokeWidth="3"/>
        <path d="M300 430 l13 17 -13 19 -13-19z" fill={"url(#"+id+"-metal)"}/>
      </g>
      <g stroke={dark?"#e9d9b4":"#fff6e2"} strokeWidth="1.5" fill="none" opacity=".9"><path d="M459 120v42m-21-21h42M142 390v30m-15-15h30M418 431v22m-11-11h22"/></g>
    </svg>
  );
}

export default function ArmParty() {
  const [showMarket, setShowMarket] = useState(true);
  const [shareStatus, setShareStatus] = useState("");
  useEffect(() => {
    setShowMarket(Date.now() < Date.parse("2026-12-14T00:00:00-05:00"));
  }, []);
  async function share() {
    const url = "https://maisonluciallc.com/arm-party";
    try {
      if (navigator.share) { await navigator.share({ title: "Arm Party | Handmade Jewelry", url }); return; }
      if (navigator.clipboard) { await navigator.clipboard.writeText(url); setShareStatus("Link copied!"); return; }
      setShareStatus(url);
    } catch (error) { if (error.name !== "AbortError") setShareStatus(url); }
  }
  return (
    <div className="ap">
      <Head>
        <title>Arm Party | Handmade Jewelry in Vero Beach</title>
        <meta name="description" content="Discover Arm Party, handmade jewelry with coastal soul and a touch of glamour. From beach days to beautiful nights in Vero Beach, Florida."/>
        <meta property="og:title" content="Arm Party | Handmade Jewelry"/>
        <meta property="og:description" content="Coastal soul. A little sparkle. A lot of you."/>
        <meta property="og:type" content="website"/>
        <meta property="og:url" content="https://maisonluciallc.com/arm-party"/>
        <meta name="theme-color" content="#174b48"/>
        <link rel="canonical" href="https://maisonluciallc.com/arm-party"/>
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Allura&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Jost:wght@400;500;600&display=swap"/>
      </Head>
      {showMarket && <a className="ap-announcement" href="#market">VERO BEACH POP-UP <span>·</span> SUNDAY, DECEMBER 13 <span>↗</span></a>}
      <header className="ap-header">
        <a className="ap-brand" href="/arm-party" aria-label="Arm Party home"><span>Arm Party</span><small>HANDMADE JEWELRY</small></a>
        <nav aria-label="Arm Party navigation"><a href="#edits">The Edits</a><a href="#collection">Collection</a><a href="#story">Our Story</a>{showMarket && <a href="#market">Pop-up</a>}</nav>
        <button className="ap-share" onClick={share} aria-label="Share Arm Party">Share <span aria-hidden="true">↗</span></button>
      </header>
      {shareStatus && <div className="ap-status" role="status">{shareStatus}</div>}
      <main>
        <section className="ap-hero" aria-labelledby="ap-title">
          <div className="ap-hero-copy">
            <span className="ap-kicker"><i/> MADE BY HAND · VERO BEACH, FL</span>
            <h1 id="ap-title">A little coastal.<br/><em>A little couture.</em></h1>
            <p>Handmade jewelry for barefoot days, dressed-up nights, and every beautiful moment in between.</p>
            <a className="ap-button" href="#edits">Find your kind of sparkle <span>↗</span></a>
            <div className="ap-hero-note">YOUR STYLE. YOUR STORY. YOUR ARM PARTY.</div>
          </div>
          <div className="ap-hero-visual">
            <div className="ap-visual-caption">THE ART OF ADORNMENT <span>01 — 03</span></div>
            <JewelryArt/>
            <div className="ap-visual-bottom"><span>Sunlight to starlight.</span><small>COASTAL SOUL / EVERYDAY GLAMOUR</small></div>
          </div>
        </section>
        <div className="ap-marquee"><span>HANDMADE WITH LOVE</span><b>✧</b><span>EFFORTLESSLY YOU</span><b>✧</b><span>BEACH TO BLACK TIE</span><b>✧</b><span>MADE TO BE WORN</span></div>
        <section className="ap-edits" id="edits">
          <div className="ap-section-top"><div><div className="ap-kicker">THE ARM PARTY MOOD</div><h2>Dress for <em>the moment.</em></h2></div><p>One style doesn't fit every day. Explore three moods, from ocean breezes to evening elegance.</p></div>
          <div className="ap-grid">{looks.map(look => <article className="ap-edit" key={look.type}><div className={"ap-edit-image "+look.type}><div className="ap-card-label">{look.label}<span>{look.number}</span></div><JewelryArt type={look.type}/><div className="ap-card-note">STYLE INSPIRATION</div></div><h3>{look.name}</h3><p>{look.description}</p></article>)}</div>
        </section>
        <section className="ap-collection" id="collection">
          <div className="ap-kicker">THE JEWELRY BOX</div><h2>Something beautiful <em>is coming.</em></h2>
          {pieces.length ? <div className="ap-grid">{pieces.map(piece=><article className="ap-product" key={piece.name}><img src={piece.image} alt={piece.alt}/><div className="ap-kicker">{piece.category}</div><h3>{piece.name}</h3><p>{piece.description}</p></article>)}</div> : <><p>We're getting our handmade pieces ready for their online debut. Our gallery will be filled with real Arm Party jewelry as the collection arrives.</p><div className="ap-divider"><span/>✧<span/></div><button className="ap-outline" onClick={share}>Save or share Arm Party ↗</button></>}
        </section>
        {showMarket && <section className="ap-market" id="market"><div><div className="ap-kicker">COME SAY HELLO</div><h2>Let's make it <em>an Arm Party.</em></h2><p>Find us at a local Vero Beach market on Sunday, December 13. Come discover our handmade jewelry in person, find your favorites and meet the people behind the brand.</p></div><div className="ap-market-date"><span>SUNDAY</span><strong>13</strong><span>DECEMBER · VERO BEACH</span></div></section>}
        <section className="ap-story" id="story"><div className="ap-story-art"><div>Arm Party</div><span>A LITTLE SPARKLE GOES A LONG WAY.</span></div><div className="ap-story-copy"><div className="ap-kicker">OUR STORY</div><h2>Jewelry with <em>a personality.</em></h2><p>Arm Party is our handmade jewelry brand, rooted in the playful, beautiful spirit of coastal Florida. We believe getting dressed should feel like an expression of who you are, not a set of rules.</p><p>Wear what makes you smile. Mix the pieces you love. Make the everyday feel like a special occasion.</p><a className="ap-text-link" href="#collection">Discover the collection ↗</a></div></section>
      </main>
      <footer className="ap-footer"><a className="ap-brand" href="/arm-party"><span>Arm Party</span><small>HANDMADE JEWELRY</small></a><div>Vero Beach, Florida<br/><small>Handmade. Worn your way.</small></div><div><a href="/">Maison Lucia</a><br/><button onClick={share}>Share Arm Party ↗</button></div><small className="ap-copyright">© 2026 Arm Party</small></footer>
      <style jsx global>{`
        .ap{--ink:#173e3b;--teal:#1d5550;--gold:#c4a16e;--paper:#faf7f0;--serif:"Cormorant Garamond",Georgia,serif;--sans:"Jost",Arial,sans-serif;background:var(--paper);color:var(--ink);font-family:var(--sans);font-size:16px;line-height:1.6;overflow:hidden}
        .ap *{box-sizing:border-box}.ap a{text-decoration:none;color:inherit}.ap button{font:inherit;cursor:pointer}.ap button:focus-visible,.ap a:focus-visible{outline:2px solid #a8743b;outline-offset:5px}.ap h1,.ap h2,.ap h3{font-family:var(--serif);font-weight:500;line-height:.98;letter-spacing:-.035em;margin:0}.ap em{font-weight:400}.ap p{margin:0;color:#4c6560;line-height:1.75}.ap section{scroll-margin-top:20px}
        .ap-announcement{display:flex;align-items:center;justify-content:center;gap:12px;padding:9px 12px;text-align:center;background:#173e3b;color:#fff5df!important;font-size:10px;font-weight:500;letter-spacing:.18em}.ap-announcement span{color:#e4c18d}
        .ap-header{display:flex;align-items:center;justify-content:space-between;gap:28px;padding:18px clamp(20px,5vw,76px);border-bottom:1px solid #e7ded0;background:#faf7f0}.ap-brand{display:inline-flex;flex-direction:column;align-items:center;flex-shrink:0;line-height:1}.ap-brand>span{font-family:"Allura","Brush Script MT",cursive;font-size:48px;white-space:nowrap;letter-spacing:-.04em}.ap-brand small{font-size:9px;font-weight:500;letter-spacing:.22em;margin-top:3px}.ap-header nav{display:flex;flex-wrap:wrap;justify-content:center;gap:clamp(14px,3vw,40px);font-size:12px}.ap-header nav a:hover,.ap-text-link:hover{text-decoration:underline;text-underline-offset:5px}.ap-share{border:1px solid #c6bba5;padding:9px 16px;background:transparent;color:var(--ink);font-size:12px!important;white-space:nowrap}.ap-status{padding:8px;text-align:center;background:#d9eae3;overflow-wrap:anywhere}
        .ap-hero{display:grid;grid-template-columns:1fr 1fr;min-height:620px}.ap-hero-copy{padding:clamp(54px,8vw,124px) clamp(25px,6vw,96px);display:flex;align-items:flex-start;flex-direction:column;justify-content:center}.ap-kicker{font-size:10px;letter-spacing:.23em;font-weight:600;text-transform:uppercase;display:block}.ap-kicker i{display:inline-block;width:20px;height:1px;background:var(--gold);vertical-align:middle;margin-right:8px}.ap h1{font-size:clamp(66px,7.2vw,112px);margin:26px 0 24px}.ap h1 em{color:#42827a}.ap-hero-copy p{max-width:430px;font-size:19px;margin-bottom:31px}.ap-button{display:inline-flex;align-items:center;justify-content:space-between;gap:28px;background:var(--ink);color:#fff7e8!important;padding:16px 21px;font-size:13px;letter-spacing:.05em}.ap-button:hover{background:#326d65}.ap-button span{color:#e1c08b}.ap-hero-note{margin-top:35px;color:#777f71;font-size:9px;letter-spacing:.15em}.ap-hero-visual{position:relative;display:flex;align-items:center;justify-content:center;min-height:480px;isolation:isolate;background:radial-gradient(ellipse at 26% 16%,#b4dfd4 0,transparent 52%),radial-gradient(ellipse at 80% 92%,#083f40 0,transparent 65%),linear-gradient(135deg,#66b6b0,#1b7472 54%,#0e4f50);overflow:hidden;color:#fff6df}.ap-hero-visual:after{content:"";position:absolute;inset:22px;border:1px solid #f5e7c855;pointer-events:none;z-index:1}.ap-art{width:100%;max-height:100%;display:block;filter:drop-shadow(0 13px 20px #173e3b26)}.ap-hero-visual .ap-art{max-width:660px;width:94%;margin:30px 0}.ap-visual-caption{position:absolute;top:38px;left:39px;right:39px;display:flex;justify-content:space-between;font-size:9px;letter-spacing:.2em}.ap-visual-bottom{position:absolute;bottom:40px;left:39px;right:39px;display:flex;align-items:flex-end;justify-content:space-between;gap:16px}.ap-visual-bottom>span{font-family:var(--serif);font-size:32px;font-style:italic;line-height:1}.ap-visual-bottom small{font-size:8px;letter-spacing:.17em;text-align:right}
        .ap-marquee{padding:15px 20px;display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:clamp(14px,3vw,46px);background:#e9dfcf;font-size:9px;font-weight:600;letter-spacing:.18em}.ap-marquee b{color:#976a36;font-size:17px;font-weight:400}
        .ap-edits{max-width:1500px;margin:auto;padding:clamp(55px,7vw,105px) clamp(22px,6vw,90px)}.ap-section-top{display:flex;justify-content:space-between;align-items:flex-end;gap:25px;margin-bottom:30px}.ap h2{font-size:clamp(48px,5.2vw,78px);margin-top:12px}.ap-section-top>p{max-width:330px;font-size:15px}.ap-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:22px}.ap-edit-image{aspect-ratio:4/4.2;position:relative;display:flex;align-items:center;overflow:hidden}.ap-edit-image.coast{background:linear-gradient(145deg,#c4e7e0,#70b9b1 70%,#419792)}.ap-edit-image.day{background:linear-gradient(145deg,#f5ede1,#d8b79d)}.ap-edit-image.night{background:radial-gradient(ellipse at 30% 18%,#486560,#153937 65%,#102928);color:#f4e5c9}.ap-card-label{position:absolute;top:17px;left:17px;right:17px;display:flex;justify-content:space-between;font-size:9px;font-weight:600;letter-spacing:.15em}.ap-card-note{position:absolute;bottom:15px;left:17px;font-size:8px;letter-spacing:.18em;opacity:.8}.ap-edit h3,.ap-product h3{font-size:35px;margin:16px 0 8px}.ap-edit p{font-size:15px}.ap-product img{width:100%;aspect-ratio:1;object-fit:cover}
        .ap-collection{text-align:center;background:#e9f1eb;padding:clamp(55px,7vw,100px) 22px}.ap-collection>p{max-width:540px;margin:22px auto 0}.ap-divider{display:flex;align-items:center;justify-content:center;gap:15px;color:#967341;margin:24px auto}.ap-divider span{height:1px;background:#b5c5b8;width:65px}.ap-outline{border:1px solid #345e54;background:transparent;padding:12px 19px;color:var(--ink);font-size:13px!important}.ap-outline:hover{background:#d6e6da}.ap-collection .ap-grid{max-width:1100px;margin:30px auto}
        .ap-market{display:grid;grid-template-columns:1fr 230px;gap:40px;align-items:center;background:#1b4b47;color:#fff6e5;padding:clamp(45px,6vw,85px) clamp(22px,8vw,125px)}.ap-market p{color:#d7e7dc;max-width:650px;margin-top:22px}.ap-market .ap-kicker{color:#e6c794}.ap-market-date{text-align:center;border:1px solid #bba378;padding:20px 12px;display:flex;flex-direction:column;align-items:center}.ap-market-date span{font-size:10px;letter-spacing:.15em;color:#e6c794}.ap-market-date strong{font-family:var(--serif);font-size:110px;line-height:1;font-weight:400}
        .ap-story{display:grid;grid-template-columns:1fr 1fr;max-width:1500px;margin:auto;padding:clamp(55px,7vw,100px) clamp(22px,6vw,90px);gap:clamp(28px,6vw,100px);align-items:center}.ap-story-art{min-height:340px;background:radial-gradient(ellipse at 35% 5%,#e9faf1 0,transparent 60%),radial-gradient(ellipse at 95% 90%,#479e9c 0,transparent 70%),linear-gradient(155deg,#b5ded5,#74c3bb 50%,#d8efdf);display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;padding:30px;position:relative}.ap-story-art:after{content:"";position:absolute;inset:16px;border:1px solid #fff9e5aa;pointer-events:none}.ap-story-art>div{font-family:"Allura","Brush Script MT",cursive;font-size:clamp(70px,8vw,125px);line-height:1;color:#174b48}.ap-story-art>span{font-size:9px;letter-spacing:.16em}.ap-story-copy p{margin-top:18px}.ap-text-link{display:inline-block;margin-top:22px;border-bottom:1px solid #af9265;padding-bottom:4px;font-size:13px}
        .ap-footer{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:26px;background:#133b38;color:#f4e9d6;padding:35px clamp(22px,6vw,90px);font-size:13px}.ap-footer small{color:#d0cfb7}.ap-footer button{border:0;padding:0;background:none;color:inherit;font-size:13px}.ap-footer button:hover,.ap-footer a:hover{text-decoration:underline}.ap-copyright{width:100%;border-top:1px solid #ffffff26;padding-top:15px;font-size:11px}
        @media(max-width:800px){.ap-header{flex-wrap:wrap;gap:10px;padding:15px 20px}.ap-header nav{order:3;width:100%;padding-top:9px;border-top:1px solid #e7ded0;gap:20px}.ap-brand>span{font-size:43px}.ap-hero{grid-template-columns:1fr;min-height:auto}.ap-hero-copy{padding:48px 24px 46px}.ap h1{font-size:clamp(65px,13vw,95px)}.ap-hero-visual{min-height:340px;aspect-ratio:1.12}.ap-hero-visual .ap-art{max-height:440px}.ap-section-top{display:block}.ap-section-top>p{margin-top:13px}.ap-grid{gap:14px}.ap-edit h3{font-size:28px}.ap-edit p{font-size:14px}.ap-story{gap:25px}.ap-story-art{min-height:280px}}
        @media(max-width:540px){.ap-announcement{font-size:9px;letter-spacing:.1em;gap:8px}.ap-header nav{gap:15px;font-size:11px}.ap-hero-copy p{font-size:17px}.ap-hero-visual:after{inset:14px}.ap-visual-caption{top:27px;left:27px;right:27px;font-size:8px}.ap-visual-bottom{bottom:26px;left:27px;right:27px}.ap-visual-bottom>span{font-size:26px}.ap-visual-bottom small{font-size:7px}.ap-marquee{gap:7px 15px;font-size:8px}.ap-marquee b{font-size:12px}.ap-grid{grid-template-columns:1fr;gap:30px}.ap-edit-image{aspect-ratio:1.18}.ap-edit-image .ap-art{max-height:100%}.ap-edit h3{font-size:36px}.ap-market{grid-template-columns:1fr;gap:25px}.ap-market-date{max-width:220px;width:100%}.ap-story{grid-template-columns:1fr}.ap-footer{align-items:flex-start;gap:22px}.ap-footer>.ap-brand{width:100%;align-items:flex-start}.ap-footer>.ap-brand small{margin-left:5px}}
        @media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
      `}</style>
    </div>
  );
}
