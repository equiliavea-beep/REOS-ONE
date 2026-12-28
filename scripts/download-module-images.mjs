#!/usr/bin/env node
/**
 * Télécharge de vraies photos (Unsplash) pour chaque module et catégorie.
 * Les images sont stockées dans public/images/modules/<key>.jpg
 * et public/images/features/<category>.jpg
 */
import fs from "node:fs";
import path from "node:path";
import https from "node:https";

const MODULE_IMAGES = {
  "land-parcels": ["photo-1500382017468-9049fed747ef", "photo-1501854140801-50d01698950b"],
  "land-acquisition": ["photo-1560518883-ce09059eeffa", "photo-1564013799919-ab600027ffc6"],
  "land-zoning": ["photo-1486406146926-c627a92ad1ab", "photo-1448630360428-65456885c650"],
  "finance-budget": ["photo-1554224155-6726b3ff858f", "photo-1450101499163-c8848c66ca85"],
  "finance-accounting": ["photo-1554224154-26032ffc0d07", "photo-1554224155-8d04cb21cd6c"],
  "finance-cashflow": ["photo-1553729459-efe14ef6055d", "photo-1579621970563-ebec7560ff3e"],
  "finance-invoices": ["photo-1450101499163-c8848c66ca85", "photo-1586281380349-632531db7ed4"],
  "finance-tax": ["photo-1554224155-8d04cb21cd6c", "photo-1554224154-26032ffc0d07"],
  "planning-master": ["photo-1503387762-592deb58ef4e", "photo-1487958449943-2429e8be8625"],
  "planning-permits": ["photo-1504917595217-d4dc5ebe6122", "photo-1581092160562-40aa08e78837"],
  "planning-design": ["photo-1487958449943-2429e8be8625", "photo-1448630360428-65456885c650"],
  "planning-bim": ["photo-1581092160562-40aa08e78837", "photo-1503387762-592deb58ef4e"],
  "construction-tenders": ["photo-1454165804606-c3d57bc86b40", "photo-1556761175-b413da4baf72"],
  "construction-contracts": ["photo-1556761175-b413da4baf72", "photo-1454165804606-c3d57bc86b40"],
  "construction-site": ["photo-1541888946425-d81bb19240f5", "photo-1503387762-592deb58ef4e"],
  "construction-quality": ["photo-1504307651254-35680f356dfd", "photo-1541888946425-d81bb19240f5"],
  "construction-procurement": ["photo-1553413077-190dd305871c", "photo-1586528116311-ad8dd3c8310d"],
  "sales-marketing": ["photo-1557804506-669a67965ba0", "photo-1552664730-d307ca884978"],
  "sales-reservations": ["photo-1582407947304-fd86f028f716", "photo-1560518883-ce09059eeffa"],
  "sales-delivery": ["photo-1560184897-ae75f418493e", "photo-1600585154340-be6161a56a0c"],
  "sales-crm": ["photo-1552664730-d307ca884978", "photo-1522071820081-009f0129c71c"],
  "management-leases": ["photo-1560448204-e02f11c3d0e2", "photo-1522708323590-d24dbb6b0267"],
  "management-maintenance": ["photo-1581578731548-c64695cc6952", "photo-1504328345606-18bbc8c9d7d1"],
  "management-assets": ["photo-1486406146926-c627a92ad1ab", "photo-1460317442991-0ec209397118"],
  "documents-ged": ["photo-1568667256549-094345857637", "photo-1507842217343-583bb7270b66"],
  "documents-compliance": ["photo-1586281380349-632531db7ed4", "photo-1450101499163-c8848c66ca85"],
  "analytics-dashboard": ["photo-1551288049-bebda4e38f71", "photo-1460925895917-afdab827c52f"],
  "analytics-bi": ["photo-1460925895917-afdab827c52f", "photo-1551288049-bebda4e38f71"],
  "admin-organizations": ["photo-1497366216548-37526070297c", "photo-1497366811353-6870744d04b2"],
  "admin-users": ["photo-1522071820081-009f0129c71c", "photo-1556761175-b413da4baf72"],
  "admin-integrations": ["photo-1451187580459-43490279c0fa", "photo-1518770660439-4636190af475"],
  // Catégories (features)
  "cat-land": ["photo-1500382017468-9049fed747ef", "photo-1501854140801-50d01698950b"],
  "cat-finance": ["photo-1554224155-6726b3ff858f", "photo-1554224154-26032ffc0d07"],
  "cat-planning": ["photo-1503387762-592deb58ef4e", "photo-1487958449943-2429e8be8625"],
  "cat-construction": ["photo-1541888946425-d81bb19240f5", "photo-1504307651254-35680f356dfd"],
  "cat-sales": ["photo-1560518883-ce09059eeffa", "photo-1582407947304-fd86f028f716"],
  "cat-management": ["photo-1560448204-e02f11c3d0e2", "photo-1486406146926-c627a92ad1ab"],
  "cat-documents": ["photo-1568667256549-094345857637", "photo-1586281380349-632531db7ed4"],
  "cat-analytics": ["photo-1551288049-bebda4e38f71", "photo-1460925895917-afdab827c52f"],
  "cat-ai": ["photo-1677442136019-21780ecad995", "photo-1451187580459-43490279c0fa"],
  "cat-admin": ["photo-1497366216548-37526070297c", "photo-1522071820081-009f0129c71c"],
};

function download(url) {
  return new Promise((resolve, reject) => {
    https
      .get(url, (res) => {
        if (res.statusCode && res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          res.resume();
          resolve(download(res.headers.location));
          return;
        }
        if (res.statusCode !== 200) {
          res.resume();
          reject(new Error(`HTTP ${res.statusCode}`));
          return;
        }
        const chunks = [];
        res.on("data", (c) => chunks.push(c));
        res.on("end", () => resolve(Buffer.concat(chunks)));
      })
      .on("error", reject);
  });
}

const outDirModules = path.resolve("public/images/modules");
const outDirFeatures = path.resolve("public/images/features");
fs.mkdirSync(outDirModules, { recursive: true });
fs.mkdirSync(outDirFeatures, { recursive: true });

let ok = 0;
let fail = 0;
for (const [key, ids] of Object.entries(MODULE_IMAGES)) {
  const isCat = key.startsWith("cat-");
  const dest = isCat
    ? path.join(outDirFeatures, `${key.replace("cat-", "")}.jpg`)
    : path.join(outDirModules, `${key}.jpg`);
  if (fs.existsSync(dest) && fs.statSync(dest).size > 10000) {
    ok++;
    continue;
  }
  let done = false;
  for (const id of ids) {
    const url = `https://images.unsplash.com/${id}?w=1200&h=800&fit=crop&q=80&auto=format`;
    try {
      const buf = await download(url);
      if (buf.length > 10000) {
        fs.writeFileSync(dest, buf);
        console.log("OK ", key, buf.length);
        ok++;
        done = true;
        break;
      }
    } catch (e) {
      console.log("retry", key, id, e.message);
    }
  }
  if (!done) {
    console.log("FAIL", key);
    fail++;
  }
}
console.log(`\nDone. ok=${ok} fail=${fail}`);
