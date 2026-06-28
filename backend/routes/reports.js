import { Router } from 'express';
import { db } from '../db.js';
import { auth } from './auth.js';

export const reportsRouter = Router();
const scanSelect = `SELECT s.*,b.name business_name,b.industry,b.country,b.city business_city,b.address,b.phone,b.whatsapp,b.website,k.keyword
  FROM scans s JOIN businesses b ON b.id=s.business_id JOIN keywords k ON k.id=s.keyword_id`;

function reportById(id) {
  const report = db.prepare('SELECT * FROM reports WHERE id=?').get(id);
  return report ? { ...report, snapshot: JSON.parse(report.snapshot) } : null;
}

reportsRouter.get('/:id', (req,res,next) => {
  if (req.path === '/') return next();
  const report = reportById(req.params.id);
  if (!report) return res.status(404).json({ error: 'Report not found.' });
  res.json(report);
});
reportsRouter.use(auth);
reportsRouter.get('/', (req,res) => {
  res.json(db.prepare(`SELECT r.id,r.title,r.created_at,s.visibility_score,b.name business_name,k.keyword FROM reports r JOIN scans s ON s.id=r.scan_id JOIN businesses b ON b.id=s.business_id JOIN keywords k ON k.id=s.keyword_id WHERE r.user_id=? ORDER BY r.id DESC`).all(req.user.id));
});
reportsRouter.post('/', (req,res) => {
  const scan = db.prepare(`${scanSelect} WHERE s.id=? AND b.user_id=?`).get(req.body.scan_id,req.user.id);
  if (!scan) return res.status(404).json({ error: 'Scan not found.' });
  const points = db.prepare('SELECT row_index,col_index,rank FROM scan_points WHERE scan_id=? ORDER BY row_index,col_index').all(scan.id);
  const recommendations = db.prepare("SELECT title,detail,impact,done FROM recommendations WHERE business_id=? ORDER BY CASE impact WHEN 'high' THEN 1 WHEN 'medium' THEN 2 ELSE 3 END LIMIT 5").all(scan.business_id);
  const competitors = db.prepare('SELECT * FROM competitors WHERE city=? ORDER BY rating DESC LIMIT 4').all(scan.city);
  const snapshot = { scan, points, recommendations, competitors, generatedBy: req.user.name };
  const title = req.body.title || `${scan.business_name} · Local visibility report`;
  const result = db.prepare('INSERT INTO reports (user_id,scan_id,title,snapshot) VALUES (?,?,?,?)').run(req.user.id,scan.id,title,JSON.stringify(snapshot));
  res.status(201).json(reportById(result.lastInsertRowid));
});
