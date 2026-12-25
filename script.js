// Mobile menu toggle
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('navLinks');

hamburger.addEventListener('click', () => {
  navLinks.classList.toggle('active');
  hamburger.classList.toggle('active');
});

// Close menu when link clicked
document.querySelectorAll('.nav-links a').forEach(link => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('active');
  });
});

// Menu tabs
import { db } from './firebase-config.js';
import { 
  collection, 
  getDocs,
  query,
  orderBy 
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

// ===== LOAD MENU FROM FIRESTORE =====
async function loadMenuFromFirestore() {
  const categories = ['coffee', 'food', 'desserts'];
  
  // Clear existing hardcoded HTML
  categories.forEach(cat => {
    const container = document.getElementById(cat);
    if (container) container.innerHTML = '';
  });

  try {
    const menuRef = collection(db, 'menu_items');
    const snapshot = await getDocs(menuRef);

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
          <span class="price">$${item.price.toFixed(2)}</span>
          <button class="add-to-cart-btn" 
                  data-id="${itemId}" 
                  data-name="${item.name}" 
                  data-price="${item.price}"
                  data-icon="${item.icon}">
            Add to Cart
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

    // Attach cart button listeners AFTER items are loaded
    attachCartListeners();

  } catch (error) {
    console.error('Error loading menu:', error);
  }
}

// Call this when page loads
document.addEventListener('DOMContentLoaded', loadMenuFromFirestore);

// Smooth scroll for nav links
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

// Navbar background on scroll
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  if (window.scrollY > 50) {
    navbar.style.background = 'rgba(43, 26, 18, 1)';
  } else {
    navbar.style.background = 'rgba(43, 26, 18, 0.95)';
  }
});

// Scroll to top button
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


// Fade-in animation on scroll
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

document.querySelectorAll('.menu-item, .gallery-item, .testimonial-card').forEach(el => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(20px)';
  el.style.transition = 'all 0.6s ease';
  observer.observe(el);
});
