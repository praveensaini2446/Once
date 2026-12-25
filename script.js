// ============================================
// IMPORTS (Must be at the top)
// ============================================
import { db, auth } from './firebase-config.js';
import { 
  collection, 
  getDocs,
  addDoc,
  serverTimestamp,
  doc,
  updateDoc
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

    // Attach review listeners after items are loaded
    attachReviewListeners();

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
// REVIEW SYSTEM
// ============================================
const reviewModal = document.getElementById('reviewModal');
const closeReviewModal = document.getElementById('closeReviewModal');
const reviewForm = document.getElementById('reviewForm');
const reviewItemName = document.getElementById('reviewItemName');
const starRating = document.getElementById('starRating');
const selectedRatingInput = document.getElementById('selectedRating');
const reviewComment = document.getElementById('reviewComment');

let currentReviewItemId = null;

// Open modal when "Write Review" clicked
function attachReviewListeners() {
  document.querySelectorAll('.review-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      if (!auth.currentUser) {
        showToast('Please login to write a review', 'error');
        return;
      }
      currentReviewItemId = btn.getAttribute('data-id');
      if (reviewItemName) reviewItemName.textContent = btn.getAttribute('data-name');
      reviewModal?.classList.add('active');
    });
  });
}

// Star rating click
starRating?.querySelectorAll('.star').forEach(star => {
  star.addEventListener('click', () => {
    const value = star.getAttribute('data-value');
    selectedRatingInput.value = value;

    starRating.querySelectorAll('.star').forEach(s => {
      s.classList.toggle('active', s.getAttribute('data-value') <= value);
    });
  });
});

// Close modal
closeReviewModal?.addEventListener('click', () => {
  reviewModal.classList.remove('active');
  resetReviewForm();
});

function resetReviewForm() {
  reviewForm?.reset();
  if (selectedRatingInput) selectedRatingInput.value = 0;
  starRating?.querySelectorAll('.star').forEach(s => s.classList.remove('active'));
}

// Submit review
reviewForm?.addEventListener('submit', async (e) => {
  e.preventDefault();

  const rating = parseInt(selectedRatingInput.value);
  const comment = reviewComment.value.trim();

  if (rating === 0) {
    showToast('Please select a star rating', 'error');
    return;
  }

  try {
    // Add review document
    await addDoc(collection(db, 'reviews'), {
      item_id: currentReviewItemId,
      user_id: auth.currentUser.uid,
      user_name: auth.currentUser.displayName || auth.currentUser.email,
      rating: rating,
      comment: comment,
      created_at: serverTimestamp()
    });

    // Update item's average rating
    await updateItemRating(currentReviewItemId);

    showToast('Review submitted! Thank you 🎉', 'success');
    reviewModal.classList.remove('active');
    resetReviewForm();

    // Reload menu to show updated rating
    loadMenuFromFirestore();

  } catch (error) {
    showToast('Error submitting review. Try again.', 'error');
    console.error(error);
  }
});

// Recalculate average rating for an item
async function updateItemRating(itemId) {
  const reviewsRef = collection(db, 'reviews');
  const snapshot = await getDocs(reviewsRef);

  let total = 0;
  let count = 0;

  snapshot.forEach(docSnap => {
    const review = docSnap.data();
    if (review.item_id === itemId) {
      total += review.rating;
      count++;
    }
  });

  const average = count > 0 ? (total / count).toFixed(1) : 0;

  const itemRef = doc(db, 'menu_items', itemId);
  await updateDoc(itemRef, {
    rating: parseFloat(average),
    reviewCount: count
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
