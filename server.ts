import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import Database from 'better-sqlite3';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database('lms.db');
const JWT_SECRET = process.env.JWT_SECRET || 'lumina-secret-key-123';

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE,
    password TEXT,
    name TEXT,
    role TEXT DEFAULT 'student',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS courses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT,
    description TEXT,
    price REAL,
    is_free BOOLEAN,
    thumbnail TEXT,
    status TEXT DEFAULT 'published'
  );

  CREATE TABLE IF NOT EXISTS modules (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    course_id INTEGER,
    title TEXT,
    sort_order INTEGER,
    FOREIGN KEY(course_id) REFERENCES courses(id)
  );

  CREATE TABLE IF NOT EXISTS lessons (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    module_id INTEGER,
    title TEXT,
    video_url TEXT,
    content TEXT,
    sort_order INTEGER,
    is_preview BOOLEAN DEFAULT 0,
    FOREIGN KEY(module_id) REFERENCES modules(id)
  );

  CREATE TABLE IF NOT EXISTS enrollments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    course_id INTEGER,
    progress INTEGER DEFAULT 0,
    status TEXT DEFAULT 'active',
    enrolled_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, course_id),
    FOREIGN KEY(user_id) REFERENCES users(id),
    FOREIGN KEY(course_id) REFERENCES courses(id)
  );

  CREATE TABLE IF NOT EXISTS payments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    course_id INTEGER,
    amount REAL,
    status TEXT DEFAULT 'completed',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id),
    FOREIGN KEY(course_id) REFERENCES courses(id)
  );
  CREATE TABLE IF NOT EXISTS posts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT,
    slug TEXT UNIQUE,
    content TEXT,
    thumbnail TEXT,
    status TEXT DEFAULT 'draft',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT
  );
