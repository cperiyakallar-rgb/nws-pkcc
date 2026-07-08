'use client';
import React, { createContext, useContext, useState, useEffect } from 'react';

type Language = 'en' | 'ta';

interface LanguageContextType {
  lang: Language;
  setLang: (lang: Language) => void;
  t: (key: string) => string;
}

const translations: Record<Language, Record<string, string>> = {
  en: {
    home: 'Home',
    materials: 'Study Materials',
    exams: 'Exam Papers',
    profile: 'School Profile',
    admin: 'Admin',
    announcements: 'Announcements',
    official_portal: 'Official Learning Portal',
    portal_desc: 'Access study materials, exam papers, and school information.',
    excellence_motto: 'Excellence Through Dedication',
    learn_more: 'Learn More',
    quick_access: 'Quick Access',
    latest_announcements: 'Latest Announcements',
    upcoming_events: 'Events',
    search_placeholder: 'Search...',
    all_grades: 'All Grades',
    all_subjects: 'All Subjects',
    all_years: 'All Years',
    download: 'Download',
    uploaded: 'Uploaded',
    vision: 'Our Vision',
    mission: 'Our Mission',
    leadership: 'School Leadership',
    est_year: 'Est. Year',
    contact_us: 'Contact Us',
    address: 'Address',
    phone: 'Phone',
    email: 'Email',
    principal_msg: 'Principal\'s Message',
    vice_principals: 'Vice Principals',
    staff_members: 'Our Dedicated Staff',
    smart_classrooms: 'Smart Classrooms',
    classes: 'Classes',
    students: 'Students',
    staff_count: 'Staff Members',
    logout: 'Logout',
    welcome: 'Welcome',
    results_found: 'results found',
    clear_filters: 'Clear Filters',
    view_all_announcements: 'View All Announcements',
    view_all_materials: 'View All Study Materials',
    view_all_events: 'View All Events',
  },
  ta: {
    home: 'முகப்பு',
    materials: 'கற்றல் வளங்கள்',
    exams: 'வினாத்தாள்கள்',
    profile: 'பாடசாலை விபரம்',
    admin: 'நிர்வாகம்',
    announcements: 'அறிவிப்புகள்',
    official_portal: 'அதிகாரப்பூர்வ கற்றல் தளம்',
    portal_desc: 'கற்றல் வளங்கள், வினாத்தாள்கள் மற்றும் பாடசாலை தகவல்களை அணுகவும்.',
    excellence_motto: 'ஊக்கம் தரும் உயர்வு',
    learn_more: 'மேலும் அறிய',
    quick_access: 'விரைவான அணுகல்',
    latest_announcements: 'சமீபத்திய அறிவிப்புகள்',
    upcoming_events: 'நிகழ்வுகள்',
    search_placeholder: 'தேடு...',
    all_grades: 'அனைத்து தரங்களும்',
    all_subjects: 'அனைத்து பாடங்களும்',
    all_years: 'அனைத்து ஆண்டுகளும்',
    download: 'பதிவிறக்கம்',
    uploaded: 'பதிவேற்றப்பட்டது',
    vision: 'எமது நோக்கு',
    mission: 'எமது பணி',
    leadership: 'பாடசாலை தலைமை',
    est_year: 'தொடங்கப்பட்ட ஆண்டு',
    contact_us: 'தொடர்புகளுக்கு',
    address: 'முகவரி',
    phone: 'தொலைபேசி',
    email: 'மின்னஞ்சல்',
    principal_msg: 'அதிபர் செய்தி',
    vice_principals: 'உதவி அதிபர்கள்',
    staff_members: 'எமது அர்ப்பணிப்புள்ள ஆசிரியர்கள்',
    smart_classrooms: 'ஸ்மார்ட் வகுப்பறைகள்',
    classes: 'வகுப்புகள்',
    students: 'மாணவர்கள்',
    staff_count: 'ஆசிரியர்கள்',
    logout: 'வெளியேறு',
    welcome: 'வரவேற்பு',
    results_found: 'முடிவுகள் கிடைத்துள்ளன',
    clear_filters: 'வடிப்பான்களை நீக்கு',
    view_all_announcements: 'அனைத்து அறிவிப்புகளையும் காண்க',
    view_all_materials: 'அனைத்து கற்றல் வளங்களையும் காண்க',
    view_all_events: 'அனைத்து நிகழ்வுகளையும் காண்க',
  }
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Language>('en');

  useEffect(() => {
    const saved = localStorage.getItem('lang') as Language;
    if (saved && (saved === 'en' || saved === 'ta')) {
      setLang(saved);
    }
  }, []);

  const handleSetLang = (l: Language) => {
    setLang(l);
    localStorage.setItem('lang', l);
  };

  const t = (key: string) => {
    return translations[lang][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang: handleSetLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
