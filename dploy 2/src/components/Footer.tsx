'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Phone, Mail, MapPin, BookOpen, FileText, Info, ShieldCheck } from 'lucide-react';
import { useLanguage } from '@/components/LanguageContext';
import { store, SchoolProfile } from '@/lib/store';

export default function Footer() {
  const { lang, t } = useLanguage();
  const [profile, setProfile] = useState<SchoolProfile | null>(null);
  const year = new Date().getFullYear();

  useEffect(() => {
    const fetchProfile = async () => {
      const data = await store.getProfile();
      setProfile(data);
    };
    fetchProfile();
  }, []);

  return (
    <footer id="contact" className="text-white mt-16 w-full overflow-hidden" style={{ background: 'linear-gradient(135deg, var(--primary-dark) 0%, var(--primary) 100%)' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-white/40 shadow-lg flex-shrink-0">
                <Image src="/logo.jpg" alt="School Logo" width={56} height={56} className="object-cover" />
              </div>
              <div className="min-w-0">
                <p className="font-bold text-sm leading-tight truncate sm:whitespace-normal">BT/Periyakallar Central College</p>
                <p className="text-xs text-white/60 leading-tight mt-0.5 truncate sm:whitespace-normal">மட்/பெரியகல்லாறு மத்திய கல்லூரி</p>
              </div>
            </div>
            <p className="text-sm text-white/70 leading-relaxed max-w-sm">
              {lang === 'ta' ? 'ஊக்கம் தரும் உயர்வு - எமது பாடசாலையின் தாரக மந்திரம்.' : 'Nurturing excellence and character since our founding. "Excellence Through Dedication"'}
            </p>
          </div>

          {/* Quick links */}
          <div>
            <h3 className="font-bold text-white mb-6 text-sm uppercase tracking-wider" style={{ color: 'var(--gold-light)' }}>{t('quick_access')}</h3>
            <ul className="grid grid-cols-2 md:grid-cols-1 gap-3">
              {[
                { href: '/', label: t('home'), Icon: BookOpen },
                { href: '/materials', label: t('materials'), Icon: BookOpen },
                { href: '/exams', label: t('exams'), Icon: FileText },
                { href: '/about', label: t('profile'), Icon: Info },
                { href: '/admin', label: t('admin'), Icon: ShieldCheck },
              ].map(({ href, label, Icon }) => (
                <li key={href}>
                  <Link href={href} className="flex items-center gap-2 text-sm text-white/70 hover:text-white transition-colors py-1">
                    <Icon size={14} className="text-white/40" />
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="space-y-6">
            <h3 className="font-bold text-sm uppercase tracking-wider" style={{ color: 'var(--gold-light)' }}>{t('contact_us')}</h3>
            <ul className="space-y-4 text-sm text-white/80">
              <li className="flex items-start gap-3">
                <MapPin size={18} className="mt-0.5 flex-shrink-0 text-gold-light" />
                <span className="leading-relaxed break-words">{profile?.address || 'Periyakallar, Batticaloa District, Eastern Province, Sri Lanka'}</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone size={18} className="flex-shrink-0 text-gold-light" />
                <span className="font-medium">{profile?.phone || '+94 65 XXXXXXX'}</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail size={18} className="flex-shrink-0 text-gold-light" />
                <span className="font-medium break-all">{profile?.email || 'cperiyakallar@gmail.com'}</span>
              </li>
              <li className="pt-2">
                <a 
                  href={profile?.facebook || "https://www.facebook.com/share/1BMxtb7dcJ/"}
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-xl text-xs font-bold transition-all bg-white/10 hover:bg-white/20 text-white border border-white/20 hover:border-gold shadow-sm"
                >
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                  </svg>
                  {lang === 'ta' ? 'பேஸ்புக்கில் எங்களைப் பின்தொடரவும்' : 'Follow on Facebook'}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-white/40 font-medium tracking-wide">
          <p className="text-center sm:text-left uppercase">© {year} BT/Periyakallar Central College. {lang === 'ta' ? 'அனைத்து உரிமைகளும் பாதுகாக்கப்பட்டவை.' : 'All rights reserved.'}</p>
          <p className="uppercase">Developed for School Learning Portal</p>
        </div>
      </div>
    </footer>
  );
}
