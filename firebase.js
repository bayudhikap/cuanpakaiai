import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

// Ini adalah data konfigurasi yang Anda dapatkan dari Firebase Console
const firebaseConfig = {
  apiKey: "AIzaSyDJymyiYF1eytEKmmtb8f0ZFOEUTFF-i9o",
  authDomain: "cuanpakaiai-ba15b.firebaseapp.com",
  projectId: "cuanpakaiai-ba15b",
  storageBucket: "cuanpakaiai-ba15b.firebasestorage.app",
  messagingSenderId: "1062979746267",
  appId: "1:1062979746267:web:30a2f9d384bffaf365cffe"
};

// Menjalankan inisialisasi Firebase
const app = initializeApp(firebaseConfig);

// Mengekspor layanan agar bisa dipakai di komponen lain (App.jsx, dsb)
export const db = getFirestore(app);
export const auth = getAuth(app);