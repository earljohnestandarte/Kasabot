import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyD13nl_zfTa1EzjpcwYWrxivZuTYwFiFjw",
  authDomain: "kasabot-85425.firebaseapp.com",
  projectId: "kasabot-85425",
  storageBucket: "kasabot-85425.appspot.com",
  messagingSenderId: "12713297396",
  appId: "1:12713297396:web:a1e8f1f885d005410aa5a1",
  measurementId: "G-L4K6203JCN"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Services
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

export { app, auth, db, storage };
