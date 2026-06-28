import { Router } from 'express';
import { db } from '../db.js';
import { auth } from './auth.js';

export const businessesRouter = Router();
businessesRouter.use(auth);

const select = `SELECT b.*, COALESCE((SELECT visibility_score FROM scans s WHERE s.business_id=b.id ORDER BY s.id DESC LIMIT 1), 0) visibility_score,
  (SELECT created_at FROM scans s WHERE s.business_id=b.id ORDER BY s.id DESC LIMIT 1) last_scan FROM businesses b WHERE b.user_id=? ORDER BY b.id`;

businessesRouter.get('/', (req, res) => res.json(db.prepare(select).all(req.user.id)));
businessesRouter.post('/', (req, res) => {
  const b = req.body;
  if (!b.name || !b.industry || !b.country || !b.city) return res.status(400).json({ error: 'Name, industry, country and city are required.' });
  const result = db.prepare(`INSERT INTO businesses (user_id,name,industry,country,city,address,phone,whatsapp,website,gbp_url,service_area)
    VALUES (?,?,?,?,?,?,?,?,?,?,?)`).run(req.user.id,b.name,b.industry,b.country,b.city,b.address||'',b.phone||'',b.whatsapp||'',b.website||'',b.gbp_url||'',b.service_area?1:0);
  const defaults = [
    ['Complete Google Business Profile','Fill every service, hour and business attribute.','high'],
    ['Add a WhatsApp call-to-action','Turn local discovery into one-tap conversations.','high'],
    ['Add multilingual keywords','Track English and relevant local language searches.','medium']
  ];
  defaults.forEach(r => db.prepare('INSERT INTO recommendations (business_id,title,detail,impact) VALUES (?,?,?,?)').run(result.lastInsertRowid,...r));
  res.status(201).json(db.prepare('SELECT * FROM businesses WHERE id=?').get(result.lastInsertRowid));
});
businessesRouter.put('/:id', (req, res) => {
  const b = req.body;
  const owned = db.prepare('SELECT id FROM businesses WHERE id=? AND user_id=?').get(req.params.id, req.user.id);
  if (!owned) return res.status(404).json({ error: 'Business not found.' });
  db.prepare(`UPDATE businesses SET name=?,industry=?,country=?,city=?,address=?,phone=?,whatsapp=?,website=?,gbp_url=?,service_area=? WHERE id=?`)
    .run(b.name,b.industry,b.country,b.city,b.address||'',b.phone||'',b.whatsapp||'',b.website||'',b.gbp_url||'',b.service_area?1:0,req.params.id);
  res.json(db.prepare('SELECT * FROM businesses WHERE id=?').get(req.params.id));
});
businessesRouter.delete('/:id', (req, res) => {
  const result = db.prepare('DELETE FROM businesses WHERE id=? AND user_id=?').run(req.params.id, req.user.id);
  if (!result.changes) return res.status(404).json({ error: 'Business not found.' });
  res.status(204).end();
});
