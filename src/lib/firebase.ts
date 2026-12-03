import { initializeApp, getApps, getApp } from "firebase/app";
import { 
  getFirestore, 
  collection, 
  getDocs, 
  addDoc, 
  deleteDoc, 
  doc, 
  setDoc,
  query,
  orderBy,
  onSnapshot
} from "firebase/firestore";
import { getStorage, ref, uploadBytesResumable, getDownloadURL, deleteObject } from "firebase/storage";

const firebaseConfig = {
  projectId: "iron-exchanger-vbwbv",
  appId: "1:801146294918:web:9878f8e1335d21f5b77707",
  apiKey: "AIzaSyD2WxsEB7T25KsCxBnDdch_fDsnq2BfBkk",
  authDomain: "iron-exchanger-vbwbv.firebaseapp.com",
  firestoreDatabaseId: "ai-studio-myportal-84f99aaf-07ce-4892-b7b2-a3134a8566b1",
  storageBucket: "iron-exchanger-vbwbv.firebasestorage.app",
  messagingSenderId: "801146294918"
};

// Initialize Firebase App
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Initialize Services
export const db = getFirestore(app);
export const storage = getStorage(app);

export { 
  collection, 
  getDocs, 
  addDoc, 
  deleteDoc, 
  doc, 
  setDoc, 
  query, 
  orderBy, 
  onSnapshot,
  ref, 
  uploadBytesResumable, 
  getDownloadURL, 
  deleteObject 
};
