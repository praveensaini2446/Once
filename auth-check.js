  document.getElementById('resendVerify').addEventListener('click', async (e) => {
    e.preventDefault();
    await sendEmailVerification(user);
    alert('Verification email sent again!');
  });
}

authLink.textContent = `👤 ${user.displayName || 'Account'}`;
authLink.href = '#';
authLink.onclick = (e) => {
  e.preventDefault();
  if (confirm('Do you want to logout?')) {
    signOut(auth).then(() => window.location.href = 'index.html');
  }
};
