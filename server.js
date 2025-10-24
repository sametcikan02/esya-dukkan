// server.js
const express = require("express");
const fs = require("fs");
const path = require("path");
const multer = require("multer");
const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(__dirname)); // index.html, admin.html vs.
app.use("/uploads", express.static(path.join(__dirname, "uploads"))); // resim klasörü

// Upload klasörü (otomatik oluştur)
const uploadDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);

// Multer ayarı (resim kaydetme)
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, Date.now() + ext);
  },
});
const upload = multer({ storage });

// Ürün dosyası yolu
const productsFile = path.join(__dirname, "products.json");

// Ürünleri getir
app.get("/api/products", (req, res) => {
  fs.readFile(productsFile, "utf8", (err, data) => {
    if (err) return res.status(500).json({ error: "Veri okunamadı" });
    res.json(JSON.parse(data || "[]"));
  });
});

// Ürün ekle (resimli)
app.post("/api/products", upload.single("image"), (req, res) => {
  fs.readFile(productsFile, "utf8", (err, data) => {
    let products = [];
    if (!err && data) products = JSON.parse(data);

    const newProduct = {
      id: Date.now(),
      name: req.body.name,
      price: parseFloat(req.body.price),
      image: req.file ? `/uploads/${req.file.filename}` : req.body.image || "",
    };

    products.push(newProduct);
    fs.writeFile(productsFile, JSON.stringify(products, null, 2), (err) => {
      if (err) return res.status(500).json({ error: "Kaydedilemedi" });
      res.json(newProduct);
    });
  });
});

// Ürün sil
app.delete("/api/products/:id", (req, res) => {
  const id = Number(req.params.id);
  fs.readFile(productsFile, "utf8", (err, data) => {
    if (err) return res.status(500).json({ error: "Veri okunamadı" });
    let products = JSON.parse(data);
    products = products.filter((p) => p.id !== id);
    fs.writeFile(productsFile, JSON.stringify(products, null, 2), (err) => {
      if (err) return res.status(500).json({ error: "Silinemedi" });
      res.json({ success: true });
    });
  });
});

// Ürün güncelle
app.put("/api/products/:id", (req, res) => {
  const id = Number(req.params.id);
  const updated = req.body;
  fs.readFile(productsFile, "utf8", (err, data) => {
    if (err) return res.status(500).json({ error: "Veri okunamadı" });
    let products = JSON.parse(data);
    const index = products.findIndex((p) => p.id === id);
    if (index === -1) return res.status(404).json({ error: "Ürün bulunamadı" });
    products[index] = { ...products[index], ...updated };
    fs.writeFile(productsFile, JSON.stringify(products, null, 2), (err) => {
      if (err) return res.status(500).json({ error: "Güncellenemedi" });
      res.json(products[index]);
    });
  });
});

app.listen(PORT, () => console.log(`✅ Sunucu çalışıyor: http://localhost:${PORT}`));
