// Local data store using Firestore for cloud persistence
// All CRUD operations persist across all users
import { 
  collection, getDocs, addDoc, updateDoc, deleteDoc, doc, 
  query, orderBy, setDoc, getDoc, serverTimestamp 
} from 'firebase/firestore';
import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User,
} from 'firebase/auth';
import { db, auth } from './firebase';

export interface Material {
  id: string;
  title: string;
  subject: string;
  grade: string;
  fileName: string;
  fileData: string; // base64
  uploadedAt: string;
  downloads: number;
}

export interface ExamPaper {
  id: string;
  title: string;
  subject: string;
  grade: string;
  fileName: string;
  fileData: string; // base64
  uploadedAt: string;
  downloads: number;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  date: string;
  featured: boolean;
  category: string;
  fbUrl?: string;
  image?: string;
}

export interface SchoolEvent {
  id: string;
  title: string;
  date: string;
  description: string;
  image?: string;
}

export interface StaffMember {
  id: string;
  name: string;
  designation: string;
  photo: string;
}

export interface SchoolProfile {
  name: string;
  nameTamil: string;
  address: string;
  phone: string;
  email: string;
  established: string;
  vision: string;
  visionTamil: string;
  mission: string;
  missionTamil: string;
  principalName: string;
  principalMessage: string;
  principalPhoto: string;
  vp1Name: string;
  vp1Photo: string;
  vp2Name: string;
  vp2Photo: string;
  vp3Name: string;
  vp3Photo: string;
  staff: StaffMember[];
  staffCount: string;
  studentCount: string;
  classCount: string;
  smartClassrooms: string;
  website: string;
  facebook: string;
}

const SEED_MATERIALS: Material[] = [
  { id: '1', title: 'Mathematics – Algebra Basics', subject: 'Mathematics', grade: 'Grade 10', fileName: 'algebra.pdf', fileData: '', uploadedAt: '2024-01-15', downloads: 42 },
  { id: '2', title: 'Science – Photosynthesis Notes', subject: 'Science', grade: 'Grade 9', fileName: 'photo.pdf', fileData: '', uploadedAt: '2024-02-10', downloads: 38 },
  { id: '3', title: 'Tamil Language – Grammar Guide', subject: 'Tamil', grade: 'Grade 8', fileName: 'tamil-grammar.pdf', fileData: '', uploadedAt: '2024-03-05', downloads: 55 },
  { id: '4', title: 'English – Essay Writing', subject: 'English', grade: 'Grade 11', fileName: 'essay.pdf', fileData: '', uploadedAt: '2024-03-20', downloads: 29 },
  { id: '5', title: 'History – Ancient Tamil Culture', subject: 'History', grade: 'Grade 7', fileName: 'history.pdf', fileData: '', uploadedAt: '2024-04-01', downloads: 33 },
  { id: '6', title: 'Physics – Motion and Forces', subject: 'Physics', grade: 'Grade 11', fileName: 'physics.pdf', fileData: '', uploadedAt: '2024-04-15', downloads: 47 },
];

const SEED_EXAMS: ExamPaper[] = [
  { id: '1', title: 'Mathematics Term 1 Exam', subject: 'Mathematics', grade: '10', fileName: 'math-t1.pdf', fileData: '', uploadedAt: '2024-01-20', downloads: 120 },
  { id: '2', title: 'Science Annual Exam', subject: 'Science', grade: '9', fileName: 'sci-annual.pdf', fileData: '', uploadedAt: '2023-12-10', downloads: 95 },
  { id: '3', title: 'Tamil Mid-Term Paper', subject: 'Tamil', grade: '8', fileName: 'tamil-mid.pdf', fileData: '', uploadedAt: '2024-02-28', downloads: 88 },
  { id: '4', title: 'English Quarter Exam', subject: 'English', grade: '11', fileName: 'eng-q1.pdf', fileData: '', uploadedAt: '2023-09-15', downloads: 67 },
  { id: '5', title: 'History Annual Paper', subject: 'History', grade: '7', fileName: 'history-ann.pdf', fileData: '', uploadedAt: '2022-11-30', downloads: 54 },
  { id: '6', title: 'Physics Term 2 Exam 2024', subject: 'Physics', grade: '11', fileName: 'phy-t2.pdf', fileData: '', uploadedAt: '2024-05-12', downloads: 73 },
];

