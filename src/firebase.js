import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCci1ytmlUOnWeH_HfgQYQfwk_zjhNXKqk",
  authDomain: "urna-cidada-f24bc.firebaseapp.com",
  projectId: "urna-cidada-f24bc",
  storageBucket: "urna-cidada-f24bc.firebasestorage.app",
  messagingSenderId: "617181028655",
  appId: "1:617181028655:web:89a2448ff63e3ee5c981da"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
