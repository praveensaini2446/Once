import { db } from "./firebase-config.js";
import { collection, addDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const contactForm = document.getElementById('contactForm');
const formMessage = document.getElementById('formMessage');

if (contactForm) {
  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const inputs = contactForm.querySelectorAll('input, textarea');
    const name = inputs[0].value.trim();
    const email = inputs[1].value.trim();
    const message = inputs[2].value.trim();

    const submitBtn = contactForm.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'Sending...';
    submitBtn.disabled = true;

    try {
      await addDoc(collection(db, "messages"), {
        name: name,
        email: email,
        message: message,
        createdAt: serverTimestamp(),
        read: false
      });

      formMessage.style.color = 'green';
      formMessage.textContent = '✓ Thank you! Your message has been sent successfully.';
      contactForm.reset();

    } catch (error) {
      formMessage.style.color = 'red';
      formMessage.textContent = 'Error sending message. Please try again.';
      console.error(error);
    }

    submitBtn.textContent = originalText;
    submitBtn.disabled = false;

    setTimeout(() => {
      formMessage.textContent = '';
    }, 5000);
  });
}
