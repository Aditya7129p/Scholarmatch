'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { GraduationCap, Menu, X } from 'lucide-react';

const links = [
  { href: '/', label: 'Home' },
  { href: '/quiz', label: 'Find my scholarships' },
  { href: '/scholarships', label: 'Browse schemes' },
  { href: '/updates', label: 'Live updates' },
  { href: '/about', label: 'About us' },
  { href: '/contact', label: 'Contact us' },
];

export default function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link href="/" className="brand" aria-label="ScholarMatch home">
          <span className="brand-mark"><GraduationCap size={20} /></span>
          <span>Scholar<span>Match</span></span>
        </Link>

        <nav className={`nav ${open ? 'open' : ''}`} aria-label="Main navigation">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`nav-link ${pathname === link.href ? 'active' : ''}`}
              onClick={() => setOpen(false)}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="header-actions">
          <Link href="/quiz" className="btn btn-primary btn-sm">Check eligibility</Link>
          <button
            className="menu-button"
            onClick={() => setOpen((value) => !value)}
            aria-label="Toggle navigation"
            aria-expanded={open}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>
    </header>
  );
}
