import { auth, db } from './firebase-config.js';
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { 
  collection, getDocs, doc, updateDoc, deleteDoc, addDoc, 
  query, orderBy, where
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const ADMIN_EMAIL = "someonediffer21@gmail.com";

// ===== CHECK ADMIN ACCESS =====
onAuthStateChanged(auth, (user) => {
  const accessDenied = document.getElementById('accessDenied');
  const adminContent = document.getElementById('adminContent');

  if (!user || user.email !== ADMIN_EMAIL) {
    accessDenied.style.display = 'block';
    adminContent.style.display = 'none';
    return;
  }

  accessDenied.style.display = 'none';
  adminContent.style.display = 'block';

  loadAllOrders();
  loadAllMessages();
  loadAllMenuItems();
});

// ===== TAB SWITCHING =====
document.querySelectorAll('.tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(tc => tc.classList.remove('active'));
    tab.classList.add('active');
    document.getElementById(tab.getAttribute('data-tab')).classList.add('active');
  });
});

// ===== LOGOUT =====
document.getElementById('logoutBtn').addEventListener('click', async () => {
  await signOut(auth);
  window.location.href = 'index.html';
});

// ============================================
// ORDERS MANAGEMENT
// ============================================
let allOrdersCache = [];

async function loadAllOrders() {
  const container = document.getElementById('allOrdersContainer');
  try {
    const ordersRef = collection(db, 'orders');
    const snapshot = await getDocs(ordersRef);

    allOrdersCache = [];
    snapshot.forEach(docSnap => {
      allOrdersCache.push({ id: docSnap.id, ...docSnap.data() });
    });

    allOrdersCache.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));

    renderOrders(allOrdersCache);
    updateStats();

  } catch (error) {
    console.error('Error loading orders:', error);
    container.innerHTML = '<p style="color:red;">Error loading orders</p>';
  }
}

function renderOrders(orders) {
  const container = document.getElementById('allOrdersContainer');
  
  if (orders.length === 0) {
    container.innerHTML = '<p style="text-align:center; color:#999; padding:30px;">No orders found</p>';
    return;
  }

  container.innerHTML = '';

  orders.forEach(order => {
    const orderDate = order.createdAt ? 
      new Date(order.createdAt.seconds * 1000).toLocaleString() : 'N/A';

    let itemsList = order.items.map(item => 
      `${item.icon || ''} ${item.name} x${item.quantity}`
    ).join(', ');

    container.innerHTML += `
      <div class="admin-order-card">
        <div class="order-header">
          <span class="order-id">#${order.id.substring(0,8).toUpperCase()}</span>
          <select class="status-select" data-id="${order.id}">
            <option value="pending" ${order.status === 'pending' ? 'selected' : ''}>Pending</option>
            <option value="preparing" ${order.status === 'preparing' ? 'selected' : ''}>Preparing</option>
            <option value="ready" ${order.status === 'ready' ? 'selected' : ''}>Ready</option>
            <option value="completed" ${order.status === 'completed' ? 'selected' : ''}>Completed</option>
          </select>
        </div>
        <p class="customer-info">👤 ${order.userName} (${order.userEmail})</p>
        <p class="customer-info">📞 ${order.phone} | ${order.deliveryType === 'delivery' ? '🚚 Delivery' : '🏪 Pickup'}</p>
        ${order.deliveryType === 'delivery' ? `<p class="customer-info">📍 ${order.address}</p>` : ''}
        <p class="customer-info">📅 ${orderDate}</p>
        <p style="margin: 10px 0; color: #555;">${itemsList}</p>
        ${order.notes && order.notes !== 'None' ? `<p class="customer-info">📝 Note: ${order.notes}</p>` : ''}
        <p style="font-weight: 700; color: var(--primary); margin-top: 10px;">Total: $${order.totalAmount.toFixed(2)}</p>
      </div>
    `;
  });

  // Attach status change listeners
  document.querySelectorAll('.status-select').forEach(select => {
    select.addEventListener('change', async (e) => {
      const orderId = e.target.getAttribute('data-id');
      const newStatus = e.target.value;
      
      try {
        await updateDoc(doc(db, 'orders', orderId), { status: newStatus });
        
        // Update cache
        const orderInCache = allOrdersCache.find(o => o.id === orderId);
        if (orderInCache) orderInCache.status = newStatus;
        
      } catch (error) {
        alert('Error updating status: ' + error.message);
      }
    });
  });
}

// Filter orders
document.getElementById('orderStatusFilter').addEventListener('change', (e) => {
  const filter = e.target.value;
  if (filter === 'all') {
    renderOrders(allOrdersCache);
  } else {
    renderOrders(allOrdersCache.filter(o => o.status === filter));
  }
});

function updateStats() {
  document.getElementById('statOrders').textContent = allOrdersCache.length;
  
  const revenue = allOrdersCache.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
  document.getElementById('statRevenue').textContent = `$${revenue.toFixed(2)}`;
}

