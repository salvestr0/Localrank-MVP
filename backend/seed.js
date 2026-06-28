import { db } from './db.js';

const recommendations = [
  ['Complete Google Business Profile', 'Fill every service, opening hour and business attribute.', 'high'],
  ['Add a WhatsApp call-to-action', 'Turn discovery traffic into conversations with one tap.', 'high'],
  ['Fix NAP consistency', 'Keep name, address and phone identical across SEA directories.', 'high'],
  ['Respond to recent reviews', 'Reply in the customer’s language and mention the service naturally.', 'medium'],
  ['Add multilingual keywords', 'Track English, local-language and Chinese search variations.', 'medium'],
  ['Publish fresh local photos', 'Add storefront, team and neighborhood photos every month.', 'medium'],
  ['Build trusted local citations', 'List the business on relevant country and industry directories.', 'low'],
  ['Create local service pages', 'Make focused pages for priority cities and service areas.', 'low']
];

const businesses = [
  ['KL Smile Dental Clinic', 'dentist', 'Malaysia', 'Kuala Lumpur', '18 Jalan Sultan Ismail', '+60 3-2201 8899', '+60 12-888 2277', 'https://klsmile.example', 0],
  ['Kopi Corner PJ', 'cafe', 'Malaysia', 'Petaling Jaya', '12 Jalan SS 2/24', '+60 3-7877 1200', '+60 17-622 1100', 'https://kopicorner.example', 0],
  ['Lion City Laptop Repair', 'repair shop', 'Singapore', 'Singapore', '220 Orchard Road', '+65 6123 7722', '+65 9123 7722', 'https://lioncityrepair.example', 1],
  ['Jakarta Fit Gym', 'gym', 'Indonesia', 'Jakarta', 'Jl. Senopati No. 41', '+62 21 7722 1188', '+62 812 5522 1188', 'https://jakartafit.example', 0],
  ['Bangkok Beauty Studio', 'salon', 'Thailand', 'Bangkok', '88 Sukhumvit Road', '+66 2 441 7722', '+66 81 441 7722', 'https://bangkokbeauty.example', 0],
  ['Manila English Tuition', 'tuition centre', 'Philippines', 'Manila', '35 Taft Avenue', '+63 2 8555 1200', '+63 917 555 1200', 'https://manilatuition.example', 1]
];

const keywordSets = [
  ['dentist in Kuala Lumpur', 'dental clinic near me', '牙医 Kuala Lumpur'],
  ['nasi lemak PJ', 'cafe near me', 'best kopi Petaling Jaya'],
  ['laptop repair Singapore', 'computer repair near me', 'MacBook repair Singapore'],
  ['gym Jakarta', 'fitness centre near me', 'personal trainer Jakarta'],
  ['salon Bangkok', 'hair salon near me', 'beauty studio Bangkok'],
  ['English tuition Manila', 'tuition centre near me', 'English tutor Manila']
];

function reset() {
  db.exec('DELETE FROM recommendations; DELETE FROM reports; DELETE FROM scan_points; DELETE FROM scans; DELETE FROM keywords; DELETE FROM businesses; DELETE FROM competitors; DELETE FROM users;');
  db.prepare("INSERT INTO users (name,email,password,currency,language) VALUES (?,?,?,?,?)").run('Aisha Tan', 'demo@localranksea.com', 'demo123', 'MYR', 'English');
  const user = db.prepare('SELECT id FROM users WHERE email = ?').get('demo@localranksea.com');
  const addBusiness = db.prepare('INSERT INTO businesses (user_id,name,industry,country,city,address,phone,whatsapp,website,gbp_url,service_area) VALUES (?,?,?,?,?,?,?,?,?,?,?)');
  const addKeyword = db.prepare('INSERT INTO keywords (business_id,keyword,language) VALUES (?,?,?)');
  const addRec = db.prepare('INSERT INTO recommendations (business_id,title,detail,impact) VALUES (?,?,?,?)');
  businesses.forEach((business, index) => {
    const result = addBusiness.run(user.id, ...business.slice(0, 8), `https://maps.google.com/?q=${encodeURIComponent(business[0])}`, business[8]);
    keywordSets[index].forEach((keyword, ki) => addKeyword.run(result.lastInsertRowid, keyword, ki === 2 && index === 0 ? '中文' : 'English'));
    recommendations.forEach(rec => addRec.run(result.lastInsertRowid, ...rec));
  });
  const cityCompetitors = {
    'Kuala Lumpur': ['Bangsar Dental Co.', 'City Centre Dental', 'SmileWorks KL', 'Bukit Bintang Dental'],
    'Petaling Jaya': ['Daily Grind PJ', 'Kopi Kita', 'Bean & Butter', 'SS2 Coffee House'],
    'Singapore': ['TechFix SG', 'Laptop Doctor', 'Orchard IT Care', 'Repair Hub'],
    'Jakarta': ['CoreFit Jakarta', 'Senopati Gym', 'Urban Strength', 'FitHouse ID'],
    'Bangkok': ['Siam Beauty Lab', 'Thonglor Salon', 'Glow Bangkok', 'Studio Nine'],
    'Manila': ['English Hub Manila', 'BrightPath Tutors', 'LearnWell PH', 'Metro Tutorial Centre']
  };
  const addComp = db.prepare('INSERT INTO competitors (name,city,category,rating,reviews) VALUES (?,?,?,?,?)');
  Object.entries(cityCompetitors).forEach(([city, names]) => names.forEach((name, i) => addComp.run(name, city, 'Local business', 4.2 + i * .17, 84 + i * 113)));

  // Give the first dashboard visit useful history instead of an empty state.
  const seededBusinesses = db.prepare('SELECT * FROM businesses ORDER BY id').all();
  const addScan = db.prepare(`INSERT INTO scans (business_id,keyword_id,city,grid_size,average_rank,visibility_score,top3_cells,weak_cells,competitor_count,created_at)
    VALUES (?,?,?,?,?,?,?,?,?,datetime('now',?))`);
  const addPoint = db.prepare('INSERT INTO scan_points (scan_id,row_index,col_index,rank) VALUES (?,?,?,?)');
  seededBusinesses.forEach((business, index) => {
    const keyword = db.prepare('SELECT * FROM keywords WHERE business_id=? ORDER BY id LIMIT 1').get(business.id);
    const ranks = [];
    for (let row=0; row<5; row++) for (let col=0; col<5; col++) {
      const distance = Math.hypot(row-2,col-2);
      ranks.push((row+col+index)%11===10 ? null : Math.min(20,Math.max(1,Math.round(2+distance*2+((row*7+col*3+index)%6)))));
    }
    const found = ranks.filter(Boolean);
    const average = Number((found.reduce((a,b)=>a+b,0)/found.length).toFixed(1));
    const visibility = Math.max(20,Math.round(104-average*5));
    const scan = addScan.run(business.id,keyword.id,business.city,5,average,visibility,found.filter(r=>r<=3).length,ranks.filter(r=>!r||r>15).length,4+index%4,`-${index*2+1} hours`);
    ranks.forEach((rank,i)=>addPoint.run(scan.lastInsertRowid,Math.floor(i/5),i%5,rank));
  });
}

reset();
console.log('LokalLens demo database seeded.');
