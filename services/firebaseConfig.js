import { initializeApp } from 'firebase/app';
import { getAuth, setPersistence, initializeAuth, getReactNativePersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';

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

// Initialize Firebase app
const app = initializeApp(firebaseConfig);

// Correct way to initialize auth with persistence in React Native
const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(ReactNativeAsyncStorage),
});

// Other services
const db = getFirestore(app);
const storage = getStorage(app);

export { app, auth, db, storage };