// ============================================
// MESSAGES MANAGEMENT
// ============================================
async function loadAllMessages() {
  const container = document.getElementById('allMessagesContainer');
  try {
    const messagesRef = collection(db, 'messages');
    const snapshot = await getDocs(messagesRef);

    let messages = [];
    let unreadCount = 0;
    
    snapshot.forEach(docSnap => {
      const data = docSnap.data();
      messages.push({ id: docSnap.id, ...data });
      if (!data.read) unreadCount++;
    });

    messages.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));

    document.getElementById('statMessages').textContent = unreadCount;

    if (messages.length === 0) {
      container.innerHTML = '<p style="text-align:center; color:#999; padding:30px;">No messages yet</p>';
      return;
    }

    container.innerHTML = '';
    messages.forEach(msg => {
      const msgDate = msg.createdAt ? 
        new Date(msg.createdAt.seconds * 1000).toLocaleString() : 'N/A';

      container.innerHTML += `
        <div class="admin-message-card message-card ${!msg.read ? 'unread' : ''}">
          <div class="message-header">
            <strong>${msg.name}</strong>
            <span class="message-date">${msgDate}</span>
          </div>
          <p style="color:#777; font-size:0.9rem;">📧 ${msg.email}</p>
          <p style="margin-top:10px; color:#555;">${msg.message}</p>
          ${!msg.read ? `<button class="icon-btn edit-icon-btn" data-id="${msg.id}" style="margin-top:10px;">Mark as Read</button>` : ''}
        </div>
      `;
    });

    document.querySelectorAll('.message-card .edit-icon-btn').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        const msgId = e.target.getAttribute('data-id');
        await updateDoc(doc(db, 'messages', msgId), { read: true });
        loadAllMessages();
      });
    });

  } catch (error) {
    console.error('Error loading messages:', error);
    container.innerHTML = '<p style="color:red;">Error loading messages</p>';
  }
}

// ============================================
// MENU MANAGEMENT
// ============================================
async function loadAllMenuItems() {
  const container = document.getElementById('allMenuContainer');
  try {
    const menuRef = collection(db, 'menu_items');
    const snapshot = await getDocs(menuRef);

    document.getElementById('statMenuItems').textContent = snapshot.size;

    if (snapshot.empty) {
      container.innerHTML = '<p style="text-align:center; color:#999; padding:30px;">No menu items yet</p>';
      return;
    }

    container.innerHTML = '';
    snapshot.forEach(docSnap => {
      const item = docSnap.data();
      const itemId = docSnap.id;

      container.innerHTML += `
        <div class="admin-menu-card">
          <div class="menu-admin-item">
            <div class="menu-admin-icon">${item.icon}</div>
            <div class="menu-admin-details">
              <h4>${item.name} ${!item.available ? '<span class="unavailable-badge">Unavailable</span>' : ''}</h4>
              <p style="color:#777; font-size:0.85rem;">${item.category} | $${item.price.toFixed(2)} | ⭐${item.rating}</p>
            </div>
            <div class="menu-admin-actions">
              <button class="icon-btn edit-icon-btn" data-id="${itemId}">Edit</button>
              <button class="icon-btn delete-icon-btn" data-id="${itemId}">Delete</button>
            </div>
          </div>
        </div>
      `;
    });

    attachMenuActionListeners();

  } catch (error) {
    console.error('Error loading menu:', error);
    container.innerHTML = '<p style="color:red;">Error loading menu items</p>';
  }
}

function attachMenuActionListeners() {
  document.querySelectorAll('.menu-admin-actions .edit-icon-btn').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      const itemId = e.target.getAttribute('data-id');
      await openEditModal(itemId);
    });
  });

  document.querySelectorAll('.menu-admin-actions .delete-icon-btn').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      const itemId = e.target.getAttribute('data-id');
      if (confirm('Delete this menu item?')) {
        await deleteDoc(doc(db, 'menu_items', itemId));
        loadAllMenuItems();
      }
    });
  });
}

// ===== MODAL HANDLING =====
const menuModal = document.getElementById('menuModal');
const menuItemForm = document.getElementById('menuItemForm');

document.getElementById('addMenuItemBtn').addEventListener('click', () => {
  document.getElementById('modalTitle').textContent = 'Add Menu Item';
  menuItemForm.reset();
  document.getElementById('menuItemId').value = '';
  menuModal.style.display = 'flex';
});

document.getElementById('closeModalBtn').addEventListener('click', () => {
  menuModal.style.display = 'none';
});

async function openEditModal(itemId) {
  const menuRef = collection(db, 'menu_items');
  const snapshot = await getDocs(menuRef);
  
  snapshot.forEach(docSnap => {
    if (docSnap.id === itemId) {
      const item = docSnap.data();
      document.getElementById('modalTitle').textContent = 'Edit Menu Item';
      document.getElementById('menuItemId').value = itemId;
      document.getElementById('itemName').value = item.name;
      document.getElementById('itemCategory').value = item.category;
      document.getElementById('itemDescription').value = item.description;
      document.getElementById('itemPrice').value = item.price;
      document.getElementById('itemIcon').value = item.icon;
      document.getElementById('itemRating').value = item.rating;
      document.getElementById('itemAvailable').checked = item.available;
      menuModal.style.display = 'flex';
    }
  });
}

menuItemForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const itemId = document.getElementById('menuItemId').value;
  const itemData = {
    name: document.getElementById('itemName').value.trim(),
    category: document.getElementById('itemCategory').value,
    description: document.getElementById('itemDescription').value.trim(),
    price: parseFloat(document.getElementById('itemPrice').value),
    icon: document.getElementById('itemIcon').value.trim(),
    rating: parseFloat(document.getElementById('itemRating').value),
    available: document.getElementById('itemAvailable').checked
  };

  try {
    if (itemId) {
      await updateDoc(doc(db, 'menu_items', itemId), itemData);
    } else {
      await addDoc(collection(db, 'menu_items'), itemData);
    }

    menuModal.style.display = 'none';
    loadAllMenuItems();
    alert('✓ Menu item saved successfully!');

  } catch (error) {
    alert('Error saving item: ' + error.message);
  }
});
