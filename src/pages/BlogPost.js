import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import GetTheApp from '../components/GetTheApp';
import ChessBoard from '../components/ChessBoard';
import appLogo from '../assets/kibitzz_logo.png';
import { getArticle, formatDate, readingMinutes } from '../content/blog';

const heading = "'Plus Jakarta Sans',sans-serif";
const p = {fontSize:18,color:'#33454F',lineHeight:1.75,marginBottom:18};
const li = {fontSize:18,color:'#33454F',lineHeight:1.7,marginBottom:10};
const list = {listStylePosition:'outside',paddingLeft:26,marginBottom:20};

// [[word]] -> teal, bold, brand-font highlight; [[Kibitzz]] links to /api/get.
const highlight = {fontFamily:heading,fontWeight:800,color:'#1B7274'};
const kibitzzGetUrl = 'https://www.kibitzz.in/api/get?src=blog';
function Inline({ text }) {
  return text.split(/\[\[(.+?)\]\]/g).map((part, i) => {
    if (i % 2 !== 1) return part;
    if (part === 'Kibitzz') {
      return (
        <a
          key={i}
          href={kibitzzGetUrl}
          target="_blank"
          rel="noopener noreferrer"
          style={{...highlight, textDecoration:'underline', textUnderlineOffset:3}}
        >
          {part}
        </a>
      );
    }
    return <strong key={i} style={highlight}>{part}</strong>;
  });
}

