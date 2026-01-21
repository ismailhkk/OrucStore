const API = "/api";

async function apiGetProducts() {
  const r = await fetch(`${API}/products`);
  if (!r.ok) throw new Error("products fetch failed");
  return r.json();
}

async function apiGetProduct(id) {
  const r = await fetch(`${API}/products/${id}`);
  if (!r.ok) throw new Error("product fetch failed");
  return r.json();
}

async function apiAddProduct(payload) {
  const r = await fetch(`${API}/products`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  if (!r.ok) throw new Error("add product failed");
  return r.json();
}

// --- YENİ EKLENENLER: GÜNCELLEME VE SİLME ---

async function apiUpdateProduct(id, payload) {
  const r = await fetch(`${API}/products/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  if (!r.ok) throw new Error("update product failed");
  return r.json();
}

async function apiDeleteProduct(id) {
  const r = await fetch(`${API}/products/${id}`, { 
    method: "DELETE" 
  });
  if (!r.ok) throw new Error("delete product failed");
  return r.json();
}

// ----------------------------------------------

function getSessionId() {
  let sid = localStorage.getItem("orucstore_session");
  if (!sid) {
    sid = "s_" + crypto.randomUUID();
    localStorage.setItem("orucstore_session", sid);
  }
  return sid;
}

async function apiCartGet() {
  const sid = getSessionId();
  const r = await fetch(`${API}/cart/${sid}`);
  if (!r.ok) throw new Error("cart fetch failed");
  return r.json();
}

async function apiCartAdd(productId) {
  const sid = getSessionId();
  const r = await fetch(`${API}/cart/${sid}/add`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ productId })
  });
  if (!r.ok) throw new Error("cart add failed");
}

async function apiCartSetQty(productId, qty) {
  const sid = getSessionId();
  const r = await fetch(`${API}/cart/${sid}/item/${productId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ qty })
  });
  if (!r.ok) throw new Error("cart qty update failed");
}

async function apiCartRemove(productId) {
  const sid = getSessionId();
  const r = await fetch(`${API}/cart/${sid}/item/${productId}`, { method: "DELETE" });
  if (!r.ok) throw new Error("cart remove failed");
}

async function apiGetComments(productId) {
  const r = await fetch(`${API}/comments/${productId}`);
  if (!r.ok) throw new Error("comments fetch failed");
  return r.json();
}

async function apiAddComment(productId, payload) {
  const r = await fetch(`${API}/comments/${productId}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  if (!r.ok) throw new Error("comment add failed");
  return r.json();
}