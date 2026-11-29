const cardElements = Array.from(document.querySelectorAll("#productGrid .product-card"));

const products = cardElements.map((card) => {
  const imgEl = card.querySelector("img");
  return {
    id: Number(card.dataset.id),
    name: card.dataset.name,
    category: card.dataset.category,
    price: Number(card.dataset.price),
    rating: card.dataset.rating,
    reviews: card.dataset.reviews,
    fabric: card.dataset.fabric,
    sizes: card.dataset.sizes.split(",").map((s) => s.trim()),
    imgEl: imgEl,
    cardEl: card
  };
});

let activeProduct = null;
let selectedModalSize = "";
let cart = [];

// DOM Elements
const productGrid = document.getElementById("productGrid");
const searchInput = document.getElementById("searchInput");
const sortFilter = document.getElementById("sortFilter");
const categoryTabs = document.getElementById("categoryTabs");
const resetFiltersBtn = document.getElementById("resetFiltersBtn");
const resultsInfo = document.getElementById("resultsInfo");

// Modal Elements
const productModal = document.getElementById("productModal");
const closeModalBtn = document.getElementById("closeModalBtn");
const modalImg = document.getElementById("modalImg");
const modalTitle = document.getElementById("modalTitle");
const modalPrice = document.getElementById("modalPrice");
const modalRating = document.getElementById("modalRating");
const modalReviews = document.getElementById("modalReviews");
const modalCategory = document.getElementById("modalCategory");
const modalFabric = document.getElementById("modalFabric");
const modalSizeButtons = document.getElementById("modalSizeButtons");
const modalSizeError = document.getElementById("modalSizeError");
const modalAddToCartBtn = document.getElementById("modalAddToCartBtn");

// Height & Weight Finder inside Modal
const toggleFinderBtn = document.getElementById("toggleFinderBtn");
const sizeFinderPanel = document.getElementById("sizeFinderPanel");
const heightInput = document.getElementById("heightInput");
const weightInput = document.getElementById("weightInput");
const calcSizeBtn = document.getElementById("calcSizeBtn");
const finderFeedback = document.getElementById("finderFeedback");

// Cart Elements
const cartDrawer = document.getElementById("cartDrawer");
const overlay = document.getElementById("overlay");
const toggleCartBtn = document.getElementById("toggleCartBtn");
const closeCartBtn = document.getElementById("closeCartBtn");
const cartItemsEl = document.getElementById("cartItems");
const cartCountEl = document.getElementById("cartCount");
const cartTotalEl = document.getElementById("cartTotal");
const cartMessageEl = document.getElementById("cartMessage");
const checkoutBtn = document.getElementById("checkoutBtn");

function getSelectedCategory() {
  const checked = document.querySelector('input[name="catRadio"]:checked');
  return checked ? checked.value : "all";
}

function getSelectedPriceRange() {
  const checked = document.querySelector('input[name="priceRadio"]:checked');
  return checked ? checked.value : "all";
}

function getFilteredProducts() {
  const query = searchInput.value.trim().toLowerCase();
  const category = getSelectedCategory();
  const priceRange = getSelectedPriceRange();
  const sortBy = sortFilter.value;

  const filtered = products.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(query) ||
      item.category.toLowerCase().includes(query);

    const matchesCategory = category === "all" || item.category === category;

    let matchesPrice = true;
    if (priceRange === "under-600") matchesPrice = item.price < 600;
    else if (priceRange === "600-800") matchesPrice = item.price >= 600 && item.price <= 800;
    else if (priceRange === "above-800") matchesPrice = item.price > 800;

    return matchesSearch && matchesCategory && matchesPrice;
  });

  if (sortBy === "low-high") return [...filtered].sort((a, b) => a.price - b.price);
  if (sortBy === "high-low") return [...filtered].sort((a, b) => b.price - a.price);
  return filtered;
}

