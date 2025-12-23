document.addEventListener("DOMContentLoaded", () => {
  initFlyMenu();
  initActiveNav();
  startPage().catch(console.error);
});
// Fly Menü
function initFlyMenu() {
  const btnFly = document.getElementById("btnFly");
  const btnFlyClose = document.getElementById("btnFlyClose");
  const flyMenu = document.getElementById("flyMenu");
  const overlay = document.getElementById("flyOverlay");

  if (!btnFly || !btnFlyClose || !flyMenu || !overlay) return;

  const close = () => {
    flyMenu.classList.remove("open");
    overlay.classList.remove("open");
  };

  btnFly.addEventListener("click", () => {
    flyMenu.classList.add("open");
    overlay.classList.add("open");
  });

  btnFlyClose.addEventListener("click", close);
  overlay.addEventListener("click", close);
}

function initActiveNav() {
  const current = (location.pathname.split("/").pop() || "index.html").toLowerCase();
  document.querySelectorAll(".nav-link").forEach(a => {
    const href = (a.getAttribute("href") || "").toLowerCase();
    if (href === current) a.classList.add("active");
  });
}

async function startPage() {
  await refreshCartBadge();

  const page = document.body.getAttribute("data-page");

  if (page === "home") await initHome();
  if (page === "products") await initProducts();
  if (page === "add") await initAddProduct();
  if (page === "cart") await initCart();
  if (page === "detail") await initProductDetail();
}

async function refreshCartBadge() {
  const badge = document.getElementById("cartCount");
  if (!badge) return;

  try {
    const cart = await apiCartGet();
    const total = cart.reduce((acc, it) => acc + Number(it.qty), 0);
    badge.textContent = total;
  } catch {
    badge.textContent = "0";
  }
}

/*Index Slıder Kontrolü */
let sliderIndex = 0;
let sliderTimer = null;

async function initHome() {
  const status = document.getElementById("connectionStatus");
  const homeGrid = document.getElementById("homeGrid");
  const cardTpl = document.getElementById("productCardTpl");

  const sliderTrack = document.getElementById("sliderTrack");
  const slideTpl = document.getElementById("slideTpl");
  const prev = document.getElementById("btnPrev");
  const next = document.getElementById("btnNext");

  let products = [];
  try {
    products = await apiGetProducts();
    status?.classList.add("hidden");
  } catch {
    status?.classList.remove("hidden");
    products = [];
  }

  if (sliderTrack && slideTpl) {
    renderSlider(sliderTrack, slideTpl, products.slice(0, 10));
    if (prev) prev.addEventListener("click", () => moveSlide(sliderTrack, -1));
    if (next) next.addEventListener("click", () => moveSlide(sliderTrack, 1));

    if (sliderTimer) clearInterval(sliderTimer);
    sliderTimer = setInterval(() => moveSlide(sliderTrack, 1), 5000);
  }

  if (homeGrid && cardTpl) renderCards(homeGrid, cardTpl, products.slice(0, 4));
}

function renderSlider(track, tpl, items) {
  track.innerHTML = "";
  sliderIndex = 0;

  if (!items.length) return;

  items.forEach(p => {
    const node = tpl.content.cloneNode(true);
    const img = node.querySelector(".slide-img");
    const title = node.querySelector(".slide-title");
    const price = node.querySelector(".slide-price");

    img.src = p.image || "https://placehold.co/1200x600?text=Gorsel";
    img.alt = p.name;
    title.textContent = p.name;
    price.textContent = `${p.price} ₺`;

    track.appendChild(node);
  });

  applySlide(track);
}

function moveSlide(track, delta) {
  const count = track.children.length;
  if (!count) return;
  sliderIndex = (sliderIndex + delta + count) % count;
  applySlide(track);
}

function applySlide(track) {
  track.style.transform = `translateX(-${sliderIndex * 100}%)`;
}

function renderCards(container, tpl, items) {
  container.innerHTML = "";

  if (!items.length) {
    const p = document.createElement("p");
    p.textContent = "Henüz ürün yok.";
    container.appendChild(p);
    return;
  }

  items.forEach(p => {
    const node = tpl.content.cloneNode(true);

    const img = node.querySelector(".card-img");
    const title = node.querySelector(".card-title");
    const desc = node.querySelector(".card-desc");
    const price = node.querySelector(".card-price");
    const addBtn = node.querySelector(".js-add");
    const detailLink = node.querySelector(".js-detail");

    img.src = p.image || "https://placehold.co/600x400?text=Urun";
    img.alt = p.name;

    title.textContent = p.name;
    desc.textContent = p.description;
    price.textContent = `${p.price} ₺`;

    detailLink.href = `product.html?id=${p.id}`;

    addBtn.addEventListener("click", async () => {
      await apiCartAdd(p.id);
      await refreshCartBadge();
      alert("Sepete eklendi");
    });

    container.appendChild(node);
  });
}

/* Ürünler Sayfası */
async function initProducts() {
  const status = document.getElementById("connectionStatus");
  const grid = document.getElementById("productsGrid");
  const tpl = document.getElementById("productCardTpl");

  let products = [];
  try {
    products = await apiGetProducts();
    status?.classList.add("hidden");
  } catch {
    status?.classList.remove("hidden");
    products = [];
  }

  if (grid && tpl) renderCards(grid, tpl, products);
}

