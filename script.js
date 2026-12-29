// ============================================
// IMPORTS (Must be at the top)
// ============================================
import { db } from './firebase-config.js';
import { 
  collection, 
  getDocs,
  addDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { showToast } from './toast.js';

// ============================================
// SPINNER HELPERS
// ============================================
function showSpinner(containerId) {
  const container = document.getElementById(containerId);
  if (container) {
    container.innerHTML = `
      <div class="spinner-container">
        <div class="spinner"></div>
        <p class="loading-text">Loading...</p>
      </div>
    `;
  }
}

function hideSpinner(containerId) {
  const container = document.getElementById(containerId);
  const spinner = container?.querySelector('.spinner-container');
  if (spinner) spinner.remove();
}

// ============================================
// SHOPPING CART SYSTEM
// ============================================
function getCart() {
  return JSON.parse(localStorage.getItem('cart')) || [];
}

function saveCart(cart) {
  localStorage.setItem('cart', JSON.stringify(cart));
  updateCartCount();
}

function addToCart(id, name, price, icon) {
  let cart = getCart();
  const existingItem = cart.find(item => item.id === id);

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({ id, name, price, icon, quantity: 1 });
  }

  saveCart(cart);
}

function updateCartCount() {
  const cart = getCart();
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartCountEl = document.getElementById('cartCount');
  if (cartCountEl) {
    cartCountEl.textContent = totalItems;
    cartCountEl.style.display = totalItems > 0 ? 'flex' : 'none';
  }
}

function attachCartListeners() {
  document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const target = e.target;
      const id = target.getAttribute('data-id');
      const name = target.getAttribute('data-name');
      const price = parseFloat(target.getAttribute('data-price'));
      const icon = target.getAttribute('data-icon');

      addToCart(id, name, price, icon);

      target.textContent = '✓ Added!';
      target.style.background = '#27ae60';
      setTimeout(() => {
        target.textContent = 'Add to Cart';
        target.style.background = '';
      }, 1500);
    });
  });
}

// ============================================
// LOAD MENU FROM FIRESTORE
// ============================================
async function loadMenuFromFirestore() {
  const categories = ['coffee', 'food', 'desserts'];

  // Clear existing hardcoded HTML
  categories.forEach(cat => {
    const container = document.getElementById(cat);
    if (container) container.innerHTML = '';
  });

  try {
    showSpinner('coffee');
    const menuRef = collection(db, 'menu_items');
    const snapshot = await getDocs(menuRef);
    hideSpinner('coffee');

    if (snapshot.empty) {
      console.warn('No menu items found in Firestore');
      return;
    }

    snapshot.forEach(docSnap => {
      const item = docSnap.data();
      const itemId = docSnap.id;

      const menuItemHTML = `
  <div class="menu-item">
    <div class="menu-item-icon">${item.icon}</div>
    <h3>${item.name}</h3>
    <p>${item.description}</p>
    <div class="item-rating" data-item-id="${itemId}">
      <span class="stars">⭐ ${item.rating || 'N/A'}</span>
      <span class="review-count">(${item.reviewCount || 0} reviews)</span>
    </div>
    <span class="price">$${item.price.toFixed(2)}</span>
    <button class="add-to-cart-btn" 
            data-id="${itemId}" 
            data-name="${item.name}" 
            data-price="${item.price}"
            data-icon="${item.icon}">
      Add to Cart
    </button>
    <button class="review-btn" 
            data-id="${itemId}" 
            data-name="${item.name}">
      ✍️ Write Review
    </button>
  </div>
`;
      

      const container = document.getElementById(item.category);
      if (container) {
        container.insertAdjacentHTML('beforeend', menuItemHTML);
      } else {
        console.warn(`No container found for category: ${item.category}`);
      }
    });

    // Attach cart listeners after items are loaded
    attachCartListeners();

    // Re-apply fade-in animation to newly loaded items
    applyFadeInAnimation();

  } catch (error) {
    hideSpinner('coffee');
    showToast('Failed to load menu. Please refresh.', 'error');
    console.error('Error loading menu:', error);
  }
}

// ============================================
// MOBILE MENU TOGGLE
// ============================================
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('navLinks');

if (hamburger && navLinks) {
  hamburger.addEventListener('click', () => {
    navLinks.classList.toggle('active');
    hamburger.classList.toggle('active');
  });
}

// Close menu when link clicked
document.querySelectorAll('.nav-links a').forEach(link => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('active');
  });
});

// ============================================
// MENU TABS (Coffee / Food / Desserts)
// ============================================
const tabBtns = document.querySelectorAll('.tab-btn');
const menuGrids = document.querySelectorAll('.menu-grid');

tabBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const tab = btn.getAttribute('data-tab');

    tabBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    menuGrids.forEach(grid => {
      grid.classList.remove('active');
      if (grid.id === tab) {
        grid.classList.add('active');
      }
    });
  });
});

// ============================================
// SMOOTH SCROLL FOR NAV LINKS
// ============================================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      window.scrollTo({
        top: target.offsetTop - 70,
        behavior: 'smooth'
      });
    }
  });
});

// ============================================
// NAVBAR BACKGROUND ON SCROLL
// ============================================
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  if (window.scrollY > 50) {
    navbar.style.background = 'rgba(43, 26, 18, 1)';
  } else {
    navbar.style.background = 'rgba(43, 26, 18, 0.95)';
  }
});

// ============================================
// SCROLL TO TOP BUTTON
// ============================================
const scrollTopBtn = document.getElementById('scrollTop');

window.addEventListener('scroll', () => {
  if (window.scrollY > 300) {
    scrollTopBtn.style.display = 'block';
  } else {
    scrollTopBtn.style.display = 'none';
  }
});

scrollTopBtn.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// ============================================
// FADE-IN ANIMATION ON SCROLL
// ============================================
const observerOptions = {
  threshold: 0.1
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
    }
  });
}, observerOptions);

function applyFadeInAnimation() {
  document.querySelectorAll('.menu-item, .gallery-item, .testimonial-card').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = 'all 0.6s ease';
    observer.observe(el);
  });
}

// ============================================
// CONTACT FORM
// ============================================
const contactForm = document.getElementById('contactForm');

if (contactForm) {
  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = contactForm.querySelector('input[type="text"]').value.trim();
    const email = contactForm.querySelector('input[type="email"]').value.trim();
    const message = contactForm.querySelector('textarea').value.trim();

    try {
      await addDoc(collection(db, 'contact_messages'), {
        name: name,
        email: email,
        message: message,
        timestamp: serverTimestamp(),
        status: 'new'
      });

      showToast('Message sent successfully! 🎉', 'success');
      contactForm.reset();

    } catch (error) {
      showToast('Something went wrong. Please try again.', 'error');
      console.error('Error:', error);
    }
  });
}

// ============================================
// INITIALIZE ON PAGE LOAD
// ============================================
document.addEventListener('DOMContentLoaded', () => {
  loadMenuFromFirestore();
  updateCartCount();
  applyFadeInAnimation(); // for gallery & testimonials (non-menu items)
});
// ============================================
// CONTACT FORM (with rate limiting)
// ============================================
const contactForm = document.getElementById('contactForm');

if (contactForm) {
  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    // ===== RATE LIMIT CHECK =====
    const lastSubmit = localStorage.getItem('lastContactSubmit');
    const now = Date.now();
    const cooldownMs = 60000; // 1 minute cooldown

    if (lastSubmit && (now - parseInt(lastSubmit)) < cooldownMs) {
      const secondsLeft = Math.ceil((cooldownMs - (now - parseInt(lastSubmit))) / 1000);
      showToast(`Please wait ${secondsLeft} seconds before sending another message`, 'warning');
      return;
    }

    const name = contactForm.querySelector('input[type="text"]').value.trim();
    const email = contactForm.querySelector('input[type="email"]').value.trim();
    const message = contactForm.querySelector('textarea').value.trim();

    // ===== BASIC VALIDATION =====
    if (name.length < 2) {
      showToast('Please enter a valid name', 'error');
      return;
    }

    if (message.length < 10) {
      showToast('Message is too short. Please add more detail.', 'error');
      return;
    }

    if (message.length > 1000) {
      showToast('Message is too long (max 1000 characters)', 'error');
      return;
    }

    // ===== BASIC SPAM KEYWORD CHECK =====
    const spamKeywords = ['viagra', 'casino', 'crypto investment', 'click here now', 'www.'];
    const messageLower = message.toLowerCase();
    const containsSpam = spamKeywords.some(keyword => messageLower.includes(keyword));

    if (containsSpam) {
      showToast('Message flagged as spam. Please revise.', 'error');
      return;
    }

    const submitBtn = contactForm.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending...';

    try {
      await addDoc(collection(db, 'contact_messages'), {
        name: name,
        email: email,
        message: message,
        timestamp: serverTimestamp(),
        status: 'new'
      });

      // Save submission time for rate limiting
      localStorage.setItem('lastContactSubmit', now.toString());

      showToast('Message sent successfully! 🎉', 'success');
      contactForm.reset();

    } catch (error) {
      showToast('Something went wrong. Please try again.', 'error');
      console.error('Error:', error);
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Send Message';
    }
  });
}
