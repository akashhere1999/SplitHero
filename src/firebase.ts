import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCrQf544khXLvJQ4pAovqn2QeqFVX3S5JE",
  authDomain: "splitheroproduction.firebaseapp.com",
  projectId: "splitheroproduction",
  storageBucket: "splitheroproduction.firebasestorage.app",
  messagingSenderId: "254746841597",
  appId: "1:254746841597:web:945fe66203512bab9c0994"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore
export const db = getFirestore(app);

// Initialize Auth
export const auth = getAuth(app);

export default app;