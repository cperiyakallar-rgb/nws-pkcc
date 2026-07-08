import { initializeApp, getApps } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { getAuth } from 'firebase/auth';

// Your web app's Firebase configuration
// Replace these with your actual credentials from the Firebase Console:
// Project Settings -> General -> Your apps -> SDK setup and configuration
const firebaseConfig = {
  apiKey: "AIzaSyBjB3-xM3Q15rXTPGOIRjHdldlSQNBTQTI",
  authDomain: "pkcc-school-website.firebaseapp.com",
  projectId: "pkcc-school-website",
  storageBucket: "pkcc-school-website.firebasestorage.app",
  messagingSenderId: "926769890183",
  appId: "1:926769890183:web:afe8017cb1c72259098922"
};

// Initialize Firebase
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
const db = getFirestore(app);
const storage = getStorage(app);
const auth = getAuth(app);

export { db, storage, auth };
