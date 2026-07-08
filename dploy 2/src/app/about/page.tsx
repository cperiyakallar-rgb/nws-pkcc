'use client';
import React, { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { store, SchoolProfile } from '@/lib/store';
import { Info, Target, Compass, Phone, Mail, MapPin, Award, Users, BookOpen, MonitorPlay } from 'lucide-react';
import Image from 'next/image';
import { useLanguage } from '@/components/LanguageContext';

// Scroll-reveal hook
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
      { threshold: 0.08, rootMargin: '0px 0px -32px 0px' }
    );
    document.querySelectorAll('.reveal, .reveal-left').forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, []);
}

export default function AboutPage() {
  const { lang, t } = useLanguage();
  const [profile, setProfile] = useState<SchoolProfile | null>(null);

  useEffect(() => {
    const fetchProfile = async () => {
      const data = await store.getProfile();
      setProfile(data);
    };
    fetchProfile();
  }, []);

  useScrollReveal();

  if (!profile) return null;

  return (
    <div className="min-h-screen flex flex-col page-enter">
      <Navbar />
      
      <header className="page-hero mt-16 pb-20">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <Info size={48} className="mx-auto mb-4 opacity-80" style={{ color: 'var(--gold-light)' }} />
          <h1 className="text-3xl sm:text-4xl font-black mb-2">{t('profile')}</h1>
          <p className="text-lg opacity-80">{lang === 'ta' ? profile.nameTamil : profile.name}</p>
        </div>
      </header>

      <main className="flex-grow max-w-7xl mx-auto w-full px-4 -mt-12 mb-20">
        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-16">
          {[
            { label: t('est_year'), value: profile.established, icon: Award, color: 'var(--primary)' },
            { label: t('staff_count'), value: profile.staffCount + '+', icon: Users, color: 'var(--gold-dark)' },
            { label: t('students'), value: profile.studentCount + '+', icon: Users, color: '#0e7490' },
            { label: t('classes'), value: profile.classCount + '+', icon: BookOpen, color: '#15803d' },
          ].map((stat, i) => (
            <div key={i} className="card text-center flex flex-col items-center justify-center py-8">
              <stat.icon size={24} className="mb-2" style={{ color: stat.color }} />
              <p className="text-2xl font-black" style={{ color: 'var(--text)' }}>{stat.value}</p>
              <p className="text-xs font-bold uppercase tracking-wider text-gray-400">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Vision & Mission */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
          <div className="card border-l-8" style={{ borderColor: 'var(--primary)' }}>
            <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-6" style={{ background: 'var(--surface-2)', color: 'var(--primary)' }}>
              <Compass size={24} />
            </div>
            <h2 className="text-2xl font-black mb-4" style={{ color: 'var(--primary)' }}>{t('vision')}</h2>
            <p className="text-gray-600 leading-relaxed italic text-lg line-height-relaxed mb-4">
              "{profile.vision}"
            </p>
            <p className="text-gray-500 leading-relaxed italic text-base">
              "{profile.visionTamil}"
            </p>
          </div>

          <div className="card border-l-8" style={{ borderColor: 'var(--gold)' }}>
            <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-6" style={{ background: '#fef9e7', color: 'var(--gold-dark)' }}>
              <Target size={24} />
            </div>
            <h2 className="text-2xl font-black mb-4" style={{ color: 'var(--gold-dark)' }}>{t('mission')}</h2>
            <p className="text-gray-600 leading-relaxed italic text-lg mb-4">
              "{profile.mission}"
            </p>
            <p className="text-gray-500 leading-relaxed italic text-base">
              "{profile.missionTamil}"
            </p>
          </div>
        </div>

        {/* Smart Classrooms & stats */}
        <div className="card mb-16 bg-gradient-to-r from-purple-900 to-purple-800 text-white border-none shadow-xl flex flex-col sm:flex-row items-center gap-4 sm:gap-6 p-6 sm:p-8 text-center sm:text-left reveal">
          <div className="bg-white/20 p-4 rounded-2xl flex-shrink-0">
            <MonitorPlay size={40} className="text-gold-light" />
          </div>
          <div>
            <h3 className="text-xl sm:text-2xl font-black mb-1">{profile.smartClassrooms} {t('smart_classrooms')}</h3>
            <p className="opacity-80">Our school is equipped with modern technological facilities to enhance the learning experience.</p>
          </div>
        </div>

        {/* Leadership Section */}
        <section className="mb-20">
          <h2 className="section-title text-center mb-12">{t('leadership')}</h2>
          
          {/* Principal */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-16">
            <div className="lg:col-span-4 card p-4">
              <div className="relative aspect-[3/4] w-full rounded-xl overflow-hidden bg-gray-100 mb-6">
                {profile.principalPhoto ? (
                  <Image src={profile.principalPhoto} alt="Principal" fill className="object-cover" />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center text-gray-300">
                    <Users size={64} />
                  </div>
                )}
              </div>
              <div className="text-center">
                <h3 className="text-xl font-bold" style={{ color: 'var(--primary)' }}>{profile.principalName}</h3>
                <p className="text-sm font-semibold text-gray-500 uppercase tracking-widest">Principal</p>
              </div>
            </div>
            <div className="lg:col-span-8 card bg-white relative overflow-hidden h-full">
              <div className="absolute top-0 right-0 p-8 opacity-5">
                <Award size={200} />
              </div>
              <div className="relative z-10">
                <h3 className="text-2xl font-bold mb-6 flex items-center gap-2" style={{ color: 'var(--primary)' }}>
                  <Award size={24} style={{ color: 'var(--gold)' }} />
                  {t('principal_msg')}
                </h3>
                <div className="prose max-w-none text-gray-600 text-lg leading-relaxed space-y-4">
                  <p>{profile.principalMessage}</p>
                </div>
                <div className="mt-10 pt-6 border-t font-semibold italic" style={{ borderColor: 'var(--border)', color: 'var(--primary)' }}>
                  — {profile.principalName}
                </div>
              </div>
            </div>
          </div>

          {/* Vice Principals */}
          <h3 className="text-2xl font-black text-center mb-10" style={{ color: 'var(--primary)' }}>{t('vice_principals')}</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-20">
            {[
                { name: profile.vp1Name, photo: profile.vp1Photo },
                { name: profile.vp2Name, photo: profile.vp2Photo },
                { name: profile.vp3Name, photo: profile.vp3Photo },
            ].map((vp, i) => (
                <div key={i} className="card p-4 text-center group transition-all hover:-translate-y-1">
                    <div className="relative w-32 h-32 rounded-full overflow-hidden mx-auto mb-4 border-4 border-gray-50 transition-all group-hover:border-purple-200">
                        {vp.photo ? (
                            <Image src={vp.photo} alt={vp.name} fill className="object-cover" />
                        ) : (
                            <div className="absolute inset-0 flex items-center justify-center bg-gray-100 text-gray-400">
                                <Users size={32} />
                            </div>
                        )}
                    </div>
                    <h4 className="font-bold text-lg" style={{ color: 'var(--primary)' }}>{vp.name}</h4>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Vice Principal</p>
                </div>
            ))}
          </div>
        </section>

        {/* Staff Members Section */}
        <section className="mb-20">
            <h2 className="section-title text-center mb-4">{t('staff_members')}</h2>
            <p className="text-center text-gray-500 mb-12 max-w-2xl mx-auto">Our dedicated team of educators committed to excellence in learning and character building.</p>
            
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
                {profile.staff.map((member) => (
                    <div key={member.id} className="card p-3 text-center transition-all hover:shadow-lg">
                        <div className="relative aspect-square w-full rounded-xl overflow-hidden bg-gray-100 mb-4">
                            {member.photo ? (
                                <Image src={member.photo} alt={member.name} fill className="object-cover" />
                            ) : (
                                <div className="absolute inset-0 flex items-center justify-center text-gray-300">
                                    <Users size={32} />
                                </div>
                            )}
                        </div>
                        <h4 className="font-bold text-sm leading-tight" style={{ color: 'var(--primary)' }}>{member.name}</h4>
                        <p className="text-[10px] font-semibold text-gray-400 uppercase mt-1">{member.designation}</p>
                    </div>
                ))}
            </div>
            
            <div className="mt-12 text-center p-8 bg-surface-2 rounded-3xl border-2 border-dashed border-gray-200">
                <p className="text-gray-500 italic">... and {parseInt(profile.staffCount) - profile.staff.length}+ more dedicated staff members.</p>
            </div>
        </section>

        {/* Contact Info */}
        <section>
          <h2 className="section-title text-center mb-12">{t('contact_us')}</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="card group hover:bg-purple-50 transition-colors cursor-default">
              <div className="w-12 h-12 rounded-full flex items-center justify-center mb-4 transition-transform group-hover:scale-110" style={{ background: 'var(--surface-2)', color: 'var(--primary)' }}>
                <MapPin size={20} />
              </div>
              <h4 className="font-bold mb-2 uppercase text-xs tracking-widest text-gray-400">{t('address')}</h4>
              <p className="text-sm font-medium text-gray-700">{profile.address}</p>
            </div>
            
            <div className="card group hover:bg-purple-50 transition-colors cursor-default">
              <div className="w-12 h-12 rounded-full flex items-center justify-center mb-4 transition-transform group-hover:scale-110" style={{ background: 'var(--surface-2)', color: 'var(--primary)' }}>
                <Phone size={20} />
              </div>
              <h4 className="font-bold mb-2 uppercase text-xs tracking-widest text-gray-400">{t('phone')}</h4>
              <p className="text-sm font-medium text-gray-700">{profile.phone}</p>
            </div>

            <div className="card group hover:bg-purple-50 transition-colors cursor-default">
              <div className="w-12 h-12 rounded-full flex items-center justify-center mb-4 transition-transform group-hover:scale-110" style={{ background: 'var(--surface-2)', color: 'var(--primary)' }}>
                <Mail size={20} />
              </div>
              <h4 className="font-bold mb-2 uppercase text-xs tracking-widest text-gray-400">{t('email')}</h4>
              <p className="text-sm font-medium text-gray-700">{profile.email}</p>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
