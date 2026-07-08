'use client';
import React, { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { store, Material } from '@/lib/store';
import { Search, FileText, Download, BookOpen as BookSize, SlidersHorizontal } from 'lucide-react';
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

export default function MaterialsPage() {
  const { t } = useLanguage();
  const [materials, setMaterials] = useState<Material[]>([]);
  const [search, setSearch] = useState('');
  const [grade, setGrade] = useState('All');
  const [subject, setSubject] = useState('All');
  const [isAllMaterialsOpen, setIsAllMaterialsOpen] = useState(false);

  useEffect(() => {
    const fetchMaterials = async () => {
      const data = await store.getMaterials();
      setMaterials(data);
    };
    fetchMaterials();
  }, []);

  useScrollReveal();

  const filtered = React.useMemo(() => {
    return materials.filter(m => {
      const matchesSearch = m.title.toLowerCase().includes(search.toLowerCase()) || 
                           m.subject.toLowerCase().includes(search.toLowerCase());
      const matchesGrade = grade === 'All' || m.grade === grade;
      const matchesSubject = subject === 'All' || m.subject === subject;
      return matchesSearch && matchesGrade && matchesSubject;
    });
  }, [materials, search, grade, subject]);

  const grades = ['All', 'Grade 6', 'Grade 7', 'Grade 8', 'Grade 9', 'Grade 10', 'Grade 11'];
  const subjects = [
    'All', 
    'Tamil', 
    'English', 
    'Mathematics', 
    'Science', 
    'History', 
    'Religion', 
    'Geography', 
    'Civics', 
    'Health & Physical Education', 
    'Information and Communication Technology (ICT)', 
    'Sinhala'
  ];

  return (
    <div className="min-h-screen flex flex-col page-enter">
      <Navbar />
      
      <header className="page-hero mt-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <BookSize size={48} className="mx-auto mb-4 opacity-80" style={{ color: 'var(--gold-light)' }} />
          <h1 className="text-3xl sm:text-4xl font-black mb-2">{t('materials')}</h1>
          <p className="text-lg opacity-80">{t('portal_desc')}</p>
        </div>
      </header>

      <main className="flex-grow max-w-7xl mx-auto w-full px-4 py-12">
        {/* Filters */}
        <div className="card mb-10 overflow-hidden border-none shadow-md" style={{ background: 'var(--surface-2)' }}>
          <div className="p-6 md:p-8">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="md:col-span-2">
                <label className="label">{t('search_placeholder')}</label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input 
                    type="text" 
                    placeholder={t('search_placeholder')}
                    className="input pl-10"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
              </div>
              <div>
                <label className="label">{t('all_grades')}</label>
                <select className="select" value={grade} onChange={(e) => setGrade(e.target.value)}>
                  {grades.map(g => <option key={g} value={g}>{g === 'All' ? t('all_grades') : g}</option>)}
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

        {/* List */}
        <div 
          className="mb-6 flex items-center justify-between cursor-pointer group" 
          onClick={() => setIsAllMaterialsOpen(true)}
        >
          <p className="text-sm font-medium text-gray-500">
            Showing <span className="text-purple-700 font-bold">{filtered.length}</span> {t('results_found')}
            <span className="ml-2 text-[10px] font-bold px-2 py-0.5 rounded text-white bg-primary animate-pulse opacity-75">Click to view all</span>
          </p>
          {(grade !== 'All' || subject !== 'All' || search !== '') && (
            <button 
              onClick={(e) => {
                e.stopPropagation();
                setGrade('All'); 
                setSubject('All'); 
                setSearch('');
              }}
              className="text-xs font-bold text-purple-600 hover:underline"
            >
              {t('clear_filters')}
            </button>
          )}
        </div>

        {filtered.length > 0 ? (
          <div className="flex flex-col gap-6">
            <div className="max-h-[480px] overflow-y-auto pr-1.5 custom-scrollbar">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 py-1">
                {filtered.map(m => (
                  <div 
                    key={m.id} 
                    className="card-hover flex flex-col p-4 cursor-pointer transition-transform hover:scale-[1.01]"
                    onClick={(e) => {
                      if (!(e.target as HTMLElement).closest('button')) {
                        setIsAllMaterialsOpen(true);
                      }
                    }}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="p-2.5 rounded-lg flex-shrink-0" style={{ background: 'var(--surface-2)', color: 'var(--primary)' }}>
                        <FileText size={20} />
                      </div>
                      <span className="badge badge-gold text-[10px] px-2 py-0.5">{m.uploadedAt}</span>
                    </div>
                    <h3 className="text-base font-bold mb-2 line-clamp-2" style={{ color: 'var(--primary)' }}>{m.title}</h3>
                    <div className="flex flex-wrap gap-1.5 mb-3">
                      <span className="badge badge-primary text-[10px] px-2 py-0.5">{m.subject}</span>
                      <span className="badge badge-gray text-[10px] px-2 py-0.5">{m.grade}</span>
                    </div>
                    <div className="mt-auto pt-3 border-t flex items-center justify-between" style={{ borderColor: 'var(--border)' }}>
                      <span className="text-xs text-gray-500 font-medium">PDF • {m.downloads} downloads</span>
                      <button 
                        onClick={() => store.downloadFile(m.fileName, m.fileData)}
                        className="flex items-center gap-1.5 text-xs font-bold transition-colors"
                        style={{ color: 'var(--primary)' }}
                      >
                        <Download size={14} /> {t('download')}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex justify-center mt-2">
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  setIsAllMaterialsOpen(true);
                }}
                className="btn-primary flex items-center gap-2"
              >
                <BookSize size={16} /> {t('view_all_materials')}
              </button>
            </div>
          </div>
        ) : (
          <div className="text-center py-20 bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search size={32} className="text-gray-300" />
            </div>
            <h3 className="text-xl font-bold text-gray-600 mb-1">No materials found</h3>
            <p className="text-gray-400">Try adjusting your filters or search terms.</p>
          </div>
        )}
      </main>

      {/* View All Materials Modal */}
      {isAllMaterialsOpen && (
        <div className="modal-backdrop px-4" onClick={() => setIsAllMaterialsOpen(false)}>
          <div className="modal-box max-w-5xl w-full animate-modal" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6 pb-3 border-b" style={{ borderColor: 'var(--border)' }}>
              <h3 className="text-xl font-bold flex items-center gap-2" style={{ color: 'var(--primary)' }}>
                <BookSize size={22} /> {t('materials')}
              </h3>
              <button 
                onClick={() => setIsAllMaterialsOpen(false)}
                className="text-gray-400 hover:text-gray-600 font-bold text-lg p-1 transition-colors"
                aria-label="Close modal"
              >
                ✕
              </button>
            </div>
            
            <div className="max-h-[65vh] overflow-y-auto pr-2 custom-scrollbar">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 py-1">
                {filtered.map(m => (
                  <div key={m.id} className="card-hover flex flex-col">
                    <div className="flex items-start justify-between mb-4">
                      <div className="p-3 rounded-xl" style={{ background: 'var(--surface-2)', color: 'var(--primary)' }}>
                        <FileText size={24} />
                      </div>
                      <span className="badge badge-gold">{m.uploadedAt}</span>
                    </div>
                    <h3 className="text-lg font-bold mb-2 line-clamp-2" style={{ color: 'var(--primary)' }}>{m.title}</h3>
                    <div className="flex flex-wrap gap-2 mb-6">
                      <span className="badge badge-primary">{m.subject}</span>
                      <span className="badge badge-gray">{m.grade}</span>
                    </div>
                    <div className="mt-auto pt-4 border-t flex items-center justify-between" style={{ borderColor: 'var(--border)' }}>
                      <span className="text-xs text-gray-500 font-medium">PDF • {m.downloads} downloads</span>
                      <button 
                        onClick={() => store.downloadFile(m.fileName, m.fileData)}
                        className="flex items-center gap-2 text-sm font-bold transition-colors"
                        style={{ color: 'var(--primary)' }}
                      >
                        <Download size={16} /> {t('download')}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
