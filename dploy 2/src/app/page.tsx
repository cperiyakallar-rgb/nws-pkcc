'use client';
import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { store, Announcement, SchoolEvent, SchoolProfile } from '@/lib/store';
import { BookOpen, FileText, Calendar, Bell, Star, Download, Users, Trophy, ArrowRight, ExternalLink } from 'lucide-react';

// Lightweight scroll-reveal hook using IntersectionObserver
function useScrollReveal() {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(el => {
          if (el.isIntersecting) {
            el.target.classList.add('revealed');
            observer.unobserve(el.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
    );
    document.querySelectorAll('.reveal, .reveal-left').forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, []);
}

function AnnouncementCard({ ann, compact = false }: { ann: Announcement; compact?: boolean }) {
  const catColors: Record<string, string> = {
    Event: 'badge-blue', Academic: 'badge-primary', Sports: 'badge-green', General: 'badge-gray',
  };

  if (compact) {
    return (
      <div className={`card animate-fadein ${ann.featured ? 'border-2' : ''} p-3.5 flex flex-col justify-between h-full`}
        style={ann.featured ? { borderColor: 'var(--gold)' } : {}}>
        <div>
          {ann.featured && (
            <div className="flex items-center gap-1 text-[10px] font-semibold mb-1.5" style={{ color: 'var(--gold-dark)' }}>
              <Star size={10} fill="currentColor" /> Featured
            </div>
          )}
          <div className="flex items-start justify-between gap-3 mb-1.5">
            <h3 className="font-bold text-sm leading-snug line-clamp-2" style={{ color: 'var(--primary)' }}>{ann.title}</h3>
            <span className={`badge ${catColors[ann.category] || 'badge-gray'} flex-shrink-0 text-[10px] px-2 py-0.5`}>{ann.category}</span>
          </div>
          
          <div className="flex gap-3 items-start mb-2">
            <p className="text-xs text-gray-500 leading-relaxed line-clamp-2 flex-grow">{ann.content}</p>
            {ann.image && (
              <div className="relative w-14 h-14 rounded-lg overflow-hidden border border-gray-100 flex-shrink-0">
                <Image src={ann.image} alt={ann.title} fill className="object-cover" />
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between mt-auto pt-2 border-t border-gray-100/60">
          <p className="text-[10px] text-gray-400">{new Date(ann.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
          {ann.fbUrl && (
            <a href={ann.fbUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-[11px] font-bold text-blue-600 hover:text-blue-800 transition-colors">
              <ExternalLink size={11} /> View Post
            </a>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={`card animate-fadein ${ann.featured ? 'border-2' : ''}`}
      style={ann.featured ? { borderColor: 'var(--gold)' } : {}}>
      {ann.featured && (
        <div className="flex items-center gap-1 text-xs font-semibold mb-2" style={{ color: 'var(--gold-dark)' }}>
          <Star size={12} fill="currentColor" /> Featured
        </div>
      )}
      <div className="flex items-start justify-between gap-3 mb-2">
        <h3 className="font-bold text-base leading-snug" style={{ color: 'var(--primary)' }}>{ann.title}</h3>
        <span className={`badge ${catColors[ann.category] || 'badge-gray'} flex-shrink-0`}>{ann.category}</span>
      </div>
      <p className="text-sm text-gray-600 leading-relaxed">{ann.content}</p>
      {ann.image && (
        <div className="relative w-full h-[320px] mt-3 rounded-xl overflow-hidden border">
          <Image src={ann.image} alt={ann.title} fill className="object-cover" />
        </div>
      )}
      <div className="flex items-center justify-between mt-3">
        <p className="text-xs text-gray-400">{new Date(ann.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
        {ann.fbUrl && (
          <a href={ann.fbUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-800 transition-colors">
            <ExternalLink size={12} /> View Post
          </a>
        )}
      </div>
    </div>
  );
}

function EventCard({ event, compact = false }: { event: SchoolEvent; compact?: boolean }) {
  const d = new Date(event.date);
  
  if (compact) {
    return (
      <div className="card animate-fadein p-3.5 flex flex-col justify-between h-full" style={{ background: 'var(--surface)' }}>
        <div>
          <div className="flex gap-3 items-start mb-2">
            {event.image ? (
              <div className="relative w-14 h-14 rounded-lg overflow-hidden border border-gray-100 flex-shrink-0">
                <Image src={event.image} alt={event.title} width={56} height={56} className="object-cover w-full h-full" />
              </div>
            ) : (
              <div className="flex-shrink-0 w-14 h-14 rounded-lg flex flex-col items-center justify-center text-white shadow-xs"
                style={{ background: 'linear-gradient(135deg, var(--primary), var(--primary-light))' }}>
                <span className="text-base font-black leading-none">{d.getDate()}</span>
                <span className="text-[10px] font-medium uppercase">{d.toLocaleString('en', { month: 'short' })}</span>
              </div>
            )}
            <div className="flex-1 min-w-0">
              <h4 className="font-bold text-sm leading-snug line-clamp-2" style={{ color: 'var(--primary)' }}>{event.title}</h4>
              <p className="text-xs text-gray-500 leading-relaxed line-clamp-2 mt-1">{event.description}</p>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between mt-auto pt-2 border-t border-gray-100/60">
          <p className="text-[10px] text-gray-400">{d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-4 p-4 rounded-2xl border transition-all hover:shadow-md font-sans" style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}>
      {event.image ? (
        <div className="flex-shrink-0 w-24 h-24 rounded-xl overflow-hidden border shadow-sm">
          <Image src={event.image} alt={event.title} width={96} height={96} className="object-cover w-full h-full" />
        </div>
      ) : (
        <div className="flex-shrink-0 w-14 h-14 rounded-xl flex flex-col items-center justify-center text-white shadow-sm"
          style={{ background: 'linear-gradient(135deg, var(--primary), var(--primary-light))' }}>
          <span className="text-lg font-black leading-none">{d.getDate()}</span>
          <span className="text-xs font-medium">{d.toLocaleString('en', { month: 'short' })}</span>
        </div>
      )}
      <div className="flex-1 min-w-0">
        <h4 className="font-bold text-base leading-snug" style={{ color: 'var(--primary)' }}>{event.title}</h4>
        <p className="text-xs text-gray-400 mt-0.5">{d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
        <p className="text-sm text-gray-600 mt-1.5 leading-relaxed">{event.description}</p>
      </div>
    </div>
  );
}

import { useLanguage } from '@/components/LanguageContext';

function splitDisplayName(value: string | undefined, fallback: string) {
  const normalized = value?.trim() || fallback;
  const [firstWord, ...rest] = normalized.split(/\s+/);
  return {
    firstWord,
    rest: rest.join(' '),
  };
}

export default function HomePage() {
  const { lang, setLang, t } = useLanguage();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [events, setEvents] = useState<SchoolEvent[]>([]);
  const [matCount, setMatCount] = useState(0);
  const [examCount, setExamCount] = useState(0);
  const [annCount, setAnnCount] = useState(0);
  const [profile, setProfile] = useState<SchoolProfile | null>(null);
  const [isAllAnnouncementsOpen, setIsAllAnnouncementsOpen] = useState(false);
  const [isAllEventsOpen, setIsAllEventsOpen] = useState(false);
  const englishName = splitDisplayName(profile?.name, 'BT/Periyakallar Central College');
  const tamilName = splitDisplayName(profile?.nameTamil, 'மட்/பெரியகல்லாறு மத்திய கல்லூரி');

  useEffect(() => {
    const fetchData = async () => {
      const [anns, evts, mats, exams, prof] = await Promise.all([
        store.getAnnouncements(),
        store.getEvents(),
        store.getMaterials(),
        store.getExams(),
        store.getProfile()
      ]);
      setAnnouncements(anns);
      setEvents(evts);
      setMatCount(mats.length);
      setExamCount(exams.length);
      setAnnCount(anns.length);
      setProfile(prof);
    };
    fetchData();
  }, []);

  useScrollReveal();

  return (
    <div className="min-h-screen flex flex-col page-enter">
      <Navbar />

      {/* Hero */}
      <section className="relative min-h-[92vh] flex items-center justify-center overflow-hidden pt-16">
        {/* Cover background */}
        <div className="absolute inset-0 z-0">
          <Image src="/cover.png" alt="School Banner" fill className="object-cover" priority />
          <div className="absolute inset-0" style={{ background: 'linear-gradient(135deg, rgba(91,19,67,0.88) 0%, rgba(123,28,94,0.80) 50%, rgba(155,42,120,0.70) 100%)' }} />
        </div>

        {/* Content */}
        <div className="relative z-10 text-center text-white px-4 max-w-4xl mx-auto">
          {/* Logo */}
          <div className="flex justify-center mb-6">
            <div className="w-28 h-28 rounded-full overflow-hidden border-4 border-white/30 shadow-2xl"
              style={{ boxShadow: '0 0 0 8px rgba(201,162,39,0.2), 0 20px 60px rgba(0,0,0,0.4)' }}>
              <Image src="/logo.jpg" alt="School Logo" width={112} height={112} className="object-cover" />
            </div>
          </div>
          <div className="animate-fadein">
            <p className="text-sm font-medium tracking-widest uppercase mb-2 opacity-80">{t('official_portal')}</p>
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black leading-tight mb-2">
              {lang === 'ta' ? tamilName.firstWord : englishName.firstWord}
            </h1>
            <h2 className="text-2xl md:text-3xl font-bold mb-1" style={{ color: 'var(--gold-light)' }}>
              {lang === 'ta' ? tamilName.rest : englishName.rest}
            </h2>
            <p className="text-lg opacity-80 font-medium mb-1">{lang === 'ta' ? (profile?.nameTamil || 'மட்/பெரியகல்லாறு மத்திய கல்லூரி') : (profile?.name || 'BT/Periyakallar Central College')}</p>
            <p className="text-sm opacity-60 mb-8">{profile ? profile.address : 'Batticaloa, Eastern Province, Sri Lanka'}</p>

            <div className="flex flex-wrap gap-3 justify-center">
              <Link href="/about" className="btn-outline" style={{ borderColor: 'rgba(255,255,255,0.6)', color: 'white' }}>
                <Users size={16} /> {t('profile')}
              </Link>
              <Link href="/exams" className="btn-gold">
                <FileText size={16} /> {t('exams')}
              </Link>
            </div>

            {/* Motto */}
            <div className="mt-8 inline-flex items-center gap-2 px-5 py-2 rounded-full text-sm font-semibold"
              style={{ background: 'rgba(201,162,39,0.2)', border: '1px solid rgba(201,162,39,0.4)', color: 'var(--gold-light)' }}>
              <Star size={14} fill="currentColor" />
              {lang === 'ta' ? 'ஊக்கம் தரும் உயர்வு' : 'Excellence Through Dedication'}
              <Star size={14} fill="currentColor" />
            </div>
          </div>
        </div>

        {/* Scroll hint */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce opacity-60">
          <div className="w-6 h-10 rounded-full border-2 border-white/40 flex items-start justify-center pt-2">
            <div className="w-1.5 h-3 rounded-full bg-white/60" />
          </div>
        </div>
      </section>

      {/* Stats bar */}
      <section className="py-6 text-white reveal" style={{ background: 'linear-gradient(90deg, var(--primary-dark), var(--primary))' }}>
        <div className="max-w-5xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          {[
            { value: profile?.studentCount || '700', label: t('students'), icon: Users },
            { value: profile?.staffCount || '40', label: t('staff_count'), icon: Users },
            { value: annCount, label: t('latest_announcements'), icon: Bell },
            { value: profile?.established || '1948', label: t('est_year'), icon: Trophy },
          ].map((s, i) => (
            <div key={i} className="flex flex-col items-center gap-1">
              <s.icon size={18} style={{ color: 'var(--gold-light)' }} />
              <p className="text-3xl font-black">{s.value}+</p>
              <p className="text-xs opacity-70">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Quick Access */}
      <section className="py-14 px-4 max-w-7xl mx-auto w-full">
        <h2 className="section-title text-center reveal">{t('quick_access')}</h2>
        <p className="section-subtitle text-center reveal reveal-delay-1">Everything you need, right at your fingertips</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {[
            {
              href: '/about',
              icon: Users,
              title: t('profile'),
              desc: 'Learn about our history, vision, mission, and the dedicated staff who guide our students.',
              color: '#0e7490',
            },
            {
              href: '/exams',
              icon: FileText,
              title: t('exams'),
              desc: 'Access past exam papers to practice and prepare for upcoming examinations.',
              color: 'var(--gold-dark)',
            },
            {
              href: '/materials',
              icon: BookOpen,
              title: t('materials'),
              desc: 'Access a wide range of study materials, notes, and resources for all grades and subjects.',
              color: 'var(--primary)',
            },
          ].map((card, idx) => (
            <Link href={card.href} key={card.href} className={`card-hover group reveal reveal-delay-${idx + 1}`}>
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4 shadow-md transition-transform group-hover:scale-110"
                style={{ background: card.color }}>
                <card.icon size={26} className="text-white" />
              </div>
              <h3 className="text-xl font-bold mb-2" style={{ color: card.color }}>{card.title}</h3>
              <p className="text-sm text-gray-600 leading-relaxed mb-4">{card.desc}</p>
              <div className="flex items-center justify-end">
                <span className="flex items-center gap-1 text-sm font-semibold transition-all group-hover:gap-2" style={{ color: card.color }}>
                  Explore <ArrowRight size={14} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Announcements */}
      <section 
        id="announcements" 
        className="py-14 px-4 reveal cursor-pointer group transition-all hover:bg-black/[0.015]" 
        style={{ background: 'var(--surface-2)' }}
        onClick={(e) => {
          if (!(e.target as HTMLElement).closest('a') && !(e.target as HTMLElement).closest('button')) {
            setIsAllAnnouncementsOpen(true);
          }
        }}
      >
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="section-title flex items-center gap-2"><Bell size={26} /> {t('latest_announcements')}</h2>
              <p className="section-subtitle mb-0 flex items-center gap-2">
                Stay updated with school news
                <span className="text-[10px] font-bold px-2 py-0.5 rounded text-white bg-primary animate-pulse opacity-75">Click to view all</span>
              </p>
            </div>
          </div>
          {announcements.length > 0 ? (
            <div className="flex flex-col gap-6">
              <div className="max-h-[350px] overflow-y-auto pr-1.5 custom-scrollbar">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {announcements.map(a => <AnnouncementCard key={a.id} ann={a} compact={true} />)}
                </div>
              </div>
              <div className="flex justify-center">
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsAllAnnouncementsOpen(true);
                  }}
                  className="btn-primary flex items-center gap-2"
                >
                  <Bell size={16} /> {t('view_all_announcements')}
                </button>
              </div>
            </div>
          ) : (
            <div className="text-center py-12 text-gray-400">No announcements yet.</div>
          )}
        </div>
      </section>

      {/* Events */}
      <section 
        className="py-14 px-4 max-w-7xl mx-auto w-full reveal cursor-pointer group transition-all hover:bg-black/[0.015] rounded-3xl"
        onClick={(e) => {
          if (!(e.target as HTMLElement).closest('a') && !(e.target as HTMLElement).closest('button')) {
            setIsAllEventsOpen(true);
          }
        }}
      >
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="section-title flex items-center gap-2"><Calendar size={26} /> {t('upcoming_events')}</h2>
            <p className="section-subtitle mb-0 flex items-center gap-2">
              Mark your calendars
              <span className="text-[10px] font-bold px-2 py-0.5 rounded text-white bg-primary animate-pulse opacity-75">Click to view all</span>
            </p>
          </div>
        </div>
        {events.length > 0 ? (
          <div className="flex flex-col gap-6">
            <div className="max-h-[350px] overflow-y-auto pr-1.5 custom-scrollbar">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {events.map(e => <EventCard key={e.id} event={e} compact={true} />)}
              </div>
            </div>
            <div className="flex justify-center">
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  setIsAllEventsOpen(true);
                }}
                className="btn-primary flex items-center gap-2"
              >
                <Calendar size={16} /> {t('view_all_events')}
              </button>
            </div>
          </div>
        ) : (
          <div className="text-center py-12 text-gray-400">No events yet.</div>
        )}
      </section>

      {/* CTA */}
      <section className="py-12 sm:py-16 text-center text-white mx-3 sm:mx-4 mb-8 rounded-3xl overflow-hidden relative reveal"
        style={{ background: 'linear-gradient(135deg, var(--primary-dark) 0%, var(--primary) 60%, var(--primary-light) 100%)' }}>
        <div className="relative z-10 max-w-2xl mx-auto px-4 sm:px-6">
          <Download size={36} className="mx-auto mb-4 opacity-80" style={{ color: 'var(--gold-light)' }} />
          <h2 className="text-2xl sm:text-3xl font-black mb-3">Ready to Download &amp; Learn?</h2>
          <p className="text-base opacity-80 mb-6">Access hundreds of study materials and past exam papers — completely free for all students.</p>
          <div className="flex gap-3 justify-center flex-wrap">
            <Link href="/materials" className="btn-gold">
              <BookOpen size={16} /> {t('materials')}
            </Link>
            <Link href="/exams" className="btn-outline" style={{ borderColor: 'rgba(255,255,255,0.5)', color: 'white' }}>
              <FileText size={16} /> {t('exams')}
            </Link>
          </div>
        </div>
      </section>

      {/* View All Announcements Modal */}
      {isAllAnnouncementsOpen && (
        <div className="modal-backdrop px-4" onClick={() => setIsAllAnnouncementsOpen(false)}>
          <div className="modal-box max-w-3xl w-full animate-modal" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6 pb-3 border-b" style={{ borderColor: 'var(--border)' }}>
              <h3 className="text-xl font-bold flex items-center gap-2" style={{ color: 'var(--primary)' }}>
                <Bell size={22} /> {t('latest_announcements')}
              </h3>
              <button 
                onClick={() => setIsAllAnnouncementsOpen(false)}
                className="text-gray-400 hover:text-gray-600 font-bold text-lg p-1 transition-colors"
                aria-label="Close modal"
              >
                ✕
              </button>
            </div>
            <div className="max-h-[65vh] overflow-y-auto pr-2 custom-scrollbar flex flex-col gap-5">
              {announcements.map(a => (
                <AnnouncementCard key={a.id} ann={a} compact={false} />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* View All Events Modal */}
      {isAllEventsOpen && (
        <div className="modal-backdrop px-4" onClick={() => setIsAllEventsOpen(false)}>
          <div className="modal-box max-w-3xl w-full animate-modal" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6 pb-3 border-b" style={{ borderColor: 'var(--border)' }}>
              <h3 className="text-xl font-bold flex items-center gap-2" style={{ color: 'var(--primary)' }}>
                <Calendar size={22} /> {t('upcoming_events')}
              </h3>
              <button 
                onClick={() => setIsAllEventsOpen(false)}
                className="text-gray-400 hover:text-gray-600 font-bold text-lg p-1 transition-colors"
                aria-label="Close modal"
              >
                ✕
              </button>
            </div>
            <div className="max-h-[65vh] overflow-y-auto pr-2 custom-scrollbar flex flex-col gap-5">
              {events.map(e => (
                <EventCard key={e.id} event={e} compact={false} />
              ))}
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
