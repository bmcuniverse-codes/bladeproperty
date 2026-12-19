"use client";
import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Header from "@/components/Header";
import PropertyCard from "@/components/PropertyCard";
import { locations, properties } from "@/lib/properties";

function ListingsContent() {
  const params = useSearchParams();
  const [mode, setMode] = useState(params.get("mode") || "all");
  const [audience, setAudience] = useState(params.get("audience") || "all");
  const [location, setLocation] = useState(params.get("location") || "");
  const [beds, setBeds] = useState("any");
  const [baths, setBaths] = useState("any");
  const [maxPrice, setMaxPrice] = useState("any");
  const [type, setType] = useState("any");
  const [available, setAvailable] = useState(false);
  const [sort, setSort] = useState("recommended");
  const [saved, setSaved] = useState<number[]>([]);
  const filtered = useMemo(() => {
    let list = properties.filter(p => {
      const loc = location.toLowerCase().trim();
      const locationMatch = !loc || `${p.city} ${p.state} ${p.zip} ${p.address} ${p.name}`.toLowerCase().includes(loc) || locations.some(l => l.toLowerCase() === loc && `${p.city}, ${p.state}`.toLowerCase() === l.toLowerCase());
      return (mode === "all" || p.listingType === mode) &&
        (audience === "all" || p.category === audience) &&
        locationMatch &&
        (beds === "any" || (beds === "4+" ? p.beds >= 4 : p.beds >= Number(beds))) &&
        (baths === "any" || p.baths >= Number(baths)) &&
        (maxPrice === "any" || p.price <= Number(maxPrice)) &&
        (type === "any" || p.type === type) &&
        (!available || p.available === "Available now");
    });
    if (sort === "low") list = [...list].sort((a,b) => a.price-b.price);
    if (sort === "high") list = [...list].sort((a,b) => b.price-a.price);
    if (sort === "new") list = [...list].reverse();
    return list;
  }, [mode,audience,location,beds,baths,maxPrice,type,available,sort]);
  const toggleSave = (id: number) => setSaved(s => s.includes(id) ? s.filter(x => x !== id) : [...s,id]);
  return <><Header/><main className="listing-page">
    <div className="listing-top"><div className="eyebrow"><span></span> FIND YOUR NEXT PLACE</div><h1>Explore <em>properties.</em></h1><p>Search homes, apartments and student accommodation managed with care.</p></div>
    <div className="listing-layout">
      <aside className="filters">
        <div className="filter-title"><h3>Filters</h3><button onClick={() => {setMode("all");setAudience("all");setLocation("");setBeds("any");setBaths("any");setMaxPrice("any");setType("any");setAvailable(false);}}>Reset all</button></div>
        <label className="filter-label">I WANT TO</label><div className="segmented"><button className={mode==="rent"?"selected":""} onClick={()=>setMode("rent")}>Rent</button><button className={mode==="buy"?"selected":""} onClick={()=>setMode("buy")}>Buy</button><button className={mode==="all"?"selected":""} onClick={()=>setMode("all")}>All</button></div>
        <label className="filter-label">ACCOMMODATION</label><select value={audience} onChange={e=>setAudience(e.target.value)}><option value="all">All accommodation</option><option value="student">Student housing</option><option value="general">General housing</option></select>
        <label className="filter-label">LOCATION</label><input value={location} onChange={e=>setLocation(e.target.value)} placeholder="City, state or ZIP"/>
        <label className="filter-label">BEDROOMS</label><select value={beds} onChange={e=>setBeds(e.target.value)}><option value="any">Any bedrooms</option><option value="0">Studio or more</option><option value="1">1+ bedrooms</option><option value="2">2+ bedrooms</option><option value="3">3+ bedrooms</option><option value="4+">4+ bedrooms</option></select>
        <label className="filter-label">BATHROOMS</label><select value={baths} onChange={e=>setBaths(e.target.value)}><option value="any">Any bathrooms</option><option value="1">1+ bathrooms</option><option value="2">2+ bathrooms</option><option value="3">3+ bathrooms</option></select>
        <label className="filter-label">MAXIMUM PRICE</label><select value={maxPrice} onChange={e=>setMaxPrice(e.target.value)}><option value="any">No maximum</option><option value="1000">$1,000</option><option value="1500">$1,500</option><option value="2000">$2,000</option><option value="350000">$350,000</option><option value="450000">$450,000</option><option value="500000">$500,000</option></select>
        <label className="filter-label">PROPERTY TYPE</label><select value={type} onChange={e=>setType(e.target.value)}><option value="any">All property types</option>{Array.from(new Set(properties.map(p=>p.type))).map(t=><option key={t}>{t}</option>)}</select>
        <label className="check-row"><input type="checkbox" checked={available} onChange={e=>setAvailable(e.target.checked)}/> Available now</label>
      </aside>
      <section className="results">
        <div className="results-toolbar"><div><strong>{filtered.length} properties</strong><span> matching your search</span></div><label>Sort by <select value={sort} onChange={e=>setSort(e.target.value)}><option value="recommended">Recommended</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option><option value="new">Newest first</option></select></label></div>
        {filtered.length ? <div className="property-grid listing-grid">{filtered.map(p=><PropertyCard key={p.id} property={p} saved={saved.includes(p.id)} onSave={toggleSave}/>)}</div> : <div className="empty-state"><span>⌕</span><h2>No properties found</h2><p>Try adjusting your filters or searching a nearby location.</p><button className="button button-dark" onClick={()=>{setMode("all");setAudience("all");setLocation("");setBeds("any");setBaths("any");setMaxPrice("any");setType("any");setAvailable(false);}}>Clear filters</button></div>}
      </section>
    </div>
  </main><footer className="footer"><div className="footer-bottom"><span>© 2026 PropertyHub. Demo brand — replace before launch.</span><span>Privacy · Terms · Fair Housing</span></div></footer></>;
}

export default function PropertiesPage() { return <Suspense fallback={<div className="loading">Loading properties…</div>}><ListingsContent/></Suspense>; }