// Render Clean Meesho Cards (No Size/Cart buttons on outer grid)
function renderProducts() {
  const list = getFilteredProducts();
  resultsInfo.textContent = `Showing ${list.length} of ${products.length} products`;

  cardElements.forEach((card) => {
    card.style.display = "none";
  });

  const oldEmpty = productGrid.querySelector(".empty-state");
  if (oldEmpty) oldEmpty.remove();

  if (list.length === 0) {
    const emptyDiv = document.createElement("div");
    emptyDiv.className = "empty-state";
    emptyDiv.textContent = "No matching products found.";
    productGrid.appendChild(emptyDiv);
    return;
  }

  list.forEach((product) => {
    const card = product.cardEl;
    const thumb = card.querySelector(".product-thumb");

    const oldBody = card.querySelector(".product-body");
    if (oldBody) oldBody.remove();

    const bodyDiv = document.createElement("div");
    bodyDiv.className = "product-body";
    bodyDiv.innerHTML = `
      <h3 class="product-title">${product.name}</h3>
      <div class="product-price-row">
        <span class="price">₹${product.price}</span>
        <span class="onwards">onwards</span>
      </div>
      <span class="delivery-badge">Free Delivery</span>
      <div class="card-rating-row">
        <span class="rating-pill">${product.rating} ★</span>
        <span class="reviews-text">${product.reviews}</span>
      </div>
    `;

    card.appendChild(thumb);
    card.appendChild(bodyDiv);
    card.style.display = "flex";
    productGrid.appendChild(card);
  });
}

// Open Product Detail Modal when user clicks a card
function openProductModal(product) {
  activeProduct = product;
  selectedModalSize = "";
  modalSizeError.textContent = "";
  finderFeedback.textContent = "";

  modalImg.src = product.imgEl.src;
  modalImg.alt = product.name;
  modalTitle.textContent = product.name;
  modalPrice.textContent = product.price;
  modalRating.textContent = product.rating;
  modalReviews.textContent = product.reviews;
  modalCategory.textContent = product.category;
  modalFabric.textContent = product.fabric;

  renderModalSizes();

  productModal.classList.add("open");
  overlay.classList.add("show");
}

function renderModalSizes() {
  if (!activeProduct) return;
  modalSizeButtons.innerHTML = activeProduct.sizes
    .map((size) => {
      const selectedClass = selectedModalSize === size ? "selected" : "";
      return `
        <button type="button" class="modal-size-btn ${selectedClass}" data-size="${size}">
          ${size}
        </button>
      `;
    })
    .join("");
}

function closeAllOverlays() {
  productModal.classList.remove("open");
  cartDrawer.classList.remove("open");
  overlay.classList.remove("show");
}

function calculateRecommendedSize(heightCm, weightKg, availableSizes) {
  // Footwear sizes
  if (availableSizes.includes("7") || availableSizes.includes("8")) {
    if (heightCm < 162) return availableSizes.includes("7") ? "7" : availableSizes[0];
    if (heightCm < 175) return availableSizes.includes("8") ? "8" : availableSizes[0];
    return availableSizes.includes("9") ? "9" : availableSizes[availableSizes.length - 1];
  }

  // Clothing sizes (S, M, L, XL)
  let score = 1;
  if (weightKg < 52) score = 1;
  else if (weightKg < 64) score = 2;
  else if (weightKg < 76) score = 3;
  else score = 4;

  if (heightCm >= 175 && score < 4) score += 1;
  else if (heightCm <= 152 && score > 1) score -= 1;

  const map = { 1: "S", 2: "M", 3: "L", 4: "XL" };
  const ideal = map[score];
  return availableSizes.includes(ideal) ? ideal : availableSizes[0];
}

function renderCart() {
  const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const totalAmount = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  cartCountEl.textContent = totalCount;
  cartTotalEl.textContent = `₹${totalAmount}`;

  if (cart.length === 0) {
    cartItemsEl.innerHTML = `<p style="color:#616173;">Your cart is empty. Click any product to select size and add.</p>`;
    return;
  }

  cartItemsEl.innerHTML = cart
    .map(
      (item, idx) => `
      <div class="cart-item">
        <div class="cart-item-top">
          <div>
            <strong>${item.name}</strong>
            <div><span class="cart-item-size">Size: ${item.size}</span></div>
          </div>
          <strong>₹${item.price * item.qty}</strong>
        </div>
        <div class="cart-item-bottom">
          <div class="qty-controls">
            <button type="button" class="qty-btn" data-qty-idx="${idx}" data-delta="-1">-</button>
            <span>${item.qty}</span>
            <button type="button" class="qty-btn" data-qty-idx="${idx}" data-delta="1">+</button>
          </div>
          <button type="button" class="remove-btn" data-remove-idx="${idx}">Remove</button>
        </div>
      </div>
    `
    )
    .join("");
}

// Event Listeners
productGrid.addEventListener("click", (e) => {
  const card = e.target.closest(".product-card");
  if (!card) return;
  const prodId = Number(card.dataset.id);
  const product = products.find((p) => p.id === prodId);
  if (product) openProductModal(product);
});

