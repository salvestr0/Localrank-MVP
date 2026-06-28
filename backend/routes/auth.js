import { Router } from 'express';
import { db } from '../db.js';

export const authRouter = Router();

export function tokenFor(id) { return `lokallens-demo-${id}`; }

export function auth(req, res, next) {
  const raw = req.headers.authorization?.replace('Bearer ', '');
  const id = Number(raw?.replace('lokallens-demo-', ''));
  const user = id ? db.prepare('SELECT id,name,email,currency,language FROM users WHERE id = ?').get(id) : null;
  if (!user) return res.status(401).json({ error: 'Please sign in to continue.' });
  req.user = user;
  next();
}

authRouter.post('/login', (req, res) => {
  const { email, password } = req.body;
  const user = db.prepare('SELECT id,name,email,currency,language FROM users WHERE email = ? AND password = ?').get(email, password);
  if (!user) return res.status(401).json({ error: 'Email or password is incorrect.' });
  res.json({ token: tokenFor(user.id), user });
});

authRouter.post('/register', (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) return res.status(400).json({ error: 'Name, email and password are required.' });
  try {
    const result = db.prepare('INSERT INTO users (name,email,password) VALUES (?,?,?)').run(name, email, password);
    const user = db.prepare('SELECT id,name,email,currency,language FROM users WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json({ token: tokenFor(user.id), user });
  } catch { res.status(409).json({ error: 'An account with this email already exists.' }); }
});
