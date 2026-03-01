import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("database.db");

// Initialize database
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    whatsapp TEXT,
    pix TEXT,
    role TEXT DEFAULT 'affiliate',
    balance REAL DEFAULT 0,
    status TEXT DEFAULT 'active',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    price REAL NOT NULL,
    commission_rate REAL NOT NULL,
    image_url TEXT,
    purchase_url TEXT,
    active INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS affiliations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    product_id INTEGER,
    affiliate_code TEXT UNIQUE,
    FOREIGN KEY(user_id) REFERENCES users(id),
    FOREIGN KEY(product_id) REFERENCES products(id)
  );

  CREATE TABLE IF NOT EXISTS leads (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    product_id INTEGER,
    name TEXT NOT NULL,
    whatsapp TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id),
    FOREIGN KEY(product_id) REFERENCES products(id)
  );

  CREATE TABLE IF NOT EXISTS sales (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    product_id INTEGER,
    lead_id INTEGER,
    amount REAL,
    commission REAL,
    status TEXT DEFAULT 'pending',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id),
    FOREIGN KEY(product_id) REFERENCES products(id),
    FOREIGN KEY(lead_id) REFERENCES leads(id)
  );

  CREATE TABLE IF NOT EXISTS withdrawals (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    amount REAL,
    pix TEXT,
    status TEXT DEFAULT 'pending',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS clicks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    product_id INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id),
    FOREIGN KEY(product_id) REFERENCES products(id)
  );

  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT
  );
