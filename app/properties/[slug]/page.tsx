import Link from "next/link";
import Header from "@/components/Header";
import { properties } from "@/lib/properties";
import { notFound } from "next/navigation";

export function generateStaticParams() { return properties.map(p => ({ slug: p.slug })); }

export default function PropertyDetails({ params }: { params: { slug: string } }) {
  const property = properties.find(p => p.slug === params.slug);
  if (!property) notFound();
  const isSale = property.listingType === "buy";
  return <><Header/><main className="detail-page">
    <div className="detail-breadcrumb"><Link href="/">Home</Link> / <Link href="/properties">Properties</Link> / {property.name}</div>
    <div className="detail-heading"><div><div className="eyebrow"><span></span> {property.category === "student" ? "STUDENT LIVING" : "RESIDENTIAL PROPERTY"}</div><h1>{property.name}</h1><p>⌖ {property.address}, {property.city}, {property.state} {property.zip}</p></div><div className="detail-price"><strong>${property.price.toLocaleString("en-US")}</strong><span>{isSale ? "Purchase price" : "per month"}</span></div></div>
    <div className="detail-gallery"><img src={property.image} alt={property.name}/><div className="gallery-side"><img src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=800&q=80" alt="Living room"/><img src="https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=800&q=80" alt="Interior"/></div></div>
    <div className="detail-columns"><section className="detail-main"><div className="detail-stats"><div><strong>{property.beds === 0 ? "Studio" : property.beds}</strong><span>Bedrooms</span></div><div><strong>{property.baths}</strong><span>Bathrooms</span></div><div><strong>{property.sqft.toLocaleString()}</strong><span>Square feet</span></div><div><strong>{property.type}</strong><span>Property type</span></div></div><h2>About this property</h2><p className="detail-description">{property.description}</p><h2>Features & amenities</h2><div className="amenity-list">{property.amenities.map(a=><span key={a}>✓ {a}</span>)}</div><h2>Location</h2><div className="map-placeholder"><span>⌖</span><strong>{property.city}, {property.state}</strong><small>Map integration can be connected using a Google Maps API key.</small></div></section>
    <aside className="availability-card"><div className="availability-status"><span className="status-dot"></span>{property.available}</div><h3>{isSale ? "Interested in this property?" : "Check availability"}</h3><p>{property.unitsAvailable} {property.unitsAvailable === 1 ? "unit" : "units"} currently listed as available.</p><label>{isSale ? "Preferred contact date" : "Desired move-in date"}</label><input type="date" id="moveDate" /><label>Bedrooms needed</label><select defaultValue={String(property.beds)}><option value="0">Studio</option><option value="1">1 bedroom</option><option value="2">2 bedrooms</option><option value="3">3 bedrooms</option><option value="4">4 bedrooms</option></select><a className="button button-accent full-button" href={`mailto:leasing@propertyhub.example?subject=${encodeURIComponent((isSale ? "Purchase enquiry: " : "Availability enquiry: ") + property.name)}&body=${encodeURIComponent("Hello PropertyHub team,\n\nI am interested in " + property.name + " at " + property.address + ", " + property.city + ". Please contact me with more information.\n\nThank you.")}`}>{isSale ? "Enquire about this home" : "Request availability"} ↗</a><small className="privacy-note">This demo sends an email enquiry. No application or reservation is confirmed.</small></aside></div>
  </main><footer className="footer"><div className="footer-bottom"><span>© 2026 PropertyHub. Demo brand — replace before launch.</span><span>Privacy · Terms · Fair Housing</span></div></footer></>;
}
