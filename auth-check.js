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
onAuthStateChanged(auth, (user) => {
  const authLink = document.getElementById('authLink');
  
  if (user) {
    if (!user.emailVerified) {
      // Show warning banner for unverified users
      const banner = document.createElement('div');
      banner.style.cssText = `
        background: #fef3c7;
        color: #92400e;
        padding: 12px;
        text-align: center;
        font-size: 0.9rem;
        font-weight: 500;
      `;
      banner.innerHTML = `⚠️ Please verify your email. <a href="#" id="resendVerify" style="text-decoration:underline; font-weight:600;">Resend verification</a>`;
      document.body.prepend(banner);

      document.getElementById('resendVerify').addEventListener('click', async (e) => {
        e.preventDefault();
        const { sendEmailVerification } = await import("https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js");
        await sendEmailVerification(user);
        alert('Verification email sent again!');
      });
    }

    authLink.textContent = `Logout (${user.displayName || user.email})`;
    authLink.href = '#';
    
    authLink.addEventListener('click', async (e) => {
      e.preventDefault();
      try {
        await signOut(auth);
        window.location.href = 'index.html';
      } catch (error) {
        console.error('Logout error:', error);
      }
    });
  } else {
    authLink.textContent = 'Login';
    authLink.href = 'login.html';
  }
});
