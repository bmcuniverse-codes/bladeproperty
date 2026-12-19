"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import Header from "@/components/Header";
import PropertyCard from "@/components/PropertyCard";
import { locations, properties } from "@/lib/properties";

export default function Home() {
  const [query, setQuery] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [mode, setMode] = useState("rent");
  const [audience, setAudience] = useState("all");
  const [saved, setSaved] = useState<number[]>([]);
  const suggestions = useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q) return locations.slice(0, 5);
    return locations.filter(x => x.toLowerCase().includes(q)).slice(0, 6);
  }, [query]);
  const featured = properties.slice(0, 3);
  const toggleSave = (id: number) => setSaved(s => s.includes(id) ? s.filter(x => x !== id) : [...s, id]);
  const searchUrl = `/properties?mode=${mode}&audience=${audience}&location=${encodeURIComponent(query)}`;
  return <>
    <Header />
    <main>
      <section className="hero">
        <div className="hero-shade"></div>
        <div className="hero-content">
          <div className="eyebrow light-eyebrow"><span></span> FIND YOUR PLACE</div>
          <h1>A place to begin.<br/><em>A place to belong.</em></h1>
          <p className="hero-copy">Discover thoughtfully managed homes, apartments and student living spaces across the United States.</p>
          <div className="search-panel">
            <div className="search-tabs">
              <button className={mode === "rent" ? "active" : ""} onClick={() => setMode("rent")}>Rent a home</button>
              <button className={mode === "buy" ? "active" : ""} onClick={() => setMode("buy")}>Buy a home</button>
            </div>
            <div className="search-fields">
              <div className="location-field">
                <label>LOCATION</label>
                <div className="input-line"><span>⌖</span><input value={query} onChange={e => {setQuery(e.target.value); setShowSuggestions(true);}} onFocus={() => setShowSuggestions(true)} placeholder="City, neighbourhood or ZIP code" onKeyDown={e => {if(e.key === "Enter") window.location.href = searchUrl;}} /></div>
                {showSuggestions && <div className="suggestions">{suggestions.length ? suggestions.map(s => <button key={s} onClick={() => {setQuery(s);setShowSuggestions(false);}}><span>⌖</span>{s}</button>) : <div className="no-suggestions">No matching demo locations. You can still search this term.</div>}</div>}
              </div>
              <div className="audience-field"><label>LOOKING FOR</label><select value={audience} onChange={e => setAudience(e.target.value)}><option value="all">All homes</option><option value="student">Student housing</option><option value="general">General accommodation</option></select></div>
              <Link href={searchUrl} className="button button-accent search-button">Search homes <span>↗</span></Link>
            </div>
          </div>
          <div className="hero-note">⌖ Carefully managed properties · Clear availability · Helpful people</div>
        </div>
        <div className="hero-side-note">LIVE WELL. FEEL AT HOME.</div>
      </section>

      <section className="intro-section section-wrap">
        <div><div className="eyebrow"><span></span> MORE THAN AN ADDRESS</div><h2>Find the space<br/>for your <em>next chapter.</em></h2></div>
        <div className="intro-right"><p>Whether you're heading to campus, moving across town or looking for a place to put down roots, finding your next home should feel simple.</p><Link href="/properties" className="text-link">Explore all properties ↗</Link></div>
      </section>

      <section className="featured-section section-wrap">
        <div className="section-heading"><div><div className="eyebrow"><span></span> HANDPICKED FOR YOU</div><h2>Places worth <em>seeing.</em></h2></div><Link href="/properties" className="outline-button">View all properties ↗</Link></div>
        <div className="property-grid">{featured.map(p => <PropertyCard key={p.id} property={p} saved={saved.includes(p.id)} onSave={toggleSave}/>)}</div>
      </section>

      <section className="audience-section">
        <div className="audience-card student-card"><div className="audience-overlay"></div><div className="audience-copy"><div className="eyebrow light-eyebrow"><span></span> YOUR CAMPUS CHAPTER</div><h2>Student living,<br/><em>made simpler.</em></h2><p>Explore private rooms, shared apartments and spaces designed around student life.</p><Link href="/properties?audience=student" className="button button-white">Explore student homes ↗</Link></div></div>
        <div className="audience-card home-card"><div className="audience-overlay"></div><div className="audience-copy"><div className="eyebrow light-eyebrow"><span></span> ROOM TO GROW</div><h2>Find a home<br/><em>that feels right.</em></h2><p>Discover comfortable homes and apartments for every stage of life.</p><Link href="/properties?audience=general" className="button button-white">Explore homes ↗</Link></div></div>
      </section>

      <section className="promise-section section-wrap" id="about">
        <div className="promise-heading"><div className="eyebrow"><span></span> THE PROPERTYHUB DIFFERENCE</div><h2>A better way<br/>to feel <em>at home.</em></h2></div>
        <div className="promise-items"><div><span className="promise-icon">⌖</span><h3>Find with confidence</h3><p>Explore clear property details, helpful filters and location information in one place.</p></div><div><span className="promise-icon">◷</span><h3>Know what's available</h3><p>See availability information and contact the property team about your preferred dates.</p></div><div><span className="promise-icon">♡</span><h3>People who care</h3><p>Our property management team is here to help you take the next step.</p></div></div>
      </section>
    </main>
    <footer className="footer"><div className="footer-main"><Link href="/" className="brand brand-footer"><span className="brand-mark">P</span><span>property<span className="brand-light">hub</span></span></Link><p>Find a place to begin. Find a place to belong.</p><a href="mailto:hello@propertyhub.example">hello@propertyhub.example</a></div><div className="footer-bottom"><span>© 2026 PropertyHub. Demo brand — replace before launch.</span><span>Privacy · Terms · Fair Housing</span></div></footer>
  </>;
}
