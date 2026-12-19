"use client";
import Link from "next/link";
import { useState } from "react";

export default function Header() {
  const [open, setOpen] = useState(false);
  return <header className="header">
    <div className="nav-wrap">
      <Link href="/" className="brand"><span className="brand-mark">P</span><span>property<span className="brand-light">hub</span></span></Link>
      <button className="mobile-toggle" onClick={() => setOpen(!open)} aria-label="Toggle menu">☰</button>
      <nav className={open ? "nav nav-open" : "nav"}>
        <Link href="/properties?mode=rent">Rent</Link>
        <Link href="/properties?mode=buy">Buy</Link>
        <Link href="/properties?audience=student">Student housing</Link>
        <a href="#about">About us</a>
      </nav>
      <div className="nav-actions"><Link href="/properties" className="nav-link">Explore homes</Link><a className="button button-dark button-small" href="mailto:hello@propertyhub.example">Contact us</a></div>
    </div>
  </header>;
}