`);

// Seed admin if not exists
const adminExists = db.prepare("SELECT * FROM users WHERE role = 'admin'").get();
if (!adminExists) {
  db.prepare("INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)").run(
    "Administrador",
    "admin@admin.com",
    "admin123",
    "admin"
  );
}

const app = express();
app.use(express.json());

// Auth Routes
app.post("/api/login", (req, res) => {
  const { email, password } = req.body;
  const user = db.prepare("SELECT * FROM users WHERE email = ? AND password = ?").get(email, password);
  if (user) {
    if (user.status === 'pending') {
      return res.status(403).json({ error: "Sua conta está aguardando aprovação." });
    }
    if (user.status === 'blocked') {
      return res.status(403).json({ error: "Sua conta foi bloqueada." });
    }
    res.json(user);
  } else {
    res.status(401).json({ error: "Credenciais inválidas" });
  }
});

app.post("/api/register", (req, res) => {
  const { name, email, password, whatsapp, pix } = req.body;
  
  // Check settings
  const allowReg = db.prepare("SELECT value FROM settings WHERE key = 'allow_new_registrations'").get();
  if (allowReg && allowReg.value === 'false') {
    return res.status(403).json({ error: "Novos cadastros desativados." });
  }

  try {
    const result = db.prepare("INSERT INTO users (name, email, password, whatsapp, pix, status) VALUES (?, ?, ?, ?, ?, ?)").run(
      name, email, password, whatsapp, pix, 'active' // Default to active for now, or we can change to pending
    );
    const user = db.prepare("SELECT * FROM users WHERE id = ?").get(result.lastInsertRowid);
    res.json(user);
  } catch (e) {
    res.status(400).json({ error: "Email já cadastrado" });
  }
});

// Admin Routes
app.get("/api/admin/settings", (req, res) => {
  const rows = db.prepare("SELECT * FROM settings").all();
  const settings: Record<string, string> = {};
  rows.forEach((row: any) => {
    settings[row.key] = row.value;
  });
  res.json(settings);
});

app.post("/api/admin/settings", (req, res) => {
  const settings = req.body;
  const upsert = db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)");
  
  const transaction = db.transaction((data) => {
    for (const [key, value] of Object.entries(data)) {
      upsert.run(key, String(value));
    }
  });
  
  transaction(settings);
  res.json({ success: true });
});

app.get("/api/admin/stats", (req, res) => {
  const totalSales = db.prepare("SELECT SUM(amount) as total FROM sales").get().total || 0;
  const totalAffiliates = db.prepare("SELECT COUNT(*) as count FROM users WHERE role = 'affiliate'").get().count;
  const totalProducts = db.prepare("SELECT COUNT(*) as count FROM products").get().count;
  const pendingWithdrawals = db.prepare("SELECT COUNT(*) as count FROM withdrawals WHERE status = 'pending'").get().count;
  const pendingAffiliates = db.prepare("SELECT COUNT(*) as count FROM users WHERE role = 'affiliate' AND status = 'pending'").get().count;
  
  // Performance data for chart (last 7 days)
  const performance = [];
  for (let i = 6; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    
    const clicks = db.prepare("SELECT COUNT(*) as count FROM clicks WHERE date(created_at) = ?").get(dateStr).count;
    const sales = db.prepare("SELECT COUNT(*) as count FROM sales WHERE date(created_at) = ?").get(dateStr).count;
    
    performance.push({ 
      date: date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }), 
      clicks, 
      sales 
    });
  }

  res.json({ totalSales, totalAffiliates, totalProducts, pendingWithdrawals, pendingAffiliates, performance });
});

app.get("/api/admin/products", (req, res) => {
  const products = db.prepare("SELECT * FROM products").all();
  res.json(products);
});

app.post("/api/admin/products", (req, res) => {
  const { name, description, price, commission_rate, image_url, purchase_url } = req.body;
  const result = db.prepare("INSERT INTO products (name, description, price, commission_rate, image_url, purchase_url) VALUES (?, ?, ?, ?, ?, ?)").run(
    name, description, price, commission_rate, image_url, purchase_url
  );
  res.json({ id: result.lastInsertRowid });
});

app.put("/api/admin/products/:id", (req, res) => {
  const { name, description, price, commission_rate, image_url, purchase_url, active } = req.body;
  db.prepare("UPDATE products SET name = ?, description = ?, price = ?, commission_rate = ?, image_url = ?, purchase_url = ?, active = ? WHERE id = ?").run(
    name, description, price, commission_rate, image_url, purchase_url, active, req.params.id
  );
  res.json({ success: true });
});

app.delete("/api/admin/products/:id", (req, res) => {
  db.prepare("DELETE FROM products WHERE id = ?").run(req.params.id);
  res.json({ success: true });
});

app.get("/api/admin/affiliates", (req, res) => {
  const affiliates = db.prepare("SELECT * FROM users WHERE role = 'affiliate'").all();
  res.json(affiliates);
});

app.put("/api/admin/affiliates/:id", (req, res) => {
  const { name, email, password, whatsapp, pix, balance, status } = req.body;
  db.prepare("UPDATE users SET name = ?, email = ?, password = ?, whatsapp = ?, pix = ?, balance = ?, status = ? WHERE id = ?").run(
    name, email, password, whatsapp, pix, balance, status || 'active', req.params.id
  );
  res.json({ success: true });
});

app.post("/api/admin/affiliates/:id/approve", (req, res) => {
  db.prepare("UPDATE users SET status = 'active' WHERE id = ?").run(req.params.id);
  res.json({ success: true });
});

app.post("/api/admin/affiliates/:id/add-balance", (req, res) => {
  const { amount } = req.body;
  if (typeof amount !== 'number') {
    return res.status(400).json({ error: "Valor inválido" });
  }
  db.prepare("UPDATE users SET balance = balance + ? WHERE id = ?").run(amount, req.params.id);
  res.json({ success: true });
});

app.delete("/api/admin/affiliates/:id", (req, res) => {
  db.prepare("DELETE FROM users WHERE id = ?").run(req.params.id);
  res.json({ success: true });
});

app.get("/api/admin/withdrawals", (req, res) => {
  const withdrawals = db.prepare(`
    SELECT w.*, u.name as user_name 
    FROM withdrawals w 
    JOIN users u ON w.user_id = u.id 
    ORDER BY w.created_at DESC
  `).all();
  res.json(withdrawals);
});

app.post("/api/admin/withdrawals/:id/approve", (req, res) => {
  const withdrawal = db.prepare("SELECT * FROM withdrawals WHERE id = ?").get(req.params.id);
  if (withdrawal && withdrawal.status === 'pending') {
    db.prepare("UPDATE withdrawals SET status = 'approved' WHERE id = ?").run(req.params.id);
    // Balance is already deducted when requested, or we deduct now?
    // Let's assume we deduct on request and if rejected we refund.
    res.json({ success: true });
  } else {
    res.status(400).json({ error: "Saque não encontrado ou já processado" });
  }
});

app.post("/api/admin/withdrawals/:id/reject", (req, res) => {
  const withdrawal = db.prepare("SELECT * FROM withdrawals WHERE id = ?").get(req.params.id);
  if (withdrawal && withdrawal.status === 'pending') {
    db.prepare("UPDATE withdrawals SET status = 'rejected' WHERE id = ?").run(req.params.id);
    db.prepare("UPDATE users SET balance = balance + ? WHERE id = ?").run(withdrawal.amount, withdrawal.user_id);
    res.json({ success: true });
  } else {
    res.status(400).json({ error: "Saque não encontrado ou já processado" });
  }
});

app.delete("/api/admin/withdrawals/:id", (req, res) => {
  db.prepare("DELETE FROM withdrawals WHERE id = ?").run(req.params.id);
  res.json({ success: true });
});

app.get("/api/admin/leads", (req, res) => {
  const leads = db.prepare(`
    SELECT l.*, u.name as affiliate_name, p.name as product_name 
    FROM leads l 
    JOIN users u ON l.user_id = u.id 
    JOIN products p ON l.product_id = p.id 
    ORDER BY l.created_at DESC
  `).all();
  res.json(leads);
});

app.delete("/api/admin/leads/:id", (req, res) => {
  db.prepare("DELETE FROM leads WHERE id = ?").run(req.params.id);
  res.json({ success: true });
});

// Affiliate Routes
app.get("/api/affiliate/stats/:userId", (req, res) => {
  const userId = req.params.userId;
  const totalEarnings = db.prepare("SELECT SUM(commission) as total FROM sales WHERE user_id = ?").get(userId).total || 0;
  const totalClicks = db.prepare("SELECT COUNT(*) as count FROM clicks WHERE user_id = ?").get(userId).count;
  const totalLeads = db.prepare("SELECT COUNT(*) as count FROM leads WHERE user_id = ?").get(userId).count;
  const balance = db.prepare("SELECT balance FROM users WHERE id = ?").get(userId).balance;
  
  // Performance data for chart (last 7 days)
  const performance = [];
  for (let i = 6; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    
    const clicks = db.prepare("SELECT COUNT(*) as count FROM clicks WHERE user_id = ? AND date(created_at) = ?").get(userId, dateStr).count;
    const sales = db.prepare("SELECT COUNT(*) as count FROM sales WHERE user_id = ? AND date(created_at) = ?").get(userId, dateStr).count;
    
    performance.push({ date: dateStr, clicks, sales });
  }

  res.json({ totalEarnings, totalClicks, totalLeads, balance, performance });
});

app.get("/api/affiliate/products/:userId", (req, res) => {
  const userId = req.params.userId;
  const products = db.prepare(`
    SELECT p.*, a.affiliate_code 
    FROM products p 
    LEFT JOIN affiliations a ON p.id = a.product_id AND a.user_id = ?
    WHERE p.active = 1
  `).all(userId);
  res.json(products);
});

app.post("/api/affiliate/affiliate-link", (req, res) => {
  const { userId, productId } = req.body;
  const existing = db.prepare("SELECT * FROM affiliations WHERE user_id = ? AND product_id = ?").get(userId, productId);
  if (existing) {
    res.json(existing);
  } else {
    const code = Math.random().toString(36).substring(2, 8).toUpperCase();
    const result = db.prepare("INSERT INTO affiliations (user_id, product_id, affiliate_code) VALUES (?, ?, ?)").run(userId, productId, code);
    res.json({ id: result.lastInsertRowid, affiliate_code: code });
  }
});

app.post("/api/affiliate/withdraw", (req, res) => {
  const { userId, amount, pix } = req.body;
  const user = db.prepare("SELECT balance FROM users WHERE id = ?").get(userId);
  if (user.balance >= amount) {
    db.prepare("UPDATE users SET balance = balance - ? WHERE id = ?").run(amount, userId);
    db.prepare("INSERT INTO withdrawals (user_id, amount, pix) VALUES (?, ?, ?)").run(userId, amount, pix);
    res.json({ success: true });
  } else {
    res.status(400).json({ error: "Saldo insuficiente" });
  }
});

app.get("/api/affiliate/leads/:userId", (req, res) => {
  const leads = db.prepare(`
    SELECT l.*, p.name as product_name 
    FROM leads l 
    JOIN products p ON l.product_id = p.id 
    WHERE l.user_id = ? 
    ORDER BY l.created_at DESC
  `).all(req.params.userId);
  res.json(leads);
});

// Public Routes
app.get("/api/public/product/:code", (req, res) => {
  const affiliation = db.prepare(`
    SELECT a.*, p.name as product_name, p.description, p.price, p.image_url, p.purchase_url
    FROM affiliations a 
    JOIN products p ON a.product_id = p.id 
    WHERE a.affiliate_code = ?
  `).get(req.params.code);
  
  if (affiliation) {
    // Record click
    db.prepare("INSERT INTO clicks (user_id, product_id) VALUES (?, ?)").run(affiliation.user_id, affiliation.product_id);
    res.json(affiliation);
  } else {
    res.status(404).json({ error: "Link inválido" });
  }
});

app.post("/api/public/lead", (req, res) => {
  const { affiliateCode, name, whatsapp } = req.body;
  const affiliation = db.prepare("SELECT * FROM affiliations WHERE affiliate_code = ?").get(affiliateCode);
  if (affiliation) {
    db.prepare("INSERT INTO leads (user_id, product_id, name, whatsapp) VALUES (?, ?, ?, ?)").run(
      affiliation.user_id, affiliation.product_id, name, whatsapp
    );
    res.json({ success: true });
  } else {
    res.status(400).json({ error: "Link inválido" });
  }
});

// Vite middleware for development
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  const PORT = 3000;
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
