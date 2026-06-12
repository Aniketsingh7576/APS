const products = [
  { id: 1, name: "APS Oversized Black T-Shirt", category: "Fashion", price: 899, old: 1299, rating: 120, crop: "crop-shirt" },
  { id: 2, name: "Premium Teddy Bear", category: "Toys", price: 769, old: 999, rating: 86, crop: "crop-bear" },
  { id: 3, name: "APS Signature Hoodie", category: "Fashion", price: 1299, old: 1999, rating: 158, crop: "crop-hoodie" },
  { id: 4, name: "Luxury Black Watch", category: "Trending", price: 2499, old: 3499, rating: 74, crop: "crop-watch" },
  { id: 5, name: "Premium Shopping Bag", category: "Lifestyle", price: 499, old: 799, rating: 45, crop: "crop-bag" },
  { id: 6, name: "Gold Toy Jeep", category: "Toys", price: 1199, old: 1599, rating: 63, crop: "crop-jeep" },
  { id: 7, name: "Luxury Decor Set", category: "Lifestyle", price: 1799, old: 2299, rating: 92, crop: "crop-decor" },
  { id: 8, name: "APS Gift Box", category: "Trending", price: 699, old: 999, rating: 54, crop: "crop-box" }
];

const categories = [
  { title: "Fashion", lines: ["Oversized T-Shirts", "Hoodies", "Streetwear"], crop: "crop-hoodie" },
  { title: "Toys", lines: ["Educational Toys", "Premium Toys", "Fun & Learning"], crop: "crop-bear" },
  { title: "Lifestyle", lines: ["Home Decor", "Accessories", "Essentials"], crop: "crop-decor" },
  { title: "Trending", lines: ["Best Sellers", "New Arrivals", "Top Rated"], crop: "crop-bag" }
];

const collections = [
  { title: "Summer Collection", crop: "crop-shirt" },
  { title: "Premium Toys", crop: "crop-jeep" },
  { title: "Trending Essentials", crop: "crop-hoodie" },
  { title: "New Arrivals", crop: "crop-watch" }
];

let state = {
  category: "All",
  sort: "featured",
  visible: 4,
  cart: JSON.parse(localStorage.getItem("apsCart") || "[]"),
  wishlist: JSON.parse(localStorage.getItem("apsWishlist") || "[]"),
  discount: 0
};

const rupee = value => `₹${value.toLocaleString("en-IN")}`;
const $ = selector => document.querySelector(selector);

function saveState() {
  localStorage.setItem("apsCart", JSON.stringify(state.cart));
  localStorage.setItem("apsWishlist", JSON.stringify(state.wishlist));
}

function toast(message) {
  const el = $("#toast");
  el.textContent = message;
  el.classList.add("show");
  window.setTimeout(() => el.classList.remove("show"), 1800);
}

function renderCategories() {
  $("#categoryGrid").innerHTML = categories.map(category => `
    <article class="category-card product-crop ${category.crop}" data-card-category="${category.title}">
      <div class="category-content">
        <h3>${category.title}</h3>
        <p>${category.lines.join("<br>")}</p>
        <button class="mini-btn" data-category="${category.title}">Explore</button>
      </div>
    </article>
  `).join("");

  document.querySelectorAll("[data-category]").forEach(button => {
    button.addEventListener("click", () => {
      if (button.dataset.category === "Fashion") {
        window.location.href = "fashion.html";
        return;
      }
      state.category = button.dataset.category;
      state.visible = 8;
      renderFilters();
      renderProducts();
      document.querySelector("#shop").scrollIntoView({ behavior: "smooth" });
    });
  });

  document.querySelectorAll("[data-card-category]").forEach(card => {
    card.addEventListener("click", event => {
      if (event.target.closest("button")) return;
      if (card.dataset.cardCategory === "Fashion") {
        window.location.href = "fashion.html";
      }
    });
  });
}

function renderCollections() {
  $("#collectionRow").innerHTML = collections.map(item => `
    <article class="collection-card product-crop ${item.crop}">
      <div>
        <h3>${item.title}</h3>
        <button class="mini-btn">Shop Now</button>
      </div>
    </article>
  `).join("");
  $("#collectionDots").innerHTML = collections.map((_, index) => `<span class="${index === 0 ? "active" : ""}"></span>`).join("");
}