modalSizeButtons.addEventListener("click", (e) => {
  const btn = e.target.closest(".modal-size-btn");
  if (!btn) return;
  selectedModalSize = btn.dataset.size;
  modalSizeError.textContent = "";
  renderModalSizes();
});

toggleFinderBtn.addEventListener("click", () => {
  sizeFinderPanel.style.display =
    sizeFinderPanel.style.display === "none" ? "block" : "none";
});

calcSizeBtn.addEventListener("click", () => {
  if (!activeProduct) return;
  const h = Number(heightInput.value);
  const w = Number(weightInput.value);

  if (!h || !w || h < 100 || h > 230 || w < 25 || w > 160) {
    finderFeedback.style.color = "#b91c1c";
    finderFeedback.textContent = "Please enter valid Height (100-230 cm) & Weight (25-160 kg).";
    return;
  }

  const bestSize = calculateRecommendedSize(h, w, activeProduct.sizes);
  selectedModalSize = bestSize;
  modalSizeError.textContent = "";
  renderModalSizes();

  finderFeedback.style.color = "#038d63";
  finderFeedback.textContent = `✓ Best Fit for you: Size ${bestSize} (Auto-selected!)`;
});

modalAddToCartBtn.addEventListener("click", () => {
  if (!activeProduct) return;
  if (!selectedModalSize) {
    modalSizeError.textContent = "Please select a size first!";
    return;
  }

  const existing = cart.find(
    (item) => item.id === activeProduct.id && item.size === selectedModalSize
  );

  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({
      id: activeProduct.id,
      name: activeProduct.name,
      price: activeProduct.price,
      size: selectedModalSize,
      qty: 1
    });
  }

  renderCart();
  productModal.classList.remove("open");
  cartDrawer.classList.add("open");
  overlay.classList.add("show");
});

searchInput.addEventListener("input", renderProducts);
sortFilter.addEventListener("change", renderProducts);

document.querySelectorAll('input[name="catRadio"], input[name="priceRadio"]').forEach((radio) => {
  radio.addEventListener("change", () => {
    const activeCat = getSelectedCategory();
    categoryTabs.querySelectorAll(".tab-btn").forEach((t) => {
      t.classList.toggle("active", t.dataset.cat === activeCat);
    });
    renderProducts();
  });
});

categoryTabs.addEventListener("click", (e) => {
  const tab = e.target.closest(".tab-btn");
  if (!tab) return;
  const cat = tab.dataset.cat;
  categoryTabs.querySelectorAll(".tab-btn").forEach((t) => t.classList.remove("active"));
  tab.classList.add("active");

  const radio = document.querySelector(`input[name="catRadio"][value="${cat}"]`);
  if (radio) radio.checked = true;
  renderProducts();
});

resetFiltersBtn.addEventListener("click", () => {
  searchInput.value = "";
  sortFilter.value = "default";
  document.querySelector('input[name="catRadio"][value="all"]').checked = true;
  document.querySelector('input[name="priceRadio"][value="all"]').checked = true;
  categoryTabs.querySelectorAll(".tab-btn").forEach((t) => {
    t.classList.toggle("active", t.dataset.cat === "all");
  });
  renderProducts();
});

cartItemsEl.addEventListener("click", (e) => {
  const qtyBtn = e.target.closest("[data-qty-idx]");
  if (qtyBtn) {
    const idx = Number(qtyBtn.dataset.qtyIdx);
    const delta = Number(qtyBtn.dataset.delta);
    cart[idx].qty += delta;
    if (cart[idx].qty <= 0) cart.splice(idx, 1);
    renderCart();
    return;
  }

  const removeBtn = e.target.closest("[data-remove-idx]");
  if (removeBtn) {
    cart.splice(Number(removeBtn.dataset.removeIdx), 1);
    renderCart();
  }
});

toggleCartBtn.addEventListener("click", () => {
  productModal.classList.remove("open");
  cartDrawer.classList.add("open");
  overlay.classList.add("show");
});

closeModalBtn.addEventListener("click", closeAllOverlays);
closeCartBtn.addEventListener("click", closeAllOverlays);
overlay.addEventListener("click", closeAllOverlays);

checkoutBtn.addEventListener("click", () => {
  if (cart.length === 0) {
    cartMessageEl.textContent = "Add an item first!";
    return;
  }
  cartMessageEl.textContent = "Order placed successfully! (Demo)";
});

// Init
renderProducts();
renderCart();
