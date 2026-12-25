import { auth, db } from './firebase-config.js';
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { collection, addDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

let currentUser = null;

function getCart() {
  return JSON.parse(localStorage.getItem('cart')) || [];
}

// ===== CHECK AUTH =====
onAuthStateChanged(auth, (user) => {
  const notLoggedIn = document.getElementById('notLoggedInMessage');
  const checkoutWrapper = document.getElementById('checkoutWrapper');

  if (!user) {
    notLoggedIn.style.display = 'block';
    checkoutWrapper.style.display = 'none';
    return;
  }

  currentUser = user;

  const cart = getCart();
  if (cart.length === 0) {
    alert('Your cart is empty! Redirecting to menu...');
    window.location.href = 'index.html#menu';
    return;
  }

  notLoggedIn.style.display = 'none';
  checkoutWrapper.style.display = 'block';

  renderOrderSummary();
});

// ===== RENDER ORDER SUMMARY =====
function renderOrderSummary() {
  const cart = getCart();
  const itemsList = document.getElementById('orderItemsList');
  itemsList.innerHTML = '';

  cart.forEach(item => {
    const itemTotal = (item.price * item.quantity).toFixed(2);
    itemsList.innerHTML += `
      <div class="order-item-row">
        <span>${item.icon} ${item.name} x${item.quantity}</span>
        <span>$${itemTotal}</span>
      </div>
    `;
  });

  calculateTotals();
}

function calculateTotals() {
  const cart = getCart();
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  
  const deliveryType = document.querySelector('input[name="deliveryType"]:checked').value;
  const deliveryFee = deliveryType === 'delivery' ? 5 : 0;
  
  const tax = (subtotal + deliveryFee) * 0.1;
  const total = subtotal + deliveryFee + tax;

  document.getElementById('co-subtotal').textContent = `$${subtotal.toFixed(2)}`;
  document.getElementById('co-delivery').textContent = `$${deliveryFee.toFixed(2)}`;
  document.getElementById('co-tax').textContent = `$${tax.toFixed(2)}`;
  document.getElementById('co-total').textContent = `$${total.toFixed(2)}`;

  return { subtotal, deliveryFee, tax, total };
}

// ===== DELIVERY TYPE TOGGLE =====
document.querySelectorAll('input[name="deliveryType"]').forEach(radio => {
  radio.addEventListener('change', () => {
    const addressGroup = document.getElementById('addressGroup');
    const addressInput = document.getElementById('address');
    
    if (radio.value === 'delivery' && radio.checked) {
      addressGroup.style.display = 'block';
      addressInput.required = true;
    } else {
      addressGroup.style.display = 'none';
      addressInput.required = false;
    }
    
    calculateTotals();
  });
});

// ===== PLACE ORDER =====
document.getElementById('checkoutForm').addEventListener('submit', async (e) => {
  e.preventDefault();

  if (!currentUser) {
    alert('Please login first!');
    return;
  }

  const errorEl = document.getElementById('checkoutError');
  const placeOrderBtn = document.getElementById('placeOrderBtn');
  errorEl.textContent = '';

  const deliveryType = document.querySelector('input[name="deliveryType"]:checked').value;
  const address = document.getElementById('address').value.trim();
  const phone = document.getElementById('phone').value.trim();
  const notes = document.getElementById('notes').value.trim();
  const paymentMethod = document.querySelector('input[name="paymentMethod"]:checked').value;

  if (deliveryType === 'delivery' && !address) {
    errorEl.textContent = '⚠ Please enter delivery address!';
    return;
  }

  if (!phone) {
    errorEl.textContent = '⚠ Please enter phone number!';
    return;
  }

  const cart = getCart();
  if (cart.length === 0) {
    errorEl.textContent = '⚠ Your cart is empty!';
    return;
  }

  const { subtotal, deliveryFee, tax, total } = calculateTotals();

  placeOrderBtn.disabled = true;
  placeOrderBtn.textContent = 'Placing Order...';

  try {
    const orderData = {
      userId: currentUser.uid,
      userEmail: currentUser.email,
      userName: currentUser.displayName || 'Customer',
      items: cart.map(item => ({
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        icon: item.icon
      })),
      subtotal: subtotal,
      deliveryFee: deliveryFee,
      tax: tax,
      totalAmount: total,
      deliveryType: deliveryType,
      address: deliveryType === 'delivery' ? address : 'N/A (Pickup)',
      phone: phone,
      notes: notes || 'None',
      paymentMethod: paymentMethod,
      status: 'pending',
      createdAt: serverTimestamp()
    };

    const docRef = await addDoc(collection(db, 'orders'), orderData);

    // Clear cart
    localStorage.removeItem('cart');

    // Show success modal
    document.getElementById('orderIdDisplay').textContent = docRef.id.substring(0, 10).toUpperCase();
    document.getElementById('successModal').style.display = 'flex';

  } catch (error) {
    console.error('Order error:', error);
    errorEl.textContent = '✗ Error placing order. Please try again.';
    placeOrderBtn.disabled = false;
    placeOrderBtn.textContent = 'Place Order';
  }
});