function getFilteredProducts() {
  let list = products.filter(product => state.category === "All" || product.category === state.category);
  if (state.sort === "low") list = [...list].sort((a, b) => a.price - b.price);
  if (state.sort === "high") list = [...list].sort((a, b) => b.price - a.price);
  if (state.sort === "rating") list = [...list].sort((a, b) => b.rating - a.rating);
  return list;
}

function renderFilters() {
  const filters = ["All", ...new Set(products.map(product => product.category))];
  $("#filterPills").innerHTML = filters.map(filter => `
    <button class="${state.category === filter ? "active" : ""}" data-filter="${filter}">${filter}</button>
  `).join("");
  document.querySelectorAll("[data-filter]").forEach(button => {
    button.addEventListener("click", () => {
      state.category = button.dataset.filter;
      state.visible = state.category === "All" ? 4 : 8;
      renderFilters();
      renderProducts();
    });
  });
}

function renderProducts() {
  const list = getFilteredProducts().slice(0, state.visible);
  $("#productGrid").innerHTML = list.map(product => {
    const wished = state.wishlist.includes(product.id);
    return `
      <article class="product-card">
        <button class="wish ${wished ? "active" : ""}" data-wish="${product.id}" aria-label="Add to wishlist">♡</button>
        <div class="product-img product-crop ${product.crop}"></div>
        <h3>${product.name}</h3>
        <div class="price"><span>${rupee(product.price)}</span><del>${rupee(product.old)}</del></div>
        <div class="rating">★★★★★ <span>(${product.rating})</span></div>
        <button class="add-btn" data-add="${product.id}">Add To Cart</button>
      </article>
    `;
  }).join("");

  $("#loadMoreBtn").style.display = state.visible >= getFilteredProducts().length ? "none" : "block";
  document.querySelectorAll("[data-add]").forEach(button => button.addEventListener("click", () => addToCart(Number(button.dataset.add))));
  document.querySelectorAll("[data-wish]").forEach(button => button.addEventListener("click", () => toggleWishlist(Number(button.dataset.wish))));
}

function renderInstagram() {
  const crops = ["crop-bag", "crop-bear", "crop-shirt", "crop-box", "crop-jeep"];
  $("#instaGrid").innerHTML = crops.map((crop, index) => `<div class="insta-tile product-crop ${crop} ${index === 2 ? "center" : ""}"></div>`).join("");
}

function addToCart(id) {
  const item = state.cart.find(cartItem => cartItem.id === id);
  if (item) item.qty += 1;
  else state.cart.push({ id, qty: 1 });
  saveState();
  renderCart();
  toast("Added to cart");
}

function updateQty(id, change) {
  const item = state.cart.find(cartItem => cartItem.id === id);
  if (!item) return;
  item.qty += change;
  if (item.qty <= 0) state.cart = state.cart.filter(cartItem => cartItem.id !== id);
  saveState();
  renderCart();
}

function toggleWishlist(id) {
  state.wishlist = state.wishlist.includes(id)
    ? state.wishlist.filter(item => item !== id)
    : [...state.wishlist, id];
  saveState();
  renderProducts();
  renderCounts();
  toast(state.wishlist.includes(id) ? "Saved to wishlist" : "Removed from wishlist");
}

function renderCounts() {
  $("#cartCount").textContent = state.cart.reduce((sum, item) => sum + item.qty, 0);
  $("#wishCount").textContent = state.wishlist.length;
}

