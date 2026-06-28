import { Router } from 'express';
import { db } from '../db.js';
import { auth } from './auth.js';

export const keywordsRouter = Router();
keywordsRouter.use(auth);
keywordsRouter.get('/', (req, res) => {
  const where = ['b.user_id=?']; const params = [req.user.id];
  if (req.query.businessId) { where.push('k.business_id=?'); params.push(req.query.businessId); }
  if (req.query.city) { where.push('b.city=?'); params.push(req.query.city); }
  if (req.query.language) { where.push('k.language=?'); params.push(req.query.language); }
  res.json(db.prepare(`SELECT k.*,b.name business_name,b.city FROM keywords k JOIN businesses b ON b.id=k.business_id WHERE ${where.join(' AND ')} ORDER BY k.id DESC`).all(...params));
});
keywordsRouter.post('/', (req, res) => {
  const { business_id, keyword, keywords, language='English' } = req.body;
  const owned = db.prepare('SELECT id FROM businesses WHERE id=? AND user_id=?').get(business_id, req.user.id);
  if (!owned) return res.status(404).json({ error: 'Business not found.' });
  const list = (keywords || [keyword]).map(k => k?.trim()).filter(Boolean);
  if (!list.length) return res.status(400).json({ error: 'Add at least one keyword.' });
  const insert = db.prepare('INSERT INTO keywords (business_id,keyword,language) VALUES (?,?,?)');
  const ids = list.map(k => insert.run(business_id,k,language).lastInsertRowid);
  res.status(201).json(db.prepare(`SELECT * FROM keywords WHERE id IN (${ids.map(()=>'?').join(',')})`).all(...ids));
});
keywordsRouter.delete('/:id', (req, res) => {
  const result = db.prepare('DELETE FROM keywords WHERE id=? AND business_id IN (SELECT id FROM businesses WHERE user_id=?)').run(req.params.id,req.user.id);
  if (!result.changes) return res.status(404).json({ error: 'Keyword not found.' });
  res.status(204).end();
});
