const fashionProducts = [
  { id: 101, name: "APS Oversized Black T-Shirt", type: "T-Shirts", price: 899, old: 1499, rating: 120, badge: "New", crop: "fp-1" },
  { id: 102, name: "APS Minimal White T-Shirt", type: "T-Shirts", price: 699, old: 1199, rating: 86, badge: "New", crop: "fp-2" },
  { id: 103, name: "APS Signature Hoodie", type: "Hoodies", price: 1299, old: 1999, rating: 158, badge: "", crop: "fp-3" },
  { id: 104, name: "APS Premium Hoodie", type: "Hoodies", price: 1399, old: 2199, rating: 96, badge: "", crop: "fp-4" },
  { id: 105, name: "APS Black Shirt", type: "Shirts", price: 999, old: 1699, rating: 74, badge: "Sale", crop: "fp-5" },
  { id: 106, name: "APS Olive Sweatshirt", type: "Hoodies", price: 899, old: 1499, rating: 62, badge: "New", crop: "fp-6" },
  { id: 107, name: "APS Cargo Pants", type: "Pants", price: 1199, old: 1899, rating: 88, badge: "", crop: "fp-7" },
  { id: 108, name: "APS Bomber Jacket", type: "Jackets", price: 1599, old: 2299, rating: 51, badge: "", crop: "fp-8" },
  { id: 109, name: "APS Printed Hoodie", type: "Hoodies", price: 1199, old: 1999, rating: 63, badge: "", crop: "fp-9" },
  { id: 110, name: "APS Washed T-Shirt", type: "T-Shirts", price: 799, old: 1299, rating: 77, badge: "", crop: "fp-10" },
  { id: 111, name: "APS Polo T-Shirt", type: "T-Shirts", price: 799, old: 1299, rating: 59, badge: "", crop: "fp-11" },
  { id: 112, name: "APS Zip Hoodie", type: "Hoodies", price: 1299, old: 1999, rating: 46, badge: "", crop: "fp-12" }
];

let fashionState = {
  types: [],
  maxPrice: 2999,
  sort: "popular",
  cart: JSON.parse(localStorage.getItem("apsFashionCart") || "[]"),
  wishlist: JSON.parse(localStorage.getItem("apsFashionWishlist") || "[]")
};

const f = selector => document.querySelector(selector);
const money = value => `₹${value.toLocaleString("en-IN")}`;

function saveFashion() {
  localStorage.setItem("apsFashionCart", JSON.stringify(fashionState.cart));
  localStorage.setItem("apsFashionWishlist", JSON.stringify(fashionState.wishlist));
}