/*Ürün Ekle */
async function initAddProduct() {
  const form = document.getElementById("addProductForm");
  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = document.getElementById("pName").value.trim();
    const description = document.getElementById("pDesc").value.trim();
    const price = Number(document.getElementById("pPrice").value);
    const file = document.getElementById("pImageFile").files?.[0] || null;
    const urlEl = document.getElementById("pImageUrl");
    const url = urlEl ? urlEl.value.trim() : "";

    if (!name || !description || !price) {
      alert("Lütfen ad, açıklama ve fiyat alanlarını doldurun.");
      return;
    }

    // Öncelik: file -> url -> placeholder
    let image = "https://placehold.co/1200x700?text=Urun";

    if (file) {
      image = await readFileAsDataURL(file);
    } else if (url) {
      image = url;
    }

    await apiAddProduct({ name, description, price, image });
    alert("Ürün eklendi.");
    location.href = "products.html";
  });
}

function readFileAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("File read error"));
    reader.onload = () => resolve(String(reader.result));
    reader.readAsDataURL(file);
  });
}

/* Sepet Sayfası  */
async function initCart() {
  const tbody = document.getElementById("cartBody");
  const totalEl = document.getElementById("grandTotal");
  if (!tbody) return;

  const cart = await apiCartGet();
  tbody.innerHTML = "";

  if (!cart.length) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 5;
    td.textContent = "Sepetiniz boş.";
    tr.appendChild(td);
    tbody.appendChild(tr);
    totalEl.textContent = "0 ₺";
    await refreshCartBadge();
    return;
  }

  let grand = 0;

  cart.forEach(item => {
    const tr = document.createElement("tr");

    const tdName = document.createElement("td");
    tdName.textContent = item.name;

    const tdUnit = document.createElement("td");
    tdUnit.textContent = `${item.price} ₺`;

    const tdQty = document.createElement("td");
    const qtyBox = document.createElement("div");
    qtyBox.className = "qty-box";

    const minus = document.createElement("button");
    minus.className = "btn ghost";
    minus.type = "button";
    minus.textContent = "-";

    const qty = document.createElement("span");
    qty.className = "qty-number";
    qty.textContent = item.qty;

    const plus = document.createElement("button");
    plus.className = "btn ghost";
    plus.type = "button";
    plus.textContent = "+";

    minus.addEventListener("click", async () => {
      await apiCartSetQty(item.id, Number(item.qty) - 1);
      location.reload();
    });

    plus.addEventListener("click", async () => {
      await apiCartSetQty(item.id, Number(item.qty) + 1);
      location.reload();
    });

    qtyBox.append(minus, qty, plus);
    tdQty.appendChild(qtyBox);

    const line = Number(item.price) * Number(item.qty);
    grand += line;

    const tdLine = document.createElement("td");
    tdLine.textContent = `${line} ₺`;

    const tdAct = document.createElement("td");
    const del = document.createElement("button");
    del.className = "btn danger";
    del.type = "button";
    del.textContent = "Sil";

    del.addEventListener("click", async () => {
      await apiCartRemove(item.id);
      location.reload();
    });

    tdAct.appendChild(del);

    tr.append(tdName, tdUnit, tdQty, tdLine, tdAct);
    tbody.appendChild(tr);
  });

  totalEl.textContent = `${grand} ₺`;
  await refreshCartBadge();
}

/* ÜRÜN DETAYI VE YORUMLAR */
async function initProductDetail() {
  const id = new URLSearchParams(location.search).get("id");
  if (!id) return;

  const img = document.getElementById("pdImg");
  const title = document.getElementById("pdTitle");
  const desc = document.getElementById("pdDesc");
  const price = document.getElementById("pdPrice");
  const addBtn = document.getElementById("pdAddBtn");

  const list = document.getElementById("commentList");
  const form = document.getElementById("commentForm");
  const author = document.getElementById("commentAuthor");
  const text = document.getElementById("commentText");

  const product = await apiGetProduct(id);

  img.src = product.image || "https://placehold.co/1200x700?text=Urun";
  img.alt = product.name;

  title.textContent = product.name;
  desc.textContent = product.description;
  price.textContent = `${product.price} ₺`;

  addBtn.addEventListener("click", async () => {
    await apiCartAdd(product.id);
    await refreshCartBadge();
    alert("Sepete eklendi");
  });

  async function renderComments() {
    const comments = await apiGetComments(product.id);
    list.innerHTML = "";

    if (!comments.length) {
      const li = document.createElement("li");
      li.textContent = "Henüz yorum yok.";
      list.appendChild(li);
      return;
    }

    comments.forEach(c => {
      const li = document.createElement("li");
      li.className = "comment-item";

      const strong = document.createElement("strong");
      strong.textContent = `${c.author}: `;

      const span = document.createElement("span");
      span.textContent = c.text;

      const meta = document.createElement("span");
      meta.className = "comment-meta";
      meta.textContent = new Date(c.created_at).toLocaleString("tr-TR");

      li.append(strong, span, meta);
      list.appendChild(li);
    });
  }

  await renderComments();

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const a = author.value.trim() || "Anonim";
    const t = text.value.trim();
    if (!t) return;

    await apiAddComment(product.id, { author: a, text: t });
    text.value = "";
    await renderComments();
  });
}
