import { storage, db } from './firebase-config.js';
import { ref, uploadBytes, getDownloadURL } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-storage.js";
import { addDoc, collection, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { showToast } from './toast.js';

async function uploadMenuItem(file, itemData) {
  try {
    showToast('Uploading image...', 'info');

    // Upload image to Storage
    const storageRef = ref(storage, `menu_images/${Date.now()}_${file.name}`);
    const snapshot = await uploadBytes(storageRef, file);
    const imageUrl = await getDownloadURL(snapshot.ref);

    // Save item with image URL to Firestore
    await addDoc(collection(db, 'menu_items'), {
      ...itemData,
      image: imageUrl,
      created_at: serverTimestamp()
    });

    showToast('Menu item added successfully!', 'success');
  } catch (error) {
    showToast('Upload failed: ' + error.message, 'error');
  }
}

// HTML form example (admin dashboard):
/*
<form id="menuItemForm">
  <input type="text" id="itemName" placeholder="Item name" required>
  <input type="number" id="itemPrice" placeholder="Price" required>
  <select id="itemCategory">
    <option value="coffee">Coffee</option>
    <option value="food">Food</option>
    <option value="desserts">Desserts</option>
  </select>
  <input type="file" id="itemImage" accept="image/*" required>
  <button type="submit">Add Item</button>
</form>
*/

document.getElementById('menuItemForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const file = document.getElementById('itemImage').files[0];
  const itemData = {
    name: document.getElementById('itemName').value,
    price: parseFloat(document.getElementById('itemPrice').value),
    category: document.getElementById('itemCategory').value,
    available: true
  };
  await uploadMenuItem(file, itemData);
});
