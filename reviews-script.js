import { db, auth } from './firebase-config.js';
import { 
  collection, addDoc, serverTimestamp, 
  query, where, getDocs, doc, updateDoc 
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

let currentUser = null;
let selectedStars = 0;

onAuthStateChanged(auth, (user) => {
  currentUser = user;
});

// ===== OPEN REVIEW MODAL =====
document.addEventListener('click', (e) => {
  if (e.target.classList.contains('review-btn')) {
    if (!currentUser) {
      alert('Please login to write a review!');
      window.location.href = 'login.html';
      return;
    }

    const itemId = e.target.getAttribute('data-id');
    const itemName = e.target.getAttribute('data-name');

    document.getElementById('reviewItemId').value = itemId;
    document.getElementById('reviewItemName').textContent = `Review: ${itemName}`;
    document.getElementById('reviewComment').value = '';
    document.getElementById('reviewError').textContent = '';
    resetStars();

    document.getElementById('reviewModal').style.display = 'flex';
    document.body.classList.add('modal-open'); // 🔒 lock background scroll

    // Auto-scroll textarea into view smoothly when user focuses it (mobile keyboard fix)
    setTimeout(() => {
      const textarea = document.getElementById('reviewComment');
      textarea.addEventListener('focus', () => {
        setTimeout(() => {
          textarea.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 300);
      });
    }, 100);
  }
});

// ===== CLOSE MODAL =====
document.getElementById('closeReviewModalBtn').addEventListener('click', () => {
  document.getElementById('reviewModal').style.display = 'none';
  document.body.classList.remove('modal-open'); // 🔓 unlock scroll
});

// ===== STAR RATING SELECTION =====
function resetStars() {
  selectedStars = 0;
  document.querySelectorAll('.star-rating .star').forEach(star => {
    star.classList.remove('active');
  });
  document.getElementById('selectedRating').value = 0;
}

document.querySelectorAll('.star-rating .star').forEach(star => {
  star.addEventListener('click', () => {
    selectedStars = parseInt(star.getAttribute('data-value'));
    document.getElementById('selectedRating').value = selectedStars;

    document.querySelectorAll('.star-rating .star').forEach(s => {
      const val = parseInt(s.getAttribute('data-value'));
      s.classList.toggle('active', val <= selectedStars);
    });
  });
});

// ===== SUBMIT REVIEW =====
document.getElementById('reviewForm').addEventListener('submit', async (e) => {
  e.preventDefault();

  const errorEl = document.getElementById('reviewError');
  const itemId = document.getElementById('reviewItemId').value;
  const comment = document.getElementById('reviewComment').value.trim();
  const rating = parseInt(document.getElementById('selectedRating').value);

  if (rating === 0) {
    errorEl.textContent = '⚠ Please select a star rating!';
    return;
  }

  if (comment.length < 5) {
    errorEl.textContent = '⚠ Please write a bit more detail!';
    return;
  }

  const submitBtn = e.target.querySelector('button[type="submit"]');
  submitBtn.disabled = true;
  submitBtn.textContent = 'Submitting...';

  try {
    // Check if user already reviewed this item
    const reviewsRef = collection(db, 'reviews');
    const q = query(reviewsRef, 
      where('itemId', '==', itemId), 
      where('userId', '==', currentUser.uid)
    );
    const existingReviews = await getDocs(q);

    if (!existingReviews.empty) {
      errorEl.textContent = '⚠ You already reviewed this item!';
      submitBtn.disabled = false;
      submitBtn.textContent = 'Submit Review';
      return;
    }

    // Add new review
    await addDoc(collection(db, 'reviews'), {
      itemId: itemId,
      userId: currentUser.uid,
      userName: currentUser.displayName || 'Anonymous',
      rating: rating,
      comment: comment,
      createdAt: serverTimestamp()
    });

    // Update average rating on menu item
    await updateItemRating(itemId);

    alert('✓ Thank you for your review!');
    document.getElementById('reviewModal').style.display = 'none';
    document.body.classList.remove('modal-open'); // 🔓 unlock scroll on success too

    // Reload menu to show updated rating
    location.reload();

  } catch (error) {
    console.error('Review error:', error);
    errorEl.textContent = '✗ Error submitting review. Try again.';
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Submit Review';
  }
});

// ===== CALCULATE & UPDATE AVERAGE RATING =====
async function updateItemRating(itemId) {
  const reviewsRef = collection(db, 'reviews');
  const q = query(reviewsRef, where('itemId', '==', itemId));
  const snapshot = await getDocs(q);

  let totalRating = 0;
  let count = 0;

  snapshot.forEach(docSnap => {
    totalRating += docSnap.data().rating;
    count++;
  });

  const avgRating = count > 0 ? (totalRating / count).toFixed(1) : 0;

  await updateDoc(doc(db, 'menu_items', itemId), {
    rating: parseFloat(avgRating),
    reviewCount: count
  });
}
