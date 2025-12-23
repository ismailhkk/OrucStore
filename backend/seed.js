const db = require("./database");

const samples = [
  {
    name: "Kablosuz Kulaklık",
    description: "Yüksek ses kalitesi, uzun pil ömrü.",
    price: 899,
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1200&q=80"
  },
  {
    name: "Akıllı Saat",
    description: "Nabız takibi, spor modları, suya dayanıklı.",
    price: 1250,
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1200&q=80"
  },
  {
    name: "Premium Çanta",
    description: "Şık tasarım, dayanıklı kumaş, geniş iç hacim.",
    price: 650,
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=1200&q=80"
  }
];

db.serialize(() => {
  db.get("SELECT COUNT(*) AS c FROM products", [], (err, row) => {
    if (err) {
      console.error(err);
      process.exit(1);
    }

    if (row.c > 0) {
      console.log("Seed skipped: products already exist.");
      process.exit(0);
    }

    const stmt = db.prepare("INSERT INTO products (name, description, price, image) VALUES (?,?,?,?)");
    for (const p of samples) stmt.run([p.name, p.description, p.price, p.image]);
    stmt.finalize(() => {
      console.log("Seed done.");
      process.exit(0);
    });
  });
});