function CodeBlock({ code }) {
  const [copied, setCopied] = useState(false);
  const isPgn = code.includes('[Event ') || code.includes('1. ');
  const copy = () => {
    if (!navigator.clipboard) return;
    navigator.clipboard.writeText(code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  };
  return (
    <div style={{position:'relative',marginBottom:22}}>
      <button
        type="button"
        onClick={copy}
        style={{
          position:'absolute',
          top:10,
          right:10,
          fontFamily:heading,
          fontWeight:700,
          fontSize:12,
          padding:'5px 11px',
          borderRadius:8,
          border:'1px solid rgba(255,255,255,0.18)',
          background: copied ? '#1B7274' : 'rgba(255,255,255,0.08)',
          color:'#fff',
          cursor:'pointer',
        }}
      >
        {copied ? 'Copied ✓' : isPgn ? 'Copy PGN' : 'Copy'}
      </button>
      <pre style={{background:'#0E1A24',color:'#DDE7EB',borderRadius:14,padding:'20px 22px',paddingTop:42,overflowX:'auto',fontSize:15,lineHeight:1.65,margin:0}}>
        <code>{code}</code>
      </pre>
    </div>
  );
}

function Block({ item }) {
  if (typeof item === 'string') return <p style={p}><Inline text={item} /></p>;
  if (Array.isArray(item)) {
    return <ul style={list}>{item.map((t, i) => <li key={i} style={li}><Inline text={t} /></li>)}</ul>;
  }
  if (item.ol) {
    return <ol style={list}>{item.ol.map((t, i) => <li key={i} style={li}><Inline text={t} /></li>)}</ol>;
  }
  if (item.code) {
    return <CodeBlock code={item.code} />;
  }
  if (item.images) {
    return (
      <figure style={{margin:'28px 0'}}>
        <div style={{display:'flex',flexWrap:'wrap',gap:20,justifyContent:'center',alignItems:'flex-start'}}>
          {item.images.map((img, i) => (
            <img
              key={i}
              src={img.src}
              alt={img.alt || ''}
              loading="lazy"
              style={{
                width:'100%',
                maxWidth:310,
                borderRadius:24,
                border:'1px solid #E4E8E7',
                boxShadow:'0 12px 32px rgba(14,26,36,0.10)',
                display:'block',
              }}
            />
          ))}
        </div>
        {item.caption && (
          <figcaption style={{fontSize:14,color:'#6B7B84',lineHeight:1.5,marginTop:12,textAlign:'center'}}>
            {item.caption}
          </figcaption>
        )}
        <div style={{marginTop:22,background:'#0E1A24',color:'#fff',borderRadius:20,padding:'22px 24px',display:'flex',flexWrap:'wrap',gap:18,alignItems:'center',justifyContent:'space-between'}}>
          <div style={{display:'flex',alignItems:'center',gap:14,minWidth:220,flex:'1 1 260px'}}>
            <img src={appLogo} alt="Kibitzz app icon" width="48" height="48" style={{width:48,height:48,borderRadius:12,flexShrink:0}} />
            <div>
              <div style={{fontFamily:heading,fontWeight:800,fontSize:17,lineHeight:1.25}}>Try this on your own games</div>
              <div style={{fontSize:14,color:'#AEBCC4',lineHeight:1.45,marginTop:2}}>Scan any scoresheet or paste a PGN for instant Stockfish analysis &amp; Coach&apos;s Review.</div>
            </div>
          </div>
          <div style={{display:'flex',gap:10,flexWrap:'wrap',alignItems:'center'}}>
            <a
              href="https://www.kibitzz.in/api/get?src=blog_preview"
              target="_blank"
              rel="noopener noreferrer"
              style={{background:'#279D9F',color:'#fff',fontFamily:heading,fontWeight:700,fontSize:14,padding:'11px 18px',borderRadius:10,textDecoration:'none',whiteSpace:'nowrap'}}
            >
              Get Kibitzz App
            </a>
            <a
              href="https://apps.apple.com/in/app/kibitzz-scan-chess-scoresheet/id6817059397"
              target="_blank"
              rel="noopener noreferrer"
              style={{display:'inline-flex',alignItems:'center',gap:8,background:'#fff',color:'#0E1A24',fontFamily:heading,fontWeight:700,fontSize:14,padding:'10px 14px',borderRadius:10,textDecoration:'none',whiteSpace:'nowrap'}}
            >
              <span style={{fontSize:18,lineHeight:1}}>&#xF8FF;</span>
              <span>App Store</span>
            </a>
            <a
              href="https://play.google.com/store/apps/details?id=com.chesslens.chess_scan&hl=en"
              target="_blank"
              rel="noopener noreferrer"
              style={{display:'inline-flex',alignItems:'center',gap:8,background:'#fff',color:'#0E1A24',fontFamily:heading,fontWeight:700,fontSize:14,padding:'10px 14px',borderRadius:10,textDecoration:'none',whiteSpace:'nowrap'}}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3.61 1.814A1.82 1.82 0 003 3.293v17.414a1.82 1.82 0 00.61 1.479l.078.066 9.767-9.767v-.23L3.688 1.749l-.078.065z" fill="#4285F4"/><path d="M16.711 15.74l-3.256-3.255v-.23l3.256-3.256.073.042 3.86 2.193c1.102.626 1.102 1.65 0 2.276l-3.86 2.193-.073.037z" fill="#FBBC04"/><path d="M16.784 15.703L13.455 12.37 3.61 22.186c.363.385.964.432 1.636.048l11.538-6.531z" fill="#EA4335"/><path d="M16.784 8.999L5.246 2.466C4.574 2.082 3.973 2.13 3.61 2.514L13.455 12.37l3.329-3.371z" fill="#34A853"/></svg>
              <span>Google Play</span>
            </a>
          </div>
        </div>
      </figure>
    );
  }
  if (item.image) {
    return (
      <figure style={{margin:'26px 0'}}>
        <img
          src={item.image}
          alt={item.alt || ''}
          loading="lazy"
          style={item.phone ? {
            width:'100%',
            maxWidth:320,
            margin:'0 auto',
            borderRadius:24,
            border:'1px solid #E4E8E7',
            boxShadow:'0 12px 32px rgba(14,26,36,0.10)',
            display:'block',
          } : {
            width:'100%',
            maxHeight:420,
            objectFit:'cover',
            borderRadius:16,
            border:'1px solid #E4E8E7',
            display:'block',
          }}
        />
        {item.caption && (
          <figcaption style={{fontSize:14,color:'#6B7B84',lineHeight:1.5,marginTop:10,textAlign:'center'}}>
            {item.caption}
          </figcaption>
        )}
      </figure>
    );
  }
  if (item.board) {
    return (
      <figure style={{margin:'28px 0',background:'#F8FAFA',border:'1px solid #E4E8E7',borderRadius:18,padding:'22px 20px'}}>
        <div style={{maxWidth:380,margin:'0 auto'}}>
          <ChessBoard
            fen={item.board.fen}
            from={item.board.from}
            to={item.board.to}
            flipped={item.board.flipped}
            spot={item.board.spot}
          />
        </div>
        {item.board.caption && (
          <figcaption style={{fontSize:14,color:'#6B7B84',lineHeight:1.55,marginTop:14,textAlign:'center'}}>
            {item.board.caption}
          </figcaption>
        )}
      </figure>
    );
  }
  if (item.matchup) {
    const { white, black, result, event } = item.matchup;
    const card = (player, side) => (
      <div style={{flex:'1 1 220px',display:'flex',alignItems:'center',gap:14,background:'#fff',border:'1px solid #E4E8E7',borderRadius:14,padding:14}}>
        <img
          src={player.image}
          alt={player.name}
          style={{width:64,height:64,borderRadius:12,objectFit:'cover',objectPosition:'top',flexShrink:0,border:'1px solid #E4E8E7'}}
        />
        <div style={{minWidth:0}}>
          <div style={{fontFamily:heading,fontWeight:700,fontSize:11,letterSpacing:'.08em',textTransform:'uppercase',color:side === 'White' ? '#1B7274' : '#0E1A24',marginBottom:3}}>
            {side === 'White' ? '♔ White' : '♚ Black'}
          </div>
          <div style={{fontFamily:heading,fontWeight:800,fontSize:16,color:'#0E1A24',lineHeight:1.25}}>{player.name}</div>
          {player.meta && <div style={{fontSize:13,color:'#6B7B84',marginTop:2}}>{player.meta}</div>}
        </div>
      </div>
    );
    return (
      <div style={{margin:'24px 0',background:'#E8F5F5',border:'1px solid #C9E4E4',borderRadius:18,padding:16}}>
        {event && (
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',flexWrap:'wrap',gap:8,marginBottom:12,padding:'0 4px'}}>
            <span style={{fontFamily:heading,fontWeight:700,fontSize:12,letterSpacing:'.08em',textTransform:'uppercase',color:'#1B7274'}}>{event}</span>
            {result && <span style={{fontFamily:heading,fontWeight:800,fontSize:13,color:'#0E1A24',background:'#fff',padding:'3px 10px',borderRadius:999,border:'1px solid #C9E4E4'}}>{result}</span>}
          </div>
        )}
        <div style={{display:'flex',flexWrap:'wrap',gap:12}}>
          {card(white, 'White')}
          {card(black, 'Black')}
        </div>
      </div>
    );
  }
  return null;
}

export default function BlogPost() {
  const { slug } = useParams();
  const article = getArticle(slug);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (article) {
      document.title = article.metaTitle || article.title;
      const meta = document.querySelector('meta[name="description"]');
      if (meta && article.description) meta.setAttribute('content', article.description);
    }
  }, [slug, article]);

  if (!article) {
    return (
      <>
        <Navbar />
        <main style={{maxWidth:720,margin:'0 auto',padding:'96px 32px 140px',textAlign:'center'}}>
          <meta name="robots" content="noindex" />
          <h1 style={{fontFamily:heading,fontWeight:800,fontSize:40,marginBottom:16}}>Article not found</h1>
          <p style={p}>We could not find that article. <Link to="/blog" style={{color:'#1B7274',fontWeight:600}}>Browse the blog</Link>.</p>
        </main>
        <Footer />
      </>
    );
  }

  const related = article.related.map(getArticle).filter(Boolean);

  return (
    <>
      <Navbar />
      <main style={{maxWidth:780,margin:'0 auto',padding:'48px 32px 110px'}}>
        <nav aria-label="Breadcrumb" style={{fontSize:15,color:'#6B7B84',marginBottom:26}}>
          <Link to="/" style={{color:'#6B7B84'}}>Home</Link>{' / '}
          <Link to="/blog" style={{color:'#6B7B84'}}>Blog</Link>{' / '}
          <span>{article.title}</span>
        </nav>

        <article>
          {article.category && (
            <div style={{marginBottom:12}}>
              <span style={{fontFamily:heading,fontWeight:700,fontSize:12,letterSpacing:'.08em',textTransform:'uppercase',color:'#1B7274',background:'#E8F5F5',padding:'4px 12px',borderRadius:999}}>
                {article.category}
              </span>
            </div>
          )}
          <h1 style={{fontFamily:heading,fontWeight:800,fontSize:'clamp(32px,5vw,48px)',letterSpacing:'-.03em',lineHeight:1.1,marginBottom:14}}>{article.title}</h1>
          <p style={{fontSize:15,color:'#6B7B84',marginBottom:26}}>
            By the Kibitzz team &middot; <time dateTime={article.published}>{formatDate(article.published)}</time>
            {article.updated && article.updated !== article.published && (
              <> &middot; Updated <time dateTime={article.updated}>{formatDate(article.updated)}</time></>
            )}
            {' \u00b7 '}{readingMinutes(article)} min read
          </p>

          {article.image && (
            <div style={{marginBottom:32,borderRadius:20,overflow:'hidden',border:'1px solid #E4E8E7',aspectRatio:'16 / 9',background:'#F4F6F5'}}>
              <img
                src={article.image}
                alt={article.imageAlt || article.title}
                style={{width:'100%',height:'100%',objectFit:'cover',display:'block'}}
              />
            </div>
          )}

          <div style={{background:'#E8F5F5',border:'1px solid #C9E4E4',borderRadius:16,padding:'20px 24px',marginBottom:36}}>
            <div style={{fontFamily:heading,fontWeight:700,fontSize:13,letterSpacing:'.14em',textTransform:'uppercase',color:'#1B7274',marginBottom:8}}>{article.summaryLabel || 'At a glance'}</div>
            <p style={{...p,marginBottom:0,color:'#0E1A24'}}>{article.answer}</p>
          </div>

          {article.sections.map((s) => (
            <section key={s.h}>
              <h2 style={{fontFamily:heading,fontWeight:800,fontSize:'clamp(24px,3.4vw,30px)',letterSpacing:'-.02em',lineHeight:1.2,color:'#1B7274',marginTop:44,marginBottom:16}}>{s.h}</h2>
              {s.body.map((item, i) => <Block key={i} item={item} />)}
            </section>
          ))}
        </article>

        {/* CTA box (Demo + Google Play buttons) hidden until the /demo page is ready. Restore by removing this comment wrapper.
        <div style={{marginTop:56,background:'#0E1A24',color:'#fff',borderRadius:24,padding:'34px 30px'}}>
          <div style={{fontFamily:heading,fontWeight:800,fontSize:24,letterSpacing:'-.02em',marginBottom:8}}>Scan a scoresheet with Kibitzz</div>
          <p style={{fontSize:17,color:'#AEBCC4',lineHeight:1.6,marginBottom:22}}>Photograph a handwritten chess scoresheet and get a playable, engine-checked game with a plain-English summary of the critical moments.</p>
          <div style={{display:'flex',gap:14,flexWrap:'wrap'}}>
            <Link to="/demo" style={{background:'#fff',color:'#0E1A24',fontFamily:heading,fontWeight:700,fontSize:16,padding:'13px 24px',borderRadius:12,textDecoration:'none'}}>See the demo</Link>
            <a href="https://play.google.com/store/apps/details?id=com.chesslens.chess_scan&hl=en" target="_blank" rel="noopener noreferrer" style={{border:'1px solid rgba(255,255,255,.3)',color:'#fff',fontFamily:heading,fontWeight:700,fontSize:16,padding:'13px 24px',borderRadius:12,textDecoration:'none'}}>Get it on Google Play</a>
          </div>
        </div>
        */}

        <h2 style={{fontFamily:heading,fontWeight:800,fontSize:26,letterSpacing:'-.02em',marginTop:56,marginBottom:20}}>Keep reading</h2>
        <ul style={{listStyle:'none',padding:0,display:'grid',gap:14}}>
          {related.map((r) => (
            <li key={r.slug}>
              <Link to={'/blog/' + r.slug} style={{display:'flex',gap:16,alignItems:'center',background:'#fff',border:'1px solid #E4E8E7',borderRadius:16,padding:'14px 18px',textDecoration:'none'}}>
                {r.image && (
                  <img
                    src={r.image}
                    alt={r.imageAlt || r.title}
                    loading="lazy"
                    style={{width:84,height:56,objectFit:'cover',borderRadius:10,flexShrink:0}}
                  />
                )}
                <div>
                  <div style={{fontFamily:heading,fontWeight:700,fontSize:18,color:'#0E1A24',marginBottom:3}}>{r.title}</div>
                  <div style={{fontSize:14,color:'#6B7B84',lineHeight:1.45}}>{formatDate(r.published)} &middot; {r.blurb}</div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </main>
      <GetTheApp />
      <Footer />
    </>
  );
}
