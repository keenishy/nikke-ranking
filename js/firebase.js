import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore, collection, getDocs, addDoc, doc, deleteDoc, updateDoc, query, orderBy } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyCOGu3WVpkRpDBTmSllRUMf24vD7sPULWY",
  authDomain: "nikke-ranking.firebaseapp.com",
  projectId: "nikke-ranking",
  storageBucket: "nikke-ranking.firebasestorage.app",
  messagingSenderId: "969231340380",
  appId: "1:969231340380:web:ddaded32e8c2d3d3f3e799"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export { db, collection, getDocs, addDoc, doc, deleteDoc, updateDoc, query, orderBy };
