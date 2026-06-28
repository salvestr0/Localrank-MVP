import { Router } from 'express';
import { db } from '../db.js';
import { auth } from './auth.js';

export const recommendationsRouter = Router();
recommendationsRouter.use(auth);
recommendationsRouter.get('/:businessId', (req,res) => {
  const owned = db.prepare('SELECT id FROM businesses WHERE id=? AND user_id=?').get(req.params.businessId,req.user.id);
  if (!owned) return res.status(404).json({ error: 'Business not found.' });
  res.json(db.prepare("SELECT * FROM recommendations WHERE business_id=? ORDER BY CASE impact WHEN 'high' THEN 1 WHEN 'medium' THEN 2 ELSE 3 END,id").all(req.params.businessId));
});
recommendationsRouter.post('/:id/toggle', (req,res) => {
  const rec = db.prepare(`SELECT r.* FROM recommendations r JOIN businesses b ON b.id=r.business_id WHERE r.id=? AND b.user_id=?`).get(req.params.id,req.user.id);
  if (!rec) return res.status(404).json({ error: 'Recommendation not found.' });
  db.prepare('UPDATE recommendations SET done=? WHERE id=?').run(rec.done?0:1,rec.id);
  res.json(db.prepare('SELECT * FROM recommendations WHERE id=?').get(rec.id));
});
