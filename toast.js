// toast.js - Reusable toast notification system

// Create container once
let toastContainer = document.getElementById('toastContainer');
if (!toastContainer) {
  toastContainer = document.createElement('div');
  toastContainer.id = 'toastContainer';
  toastContainer.className = 'toast-container';
  document.body.appendChild(toastContainer);
}

const icons = {
  success: '✓',
  error: '✗',
  info: 'ℹ',
  warning: '⚠'
};

export function showToast(message, type = 'info', duration = 4000) {
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span>${icons[type]}</span><span>${message}</span>`;

  toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('hide');
    setTimeout(() => toast.remove(), 300);
  }, duration);
}

// Usage examples:
// showToast('Item added to cart!', 'success');
// showToast('Please login first', 'error');
// showToast('Order status updated', 'info');
// showToast('Low stock warning', 'warning');