const SEED_ANNOUNCEMENTS: Announcement[] = [
  { id: '1', title: '🎉 Annual Day Celebration 2024', content: 'We are delighted to announce our Annual Day celebration on 25th January 2024. All students, parents, and staff are warmly invited to join this grand event. Cultural programs, prize distribution, and special performances will be held throughout the day.', date: '2024-01-10', featured: true, category: 'Event' },
  { id: '2', title: '📚 Term Exam Schedule Released', content: 'The Term 1 examination schedule for all grades (6–12) has been released. Students are advised to download the timetable from the Exam Papers section and prepare accordingly. No changes will be made to the schedule.', date: '2024-01-20', featured: true, category: 'Academic' },
  { id: '3', title: '🏆 Sports Meet Winners Announced', content: 'Congratulations to all participants in the Annual Sports Meet 2024! Our school excelled in athletics, cricket, and kabaddi. Special appreciation for Grade 10 students who brought home the overall trophy.', date: '2024-02-05', featured: false, category: 'Sports' },
  { id: '4', title: '🌿 Green School Initiative', content: 'As part of our eco-friendly campus drive, every student is requested to plant one sapling during the upcoming Eco Day. Saplings will be provided by the school. Let\'s make our campus greener!', date: '2024-03-01', featured: false, category: 'General' },
];

const SEED_EVENTS: SchoolEvent[] = [
  { id: '1', title: 'Annual Sports Day', date: '2024-02-15', description: 'Grand sports day with athletics, cricket, kabaddi, and cultural programs.' },
  { id: '2', title: 'Science Exhibition', date: '2024-03-10', description: 'Students will present science projects and innovations. Open to parents.' },
  { id: '3', title: 'Tamil New Year Celebration', date: '2024-04-14', description: 'Puthandu celebrations with cultural performances and traditional events.' },
  { id: '4', title: 'Parent-Teacher Meeting', date: '2024-04-20', description: 'Term 1 result discussion and feedback session for Grades 6–12.' },
];

const DEFAULT_PROFILE: SchoolProfile = {
  name: 'BT/Periyakallar Central College',
  nameTamil: 'மட்/பெரியகல்லாறு மத்திய கல்லூரி',
  address: 'Periyakallar, Batticaloa District, Eastern Province, Sri Lanka',
  phone: '+94 65 XXXXXXX',
  email: 'cperiyakallar@gmail.com',
  established: '1948',
  vision: 'To develop well-rounded and responsible citizens who can successfully meet the challenges of the modern technological era.',
  visionTamil: 'நவீன தொழில்நுட்ப உலகின் சவால்களுக்கு முகம் கொடுக்கக்கூடிய சமநிலை ஆளுமையுள்ள நற்பிரஜைகளை உருவாக்குதல்.',
  mission: 'To create a disciplined community enriched with knowledge, practical skills, and lifelong learning competencies.',
  missionTamil: 'அறிவாற்றலும் செயன்முறைத் திறன்களும் கொண்ட, சிறந்த ஒழுக்கமுள்ள சமூகத்தை உருவாக்குதல்.',
  principalName: 'Principal Name',
  principalMessage: 'Welcome to BT/Periyakallar Central College – a place where every child\'s potential is recognized and nurtured. Our dedicated faculty and vibrant community strive to provide the best learning environment. Together, we walk the path of excellence. "ஊக்கம் தரும் உயர்வு"',
  principalPhoto: '',
  vp1Name: 'Vice Principal 1',
  vp1Photo: '',
  vp2Name: 'Vice Principal 2',
  vp2Photo: '',
  vp3Name: 'Vice Principal 3',
  vp3Photo: '',
  staff: [
    { id: '1', name: 'Staff Name 1', designation: 'General Teacher', photo: '' },
    { id: '2', name: 'Staff Name 2', designation: 'Senior Teacher', photo: '' },
  ],
  staffCount: '40',
  studentCount: '700',
  classCount: '24',
  smartClassrooms: '3',
  website: '',
  facebook: 'https://www.facebook.com/share/1BMxtb7dcJ/',
};

