const lastSubmit = localStorage.getItem('lastContactSubmit');
const now = Date.now();
if (lastSubmit && (now - parseInt(lastSubmit)) < 60000) {
  formMessage.style.color = 'orange';
  formMessage.textContent = '⚠ Please wait a minute before sending another message';
  return;
}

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

  localStorage.setItem('lastContactSubmit', now.toString());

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
