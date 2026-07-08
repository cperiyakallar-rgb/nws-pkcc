'use client';
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { store, Material, ExamPaper, Announcement, SchoolEvent, SchoolProfile, StaffMember } from '@/lib/store';
import { db } from '@/lib/firebase';
import { doc, setDoc } from 'firebase/firestore';
import toast from 'react-hot-toast';
import {
  LayoutDashboard, BookOpen, FileText, Bell, Calendar, School,
  LogOut, Plus, Pencil, Trash2, X, Upload, Download, Star, StarOff,
  Menu, ChevronRight, Users, TrendingUp, CheckCircle, MonitorPlay, Info
} from 'lucide-react';

type Section = 'dashboard' | 'materials' | 'exams' | 'announcements' | 'events' | 'profile';

// ─── Confirm Delete Dialog ────────────────────────────────────────────────────
function ConfirmModal({ message, onConfirm, onCancel }: { message: string; onConfirm: () => void; onCancel: () => void }) {
  return (
    <div className="modal-backdrop">
      <div className="modal-box max-w-sm text-center">
        <div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4 bg-red-100">
          <Trash2 size={24} className="text-red-600" />
        </div>
        <h3 className="text-lg font-bold mb-2">Confirm Delete</h3>
        <p className="text-sm text-gray-500 mb-6">{message}</p>
        <div className="flex gap-3">
          <button onClick={onCancel} className="btn-outline flex-1 justify-center">Cancel</button>
          <button onClick={onConfirm} className="btn-danger flex-1 justify-center">Delete</button>
        </div>
      </div>
    </div>
  );
}

