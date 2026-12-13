import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { articles, categories, formatDate, readingMinutes } from '../content/blog';

const heading = "'Plus Jakarta Sans',sans-serif";

export default function Blog() {
  const [activeCategory, setActiveCategory] = useState('All');

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = 'Kibitzz Blog — Chess Guides, Analysis and World Championship Updates';
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute('content', 'Guides, ideas and updates from Kibitzz for chess players and coaches: scoresheets, game analysis, chess OCR and World Chess Championship 2026 coverage.');
  }, []);

  const visible = activeCategory === 'All'
    ? articles
    : articles.filter((a) => a.category === activeCategory);

  return (
    <>
      <Navbar />
      <main style={{maxWidth:920,margin:'0 auto',padding:'64px 24px 110px'}}>
        <div style={{fontFamily:heading,fontWeight:700,fontSize:14,letterSpacing:'.16em',textTransform:'uppercase',color:'#1B7274',marginBottom:14}}>Scan &middot; Review &middot; Improve</div>
        <h1 style={{fontFamily:heading,fontWeight:800,fontSize:'clamp(34px,5vw,52px)',letterSpacing:'-.03em',lineHeight:1.08,marginBottom:16}}>
          The Kibitzz Blog
        </h1>
        <p style={{fontSize:20,color:'#6B7B84',lineHeight:1.6,marginBottom:32,maxWidth:680}}>
          Guides, ideas and updates for chess players and coaches.
        </p>

        <div style={{display:'flex',flexWrap:'wrap',gap:8,marginBottom:40}} role="tablist" aria-label="Filter articles by topic">
          {categories.map((cat) => {
            const active = cat === activeCategory;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveCategory(cat)}
                style={{
                  fontFamily:heading,
                  fontWeight:700,
                  fontSize:14,
                  padding:'8px 16px',
                  borderRadius:999,
                  border: active ? '1px solid #1B7274' : '1px solid #E4E8E7',
                  background: active ? '#1B7274' : '#fff',
                  color: active ? '#fff' : '#33454F',
                  cursor:'pointer',
                }}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <ul style={{listStyle:'none',padding:0,margin:0,display:'grid',gap:24}}>
          {visible.map((a) => (
            <li key={a.slug}>
              <Link
                to={'/blog/' + a.slug}
                className="blog-row"
                style={{
                  display:'flex',
                  flexWrap:'wrap',
                  gap:24,
                  alignItems:'center',
                  background:'#fff',
                  border:'1px solid #E4E8E7',
                  borderRadius:20,
                  padding:20,
                  textDecoration:'none',
                  color:'inherit',
                }}
              >
                {a.image && (
                  <div style={{flex:'1 1 240px',maxWidth:300,aspectRatio:'16 / 10',borderRadius:14,overflow:'hidden',background:'#F4F6F5'}}>
                    <img
                      src={a.image}
                      alt={a.imageAlt || a.title}
                      loading="lazy"
                      style={{width:'100%',height:'100%',objectFit:'cover',display:'block'}}
                    />
                  </div>
                )}
                <div style={{flex:'2 1 320px',minWidth:0}}>
                  <div style={{display:'flex',flexWrap:'wrap',alignItems:'center',gap:10,fontSize:13,color:'#6B7B84',marginBottom:10}}>
                    <span style={{fontFamily:heading,fontWeight:700,fontSize:12,letterSpacing:'.06em',textTransform:'uppercase',color:'#1B7274',background:'#E8F5F5',padding:'3px 10px',borderRadius:999}}>
                      {a.category}
                    </span>
                    <time dateTime={a.published}>{formatDate(a.published)}</time>
                    <span>&middot; {readingMinutes(a)} min read</span>
                  </div>
                  <h2 className="blog-row-title" style={{fontFamily:heading,fontWeight:800,fontSize:'clamp(20px,2.8vw,26px)',letterSpacing:'-.02em',lineHeight:1.22,color:'#0E1A24',marginBottom:8}}>{a.title}</h2>
                  <p style={{fontSize:16,color:'#6B7B84',lineHeight:1.6,marginBottom:14}}>{a.blurb}</p>
                  <span style={{fontFamily:heading,fontWeight:700,fontSize:14,color:'#1B7274'}}>Read the article &rarr;</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>

        {/* Demo CTA hidden until the /demo page is ready. Restore by removing this comment wrapper.
        <div style={{marginTop:56,background:'#0E1A24',color:'#fff',borderRadius:24,padding:'36px 32px',display:'flex',flexWrap:'wrap',gap:20,alignItems:'center',justifyContent:'space-between'}}>
          <div style={{maxWidth:520}}>
            <div style={{fontFamily:heading,fontWeight:800,fontSize:24,letterSpacing:'-.02em',marginBottom:8}}>See it on a real game</div>
            <div style={{fontSize:17,color:'#AEBCC4',lineHeight:1.6}}>Watch how Kibitzz turns a handwritten scoresheet into an engine-checked game.</div>
          </div>
          <Link to="/demo" style={{background:'#fff',color:'#0E1A24',fontFamily:heading,fontWeight:700,fontSize:16,padding:'14px 26px',borderRadius:12,textDecoration:'none'}}>View the demo</Link>
        </div>
        */}
      </main>
      <Footer />
    </>
  );
}
