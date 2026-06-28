import { Router } from 'express';
import { db } from '../db.js';
import { auth } from './auth.js';

export const scansRouter = Router();
scansRouter.use(auth);

function hash(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

function random(seed) {
  let x = seed || 1;
  return () => { x = (x * 1664525 + 1013904223) >>> 0; return x / 4294967296; };
}

function hydrate(scan) {
  if (!scan) return null;
  return { ...scan, points: db.prepare('SELECT row_index,col_index,rank FROM scan_points WHERE scan_id=? ORDER BY row_index,col_index').all(scan.id) };
}

const baseSelect = `SELECT s.*, b.name business_name,b.industry,b.country,b.whatsapp,b.website,b.service_area,k.keyword,k.language
  FROM scans s JOIN businesses b ON b.id=s.business_id JOIN keywords k ON k.id=s.keyword_id`;

scansRouter.post('/run', (req, res) => {
  const { business_id, keyword_id, city, grid_size=5 } = req.body;
  const business = db.prepare('SELECT * FROM businesses WHERE id=? AND user_id=?').get(business_id,req.user.id);
  const keyword = db.prepare('SELECT * FROM keywords WHERE id=? AND business_id=?').get(keyword_id,business_id);
  if (!business || !keyword) return res.status(400).json({ error: 'Choose a valid business and keyword.' });
  const size = [3,5,7].includes(Number(grid_size)) ? Number(grid_size) : 5;
  const day = new Date().toISOString().slice(0,10);
  const rand = random(hash(`${business_id}|${keyword.keyword}|${city}|${day}`));
  const center = (size - 1) / 2; const ranks = [];
  for (let row=0; row<size; row++) for (let col=0; col<size; col++) {
    const distance = Math.hypot(row-center,col-center) / Math.max(center,1);
    const base = 2 + distance*7 + rand()*8 + (hash(keyword.keyword)%4);
    ranks.push(rand() < .09 + distance*.06 ? null : Math.min(20,Math.max(1,Math.round(base))));
  }
  const found = ranks.filter(Boolean);
  const average = Number((found.reduce((a,b)=>a+b,0)/found.length).toFixed(1));
  const visibility = Math.max(5,Math.min(100,Math.round(105-average*5-(ranks.length-found.length)*1.5)));
  const top3 = found.filter(r=>r<=3).length;
  const weak = ranks.filter(r=>!r||r>15).length;
  const competitorCount = 3 + Math.floor(rand()*6);
  const result = db.prepare(`INSERT INTO scans (business_id,keyword_id,city,grid_size,average_rank,visibility_score,top3_cells,weak_cells,competitor_count)
    VALUES (?,?,?,?,?,?,?,?,?)`).run(business_id,keyword_id,city||business.city,size,average,visibility,top3,weak,competitorCount);
  const add = db.prepare('INSERT INTO scan_points (scan_id,row_index,col_index,rank) VALUES (?,?,?,?)');
  ranks.forEach((rank,i)=>add.run(result.lastInsertRowid,Math.floor(i/size),i%size,rank));
  res.status(201).json(hydrate(db.prepare(`${baseSelect} WHERE s.id=?`).get(result.lastInsertRowid)));
});

scansRouter.get('/', (req,res) => {
  const scans = db.prepare(`${baseSelect} WHERE b.user_id=? ORDER BY s.id DESC LIMIT 50`).all(req.user.id);
  res.json(scans.map(hydrate));
});
scansRouter.get('/:id', (req,res) => {
  const scan = db.prepare(`${baseSelect} WHERE s.id=? AND b.user_id=?`).get(req.params.id,req.user.id);
  if (!scan) return res.status(404).json({ error: 'Scan not found.' });
  res.json(hydrate(scan));
});
