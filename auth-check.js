import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAuth, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

// Your Firebase Config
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

// Check login status when page loads
onAuthStateChanged(auth, (user) => {
  const authLink = document.getElementById('authLink');
  
  if (!authLink) return;

  if (user) {
    // User is logged in
    authLink.textContent = `👤 ${user.displayName || 'Account'}`;
    authLink.href = '#';
    authLink.onclick = (e) => {
      e.preventDefault();
      if (confirm('Do you want to logout?')) {
        signOut(auth).then(() => {
          window.location.reload();
        });
      }
    };
  } else {
    // User is NOT logged in
    authLink.textContent = 'Login';
    authLink.href = 'login.html';
  }
});
