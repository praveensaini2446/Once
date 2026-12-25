// ===== CART MANAGEMENT =====

function getCart() {
  return JSON.parse(localStorage.getItem('cart')) || [];
}

function saveCart(cart) {
  localStorage.setItem('cart', JSON.stringify(cart));
  updateCartCount();
  renderCart();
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

function changeQuantity(id, delta) {
  let cart = getCart();
  const item = cart.find(i => i.id === id);
  
  if (item) {
    item.quantity += delta;
    if (item.quantity <= 0) {
      cart = cart.filter(i => i.id !== id);
    }
  }
  
  saveCart(cart);
}

function removeItem(id) {
  let cart = getCart();
  cart = cart.filter(i => i.id !== id);
  saveCart(cart);
}

function clearCart() {
  if (confirm('Are you sure you want to clear your cart?')) {
    localStorage.removeItem('cart');
    updateCartCount();
    renderCart();
  }
}

function renderCart() {
  const cart = getCart();
  const cartContent = document.getElementById('cartContent');
  const emptyMessage = document.getElementById('emptyCartMessage');
  const cartSummary = document.getElementById('cartSummary');

  if (cart.length === 0) {
    cartContent.innerHTML = '';
    emptyMessage.style.display = 'block';
    cartSummary.style.display = 'none';
    return;
  }

  emptyMessage.style.display = 'none';
  cartSummary.style.display = 'block';

  cartContent.innerHTML = '';

  cart.forEach(item => {
    const itemTotal = (item.price * item.quantity).toFixed(2);
    
    const itemHTML = `
      <div class="cart-item">
        <div class="cart-item-icon">${item.icon}</div>
        <div class="cart-item-details">
          <h3>${item.name}</h3>
          <p class="cart-item-price">$${item.price.toFixed(2)} each</p>
        </div>
        <div class="cart-item-controls">
          <button class="qty-btn" data-action="decrease" data-id="${item.id}">−</button>
          <span class="qty-display">${item.quantity}</span>
          <button class="qty-btn" data-action="increase" data-id="${item.id}">+</button>
        </div>
        <span class="item-total">$${itemTotal}</span>
        <button class="remove-btn" data-action="remove" data-id="${item.id}">✕</button>
      </div>
    `;

    cartContent.insertAdjacentHTML('beforeend', itemHTML);
  });

  attachCartItemListeners();
  updateSummary();
}

function attachCartItemListeners() {
  document.querySelectorAll('[data-action="increase"]').forEach(btn => {
    btn.addEventListener('click', () => changeQuantity(btn.getAttribute('data-id'), 1));
  });

  document.querySelectorAll('[data-action="decrease"]').forEach(btn => {
    btn.addEventListener('click', () => changeQuantity(btn.getAttribute('data-id'), -1));
  });

  document.querySelectorAll('[data-action="remove"]').forEach(btn => {
    btn.addEventListener('click', () => removeItem(btn.getAttribute('data-id')));
  });
}

function updateSummary() {
  const cart = getCart();
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const tax = subtotal * 0.1;
  const total = subtotal + tax;

  document.getElementById('subtotal').textContent = `$${subtotal.toFixed(2)}`;
  document.getElementById('tax').textContent = `$${tax.toFixed(2)}`;
  document.getElementById('total').textContent = `$${total.toFixed(2)}`;
}

// ===== EVENT LISTENERS =====
document.addEventListener('DOMContentLoaded', () => {
  renderCart();
  updateCartCount();

  const clearBtn = document.getElementById('clearCartBtn');
  if (clearBtn) {
    clearBtn.addEventListener('click', clearCart);
  }

  const checkoutBtn = document.getElementById('checkoutBtn');
  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', () => {
      const cart = getCart();
      if (cart.length === 0) {
        alert('Your cart is empty!');
        return;
      }
      window.location.href = 'checkout.html';
    });
  }
});
