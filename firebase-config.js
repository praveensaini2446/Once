// Shared Firebase Configuration
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { getStorage } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-storage.js";

const firebaseConfig = {
  apiKey: "AIzaSyAZt1iy71sitdNd6jI0VyEwCatjh-3z1Os",
  authDomain: "cafe98-538ea.firebaseapp.com",
  projectId: "cafe98-538ea",
  storageBucket: "cafe98-538ea.firebasestorage.app",
  messagingSenderId: "50051723020",
  appId: "1:50051723020:web:295b31f0892bbf14a6a329",
  measurementId: "G-4322YMMJZ9"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export { app, auth, db };
export const storage = getStorage(app);