function normalizeProfile(profile: Partial<SchoolProfile> | null | undefined): SchoolProfile {
  return {
    ...DEFAULT_PROFILE,
    ...profile,
    staff: Array.isArray(profile?.staff) ? profile.staff : DEFAULT_PROFILE.staff,
  };
}

function flattenProfileData(data: any): Partial<SchoolProfile> {
  if (!data || typeof data !== 'object') return {};

  if (data.basicInfo || data.stats || data.visionMission || data.leadership) {
    const basicInfo = data.basicInfo || {};
    const stats = data.stats || {};
    const visionMission = data.visionMission || {};
    const leadership = data.leadership || {};

    return {
      ...basicInfo,
      ...stats,
      ...visionMission,
      ...leadership,
      staff: Array.isArray(data.staff) ? data.staff : Array.isArray(leadership.staff) ? leadership.staff : DEFAULT_PROFILE.staff,
    };
  }

  return data as Partial<SchoolProfile>;
}



let cachedMaterials: Material[] | null = null;
let cachedExams: ExamPaper[] | null = null;
let cachedAnnouncements: Announcement[] | null = null;
let cachedEvents: SchoolEvent[] | null = null;
let cachedProfile: SchoolProfile | null = null;

export const store = {
  async getMaterials(): Promise<Material[]> {
    if (cachedMaterials) return cachedMaterials;
    try {
      const q = query(collection(db, 'materials'), orderBy('uploadedAt', 'desc'));
      const snapshot = await getDocs(q);
      const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Material));
      cachedMaterials = items;
      return items;
    } catch (e) {
      console.error('Fetch materials error', e);
      return SEED_MATERIALS;
    }
  },
  async addMaterial(item: Omit<Material, 'id' | 'uploadedAt' | 'downloads'>) {
    try {
      const newItem = { ...item, uploadedAt: new Date().toISOString().split('T')[0], downloads: 0 };
      const docRef = await addDoc(collection(db, 'materials'), newItem);
      cachedMaterials = null;
      return { ...newItem, id: docRef.id };
    } catch (e) { console.error(e); throw e; }
  },
  async updateMaterial(id: string, data: Partial<Material>) {
    try {
      await updateDoc(doc(db, 'materials', id), data);
      cachedMaterials = null;
    } catch (e) { console.error('Update material failed', e); throw e; }
  },
  async deleteMaterial(id: string) {
    try {
      await deleteDoc(doc(db, 'materials', id));
      cachedMaterials = null;
    } catch (e) { console.error('Delete material failed', e); throw e; }
  },

  async getExams(): Promise<ExamPaper[]> {
    if (cachedExams) return cachedExams;
    try {
      const q = query(collection(db, 'exams'), orderBy('uploadedAt', 'desc'));
      const snapshot = await getDocs(q);
      const items = snapshot.docs.map(doc => {
        const data = doc.data() as any;
        // Map legacy 'year' to 'grade' if needed
        return { 
          id: doc.id, 
          grade: data.grade || data.year || '6',
          ...data 
        } as ExamPaper;
      });
      cachedExams = items;
      return items;
    } catch (e) {
      console.error('Failed to fetch exams', e);
      return SEED_EXAMS;
    }
  },
  async addExam(item: Omit<ExamPaper, 'id' | 'uploadedAt' | 'downloads'>) {
    try {
      const newItem = { 
        ...item, 
        uploadedAt: new Date().toISOString().split('T')[0], 
        downloads: 0 
      };
      const docRef = await addDoc(collection(db, 'exams'), newItem);
      const savedItem = { ...newItem, id: docRef.id };
      cachedExams = null; // Invalidate cache
      return savedItem;
    } catch (e) {
      console.error('Failed to add exam', e);
      throw e;
    }
  },
  async updateExam(id: string, data: Partial<ExamPaper>) {
    try {
      const docRef = doc(db, 'exams', id);
      await updateDoc(docRef, data);
      cachedExams = null;
    } catch (e) {
      console.error('Failed to update exam', e);
    }
  },
  async deleteExam(id: string) {
    try {
      const docRef = doc(db, 'exams', id);
      await deleteDoc(docRef);
      cachedExams = null;
    } catch (e) {
      console.error('Failed to delete exam', e);
    }
  },

  async getAnnouncements(): Promise<Announcement[]> {
    if (cachedAnnouncements) return cachedAnnouncements;
    try {
      const q = query(collection(db, 'announcements'), orderBy('date', 'desc'));
      const snapshot = await getDocs(q);
      const items = snapshot.docs.map(doc => {
        const data = doc.data() as any;
        return { 
          ...data,
          id: doc.id, 
          date: data.date && typeof data.date === 'object' ? 
            (data.date.toDate ? data.date.toDate().toISOString().split('T')[0] : 
             (data.date.seconds ? new Date(data.date.seconds * 1000).toISOString().split('T')[0] : data.date)) 
            : data.date
        } as Announcement;
      });
      cachedAnnouncements = items;
      return items;
    } catch (e) { return SEED_ANNOUNCEMENTS; }
  },
  async addAnnouncement(item: Omit<Announcement, 'id'>) {
    const docRef = await addDoc(collection(db, 'announcements'), item);
    cachedAnnouncements = null;
    return { ...item, id: docRef.id };
  },
  async updateAnnouncement(id: string, data: Partial<Announcement>) {
    try {
      await updateDoc(doc(db, 'announcements', id), data);
      cachedAnnouncements = null;
    } catch (e) { console.error(e); throw e; }
  },
  async deleteAnnouncement(id: string) {
    try {
      await deleteDoc(doc(db, 'announcements', id));
      cachedAnnouncements = null;
    } catch (e) { console.error(e); throw e; }
  },

  async getEvents(): Promise<SchoolEvent[]> {
    if (cachedEvents) return cachedEvents;
    try {
      const q = query(collection(db, 'events'), orderBy('date', 'asc'));
      const snapshot = await getDocs(q);
      const items = snapshot.docs.map(doc => {
        const data = doc.data() as any;
        return { 
          ...data,
          id: doc.id, 
          date: data.date && typeof data.date === 'object' ? 
            (data.date.toDate ? data.date.toDate().toISOString().split('T')[0] : 
             (data.date.seconds ? new Date(data.date.seconds * 1000).toISOString().split('T')[0] : data.date)) 
            : data.date
        } as SchoolEvent;
      });
      cachedEvents = items;
      return items;
    } catch (e) { return SEED_EVENTS; }
  },
  async addEvent(item: Omit<SchoolEvent, 'id'>) {
    const docRef = await addDoc(collection(db, 'events'), item);
    cachedEvents = null;
    return { ...item, id: docRef.id };
  },
  async updateEvent(id: string, data: Partial<SchoolEvent>) {
    try {
      await updateDoc(doc(db, 'events', id), data);
      cachedEvents = null;
    } catch (e) { console.error(e); throw e; }
  },
  async deleteEvent(id: string) {
    try {
      await deleteDoc(doc(db, 'events', id));
      cachedEvents = null;
    } catch (e) { console.error(e); throw e; }
  },

  async getProfile(): Promise<SchoolProfile> {
    if (cachedProfile) return cachedProfile;
    try {
      const docRef = doc(db, 'schoolProfile', 'main');
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        cachedProfile = normalizeProfile(flattenProfileData(docSnap.data()));
        return cachedProfile;
      }
      cachedProfile = DEFAULT_PROFILE;
      return cachedProfile;
    } catch (e) {
      cachedProfile = DEFAULT_PROFILE;
      return cachedProfile;
    }
  },
  async saveProfile(data: any) {
    const normalized = normalizeProfile(flattenProfileData(data));
    cachedProfile = normalized;
    await setDoc(doc(db, 'schoolProfile', 'main'), data);
  },

  // Auth – Firebase Email/Password
  async loginWithEmail(email: string, password: string): Promise<User> {
    const cred = await signInWithEmailAndPassword(auth, email, password);
    return cred.user;
  },
  async logout(): Promise<void> {
    await signOut(auth);
  },
  onAuthStateChanged(callback: (user: User | null) => void) {
    return onAuthStateChanged(auth, callback);
  },
  getCurrentUser(): User | null {
    return auth.currentUser;
  },

  downloadFile(fileName: string, fileData: string) {
    if (!fileData || fileData === '') {
      alert('This is sample data — no actual PDF file is attached. Upload a real PDF from the admin panel.');
      return;
    }
    const link = document.createElement('a');
    link.href = fileData;
    link.download = fileName;
    link.click();
  },

  fileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
    });
  }
};