function showToast(message) {
  const toast = f("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  window.setTimeout(() => toast.classList.remove("show"), 1700);
}

function filteredFashion() {
  let list = fashionProducts.filter(item => {
    const typeMatch = !fashionState.types.length || fashionState.types.includes(item.type);
    return typeMatch && item.price <= fashionState.maxPrice;
  });
  if (fashionState.sort === "low") list = [...list].sort((a, b) => a.price - b.price);
  if (fashionState.sort === "high") list = [...list].sort((a, b) => b.price - a.price);
  if (fashionState.sort === "rating") list = [...list].sort((a, b) => b.rating - a.rating);
  return list;
}

function renderFashionGrid() {
  const list = filteredFashion();
  f("#resultCount").textContent = `Showing 1-${list.length} of 128 results`;
  f("#fashionGrid").innerHTML = list.map(product => {
    const wished = fashionState.wishlist.includes(product.id);
    return `
      <article class="fashion-card">
        ${product.badge ? `<span class="fashion-badge ${product.badge === "Sale" ? "sale" : ""}">${product.badge}</span>` : ""}
        <button class="fashion-heart ${wished ? "active" : ""}" data-fashion-wish="${product.id}" aria-label="Wishlist">♡</button>
        <div class="fashion-img fashion-product-crop ${product.crop}"></div>
        <h3>${product.name}</h3>
        <div class="fashion-price"><strong>${money(product.price)}</strong><del>${money(product.old)}</del></div>
        <div class="fashion-rating">★★★★★ <span>(${product.rating})</span></div>
        <button class="fashion-add" data-fashion-add="${product.id}" aria-label="Add to cart">▰</button>
      </article>
    `;
  }).join("");

  document.querySelectorAll("[data-fashion-add]").forEach(button => {
    button.addEventListener("click", () => addFashionCart(Number(button.dataset.fashionAdd)));
  });
  document.querySelectorAll("[data-fashion-wish]").forEach(button => {
    button.addEventListener("click", () => toggleFashionWish(Number(button.dataset.fashionWish)));
  });
}

function renderFashionCounts() {
  f("#fashionCartCount").textContent = fashionState.cart.reduce((sum, item) => sum + item.qty, 0);
  f("#fashionWishCount").textContent = fashionState.wishlist.length;
}

function addFashionCart(id) {
  const item = fashionState.cart.find(row => row.id === id);
  if (item) item.qty += 1;
  else fashionState.cart.push({ id, qty: 1 });
  saveFashion();
  renderFashionCart();
  showToast("Added to cart");
}

function changeFashionQty(id, change) {
  const item = fashionState.cart.find(row => row.id === id);
  if (!item) return;
  item.qty += change;
  if (item.qty <= 0) fashionState.cart = fashionState.cart.filter(row => row.id !== id);
  saveFashion();
  renderFashionCart();
}

function toggleFashionWish(id) {
  fashionState.wishlist = fashionState.wishlist.includes(id)
    ? fashionState.wishlist.filter(item => item !== id)
    : [...fashionState.wishlist, id];
  saveFashion();
  renderFashionGrid();
  renderFashionCounts();
}

function renderFashionCart() {
  renderFashionCounts();
  if (!fashionState.cart.length) {
    f("#fashionCartItems").innerHTML = "<p>Your cart is empty.</p>";
  } else {
    f("#fashionCartItems").innerHTML = fashionState.cart.map(item => {
      const product = fashionProducts.find(row => row.id === item.id);
      return `
        <div class="cart-item">
          <div class="cart-thumb fashion-product-crop ${product.crop}"></div>
          <div>
            <strong>${product.name}</strong>
            <p>${money(product.price)}</p>
            <div class="qty">
              <button data-fashion-qty="${product.id}" data-change="-1">−</button>
              <span>${item.qty}</span>
              <button data-fashion-qty="${product.id}" data-change="1">+</button>
            </div>
          </div>
          <strong>${money(product.price * item.qty)}</strong>
        </div>
      `;
    }).join("");
  }

  document.querySelectorAll("[data-fashion-qty]").forEach(button => {
    button.addEventListener("click", () => changeFashionQty(Number(button.dataset.fashionQty), Number(button.dataset.change)));
  });

  const subtotal = fashionState.cart.reduce((sum, item) => {
    const product = fashionProducts.find(row => row.id === item.id);
    return sum + product.price * item.qty;
  }, 0);
  const shipping = subtotal === 0 || subtotal > 999 ? 0 : 99;
  f("#fashionSubtotal").textContent = money(subtotal);
  f("#fashionShipping").textContent = shipping ? money(shipping) : "Free";
  f("#fashionTotal").textContent = money(subtotal + shipping);
}

function openFashionCart() {
  f("#fashionCartDrawer").classList.add("open");
  f("#fashionOverlay").classList.add("show");
}

function closeFashionCart() {
  f("#fashionCartDrawer").classList.remove("open");
  f("#fashionOverlay").classList.remove("show");
}

function renderFashionSearch(query = "") {
  const term = query.trim().toLowerCase();
  const matches = fashionProducts.filter(product => product.name.toLowerCase().includes(term) || product.type.toLowerCase().includes(term));
  f("#fashionSearchResults").innerHTML = (term ? matches : fashionProducts.slice(0, 5)).map(product => `
    <button class="result-row" data-search-fashion="${product.id}">
      <span class="fashion-product-crop ${product.crop}"></span>
      <strong>${product.name}</strong>
      <span>${money(product.price)}</span>
    </button>
  `).join("") || "<p>No fashion products found.</p>";

  document.querySelectorAll("[data-search-fashion]").forEach(button => {
    button.addEventListener("click", () => {
      addFashionCart(Number(button.dataset.searchFashion));
      f("#fashionSearchModal").classList.remove("show");
    });
  });
}

function bindFashion() {
  document.querySelectorAll("[data-filter-check]").forEach(input => {
    input.addEventListener("change", () => {
      fashionState.types = [...document.querySelectorAll("[data-filter-check]:checked")].map(item => item.value);
      renderFashionGrid();
    });
  });
  f("#priceRange").addEventListener("input", event => {
    fashionState.maxPrice = Number(event.target.value);
    renderFashionGrid();
  });
  [f("#fashionSort"), f("#fashionSidebarSort")].forEach(select => {
    select.addEventListener("change", event => {
      fashionState.sort = event.target.value;
      f("#fashionSort").value = fashionState.sort;
      f("#fashionSidebarSort").value = fashionState.sort;
      renderFashionGrid();
    });
  });
  f("#clearFilters").addEventListener("click", () => {
    fashionState.types = [];
    fashionState.maxPrice = 2999;
    document.querySelectorAll("[data-filter-check]").forEach(input => input.checked = false);
    f("#priceRange").value = 2999;
    renderFashionGrid();
  });
  f("#fashionCartToggle").addEventListener("click", openFashionCart);
  f("#fashionCloseCart").addEventListener("click", closeFashionCart);
  f("#fashionOverlay").addEventListener("click", closeFashionCart);
  f("#fashionCheckout").addEventListener("click", () => showToast(fashionState.cart.length ? "Checkout ready" : "Your cart is empty"));
  f("#fashionMenuToggle").addEventListener("click", () => document.querySelector(".main-nav").classList.toggle("open"));
  f("#fashionNewsletter").addEventListener("submit", event => {
    event.preventDefault();
    event.currentTarget.reset();
    showToast("Subscribed successfully");
  });
  f("#fashionSearchToggle").addEventListener("click", () => {
    f("#fashionSearchModal").classList.add("show");
    f("#fashionSearchInput").focus();
    renderFashionSearch();
  });
  f("#fashionCloseSearch").addEventListener("click", () => f("#fashionSearchModal").classList.remove("show"));
  f("#fashionSearchInput").addEventListener("input", event => renderFashionSearch(event.target.value));
  f("#fashionWishBtn").addEventListener("click", () => showToast(`${fashionState.wishlist.length} item(s) in wishlist`));
}

renderFashionGrid();
renderFashionCart();
bindFashion();
