import { Router } from 'express';
import { db } from '../db.js';
import { auth } from './auth.js';

export const competitorsRouter = Router();
competitorsRouter.use(auth);
competitorsRouter.get('/', (req,res) => {
  const city = req.query.city || 'Kuala Lumpur';
  let rows = db.prepare('SELECT * FROM competitors WHERE city=?').all(city);
  if (!rows.length) rows = db.prepare('SELECT * FROM competitors LIMIT 4').all();
  const keyword = req.query.keyword || 'local business';
  const score = [...keyword].reduce((a,c)=>a+c.charCodeAt(0),0);
  res.json(rows.map((r,i)=>({ ...r, rank: 1 + ((score+i*3)%12), category: req.query.category || r.category })).sort((a,b)=>a.rank-b.rank));
});
