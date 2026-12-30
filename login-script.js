import { auth } from './firebase-config.js'; import { showToast } from './toast.js'; import { createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile, sendEmailVerification } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

document.addEventListener('DOMContentLoaded', () => { const loginForm = document.getElementById('loginForm'); const signupForm = document.getElementById('signupForm'); const showSignup = document.getElementById('showSignup'); const showLogin = document.getElementById('showLogin');

showSignup.addEventListener('click', (e) => { e.preventDefault(); loginForm.classList.remove('active'); signupForm.classList.add('active'); });

showLogin.addEventListener('click', (e) => { e.preventDefault(); signupForm.classList.remove('active'); loginForm.classList.add('active'); });

// ===== SIGNUP ===== signupForm.addEventListener('submit', async (e) => { e.preventDefault();



const name = document.getElementById('signupName').value.trim();
const email = document.getElementById('signupEmail').value.trim();
const password = document.getElementById('signupPassword').value;
const errorMsg = document.getElementById('signupError');
const successMsg = document.getElementById('signupSuccess');
const signupBtn = document.getElementById('signupBtn');

errorMsg.textContent = '';
successMsg.textContent = '';
signupBtn.textContent = 'Creating account...';
signupBtn.disabled = true;

try {
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  await sendEmailVerification(userCredential.user);
  showToast('Verification email sent! Please check your inbox.', 'info');

  await updateProfile(userCredential.user, { displayName: name });

  successMsg.textContent = '✓ Account created successfully! Redirecting...';

  setTimeout(() => {
    window.location.href = 'index.html';
  }, 1500);

} catch (error) {
  signupBtn.textContent = 'Sign Up';
  signupBtn.disabled = false;

  if (error.code === 'auth/email-already-in-use') {
    errorMsg.textContent = 'This email is already registered!';
  } else if (error.code === 'auth/weak-password') {
    errorMsg.textContent = 'Password should be at least 6 characters!';
  } else if (error.code === 'auth/invalid-email') {
    errorMsg.textContent = 'Please enter a valid email address!';
  } else {
    errorMsg.textContent = 'Error: ' + error.message;
  }
}
});

// ===== LOGIN ===== loginForm.addEventListener('submit', async (e) => { e.preventDefault();



const email = document.getElementById('loginEmail').value.trim();
const password = document.getElementById('loginPassword').value;
const errorMsg = document.getElementById('loginError');
const loginBtn = document.getElementById('loginBtn');

errorMsg.textContent = '';
loginBtn.textContent = 'Logging in...';
loginBtn.disabled = true;

try {
  await signInWithEmailAndPassword(auth, email, password);
  window.location.href = 'index.html';

} catch (error) {
  loginBtn.textContent = 'Login';
  loginBtn.disabled = false;

  if (error.code === 'auth/user-not-found' || error.code === 'auth/invalid-credential') {
    errorMsg.textContent = 'Invalid email or password!';
  } else if (error.code === 'auth/wrong-password') {
    errorMsg.textContent = 'Incorrect password!';
  } else if (error.code === 'auth/invalid-email') {
    errorMsg.textContent = 'Please enter a valid email address!';
  } else {
    errorMsg.textContent = 'Error: ' + error.message;
  }
}
}); });

export { auth }; 
