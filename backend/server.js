const express = require("express");
const path = require("path");
const db = require("./database");

const app = express();

// Base64 görseller için limit yükselttik
app.use(express.json({ limit: "15mb" }));

// Frontend
app.use(express.static(path.join(__dirname, "..", "public")));

/* ---------------- PRODUCTS ---------------- */
app.get("/api/products", (req, res) => {
  db.all("SELECT * FROM products ORDER BY id DESC", [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.get("/api/products/:id", (req, res) => {
  db.get("SELECT * FROM products WHERE id = ?", [Number(req.params.id)], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!row) return res.status(404).json({ error: "Product not found" });
    res.json(row);
  });
});

app.post("/api/products", (req, res) => {
  const { name, description, price, image } = req.body;

  if (!name || !description || !price || !image) {
    return res.status(400).json({ error: "name, description, price, image required" });
  }

  db.run(
    "INSERT INTO products (name, description, price, image) VALUES (?,?,?,?)",
    [name.trim(), description.trim(), Number(price), String(image)],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ ok: true, id: this.lastID });
    }
  );
});

/* ---------------- CART ---------------- */
app.get("/api/cart/:sessionId", (req, res) => {
  const { sessionId } = req.params;

  const sql = `
    SELECT p.id, p.name, p.price, p.image, c.qty
    FROM cart_items c
    JOIN products p ON p.id = c.product_id
    WHERE c.session_id = ?
    ORDER BY c.id DESC
  `;

  db.all(sql, [sessionId], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post("/api/cart/:sessionId/add", (req, res) => {
  const { sessionId } = req.params;
  const { productId } = req.body;

  db.run(
    `
    INSERT INTO cart_items (session_id, product_id, qty)
    VALUES (?, ?, 1)
    ON CONFLICT(session_id, product_id)
    DO UPDATE SET qty = qty + 1
    `,
    [sessionId, Number(productId)],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ ok: true });
    }
  );
});

app.patch("/api/cart/:sessionId/item/:productId", (req, res) => {
  const { sessionId, productId } = req.params;
  const { qty } = req.body;
  const q = Number(qty);

  if (!Number.isFinite(q)) return res.status(400).json({ error: "qty required" });

  if (q <= 0) {
    db.run(
      "DELETE FROM cart_items WHERE session_id = ? AND product_id = ?",
      [sessionId, Number(productId)],
      (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ ok: true });
      }
    );
    return;
  }

  db.run(
    "UPDATE cart_items SET qty = ? WHERE session_id = ? AND product_id = ?",
    [q, sessionId, Number(productId)],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ ok: true });
    }
  );
});

app.delete("/api/cart/:sessionId/item/:productId", (req, res) => {
  const { sessionId, productId } = req.params;

  db.run(
    "DELETE FROM cart_items WHERE session_id = ? AND product_id = ?",
    [sessionId, Number(productId)],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ ok: true });
    }
  );
});

/* ---------------- COMMENTS ---------------- */
app.get("/api/comments/:productId", (req, res) => {
  db.all(
    "SELECT id, author, text, created_at FROM comments WHERE product_id = ? ORDER BY id DESC",
    [Number(req.params.productId)],
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(rows);
    }
  );
});

app.post("/api/comments/:productId", (req, res) => {
  const productId = Number(req.params.productId);
  const author = (req.body.author || "Anonim").toString().trim();
  const text = (req.body.text || "").toString().trim();

  if (!text) return res.status(400).json({ error: "text required" });

  db.run(
    "INSERT INTO comments (product_id, author, text, created_at) VALUES (?,?,?,?)",
    [productId, author || "Anonim", text, new Date().toISOString()],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ ok: true, id: this.lastID });
    }
  );
});

app.listen(3000, () => console.log("Server: http://localhost:3000"));