function renderCart() {
  renderCounts();
  if (!state.cart.length) {
    $("#cartItems").innerHTML = `<p>Your cart is empty. Add a little gold to it.</p>`;
  } else {
    $("#cartItems").innerHTML = state.cart.map(item => {
      const product = products.find(productItem => productItem.id === item.id);
      return `
        <div class="cart-item">
          <div class="cart-thumb product-crop ${product.crop}"></div>
          <div>
            <strong>${product.name}</strong>
            <p>${rupee(product.price)}</p>
            <div class="qty">
              <button data-qty="${product.id}" data-change="-1">−</button>
              <span>${item.qty}</span>
              <button data-qty="${product.id}" data-change="1">+</button>
            </div>
          </div>
          <strong>${rupee(product.price * item.qty)}</strong>
        </div>
      `;
    }).join("");
  }

  document.querySelectorAll("[data-qty]").forEach(button => {
    button.addEventListener("click", () => updateQty(Number(button.dataset.qty), Number(button.dataset.change)));
  });

  const subtotal = state.cart.reduce((sum, item) => {
    const product = products.find(productItem => productItem.id === item.id);
    return sum + product.price * item.qty;
  }, 0);
  const shipping = subtotal === 0 || subtotal > 999 ? 0 : 99;
  const discount = Math.round(subtotal * state.discount);
  $("#subtotal").textContent = rupee(subtotal);
  $("#discount").textContent = `-${rupee(discount)}`;
  $("#shipping").textContent = shipping ? rupee(shipping) : "Free";
  $("#total").textContent = rupee(Math.max(0, subtotal - discount + shipping));
}

function openCart() {
  $("#cartDrawer").classList.add("open");
  $("#overlay").classList.add("show");
  $("#cartDrawer").setAttribute("aria-hidden", "false");
}

function closeCart() {
  $("#cartDrawer").classList.remove("open");
  $("#overlay").classList.remove("show");
  $("#cartDrawer").setAttribute("aria-hidden", "true");
}

function renderSearch(query = "") {
  const term = query.trim().toLowerCase();
  const matches = products.filter(product => product.name.toLowerCase().includes(term) || product.category.toLowerCase().includes(term));
  $("#searchResults").innerHTML = (term ? matches : products.slice(0, 4)).map(product => `
    <button class="result-row" data-search-add="${product.id}">
      <span class="product-crop ${product.crop}"></span>
      <strong>${product.name}</strong>
      <span>${rupee(product.price)}</span>
    </button>
  `).join("") || `<p>No products found.</p>`;
  document.querySelectorAll("[data-search-add]").forEach(button => {
    button.addEventListener("click", () => {
      addToCart(Number(button.dataset.searchAdd));
      $("#searchModal").classList.remove("show");
    });
  });
}

function bindEvents() {
  $("#cartToggle").addEventListener("click", openCart);
  $("#closeCart").addEventListener("click", closeCart);
  $("#overlay").addEventListener("click", closeCart);
  $("#loadMoreBtn").addEventListener("click", () => {
    state.visible = products.length;
    renderProducts();
  });
  $("#viewAllBtn").addEventListener("click", () => {
    state.category = "All";
    state.visible = products.length;
    renderFilters();
    renderProducts();
  });
  $("#sortSelect").addEventListener("change", event => {
    state.sort = event.target.value;
    renderProducts();
  });
  $("#applyCoupon").addEventListener("click", () => {
    const code = $("#couponInput").value.trim().toUpperCase();
    state.discount = code === "APS10" ? 0.1 : 0;
    toast(state.discount ? "APS10 applied" : "Invalid coupon");
    renderCart();
  });
  $("#checkoutBtn").addEventListener("click", () => {
    if (!state.cart.length) return toast("Your cart is empty");
    toast("Checkout ready. This demo stores your cart locally.");
  });
  $("#newsletterForm").addEventListener("submit", event => {
    event.preventDefault();
    event.currentTarget.reset();
    toast("Subscribed successfully");
  });
  $("#searchToggle").addEventListener("click", () => {
    $("#searchModal").classList.add("show");
    $("#searchInput").focus();
    renderSearch();
  });
  $("#closeSearch").addEventListener("click", () => $("#searchModal").classList.remove("show"));
  $("#searchInput").addEventListener("input", event => renderSearch(event.target.value));
  $("#menuToggle").addEventListener("click", () => document.querySelector(".main-nav").classList.toggle("open"));
  $("#accountBtn").addEventListener("click", () => toast("Account panel coming next"));
  $("#wishlistBtn").addEventListener("click", () => {
    state.category = "All";
    renderProducts();
    toast(`${state.wishlist.length} item(s) in wishlist`);
  });
  $("#prevCollection").addEventListener("click", () => toast("Showing premium collections"));
  $("#nextCollection").addEventListener("click", () => toast("Showing new arrivals"));
}

renderCategories();
renderCollections();
renderFilters();
renderProducts();
renderInstagram();
renderCart();
bindEvents();
