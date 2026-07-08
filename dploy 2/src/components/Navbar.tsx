'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { Menu, X, BookOpen, FileText, Home, Info, ShieldCheck, Languages, Bell, Phone } from 'lucide-react';
import { useLanguage } from '@/components/LanguageContext';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const { lang, setLang, t } = useLanguage();

  const navLinks = [
    { href: '/', label: t('home'), icon: Home },
    { href: '/about', label: t('profile'), icon: Info },
    { href: '/exams', label: t('exams'), icon: FileText },
    { href: '/#announcements', label: t('announcements'), icon: Bell },
    { href: '/materials', label: t('materials'), icon: BookOpen },
    { href: '/#contact', label: t('contact_us'), icon: Phone },
  ];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
    {/* Backdrop to close menu on tap-outside for mobile */}
    {open && (
      <div
        className="fixed inset-0 z-30 md:hidden"
        onClick={() => setOpen(false)}
        aria-hidden="true"
      />
    )}
    <nav className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
      scrolled ? 'bg-white shadow-lg border-b' : 'bg-white/95 backdrop-blur-md shadow-sm'
    }`} style={{ borderColor: 'var(--border)' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16 md:h-18">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group flex-shrink-0">
            <div className="relative w-11 h-11 rounded-full overflow-hidden border-2 shadow-sm transition-transform group-hover:scale-105"
              style={{ borderColor: 'var(--primary)' }}>
              <Image src="/logo.jpg" alt="School Logo" fill className="object-cover" />
            </div>
            <div className="hidden sm:block">
              <p className="text-xs leading-tight font-bold" style={{ color: 'var(--primary)' }}>
                BT/Periyakallar
              </p>
              <p className="text-xs leading-tight font-semibold" style={{ color: 'var(--gold-dark)' }}>
                Central College
              </p>
            </div>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden lg:flex items-center gap-1">
            {navLinks.map(link => (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-150 ${
                  pathname === link.href
                    ? 'text-white shadow-sm'
                    : 'hover:bg-purple-50 text-gray-600 hover:text-purple-800'
                }`}
                style={pathname === link.href ? { background: 'var(--primary)' } : {}}
              >
                <link.icon size={14} />
                {link.label}
              </Link>
            ))}
            
            {/* Language Toggle */}
            <button
              onClick={() => setLang(lang === 'en' ? 'ta' : 'en')}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold ml-2 transition-all hover:bg-gray-100 text-gray-700 border"
            >
              <Languages size={14} />
              {lang === 'en' ? 'தமிழ்' : 'English'}
            </button>

            <Link
              href="/admin"
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold ml-2 transition-all text-white shadow-sm"
              style={{ background: 'linear-gradient(135deg, var(--gold-dark), var(--gold))' }}
            >
              <ShieldCheck size={14} />
              {t('admin')}
            </Link>
          </div>

          {/* Mobile toggle */}
          <div className="flex items-center gap-1 md:hidden">
            <button
              onClick={() => setLang(lang === 'en' ? 'ta' : 'en')}
              className="p-3 rounded-xl text-gray-600 transition-colors hover:bg-gray-100 active:scale-95"
              aria-label="Toggle language"
            >
              <Languages size={20} />
            </button>
            <button
              className="p-3 rounded-xl transition-all active:scale-95"
              style={{ color: 'var(--primary)' }}
              onClick={() => setOpen(!open)}
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
            >
              <span style={{ display: 'block', transition: 'transform 0.2s ease', transform: open ? 'rotate(90deg)' : 'rotate(0deg)' }}>
                {open ? <X size={22} /> : <Menu size={22} />}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile menu — smooth slide */}
        <div
          className="md:hidden border-t overflow-hidden"
          style={{
            borderColor: 'var(--border)',
            maxHeight: open ? '480px' : '0px',
            opacity: open ? 1 : 0,
            transition: 'max-height 0.32s cubic-bezier(0.22,1,0.36,1), opacity 0.22s ease',
          }}
          aria-hidden={!open}
        >
          <div className="py-3 pb-4">
            {navLinks.map(link => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium mb-1 transition-all active:opacity-80 ${
                  pathname === link.href ? 'text-white' : 'text-gray-700 hover:bg-purple-50 hover:text-purple-800'
                }`}
                style={pathname === link.href ? { background: 'var(--primary)' } : {}}
              >
                <link.icon size={16} />
                {link.label}
              </Link>
            ))}
            <Link
              href="/admin"
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-white active:opacity-80"
              style={{ background: 'linear-gradient(135deg, var(--gold-dark), var(--gold))' }}
            >
              <ShieldCheck size={16} />
              {t('admin')}
            </Link>
          </div>
        </div>
      </div>
    </nav>
    </>
  );
}
