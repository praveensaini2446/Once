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
