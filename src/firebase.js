import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyDJQDcNY1Fcoku5XUNhzV9cx3V2Ce7D6H4",
  authDomain: "smart-analytics-e08e4.firebaseapp.com",
  projectId: "smart-analytics-e08e4",
  storageBucket: "smart-analytics-e08e4.firebasestorage.app",
  messagingSenderId: "277209941052",
  appId: "1:277209941052:web:288e632e3525892ef6ef39"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

// Google Sign-In popup
export const signInWithGoogle = () => signInWithPopup(auth, googleProvider);

// Sign out
export const firebaseSignOut = () => signOut(auth);