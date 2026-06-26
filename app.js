const state = {
  products: [],
  cart: JSON.parse(localStorage.getItem("novaCart") || "[]"),
  filters: {
    search: "",
    category: "All"
  }
};

const productsGrid = document.getElementById("productsGrid");
const cartItems = document.getElementById("cartItems");
const cartBadge = document.getElementById("cartBadge");
const cartCountBadge = document.getElementById("cartCountBadge");
const cartTotal = document.getElementById("cartTotal");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const checkoutBtn = document.getElementById("checkoutBtn");
const viewCartBtn = document.getElementById("viewCartBtn");
const scrollToCart = document.getElementById("scrollToCart");

function formatCurrency(value) {
  return `$${value.toFixed(2)}`;
}

function saveCart() {
  localStorage.setItem("novaCart", JSON.stringify(state.cart));
}

function getProductById(id) {
  return state.products.find((product) => product.id === id);
}

function updateCartSummary() {
  const itemCount = state.cart.reduce((sum, item) => sum + item.quantity, 0);
  const total = state.cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  cartBadge.textContent = itemCount;
  cartCountBadge.textContent = `${itemCount} item${itemCount === 1 ? "" : "s"}`;
  cartTotal.textContent = formatCurrency(total);
}

function renderProducts() {
  const query = state.filters.search.toLowerCase();
  const filteredProducts = state.products.filter((product) => {
    const matchesCategory = state.filters.category === "All" || product.category === state.filters.category;
    const matchesSearch =
      product.name.toLowerCase().includes(query) ||
      product.description.toLowerCase().includes(query) ||
      product.category.toLowerCase().includes(query);
    return matchesCategory && matchesSearch;
  });

  const uniqueCategories = ["All", ...new Set(state.products.map((product) => product.category))];
  categoryFilter.innerHTML = uniqueCategories
    .map((category) => `<option value="${category}" ${category === state.filters.category ? "selected" : ""}>${category}</option>`)
    .join("");

  if (!filteredProducts.length) {
    productsGrid.innerHTML = '<div class="col-12"><div class="alert alert-light">No products match your current search.</div></div>';
    return;
  }

  productsGrid.innerHTML = filteredProducts
    .map(
      (product) => `
        <div class="col-md-6">
          <div class="product-card p-3 rounded-4 h-100">
            <img src="${product.image}" alt="${product.name}" class="product-image w-100 mb-3" />
            <div class="d-flex justify-content-between align-items-start gap-2">
              <div>
                <h5 class="fw-semibold mb-1">${product.name}</h5>
                <p class="text-muted small mb-2">${product.category}</p>
              </div>
              <span class="badge text-bg-light">${formatCurrency(product.price)}</span>
            </div>
            <p class="text-muted small">${product.description}</p>
            <button class="btn btn-primary w-100 add-to-cart" data-id="${product.id}">Add to cart</button>
          </div>
        </div>
      `
    )
    .join("");
}

function renderCart() {
  if (!state.cart.length) {
    cartItems.innerHTML = '<div class="empty-cart">Your cart is empty. Add a few products to see them here.</div>';
    updateCartSummary();
    return;
  }

  cartItems.innerHTML = state.cart
    .map(
      (item) => `
        <div class="cart-item">
          <div class="d-flex justify-content-between align-items-start">
            <div>
              <h6 class="fw-semibold mb-1">${item.name}</h6>
              <p class="small text-muted mb-2">${formatCurrency(item.price)}</p>
            </div>
            <button class="btn btn-link btn-sm p-0 text-danger remove-item" data-id="${item.id}">Remove</button>
          </div>
          <div class="d-flex justify-content-between align-items-center mt-2">
            <div class="quantity-controls d-flex align-items-center gap-2">
              <button class="btn btn-outline-secondary btn-sm change-qty" data-id="${item.id}" data-action="decrease">-</button>
              <span class="fw-semibold">${item.quantity}</span>
              <button class="btn btn-outline-secondary btn-sm change-qty" data-id="${item.id}" data-action="increase">+</button>
            </div>
            <span class="fw-semibold">${formatCurrency(item.price * item.quantity)}</span>
          </div>
        </div>
      `
    )
    .join("");

  updateCartSummary();
}

function addToCart(productId) {
  const product = getProductById(productId);
  if (!product) return;

  const existingItem = state.cart.find((item) => item.id === productId);
  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    state.cart.push({ id: product.id, name: product.name, price: product.price, quantity: 1 });
  }

  saveCart();
  renderCart();
}

function updateCartItem(productId, action) {
  const item = state.cart.find((entry) => entry.id === productId);
  if (!item) return;

  if (action === "increase") {
    item.quantity += 1;
  } else if (action === "decrease") {
    item.quantity -= 1;
  }

  if (item.quantity <= 0) {
    state.cart = state.cart.filter((entry) => entry.id !== productId);
  }

  saveCart();
  renderCart();
}

function removeCartItem(productId) {
  state.cart = state.cart.filter((item) => item.id !== productId);
  saveCart();
  renderCart();
}

function handleCheckout() {
  if (!state.cart.length) {
    alert("Your cart is empty. Add an item before checking out.");
    return;
  }

  alert("Mock checkout complete! Your order has been placed.");
  state.cart = [];
  saveCart();
  renderCart();
}

productsGrid.addEventListener("click", (event) => {
  const button = event.target.closest(".add-to-cart");
  if (button) {
    addToCart(Number(button.dataset.id));
  }
});

cartItems.addEventListener("click", (event) => {
  const removeButton = event.target.closest(".remove-item");
  if (removeButton) {
    removeCartItem(Number(removeButton.dataset.id));
    return;
  }

  const qtyButton = event.target.closest(".change-qty");
  if (qtyButton) {
    updateCartItem(Number(qtyButton.dataset.id), qtyButton.dataset.action);
  }
});

searchInput.addEventListener("input", (event) => {
  state.filters.search = event.target.value;
  renderProducts();
});

categoryFilter.addEventListener("change", (event) => {
  state.filters.category = event.target.value;
  renderProducts();
});

checkoutBtn.addEventListener("click", handleCheckout);
viewCartBtn.addEventListener("click", () => document.getElementById("products").scrollIntoView({ behavior: "smooth" }));
scrollToCart.addEventListener("click", () => document.getElementById("products").scrollIntoView({ behavior: "smooth" }));

fetch("products.json")
  .then((response) => response.json())
  .then((products) => {
    state.products = products;
    renderProducts();
    renderCart();
  })
  .catch(() => {
    productsGrid.innerHTML = '<div class="col-12"><div class="alert alert-danger">Unable to load product data. Please refresh the page.</div></div>';
  });