`);

// Seed Data if empty
const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get() as { count: number };
if (userCount.count === 0) {
  const hashedPassword = bcrypt.hashSync('admin123', 10);
  db.prepare('INSERT INTO users (email, password, name, role) VALUES (?, ?, ?, ?)').run('admin@lumina.com', hashedPassword, 'Admin User', 'admin');
}

const courseCount = db.prepare('SELECT COUNT(*) as count FROM courses').get() as { count: number };
if (courseCount.count === 0) {
  const insertCourse = db.prepare('INSERT INTO courses (title, description, price, is_free, thumbnail) VALUES (?, ?, ?, ?, ?)');
  const c1 = insertCourse.run('Mastering React 19', 'Learn the latest features of React 19 from scratch.', 49.99, 0, 'https://picsum.photos/seed/react/800/600').lastInsertRowid;
  const c2 = insertCourse.run('Introduction to TypeScript', 'A comprehensive guide to TypeScript for JavaScript developers.', 0, 1, 'https://picsum.photos/seed/ts/800/600').lastInsertRowid;
  const c3 = insertCourse.run('Full-Stack Web Dev', 'Build real-world apps with Express, React, and SQLite.', 99.99, 0, 'https://picsum.photos/seed/fullstack/800/600').lastInsertRowid;

  const insertModule = db.prepare('INSERT INTO modules (course_id, title, sort_order) VALUES (?, ?, ?)');
  const m1 = insertModule.run(c1, 'Getting Started', 1).lastInsertRowid;
  const m2 = insertModule.run(c1, 'Advanced Hooks', 2).lastInsertRowid;
  const m3 = insertModule.run(c2, 'Basics', 1).lastInsertRowid;

  const insertLesson = db.prepare('INSERT INTO lessons (module_id, title, video_url, content, sort_order, is_preview) VALUES (?, ?, ?, ?, ?, ?)');
  insertLesson.run(m1, 'Introduction', 'https://www.youtube.com/embed/dQw4w9WgXcQ', 'Welcome to the course!', 1, 1);
  insertLesson.run(m1, 'Setting up the environment', 'https://www.youtube.com/embed/dQw4w9WgXcQ', 'Install Node.js and VS Code.', 2, 0);
  insertLesson.run(m2, 'UseActionState Hook', 'https://www.youtube.com/embed/dQw4w9WgXcQ', 'Learn the new React 19 hook.', 1, 0);
  insertLesson.run(m3, 'Types vs Interfaces', 'https://www.youtube.com/embed/dQw4w9WgXcQ', 'Understanding the differences.', 1, 1);
}

const app = express();
app.use(express.json());

// Auth Middleware
const authenticateToken = (req: any, res: any, next: any) => {
  // In a real app with Firebase, we would verify the ID token here.
  // For this implementation, we'll use the user session managed by AuthContext
  // and passed via headers if needed, or just rely on the fact that the client
  // is authenticated.
  // However, the current app uses a custom JWT. Let's adapt it to check for a 
  // custom header or just use the email if we want to keep it simple.
  
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) return res.status(401).json({ error: 'Unauthorized' });

  // If the token is 'firebase', we assume the client is handling auth
  // and we should look up the user by email passed in another header.
  // This is a simplified bridge for the demo.
  if (token === 'firebase') {
    const email = req.headers['x-user-email'];
    if (!email) return res.status(401).json({ error: 'Unauthorized' });
    const user = db.prepare('SELECT id, email, name, role FROM users WHERE email = ?').get(email) as any;
    if (!user) return res.status(401).json({ error: 'Unauthorized' });
    req.user = user;
    return next();
  }

  jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
    if (err) return res.status(403).json({ error: 'Forbidden' });
    
    // Fetch full user from DB to ensure role is up to date
    const dbUser = db.prepare('SELECT id, email, name, role FROM users WHERE id = ?').get(user.id) as any;
    if (!dbUser) return res.status(403).json({ error: 'User no longer exists' });
    
    req.user = dbUser;
    next();
  });
};

const isAdmin = (req: any, res: any, next: any) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }
  next();
};

// --- API Routes ---

// Auth
app.post('/api/auth/register', async (req, res) => {
  const { email, password, name } = req.body;
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const stmt = db.prepare('INSERT INTO users (email, password, name) VALUES (?, ?, ?)');
    const result = stmt.run(email, hashedPassword, name);
    const token = jwt.sign({ id: result.lastInsertRowid, email, name }, JWT_SECRET);
    res.json({ token, user: { id: result.lastInsertRowid, email, name } });
  } catch (err: any) {
    res.status(400).json({ error: 'Email already exists' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email) as any;
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  const token = jwt.sign({ id: user.id, email: user.email, name: user.name, role: user.role }, JWT_SECRET);
  res.json({ token, user: { id: user.id, email: user.email, name: user.name, role: user.role } });
});

app.get('/api/auth/me', authenticateToken, (req: any, res) => {
  res.json({ user: req.user });
});

// Firebase Sync Endpoints
app.post('/api/auth/sync', (req, res) => {
  const { email } = req.body;
  const user = db.prepare('SELECT id, email, name, role FROM users WHERE email = ?').get(email) as any;
  if (user) {
    res.json({ user });
  } else {
    // If user doesn't exist in local DB but is in Firebase, create a default student record
    const result = db.prepare('INSERT INTO users (email, name, role) VALUES (?, ?, ?)').run(email, email.split('@')[0], 'student');
    const newUser = db.prepare('SELECT id, email, name, role FROM users WHERE id = ?').get(result.lastInsertRowid);
    res.json({ user: newUser });
  }
});

app.post('/api/auth/register-sync', (req, res) => {
  const { email, name } = req.body;
  try {
    const existing = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    if (!existing) {
      db.prepare('INSERT INTO users (email, name, role) VALUES (?, ?, ?)').run(email, name, 'student');
    }
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Sync failed' });
  }
});

// Courses (Public)
app.get('/api/courses', (req, res) => {
  const courses = db.prepare("SELECT * FROM courses WHERE status = 'published'").all();
  res.json(courses);
});

app.get('/api/courses/:id', (req, res) => {
  const course = db.prepare('SELECT * FROM courses WHERE id = ?').get(req.params.id) as any;
  if (!course) return res.status(404).json({ error: 'Course not found' });

  const modules = db.prepare('SELECT * FROM modules WHERE course_id = ? ORDER BY sort_order').all(req.params.id) as any[];
  for (const mod of modules) {
    mod.lessons = db.prepare('SELECT id, title, sort_order, is_preview FROM lessons WHERE module_id = ? ORDER BY sort_order').all(mod.id);
  }
  res.json({ ...course, modules });
});

// Enrollments & Lessons (Protected)
app.get('/api/my-courses', authenticateToken, (req: any, res) => {
  const courses = db.prepare(`
    SELECT c.*, e.progress, e.enrolled_at 
    FROM courses c 
    JOIN enrollments e ON c.id = e.course_id 
    WHERE e.user_id = ?
  `).all(req.user.id);
  res.json(courses);
});

app.get('/api/lessons/:id', authenticateToken, (req: any, res) => {
  const lesson = db.prepare(`
    SELECT l.*, m.course_id 
    FROM lessons l 
    JOIN modules m ON l.module_id = m.id 
    WHERE l.id = ?
  `).get(req.params.id) as any;

  if (!lesson) return res.status(404).json({ error: 'Lesson not found' });

  // Check if user is enrolled or if lesson is a preview
  const enrollment = db.prepare('SELECT * FROM enrollments WHERE user_id = ? AND course_id = ?').get(req.user.id, lesson.course_id);
  
  if (!enrollment && !lesson.is_preview) {
    return res.status(403).json({ error: 'You must be enrolled to view this lesson' });
  }

  res.json(lesson);
});

app.post('/api/enroll/:courseId', authenticateToken, (req: any, res) => {
  const course = db.prepare('SELECT * FROM courses WHERE id = ?').get(req.params.courseId) as any;
  if (!course) return res.status(404).json({ error: 'Course not found' });

  if (course.price > 0) {
    return res.status(400).json({ error: 'This is a paid course. Please use the checkout flow.' });
  }

  try {
    db.prepare('INSERT INTO enrollments (user_id, course_id) VALUES (?, ?)').run(req.user.id, req.params.courseId);
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ error: 'Already enrolled' });
  }
});

app.post('/api/checkout', authenticateToken, (req: any, res) => {
  const { courseId } = req.body;
  const course = db.prepare('SELECT * FROM courses WHERE id = ?').get(courseId) as any;
  if (!course) return res.status(404).json({ error: 'Course not found' });

  // Simulate payment success
  db.transaction(() => {
    db.prepare('INSERT INTO payments (user_id, course_id, amount) VALUES (?, ?, ?)').run(req.user.id, courseId, course.price);
    db.prepare('INSERT OR IGNORE INTO enrollments (user_id, course_id) VALUES (?, ?)').run(req.user.id, courseId);
  })();

  res.json({ success: true });
});

app.get('/api/orders', authenticateToken, (req: any, res) => {
  const orders = db.prepare(`
    SELECT p.*, c.title as course_title 
    FROM payments p 
    JOIN courses c ON p.course_id = c.id 
    WHERE p.user_id = ? 
    ORDER BY p.created_at DESC
  `).all(req.user.id);
  res.json(orders);
});

// --- Admin Routes ---

// Admin Stats
app.get('/api/admin/stats', authenticateToken, isAdmin, (req, res) => {
  const stats = {
    totalUsers: (db.prepare('SELECT COUNT(*) as count FROM users WHERE role = "student"').get() as any).count,
    totalCourses: (db.prepare('SELECT COUNT(*) as count FROM courses').get() as any).count,
    totalRevenue: (db.prepare('SELECT SUM(amount) as sum FROM payments').get() as any).sum || 0,
    totalEnrollments: (db.prepare('SELECT COUNT(*) as count FROM enrollments').get() as any).count,
  };
  res.json(stats);
});

// Admin Courses CRUD
app.get('/api/admin/courses', authenticateToken, isAdmin, (req, res) => {
  const courses = db.prepare('SELECT * FROM courses ORDER BY id DESC').all();
  res.json(courses);
});

app.post('/api/admin/courses', authenticateToken, isAdmin, (req, res) => {
  const { title, description, price, is_free, thumbnail, status } = req.body;
  const result = db.prepare('INSERT INTO courses (title, description, price, is_free, thumbnail, status) VALUES (?, ?, ?, ?, ?, ?)')
    .run(title, description, price, is_free ? 1 : 0, thumbnail, status || 'draft');
  res.json({ id: result.lastInsertRowid });
});

app.put('/api/admin/courses/:id', authenticateToken, isAdmin, (req, res) => {
  const { title, description, price, is_free, thumbnail, status } = req.body;
  db.prepare('UPDATE courses SET title = ?, description = ?, price = ?, is_free = ?, thumbnail = ?, status = ? WHERE id = ?')
    .run(title, description, price, is_free ? 1 : 0, thumbnail, status, req.params.id);
  res.json({ success: true });
});

app.delete('/api/admin/courses/:id', authenticateToken, isAdmin, (req, res) => {
  db.transaction(() => {
    // Delete modules and lessons first
    const modules = db.prepare('SELECT id FROM modules WHERE course_id = ?').all(req.params.id) as any[];
    for (const mod of modules) {
      db.prepare('DELETE FROM lessons WHERE module_id = ?').run(mod.id);
    }
    db.prepare('DELETE FROM modules WHERE course_id = ?').run(req.params.id);
    db.prepare('DELETE FROM enrollments WHERE course_id = ?').run(req.params.id);
    db.prepare('DELETE FROM courses WHERE id = ?').run(req.params.id);
  })();
  res.json({ success: true });
});

// Admin Curriculum
app.post('/api/admin/modules', authenticateToken, isAdmin, (req, res) => {
  const { course_id, title, sort_order } = req.body;
  const result = db.prepare('INSERT INTO modules (course_id, title, sort_order) VALUES (?, ?, ?)')
    .run(course_id, title, sort_order);
  res.json({ id: result.lastInsertRowid });
});

app.post('/api/admin/lessons', authenticateToken, isAdmin, (req, res) => {
  const { module_id, title, video_url, content, sort_order, is_preview } = req.body;
  const result = db.prepare('INSERT INTO lessons (module_id, title, video_url, content, sort_order, is_preview) VALUES (?, ?, ?, ?, ?, ?)')
    .run(module_id, title, video_url, content, sort_order, is_preview ? 1 : 0);
  res.json({ id: result.lastInsertRowid });
});

// Admin Users
app.get('/api/admin/users', authenticateToken, isAdmin, (req, res) => {
  const users = db.prepare('SELECT id, email, name, role, created_at FROM users ORDER BY created_at DESC').all();
  res.json(users);
});

// Admin Payments
app.get('/api/admin/payments', authenticateToken, isAdmin, (req, res) => {
  const payments = db.prepare(`
    SELECT p.*, u.name as user_name, u.email as user_email, c.title as course_title 
    FROM payments p 
    JOIN users u ON p.user_id = u.id 
    JOIN courses c ON p.course_id = c.id 
    ORDER BY p.created_at DESC
  `).all();
  res.json(payments);
});

// --- Vite Setup ---
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  }

  const PORT = 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
