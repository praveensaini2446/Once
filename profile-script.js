import { db, auth } from './firebase-config.js';
import { 
  getDoc, 
  doc, 
  collection, 
  query, 
  where, 
  getDocs, 
  updateDoc, 
  setDoc
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { onAuthStateChanged, signOut, updateProfile } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

let currentUser = null;

// ===== CHECK AUTH & LOAD USER DATA =====
onAuthStateChanged(auth, async (user) => {
  if (!user) {
    window.location.href = 'login.html';
    return;
  }

  currentUser = user;
  document.getElementById('userName').textContent = user.displayName || 'User';
  document.getElementById('userEmail').textContent = `Email: ${user.email}`;
  document.getElementById('editEmail').value = user.email;
  document.getElementById('editName').value = user.displayName || '';

  // Load additional user data from Firestore
  try {
    const userRef = doc(db, 'users', user.uid);
    const userSnap = await getDoc(userRef);

    if (userSnap.exists()) {
      const userData = userSnap.data();
      document.getElementById('userPhone').textContent = `Phone: ${userData.phone || 'Not set'}`;
      document.getElementById('editPhone').value = userData.phone || '';
      document.getElementById('editAddress').value = userData.address || '';
    } else {
      // Create user document if it doesn't exist
      await setDoc(userRef, {
        name: user.displayName || '',
        email: user.email,
        phone: '',
        address: '',
        createdAt: new Date()
      });
      document.getElementById('userPhone').textContent = 'Phone: Not set';
    }
  } catch (error) {
    console.error('Error loading user data:', error);
  }

  // Load user's orders
  loadUserOrders(user.uid);
});

// ===== LOAD USER ORDERS =====
async function loadUserOrders(userId) {
  const ordersContainer = document.getElementById('ordersContainer');

  try {
    const ordersRef = collection(db, 'orders');
    const q = query(ordersRef, where('userId', '==', userId));
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
      ordersContainer.innerHTML = `
        <div style="text-align: center; padding: 40px; color: #999;">
          <p style="font-size: 1.1rem;">No orders yet</p>
          <a href="index.html#menu" class="btn" style="margin-top: 15px;">Start Ordering</a>
        </div>
      `;
      document.getElementById('totalOrders').textContent = 'Total Orders: 0';
      return;
    }

    // Convert to array and sort by date (newest first)
    let orders = [];
    querySnapshot.forEach(docSnap => {
      orders.push({ id: docSnap.id, ...docSnap.data() });
    });

    orders.sort((a, b) => {
      const dateA = a.createdAt?.seconds || 0;
      const dateB = b.createdAt?.seconds || 0;
      return dateB - dateA;
    });

    ordersContainer.innerHTML = '';

    orders.forEach(order => {
      const orderDate = order.createdAt ? 
        new Date(order.createdAt.seconds * 1000).toLocaleDateString('en-US', {
          year: 'numeric', month: 'short', day: 'numeric',
          hour: '2-digit', minute: '2-digit'
        }) : 
        'N/A';

      let itemsList = '';
      order.items.forEach(item => {
        itemsList += `<p style="margin: 3px 0; color: #666;">${item.icon || ''} ${item.name} x${item.quantity} - $${(item.price * item.quantity).toFixed(2)}</p>`;
      });

      const statusClass = order.status === 'completed' ? 'status-completed' : 'status-pending';
      const deliveryLabel = order.deliveryType === 'delivery' ? '🚚 Delivery' : '🏪 Pickup';

      ordersContainer.innerHTML += `
        <div class="order-card">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
            <span class="order-id">Order #${order.id.substring(0, 8).toUpperCase()}</span>
            <span class="order-status ${statusClass}">${(order.status || 'pending').toUpperCase()}</span>
          </div>
          <p style="color: #999; font-size: 0.9rem; margin-bottom: 10px;">📅 ${orderDate}</p>
          ${itemsList}
          <p style="margin-top: 10px; font-weight: 600; color: var(--primary);">
            ${deliveryLabel} | Total: $${order.totalAmount.toFixed(2)}
          </p>
        </div>
      `;
    });

    document.getElementById('totalOrders').textContent = `Total Orders: ${orders.length}`;

  } catch (error) {
    console.error('Error loading orders:', error);
    ordersContainer.innerHTML = '<p style="color: red;">Error loading orders. Please refresh.</p>';
  }
}

// ===== TAB SWITCHING =====
const tabs = document.querySelectorAll('.tab');
const tabContents = document.querySelectorAll('.tab-content');

tabs.forEach(tab => {
  tab.addEventListener('click', () => {
    tabs.forEach(t => t.classList.remove('active'));
    tabContents.forEach(tc => tc.classList.remove('active'));

    tab.classList.add('active');
    document.getElementById(tab.getAttribute('data-tab')).classList.add('active');
  });
});

// ===== UPDATE PROFILE =====
document.getElementById('editProfileForm').addEventListener('submit', async (e) => {
  e.preventDefault();

  const name = document.getElementById('editName').value.trim();
  const phone = document.getElementById('editPhone').value.trim();
  const address = document.getElementById('editAddress').value.trim();
  const submitBtn = e.target.querySelector('button[type="submit"]');

  submitBtn.textContent = 'Saving...';
  submitBtn.disabled = true;

  try {
    // Update Firebase Auth profile
    await updateProfile(currentUser, { displayName: name });

    // Update Firestore user document
    const userRef = doc(db, 'users', currentUser.uid);
    await setDoc(userRef, {
      name: name,
      email: currentUser.email,
      phone: phone,
      address: address,
      updatedAt: new Date()
    }, { merge: true });

    alert('✓ Profile updated successfully!');
    document.getElementById('userName').textContent = name;
    document.getElementById('userPhone').textContent = `Phone: ${phone || 'Not set'}`;

  } catch (error) {
    alert('Error updating profile: ' + error.message);
    console.error(error);
  } finally {
    submitBtn.textContent = 'Save Changes';
    submitBtn.disabled = false;
  }
});

// ===== LOGOUT =====
document.getElementById('logoutBtn').addEventListener('click', async () => {
  if (confirm('Are you sure you want to logout?')) {
    try {
      await signOut(auth);
      window.location.href = 'index.html';
    } catch (error) {
      console.error('Logout error:', error);
    }
  }
});