// ─── DASHBOARD ────────────────────────────────────────────────────────────────
function DashboardSection() {
  const [stats, setStats] = useState({ materials: 0, exams: 0, announcements: 0, events: 0 });
  useEffect(() => {
    const fetchStats = async () => {
      const [mats, exms, anns, evts] = await Promise.all([
        store.getMaterials(),
        store.getExams(),
        store.getAnnouncements(),
        store.getEvents()
      ]);
      setStats({
        materials: mats.length,
        exams: exms.length,
        announcements: anns.length,
        events: evts.length,
      });
    };
    fetchStats();
  }, []);

  return (
    <div>
      <h2 className="text-2xl font-black mb-1" style={{ color: 'var(--primary)' }}>Dashboard</h2>
      <p className="text-sm text-gray-500 mb-8">Welcome back, Admin! Here's a quick overview.</p>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-5 mb-8">
        {[
          { label: 'Study Materials', value: stats.materials, icon: BookOpen, color: 'var(--primary)' },
          { label: 'Exam Papers', value: stats.exams, icon: FileText, color: 'var(--gold-dark)' },
          { label: 'Announcements', value: stats.announcements, icon: Bell, color: '#0e7490' },
          { label: 'Events', value: stats.events, icon: Calendar, color: '#7c3aed' },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-3"
              style={{ background: s.color + '18' }}>
              <s.icon size={22} style={{ color: s.color }} />
            </div>
            <div className="stat-number" style={{ color: s.color }}>{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="card">
        <h3 className="font-bold text-base mb-4 flex items-center gap-2" style={{ color: 'var(--primary)' }}>
          <TrendingUp size={16} /> Portal Overview
        </h3>
        <ul className="space-y-3 text-sm">
          {[
            { text: 'Students can browse and download study materials', icon: CheckCircle },
            { text: 'Exam papers filtered by year and subject', icon: CheckCircle },
            { text: 'Announcements and events visible on homepage', icon: CheckCircle },
            { text: 'School profile updated in real-time', icon: CheckCircle },
          ].map((item, i) => (
            <li key={i} className="flex items-center gap-3 text-gray-600">
              <item.icon size={15} style={{ color: 'var(--primary)' }} className="flex-shrink-0" />
              {item.text}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

// ─── MATERIALS SECTION ────────────────────────────────────────────────────────
const GRADES = ['Grade 6', 'Grade 7', 'Grade 8', 'Grade 9', 'Grade 10', 'Grade 11'];
const SUBJECTS = [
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

function MaterialsSection() {
  const [items, setItems] = useState<Material[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Material | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [form, setForm] = useState({ title: '', subject: SUBJECTS[0], grade: GRADES[0], fileName: '', fileData: '' });
  const [loading, setLoading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const reload = async () => setItems(await store.getMaterials());
  useEffect(() => { reload(); }, []);

  const openAdd = () => { setEditing(null); setForm({ title: '', subject: SUBJECTS[0], grade: GRADES[0], fileName: '', fileData: '' }); setShowModal(true); };
  const openEdit = (m: Material) => { setEditing(m); setForm({ title: m.title, subject: m.subject, grade: m.grade, fileName: m.fileName, fileData: m.fileData }); setShowModal(true); };

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) { toast.error('File too large (max 10MB)'); return; }
    const data = await store.fileToBase64(file);
    setForm(f => ({ ...f, fileName: file.name, fileData: data }));
    toast.success('PDF ready to upload!');
  };

  const handleSave = async () => {
    if (!form.title.trim()) { toast.error('Title is required'); return; }
    setLoading(true);
    try {
      if (editing) {
        await store.updateMaterial(editing.id, form);
        toast.success('Material updated!');
      } else {
        await store.addMaterial(form);
        toast.success('Material added!');
      }
      setShowModal(false);
      await reload();
    } catch (e) {
      console.error(e);
      toast.error('Failed to save material');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Delete this material?')) {
      try {
        await store.deleteMaterial(id);
        setDeleting(null);
        toast.success('Material deleted');
        await reload();
      } catch (e) {
        toast.error('Delete failed');
      }
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-black" style={{ color: 'var(--primary)' }}>Study Materials</h2>
          <p className="text-sm text-gray-500">{items.length} items</p>
        </div>
        <button id="add-material-btn" onClick={openAdd} className="btn-primary">
          <Plus size={16} /> Add Material
        </button>
      </div>

      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Title</th>
              <th>Subject</th>
              <th>Grade</th>
              <th>File</th>
              <th>Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map(m => (
              <tr key={m.id}>
                <td className="font-medium">{m.title}</td>
                <td><span className="badge badge-primary">{m.subject}</span></td>
                <td><span className="badge badge-gold">{m.grade}</span></td>
                <td className="text-xs text-gray-400">{m.fileName || '—'}</td>
                <td className="text-xs text-gray-400">{m.uploadedAt}</td>
                <td>
                  <div className="flex gap-2">
                    <button onClick={() => openEdit(m)} className="btn-sm inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors"
                      style={{ borderColor: 'var(--primary)', color: 'var(--primary)' }}>
                      <Pencil size={12} /> Edit
                    </button>
                    <button onClick={() => setDeleting(m.id)} className="btn-danger btn-sm">
                      <Trash2 size={12} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr><td colSpan={6} className="text-center py-8 text-gray-400">No materials yet. Click "Add Material" to begin.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-backdrop">
          <div className="modal-box">
            <button onClick={() => setShowModal(false)} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"><X size={20} /></button>
            <h3 className="text-xl font-bold mb-6" style={{ color: 'var(--primary)' }}>
              {editing ? 'Edit Material' : 'Add Study Material'}
            </h3>
            <div className="space-y-4">
              <div>
                <label className="label">Title *</label>
                <input className="input" placeholder="e.g. Mathematics – Algebra Basics" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Subject</label>
                  <select className="select" value={form.subject} onChange={e => setForm(f => ({ ...f, subject: e.target.value }))}>
                    {SUBJECTS.map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Grade</label>
                  <select className="select" value={form.grade} onChange={e => setForm(f => ({ ...f, grade: e.target.value }))}>
                    {GRADES.map(g => <option key={g}>{g}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="label">PDF File</label>
                <div
                  className="border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors hover:bg-purple-50"
                  style={{ borderColor: 'var(--primary)' }}
                  onClick={() => fileRef.current?.click()}>
                  <Upload size={24} className="mx-auto mb-2" style={{ color: 'var(--primary)' }} />
                  {form.fileName
                    ? <p className="text-sm font-semibold" style={{ color: 'var(--primary)' }}>{form.fileName}</p>
                    : <p className="text-sm text-gray-400">Click to upload PDF (max 10MB)</p>}
                  <input ref={fileRef} type="file" accept=".pdf" className="hidden" onChange={handleFile} />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button disabled={loading} onClick={() => setShowModal(false)} className="btn-outline flex-1 justify-center">Cancel</button>
                <button disabled={loading} onClick={handleSave} className="btn-primary flex-1 justify-center">
                  {loading ? 'Saving...' : (editing ? 'Update' : 'Add Material')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {deleting && (
        <ConfirmModal
          message="Are you sure you want to delete this material? This action cannot be undone."
          onConfirm={() => handleDelete(deleting)}
          onCancel={() => setDeleting(null)}
        />
      )}
    </div>
  );
}

// ─── EXAMS SECTION ────────────────────────────────────────────────────────────
const EXAM_GRADES = ['6', '7', '8', '9', '10', '11'];

function ExamsSection() {
  const [items, setItems] = useState<ExamPaper[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<ExamPaper | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [form, setForm] = useState({ title: '', subject: SUBJECTS[0], grade: EXAM_GRADES[0], fileName: '', fileData: '' });
  const [loading, setLoading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const reload = async () => setItems(await store.getExams());
  useEffect(() => { reload(); }, []);

  const openAdd = () => { setEditing(null); setForm({ title: '', subject: SUBJECTS[0], grade: EXAM_GRADES[0], fileName: '', fileData: '' }); setShowModal(true); };
  const openEdit = (e: ExamPaper) => { setEditing(e); setForm({ title: e.title, subject: e.subject, grade: e.grade, fileName: e.fileName, fileData: e.fileData }); setShowModal(true); };

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) { toast.error('File too large'); return; }
    const data = await store.fileToBase64(file);
    setForm(f => ({ ...f, fileName: file.name, fileData: data }));
    toast.success('PDF ready!');
  };

  const handleSave = async () => {
    if (!form.title.trim()) { toast.error('Title required'); return; }
    setLoading(true);
    try {
      if (editing) { await store.updateExam(editing.id, form); toast.success('Exam paper updated!'); }
      else { await store.addExam(form); toast.success('Exam paper added!'); }
      setShowModal(false);
      await reload();
    } catch (e) {
      toast.error('Failed to save paper');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => { await store.deleteExam(id); setDeleting(null); toast.success('Deleted'); await reload(); };

  return (
    <div>
      <div className="flex items-center justify-between mb-6 relative z-10">
        <div>
          <h2 className="text-2xl font-black" style={{ color: 'var(--primary)' }}>Exam Papers</h2>
          <p className="text-sm text-gray-500">{items.length} papers</p>
        </div>
        <button id="add-exam-btn" type="button" onClick={openAdd} className="btn-primary hover:scale-105 active:scale-95 transition-transform" style={{ position: 'relative', zIndex: 10 }}>
          <Plus size={16} /> Add Exam Paper
        </button>
      </div>

      <div className="table-wrapper">
        <table>
          <thead><tr><th>Title</th><th>Subject</th><th>Grade</th><th>File</th><th>Actions</th></tr></thead>
          <tbody>
            {items.map(e => (
              <tr key={e.id}>
                <td className="font-medium">{e.title}</td>
                <td><span className="badge badge-primary">{e.subject}</span></td>
                <td><span className="badge badge-gold">Grade {e.grade}</span></td>
                <td className="text-xs text-gray-400">{e.fileName || '—'}</td>
                <td>
                  <div className="flex gap-2">
                    <button onClick={() => openEdit(e)} className="btn-sm inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg border"
                      style={{ borderColor: 'var(--primary)', color: 'var(--primary)' }}>
                      <Pencil size={12} /> Edit
                    </button>
                    <button onClick={() => setDeleting(e.id)} className="btn-danger btn-sm"><Trash2 size={12} /></button>
                  </div>
                </td>
              </tr>
            ))}
            {items.length === 0 && <tr><td colSpan={5} className="text-center py-8 text-gray-400">No exam papers yet.</td></tr>}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-backdrop">
          <div className="modal-box">
            <button onClick={() => setShowModal(false)} className="absolute top-4 right-4 text-gray-400"><X size={20} /></button>
            <h3 className="text-xl font-bold mb-6" style={{ color: 'var(--primary)' }}>{editing ? 'Edit Exam Paper' : 'Add Exam Paper'}</h3>
            <div className="space-y-4">
              <div>
                <label className="label">Title *</label>
                <input className="input" placeholder="e.g. Mathematics Term 1 Exam 2024" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Subject</label>
                  <select className="select" value={form.subject} onChange={e => setForm(f => ({ ...f, subject: e.target.value }))}>
                    {SUBJECTS.map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Grade</label>
                  <select className="select" value={form.grade} onChange={e => setForm(f => ({ ...f, grade: e.target.value }))}>
                    {EXAM_GRADES.map(g => <option key={g} value={g}>Grade {g}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="label">PDF File</label>
                <div className="border-2 border-dashed rounded-xl p-6 text-center cursor-pointer hover:bg-purple-50"
                  style={{ borderColor: 'var(--primary)' }} onClick={() => fileRef.current?.click()}>
                  <Upload size={24} className="mx-auto mb-2" style={{ color: 'var(--primary)' }} />
                  {form.fileName
                    ? <p className="text-sm font-semibold" style={{ color: 'var(--primary)' }}>{form.fileName}</p>
                    : <p className="text-sm text-gray-400">Click to upload PDF</p>}
                  <input ref={fileRef} type="file" accept=".pdf" className="hidden" onChange={handleFile} />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button disabled={loading} onClick={() => setShowModal(false)} className="btn-outline flex-1 justify-center">Cancel</button>
                <button disabled={loading} onClick={handleSave} className="btn-primary flex-1 justify-center">
                  {loading ? 'Saving...' : (editing ? 'Update' : 'Add Paper')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {deleting && <ConfirmModal message="Delete this exam paper?" onConfirm={() => handleDelete(deleting)} onCancel={() => setDeleting(null)} />}
    </div>
  );
}

// ─── ANNOUNCEMENTS SECTION ────────────────────────────────────────────────────
const CATEGORIES = ['General', 'Academic', 'Event', 'Sports', 'Holiday'];

function AnnouncementsSection() {
  const [items, setItems] = useState<Announcement[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Announcement | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [form, setForm] = useState({ title: '', content: '', date: '', featured: false, category: CATEGORIES[0], fbUrl: '', image: '' });
  const [loading, setLoading] = useState(false);
  const annPhotoRef = useRef<HTMLInputElement>(null);

  const reload = async () => setItems(await store.getAnnouncements());
  useEffect(() => { reload(); }, []);

  const openAdd = () => { setEditing(null); setForm({ title: '', content: '', date: new Date().toISOString().split('T')[0], featured: false, category: CATEGORIES[0], fbUrl: '', image: '' }); setShowModal(true); };
  const openEdit = (a: Announcement) => { setEditing(a); setForm({ title: a.title, content: a.content, date: a.date, featured: a.featured, category: a.category, fbUrl: a.fbUrl || '', image: a.image || '' }); setShowModal(true); };

  const handleAnnPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const data = await store.fileToBase64(file);
    setForm(f => ({ ...f, image: data }));
    toast.success('Announcement image ready!');
  };

  const handleSave = async () => {
    if (!form.title.trim() || !form.content.trim()) { toast.error('Title and content required'); return; }
    setLoading(true);
    try {
      if (editing) { await store.updateAnnouncement(editing.id, form); toast.success('Announcement updated!'); }
      else { await store.addAnnouncement(form); toast.success('Announcement added!'); }
      setShowModal(false);
      await reload();
    } catch (e) {
      toast.error('Failed to save announcement');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Delete this announcement?')) {
      try {
        await store.deleteAnnouncement(id);
        setDeleting(null);
        toast.success('Deleted');
        await reload();
      } catch (e) {
        toast.error('Deletion failed');
      }
    }
  };

  const toggleFeatured = async (a: Announcement) => {
    await store.updateAnnouncement(a.id, { featured: !a.featured });
    await reload();
    toast.success(a.featured ? 'Removed from featured' : 'Marked as featured!');
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-black" style={{ color: 'var(--primary)' }}>Announcements</h2>
          <p className="text-sm text-gray-500">{items.length} announcements</p>
        </div>
        <button id="add-announcement-btn" onClick={openAdd} className="btn-primary"><Plus size={16} /> Add Announcement</button>
      </div>

      <div className="space-y-3">
        {items.map(a => (
          <div key={a.id} className="card flex items-start gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="font-bold text-sm truncate" style={{ color: 'var(--primary)' }}>{a.title}</h3>
                {a.featured && <span className="badge badge-gold text-xs"><Star size={10} className="mr-1" fill="currentColor" />Featured</span>}
                <span className="badge badge-gray text-xs">{a.category}</span>
              </div>
              <p className="text-xs text-gray-500 line-clamp-2">{a.content}</p>
              <p className="text-xs text-gray-400 mt-1">{a.date}</p>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <button onClick={() => toggleFeatured(a)} title={a.featured ? 'Remove featured' : 'Mark featured'}
                className="p-1.5 rounded-lg transition-colors" style={{ color: a.featured ? 'var(--gold-dark)' : '#9ca3af' }}>
                {a.featured ? <Star size={16} fill="currentColor" /> : <StarOff size={16} />}
              </button>
              <button onClick={() => openEdit(a)} className="p-1.5 rounded-lg border transition-colors"
                style={{ borderColor: 'var(--border)', color: 'var(--primary)' }}><Pencil size={14} /></button>
              <button onClick={() => setDeleting(a.id)} className="p-1.5 rounded-lg bg-red-50 text-red-500"><Trash2 size={14} /></button>
            </div>
          </div>
        ))}
        {items.length === 0 && <div className="text-center py-12 text-gray-400">No announcements yet.</div>}
      </div>

      {showModal && (
        <div className="modal-backdrop">
          <div className="modal-box">
            <button onClick={() => setShowModal(false)} className="absolute top-4 right-4 text-gray-400"><X size={20} /></button>
            <h3 className="text-xl font-bold mb-6" style={{ color: 'var(--primary)' }}>{editing ? 'Edit Announcement' : 'Add Announcement'}</h3>
            <div className="space-y-4">
              <div>
                <label className="label">Title *</label>
                <input className="input" placeholder="Announcement title..." value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Category</label>
                  <select className="select" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
                    {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Date</label>
                  <input type="date" className="input" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} />
                </div>
              </div>
              <div>
                <label className="label">Content *</label>
                <textarea rows={4} className="input resize-none" placeholder="Write announcement content..." value={form.content} onChange={e => setForm(f => ({ ...f, content: e.target.value }))} />
              </div>
              <div className="space-y-2">
                <label className="label">Announcement Image (Optional)</label>
                <div className="flex items-center gap-4">
                  {form.image && (
                    <div className="relative w-20 h-20 rounded-xl overflow-hidden border">
                      <Image src={form.image} alt="Preview" fill className="object-cover" />
                    </div>
                  )}
                  <button onClick={() => annPhotoRef.current?.click()} className="btn-outline text-xs px-3 py-2">
                    <Upload size={14} /> {form.image ? 'Change Image' : 'Upload Image'}
                  </button>
                  <input ref={annPhotoRef} type="file" accept="image/*" className="hidden" onChange={handleAnnPhoto} />
                </div>
              </div>
              <div>
                <label className="label">Facebook Post URL (Optional)</label>
                <input className="input" placeholder="https://facebook.com/..." value={form.fbUrl} onChange={e => setForm(f => ({ ...f, fbUrl: e.target.value }))} />
              </div>
              <label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" checked={form.featured} onChange={e => setForm(f => ({ ...f, featured: e.target.checked }))} className="w-4 h-4 accent-purple-700" />
                <span className="text-sm font-medium">Mark as Featured (will be highlighted on homepage)</span>
              </label>
              <div className="flex gap-3 pt-2">
                <button disabled={loading} onClick={() => setShowModal(false)} className="btn-outline flex-1 justify-center">Cancel</button>
                <button disabled={loading} onClick={handleSave} className="btn-primary flex-1 justify-center">
                  {loading ? 'Saving...' : (editing ? 'Update' : 'Add')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {deleting && <ConfirmModal message="Delete this announcement?" onConfirm={() => handleDelete(deleting)} onCancel={() => setDeleting(null)} />}
    </div>
  );
}

// ─── EVENTS SECTION ───────────────────────────────────────────────────────────
function EventsSection() {
  const [items, setItems] = useState<SchoolEvent[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<SchoolEvent | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [form, setForm] = useState({ title: '', date: '', description: '', image: '' });
  const [loading, setLoading] = useState(false);
  const eventPhotoRef = useRef<HTMLInputElement>(null);

  const reload = async () => setItems(await store.getEvents());
  useEffect(() => { reload(); }, []);

  const openAdd = () => { setEditing(null); setForm({ title: '', date: new Date().toISOString().split('T')[0], description: '', image: '' }); setShowModal(true); };
  const openEdit = (e: SchoolEvent) => { setEditing(e); setForm({ title: e.title, date: e.date, description: e.description, image: e.image || '' }); setShowModal(true); };
  
  const handlePhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const data = await store.fileToBase64(file);
    setForm(f => ({ ...f, image: data }));
    toast.success('Event image uploaded!');
  };

  const handleSave = async () => {
    if (!form.title.trim()) { toast.error('Title required'); return; }
    setLoading(true);
    try {
      if (editing) { await store.updateEvent(editing.id, form); toast.success('Event updated!'); }
      else { await store.addEvent(form); toast.success('Event added!'); }
      setShowModal(false);
      await reload();
    } catch (e) {
      toast.error('Failed to save event');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Delete this event?')) {
      try {
        await store.deleteEvent(id);
        setDeleting(null);
        toast.success('Deleted');
        await reload();
      } catch (e) {
        toast.error('Delete failed');
      }
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-black" style={{ color: 'var(--primary)' }}>Events</h2>
          <p className="text-sm text-gray-500">{items.length} events</p>
        </div>
        <button id="add-event-btn" onClick={openAdd} className="btn-primary"><Plus size={16} /> Add Event</button>
      </div>

      <div className="space-y-3">
        {items.map(e => {
          const d = new Date(e.date);
          return (
            <div key={e.id} className="card flex items-start gap-4">
              <div className="w-14 h-14 rounded-xl flex flex-col items-center justify-center text-white flex-shrink-0"
                style={{ background: 'linear-gradient(135deg, var(--primary), var(--primary-light))' }}>
                <span className="text-lg font-black leading-none">{d.getDate()}</span>
                <span className="text-xs">{d.toLocaleString('en', { month: 'short' })}</span>
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-sm" style={{ color: 'var(--primary)' }}>{e.title}</h3>
                <p className="text-xs text-gray-500 mt-1 line-clamp-2">{e.description}</p>
              </div>
              <div className="flex gap-2 flex-shrink-0">
                <button onClick={() => openEdit(e)} className="p-1.5 rounded-lg border" style={{ borderColor: 'var(--border)', color: 'var(--primary)' }}><Pencil size={14} /></button>
                <button onClick={() => setDeleting(e.id)} className="p-1.5 rounded-lg bg-red-50 text-red-500"><Trash2 size={14} /></button>
              </div>
            </div>
          );
        })}
        {items.length === 0 && <div className="text-center py-12 text-gray-400">No events yet.</div>}
      </div>

      {showModal && (
        <div className="modal-backdrop">
          <div className="modal-box">
            <button onClick={() => setShowModal(false)} className="absolute top-4 right-4 text-gray-400"><X size={20} /></button>
            <h3 className="text-xl font-bold mb-6" style={{ color: 'var(--primary)' }}>{editing ? 'Edit Event' : 'Add Event'}</h3>
            <div className="space-y-4">
              <div>
                <label className="label">Event Title *</label>
                <input className="input" placeholder="e.g. Annual Sports Day" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
              </div>
              <div className="grid grid-cols-1 gap-3">
                <div>
                  <label className="label">Date</label>
                  <input type="date" className="input" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} />
                </div>
              </div>
              <div>
                <label className="label">Description</label>
                <textarea rows={3} className="input resize-none" placeholder="Event details..." value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
              </div>
              <div className="space-y-2">
                <label className="label">Event Image</label>
                <div className="flex items-center gap-4">
                  {form.image && (
                    <div className="relative w-20 h-20 rounded-xl overflow-hidden border">
                      <Image src={form.image} alt="Preview" fill className="object-cover" />
                    </div>
                  )}
                  <button onClick={() => eventPhotoRef.current?.click()} className="btn-outline text-xs px-3 py-2">
                    <Upload size={14} /> {form.image ? 'Change Photo' : 'Upload Photo'}
                  </button>
                  <input ref={eventPhotoRef} type="file" accept="image/*" className="hidden" onChange={handlePhoto} />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button disabled={loading} onClick={() => setShowModal(false)} className="btn-outline flex-1 justify-center">Cancel</button>
                <button disabled={loading} onClick={handleSave} className="btn-primary flex-1 justify-center">
                  {loading ? 'Saving...' : (editing ? 'Update' : 'Add Event')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {deleting && <ConfirmModal message="Delete this event?" onConfirm={() => handleDelete(deleting)} onCancel={() => setDeleting(null)} />}
    </div>
  );
}

// ─── SCHOOL PROFILE SECTION ───────────────────────────────────────────────────
function ProfileSection() {
  const [form, setForm] = useState<SchoolProfile | null>(null);
  const principalRef = useRef<HTMLInputElement>(null);
  const vp1Ref = useRef<HTMLInputElement>(null);
  const vp2Ref = useRef<HTMLInputElement>(null);
  const vp3Ref = useRef<HTMLInputElement>(null);
  const staffPhotoRef = useRef<HTMLInputElement>(null);
  
  const [showStaffModal, setShowStaffModal] = useState(false);
  const [editingStaff, setEditingStaff] = useState<StaffMember | null>(null);
  const [staffForm, setStaffForm] = useState({ name: '', designation: '', photo: '' });

  useEffect(() => {
    const fetch = async () => {
      setForm(await store.getProfile());
    };
    fetch();
  }, []);

  if (!form) return null;

  const buildProfileDocument = (profile: SchoolProfile) => ({
    basicInfo: {
      name: profile.name,
      nameTamil: profile.nameTamil,
      address: profile.address,
      phone: profile.phone,
      email: profile.email,
      established: profile.established,
      website: profile.website,
      facebook: profile.facebook,
    },
    stats: {
      staffCount: profile.staffCount,
      studentCount: profile.studentCount,
      classCount: profile.classCount,
      smartClassrooms: profile.smartClassrooms,
    },
    visionMission: {
      vision: profile.vision,
      visionTamil: profile.visionTamil,
      mission: profile.mission,
      missionTamil: profile.missionTamil,
    },
    leadership: {
      principalName: profile.principalName,
      principalMessage: profile.principalMessage,
      principalPhoto: profile.principalPhoto,
      vp1Name: profile.vp1Name,
      vp1Photo: profile.vp1Photo,
      vp2Name: profile.vp2Name,
      vp2Photo: profile.vp2Photo,
      vp3Name: profile.vp3Name,
      vp3Photo: profile.vp3Photo,
    },
    staff: profile.staff ?? [],
  });

  const handlePhoto = async (field: keyof SchoolProfile, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const data = await store.fileToBase64(file);
    setForm(f => f ? ({ ...f, [field]: data }) : null);
    toast.success('Photo uploaded!');
  };

  const handleStaffPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const data = await store.fileToBase64(file);
      setStaffForm(s => ({ ...s, photo: data }));
  };

  const handleSave = async () => {
    if (!form) return;
    await store.saveProfile(buildProfileDocument(form));
    console.log('DONE');
    toast.success('School profile saved!');
  };

  const openAddStaff = () => { setEditingStaff(null); setStaffForm({ name: '', designation: '', photo: '' }); setShowStaffModal(true); };
  const openEditStaff = (s: StaffMember) => { setEditingStaff(s); setStaffForm({ name: s.name, designation: s.designation, photo: s.photo }); setShowStaffModal(true); };

  const handleSaveStaff = () => {
      if (!staffForm.name.trim()) { toast.error('Name required'); return; }
      if (!form) return;
      
      let newStaff = [...(form.staff ?? [])];
      if (editingStaff) {
          newStaff = newStaff.map(s => s.id === editingStaff.id ? { ...s, ...staffForm } : s);
      } else {
          newStaff.push({ ...staffForm, id: Date.now().toString() });
      }
      
        const newProfile = { ...form, staff: newStaff };
      setForm(newProfile);
        store.saveProfile(buildProfileDocument(newProfile));
      setShowStaffModal(false);
      toast.success(editingStaff ? 'Staff updated' : 'Staff added');
  };

  const handleDeleteStaff = (id: string) => {
      if (!form) return;
      const newStaff = (form.staff ?? []).filter(s => s.id !== id);
        const newProfile = { ...form, staff: newStaff };
      setForm(newProfile);
        store.saveProfile(buildProfileDocument(newProfile));
      toast.success('Staff removed');
  };

  const f = (field: keyof SchoolProfile) => ({
    value: (form[field] as string) || '',
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm(p => p ? ({ ...p, [field]: e.target.value }) : null)
  });

  return (
    <div className="pb-20">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-black" style={{ color: 'var(--primary)' }}>School Profile</h2>
          <p className="text-sm text-gray-500">Update school information and staff profiles</p>
        </div>
        <button id="save-profile-btn" onClick={handleSave} className="btn-primary"><CheckCircle size={16} /> Save Changes</button>
      </div>

      <div className="space-y-6">
        {/* Basic info */}
        <div className="card">
          <h3 className="font-bold text-base mb-4 flex items-center gap-2" style={{ color: 'var(--primary)' }}><Info size={18}/> Basic Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><label className="label">School Name (English)</label><input className="input" {...f('name')} /></div>
            <div><label className="label">School Name (Tamil)</label><input className="input" {...f('nameTamil')} /></div>
            <div className="md:col-span-2"><label className="label">Address</label><input className="input" {...f('address')} /></div>
            <div><label className="label">Phone</label><input className="input" {...f('phone')} /></div>
            <div><label className="label">Email</label><input className="input" type="email" {...f('email')} /></div>
            <div><label className="label">Established Year</label><input className="input" {...f('established')} /></div>
            <div><label className="label">Facebook Link</label><input className="input" {...f('facebook')} /></div>
          </div>
        </div>

        {/* Stats */}
        <div className="card">
            <h3 className="font-bold text-base mb-4 flex items-center gap-2" style={{ color: 'var(--primary)' }}><TrendingUp size={18}/> School Stats</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div><label className="label">Staff Count</label><input className="input" {...f('staffCount')} /></div>
                <div><label className="label">Student Count</label><input className="input" {...f('studentCount')} /></div>
                <div><label className="label">Classes</label><input className="input" {...f('classCount')} /></div>
                <div><label className="label">Smart Classrooms</label><input className="input" {...f('smartClassrooms')} /></div>
            </div>
        </div>

        {/* Vision / Mission */}
        <div className="card">
          <h3 className="font-bold text-base mb-4 flex items-center gap-2" style={{ color: 'var(--primary)' }}><Star size={18}/> Vision & Mission</h3>
          <div className="grid grid-cols-1 gap-4">
            <div><label className="label">Vision (English)</label><textarea rows={2} className="input" {...f('vision')} /></div>
            <div><label className="label">Vision (Tamil)</label><textarea rows={2} className="input" {...f('visionTamil')} /></div>
            <div><label className="label">Mission (English)</label><textarea rows={2} className="input" {...f('mission')} /></div>
            <div><label className="label">Mission (Tamil)</label><textarea rows={2} className="input" {...f('missionTamil')} /></div>
          </div>
        </div>

        {/* Leadership */}
        <div className="card">
          <h3 className="font-bold text-base mb-4 flex items-center gap-2" style={{ color: 'var(--primary)' }}><Users size={18}/> Leadership Team</h3>
          
          {/* Principal */}
          <div className="p-4 border rounded-2xl mb-6 bg-gray-50 border-gray-100">
            <p className="text-sm font-bold uppercase tracking-widest text-gray-400 mb-4">Principal</p>
            <div className="flex flex-col md:flex-row gap-6">
                <div className="flex-shrink-0 text-center">
                    <div className="w-24 h-24 rounded-full overflow-hidden border-4 flex items-center justify-center cursor-pointer mb-2 bg-white"
                        style={{ borderColor: 'var(--primary)' }} onClick={() => principalRef.current?.click()}>
                        {form.principalPhoto ? <img src={form.principalPhoto} className="w-full h-full object-cover" alt="X" /> : <span className="text-3xl">👨‍💼</span>}
                    </div>
                    <button onClick={() => principalRef.current?.click()} className="text-[10px] font-bold text-purple-600">CHANGE PHOTO</button>
                    <input ref={principalRef} type="file" accept="image/*" className="hidden" onChange={e => handlePhoto('principalPhoto', e)} />
                </div>
                <div className="flex-1 space-y-4">
                    <input className="input" {...f('principalName')} placeholder="Principal Name" />
                    <textarea rows={3} className="input" {...f('principalMessage')} placeholder="Principal's Message" />
                </div>
            </div>
          </div>

          {/* VPs */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                  { id: 1, field: 'vp1Name', photoField: 'vp1Photo', ref: vp1Ref },
                  { id: 2, field: 'vp2Name', photoField: 'vp2Photo', ref: vp2Ref },
                  { id: 3, field: 'vp3Name', photoField: 'vp3Photo', ref: vp3Ref },
              ].map((vp) => (
                  <div key={vp.id} className="p-4 border rounded-2xl bg-white">
                      <p className="text-[10px] font-black uppercase text-gray-400 mb-3">Vice Principal {vp.id}</p>
                      <div className="flex flex-col items-center">
                          <div className="w-20 h-20 rounded-full overflow-hidden border-2 mb-3 cursor-pointer"
                              style={{ borderColor: 'var(--gold-light)' }} onClick={() => (vp.ref.current as any)?.click()}>
                              {(form as any)[vp.photoField] ? <img src={(form as any)[vp.photoField]} className="w-full h-full object-cover" alt="VP" /> : <div className="w-full h-full bg-gray-100 flex items-center justify-center text-gray-400"><Users size={24}/></div>}
                          </div>
                          <input ref={vp.ref as any} type="file" accept="image/*" className="hidden" onChange={e => handlePhoto(vp.photoField as any, e)} />
                          <input className="input text-center text-sm px-2" {...f(vp.field as any)} placeholder={`VP ${vp.id} Name`} />
                      </div>
                  </div>
              ))}
          </div>
        </div>

        {/* Staff List */}
        <div className="card">
            <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-base flex items-center gap-2" style={{ color: 'var(--primary)' }}><MonitorPlay size={18}/> Staff Gallery</h3>
                <button onClick={openAddStaff} className="btn-sm btn-primary"><Plus size={14} /> Add Staff Member</button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
              {(form.staff ?? []).map(s => (
                    <div key={s.id} className="group relative border rounded-xl overflow-hidden aspect-[4/5] bg-gray-50">
                        {s.photo ? <img src={s.photo} className="w-full h-full object-cover" alt="S" /> : <div className="w-full h-full flex items-center justify-center text-gray-300"><Users size={32}/></div>}
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center p-2 text-center">
                            <p className="text-white text-[10px] font-bold leading-tight mb-1">{s.name}</p>
                            <p className="text-white/60 text-[8px] uppercase mb-2">{s.designation}</p>
                            <div className="flex gap-1">
                                <button onClick={() => openEditStaff(s)} className="p-1 bg-white/20 rounded hover:bg-white/40 text-white"><Pencil size={10}/></button>
                                <button onClick={() => handleDeleteStaff(s.id)} className="p-1 bg-red-500/40 rounded hover:bg-red-500 text-white"><Trash2 size={10}/></button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>

        <div className="flex justify-end pt-2">
          <button onClick={handleSave} className="btn-primary px-8"><CheckCircle size={16} /> Save All Changes</button>
        </div>
      </div>

      {/* Staff Modal */}
      {showStaffModal && (
          <div className="modal-backdrop">
              <div className="modal-box max-w-sm">
                  <h3 className="font-bold mb-4">{editingStaff ? 'Edit Staff' : 'Add Staff Member'}</h3>
                  <div className="space-y-4">
                      <div className="flex justify-center">
                          <div className="w-24 h-24 rounded-xl border-2 border-dashed border-gray-300 overflow-hidden cursor-pointer flex items-center justify-center" onClick={() => staffPhotoRef.current?.click()}>
                              {staffForm.photo ? <img src={staffForm.photo} className="w-full h-full object-cover" alt="S" /> : <Upload size={24} className="text-gray-300"/>}
                          </div>
                          <input ref={staffPhotoRef} type="file" accept="image/*" className="hidden" onChange={handleStaffPhoto} />
                      </div>
                      <div>
                          <label className="label">Name</label>
                          <input className="input" value={staffForm.name} onChange={e => setStaffForm(s => ({ ...s, name: e.target.value }))} placeholder="Teacher's Name" />
                      </div>
                      <div>
                          <label className="label">Designation</label>
                          <input className="input" value={staffForm.designation} onChange={e => setStaffForm(s => ({ ...s, designation: e.target.value }))} placeholder="Short designation (e.g. ICT Teacher)" />
                      </div>
                      <div className="flex gap-2 pt-2">
                          <button onClick={() => setShowStaffModal(false)} className="btn-outline flex-1 justify-center">Cancel</button>
                          <button onClick={handleSaveStaff} className="btn-primary flex-1 justify-center">Save</button>
                      </div>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
}

// ─── MAIN DASHBOARD ───────────────────────────────────────────────────────────
const SECTIONS: { id: Section; label: string; Icon: React.FC<{ size?: number }> }[] = [
  { id: 'dashboard', label: 'Dashboard', Icon: LayoutDashboard },
  { id: 'materials', label: 'Study Materials', Icon: BookOpen },
  { id: 'exams', label: 'Exam Papers', Icon: FileText },
  { id: 'announcements', label: 'Announcements', Icon: Bell },
  { id: 'events', label: 'Events', Icon: Calendar },
  { id: 'profile', label: 'School Profile', Icon: School },
];

export default function AdminDashboard() {
  const [active, setActive] = useState<Section>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [isAuthed, setIsAuthed] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = store.onAuthStateChanged((user) => {
      if (user) {
        setIsAuthed(true);
      } else {
        router.push('/admin');
      }
      setAuthChecked(true);
    });
    return () => unsubscribe();
  }, [router]);

  const handleLogout = async () => {
    await store.logout();
    toast.success('Logged out successfully');
    router.push('/admin');
  };

  // Show spinner while Firebase resolves auth state
  if (!authChecked) {
    return (
      <div className="min-h-screen flex items-center justify-center"
        style={{ background: 'var(--surface)' }}>
        <svg className="animate-spin h-8 w-8" style={{ color: 'var(--primary)' }} viewBox="0 0 24 24" fill="none">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
        </svg>
      </div>
    );
  }

  if (!isAuthed) return null;

  const SectionContent = () => {
    switch (active) {
      case 'dashboard': return <DashboardSection />;
      case 'materials': return <MaterialsSection />;
      case 'exams': return <ExamsSection />;
      case 'announcements': return <AnnouncementsSection />;
      case 'events': return <EventsSection />;
      case 'profile': return <ProfileSection />;
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-30 w-64 flex flex-col transition-transform duration-300 shadow-2xl
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:relative lg:translate-x-0`}
        style={{ background: 'linear-gradient(180deg, var(--primary-dark) 0%, var(--primary) 100%)' }}>

        {/* Logo */}
        <div className="p-5 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full overflow-hidden border-2 border-white/30 flex-shrink-0">
              <Image src="/logo.jpg" alt="Logo" width={44} height={44} className="object-cover" />
            </div>
            <div>
              <p className="text-xs font-bold text-white leading-tight">Admin Panel</p>
              <p className="text-xs text-white/50 leading-tight">BT/Periyakallar College</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-3 overflow-y-auto">
          {SECTIONS.map(s => (
            <button
              key={s.id}
              onClick={() => { setActive(s.id); setSidebarOpen(false); }}
              className={`sidebar-link w-full text-left mb-1 ${active === s.id ? 'active' : ''}`}
            >
              <s.Icon size={16} />
              {s.label}
              {active === s.id && <ChevronRight size={14} className="ml-auto" />}
            </button>
          ))}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-white/10">
          <button onClick={handleLogout} id="logout-btn"
            className="sidebar-link w-full text-left hover:bg-red-500/30 hover:text-white">
            <LogOut size={16} /> Logout
          </button>
        </div>
      </aside>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-20 bg-black/50 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="bg-white border-b px-6 py-4 flex items-center gap-4 flex-shrink-0"
          style={{ borderColor: 'var(--border)' }}>
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="lg:hidden p-2 rounded-lg"
            style={{ color: 'var(--primary)' }}>
            <Menu size={20} />
          </button>
          <div className="flex-1">
            <h1 className="text-lg font-black" style={{ color: 'var(--primary)' }}>
              {SECTIONS.find(s => s.id === active)?.label}
            </h1>
            <p className="text-xs text-gray-400">BT/Periyakallar Central College</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden sm:flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full"
              style={{ background: 'var(--surface-2)', color: 'var(--primary)' }}>
              <div className="w-2 h-2 rounded-full bg-green-400" /> Admin
            </span>
            <button onClick={handleLogout} className="hidden sm:flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg border transition-colors hover:bg-red-50 hover:text-red-600 hover:border-red-200"
              style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}>
              <LogOut size={12} /> Logout
            </button>
          </div>
        </header>

        {/* Page */}
        <main className="flex-1 overflow-y-auto p-6">
          <SectionContent />
        </main>
      </div>
    </div>
  );
}
