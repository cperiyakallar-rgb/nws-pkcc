'use client';
import React, { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { store, ExamPaper } from '@/lib/store';
import { Search, FileText, Download, GraduationCap, Calendar } from 'lucide-react';
import { useLanguage } from '@/components/LanguageContext';

function useScrollReveal() {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => { entries.forEach(el => { if (el.isIntersecting) { el.target.classList.add('revealed'); observer.unobserve(el.target); } }); },
      { threshold: 0.08, rootMargin: '0px 0px -32px 0px' }
    );
    document.querySelectorAll('.reveal, .reveal-left').forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, []);
}

export default function ExamsPage() {
  const { t } = useLanguage();
  const [exams, setExams] = useState<ExamPaper[]>([]);
  const [search, setSearch] = useState('');
  const [grade, setGrade] = useState('All');
  const [subject, setSubject] = useState('All');

  useEffect(() => {
    const fetchExams = async () => {
      const data = await store.getExams();
      setExams(data);
    };
    fetchExams();
  }, []);

  useScrollReveal();

  const filtered = React.useMemo(() => {
    return exams.filter(e => {
      const matchesSearch = e.title.toLowerCase().includes(search.toLowerCase()) || 
                           e.subject.toLowerCase().includes(search.toLowerCase());
      const matchesGrade = grade === 'All' || e.grade === grade;
      const matchesSubject = subject === 'All' || e.subject === subject;
      return matchesSearch && matchesGrade && matchesSubject;
    });
  }, [exams, search, grade, subject]);

  const grades = ['All', '6', '7', '8', '9', '10', '11'];
  const subjects = ['All', 'Mathematics', 'Science', 'Tamil', 'English', 'History', 'Geography', 'PTS', 'Civics', 'Physics', 'Chemistry', 'Biology'];

  return (
    <div className="min-h-screen flex flex-col page-enter">
      <Navbar />
      
      <header className="page-hero mt-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <GraduationCap size={48} className="mx-auto mb-4 opacity-80" style={{ color: 'var(--gold-light)' }} />
          <h1 className="text-3xl sm:text-4xl font-black mb-2">{t('exams')}</h1>
          <p className="text-lg opacity-80">Access past exam papers to practice and prepare for upcoming examinations.</p>
        </div>
      </header>

      <main className="flex-grow max-w-7xl mx-auto w-full px-4 py-12">
        <div className="card mb-10 overflow-hidden border-none shadow-md" style={{ background: 'var(--surface-2)' }}>
          <div className="p-6 md:p-8">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="md:col-span-2">
                <label className="label">{t('search_placeholder')}</label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input 
                    type="text" 
                    placeholder="Search papers..." 
                    className="input pl-10"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
              </div>
              <div>
                <label className="label">Grade</label>
                <select className="select" value={grade} onChange={(e) => setGrade(e.target.value)}>
                  {grades.map(g => <option key={g} value={g}>{g === 'All' ? 'All Grades' : `Grade ${g}`}</option>)}
                </select>
              </div>
              <div>
                <label className="label">{t('all_subjects')}</label>
                <select className="select" value={subject} onChange={(e) => setSubject(e.target.value)}>
                  {subjects.map(s => <option key={s} value={s}>{s === 'All' ? t('all_subjects') : s}</option>)}
                </select>
              </div>
            </div>
          </div>
        </div>

        <div className="mb-6 flex items-center justify-between">
          <p className="text-sm font-medium text-gray-500">
            Showing <span className="text-purple-700 font-bold">{filtered.length}</span> {t('results_found')}
          </p>
        </div>

        {filtered.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map(e => (
              <div key={e.id} className="card-hover flex flex-col">
                <div className="flex items-start justify-between mb-4">
                  <div className="p-3 rounded-xl" style={{ background: 'var(--surface-2)', color: 'var(--primary)' }}>
                    <Calendar size={24} />
                  </div>
                  <span className="badge badge-gold">Grade {e.grade}</span>
                </div>
                <h3 className="text-lg font-bold mb-2 line-clamp-2" style={{ color: 'var(--primary)' }}>{e.title}</h3>
                <div className="flex flex-wrap gap-2 mb-6">
                  <span className="badge badge-primary">{e.subject}</span>
                </div>
                <div className="mt-auto pt-4 border-t flex items-center justify-between" style={{ borderColor: 'var(--border)' }}>
                  <span className="text-xs text-gray-500 font-medium">PDF • {e.downloads} downloads</span>
                  <button 
                    onClick={() => store.downloadFile(e.fileName, e.fileData)}
                    className="flex items-center gap-2 text-sm font-bold transition-colors"
                    style={{ color: 'var(--primary)' }}
                  >
                    <Download size={16} /> {t('download')}
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200">
            <h3 className="text-xl font-bold text-gray-600">No papers found</h3>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
