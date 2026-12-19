"use client";
import Link from "next/link";
import { Property } from "@/lib/properties";

export default function PropertyCard({ property, saved, onSave }: { property: Property; saved: boolean; onSave: (id: number) => void }) {
  const price = property.listingType === "buy" ? `$${property.price.toLocaleString("en-US")}` : `$${property.price.toLocaleString("en-US")}`;
  return <article className="property-card">
    <div className="card-image-wrap">
      <Link href={`/properties/${property.slug}`}><img className="card-image" src={property.image} alt={property.name} /></Link>
      {property.tag && <span className="image-tag">{property.tag}</span>}
      <button className={`save-button ${saved ? "saved" : ""}`} onClick={() => onSave(property.id)} aria-label={saved ? "Remove from saved" : "Save property"}>{saved ? "♥" : "♡"}</button>
    </div>
    <div className="card-body">
      <div className="card-kicker">{property.category === "student" ? "STUDENT LIVING" : "RESIDENTIAL"} <span>·</span> {property.type.toUpperCase()}</div>
      <Link href={`/properties/${property.slug}`} className="card-title">{property.name}</Link>
      <p className="card-address">{property.address}, {property.city}, {property.state}</p>
      <div className="card-specs"><span>▱ {property.beds === 0 ? "Studio" : `${property.beds} beds`}</span><span>◉ {property.baths} baths</span><span>□ {property.sqft.toLocaleString()} sqft</span></div>
      <div className="card-footer"><div><strong>{price}</strong><span className="price-period">{property.period === "month" ? " / month" : ""}</span></div><Link href={`/properties/${property.slug}`} className="text-link">View details ↗</Link></div>
    </div>
  </article>;
}
