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
