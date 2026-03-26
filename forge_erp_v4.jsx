import { useState, useEffect, useReducer, useMemo, useCallback } from "react";

const uid = () => Date.now().toString(36) + Math.random().toString(36).substr(2, 6);
const fmt$ = n => typeof n === "number" ? "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : n;
const fmtN = n => typeof n === "number" ? n.toLocaleString() : n;
const addDays = (d, n) => { const r = new Date(d); r.setDate(r.getDate() + n); return r.toISOString().slice(0, 10); };
const td = () => new Date().toISOString().slice(0, 10);
const pick = a => a[Math.floor(Math.random() * a.length)];
const ri = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
const rf = (a, b) => +(Math.random() * (b - a) + a).toFixed(2);
const daysBetween = (a, b) => Math.round((new Date(b) - new Date(a)) / 86400000);

// ═══════════════════════════════════════════════════════════════════════
// SEED DATA
// ═══════════════════════════════════════════════════════════════════════
function seed() {
  const workCenters = [
    { id: "wc-1", name: "CNC Plasma Table", hourlyRate: 95, setupTimeMin: 30, efficiencyPct: 88, capacityHrsDay: 16, dept: "Cutting", status: "operational", notes: "Hypertherm XPR300" },
    { id: "wc-2", name: "Welding Station A", hourlyRate: 78, setupTimeMin: 15, efficiencyPct: 92, capacityHrsDay: 16, dept: "Fabrication", status: "operational", notes: "Miller 350p" },
    { id: "wc-3", name: "Welding Station B", hourlyRate: 78, setupTimeMin: 15, efficiencyPct: 90, capacityHrsDay: 16, dept: "Fabrication", status: "operational", notes: "Lincoln 256" },
    { id: "wc-4", name: "CNC Milling Center", hourlyRate: 110, setupTimeMin: 45, efficiencyPct: 85, capacityHrsDay: 20, dept: "Machining", status: "operational", notes: "Haas VF-2" },
    { id: "wc-5", name: "Paint / Powder Coat", hourlyRate: 55, setupTimeMin: 40, efficiencyPct: 94, capacityHrsDay: 8, dept: "Finishing", status: "operational", notes: "Nordson booth" },
  ];

  const contacts = [
    { id: "cu-1", type: "customer", name: "Apex Manufacturing", email: "orders@apexmfg.com", phone: "303-555-0101", address: "1200 Industrial Blvd, Denver, CO", terms: "Net 30" },
    { id: "cu-2", type: "customer", name: "BuildRight Construction", email: "proc@buildright.com", phone: "720-555-0303", address: "450 Builder Ave, Aurora, CO", terms: "Net 30" },
    { id: "cu-3", type: "customer", name: "Mountain Steel Erectors", email: "jobs@mtnsteel.com", phone: "719-555-0150", address: "800 Summit Rd, Colorado Springs, CO", terms: "Net 45" },
    { id: "cu-4", type: "customer", name: "Front Range Fabricators", email: "buy@frfab.com", phone: "303-555-0888", address: "2100 Forge Dr, Longmont, CO", terms: "Net 30" },
    { id: "cu-5", type: "customer", name: "Rockies Industrial", email: "orders@rockiesind.com", phone: "970-555-0222", address: "350 Valley Way, Fort Collins, CO", terms: "2/10 Net 30" },
    { id: "ve-1", type: "vendor", name: "SteelCorp Supply", email: "sales@steelcorp.com", phone: "303-555-0202", address: "800 Metal Way, Pueblo, CO", terms: "Net 45" },
    { id: "ve-2", type: "vendor", name: "FastenerWorld", email: "info@fastenerworld.com", phone: "303-555-0404", address: "200 Bolt St, Commerce City, CO", terms: "Net 30" },
    { id: "ve-3", type: "vendor", name: "Praxair Welding Supply", email: "orders@praxair.com", phone: "800-555-0600", address: "100 Gas Ln, Denver, CO", terms: "Net 30" },
    { id: "ve-4", type: "vendor", name: "Sherwin-Williams Industrial", email: "ind@sherwin.com", phone: "800-555-0700", address: "500 Color Blvd, Denver, CO", terms: "Net 30" },
  ];

  const items = [
    { id: "it-1", sku: "STL-PLT-4x8", name: "Steel Plate 4x8 ft", type: "raw", uom: "sheet", cost: 285, wt: 320, cat: "Steel", reorderPt: 5, reorderQty: 20, leadDays: 7 },
    { id: "it-2", sku: "STL-TUB-2x2", name: "Steel Tube 2x2x.25 (20ft)", type: "raw", uom: "stick", cost: 82, wt: 45, cat: "Steel", reorderPt: 15, reorderQty: 40, leadDays: 7 },
    { id: "it-3", sku: "STL-ANG-3x3", name: "Steel Angle 3x3x.25 (20ft)", type: "raw", uom: "stick", cost: 68, wt: 38, cat: "Steel", reorderPt: 10, reorderQty: 30, leadDays: 7 },
    { id: "it-4", sku: "BLT-HX-38", name: 'Hex Bolt 3/8"-16 x 1"', type: "raw", uom: "ea", cost: 0.45, wt: 0.05, cat: "Fasteners", reorderPt: 500, reorderQty: 2000, leadDays: 3 },
    { id: "it-5", sku: "BLT-HX-12", name: 'Hex Bolt 1/2"-13 x 1.5"', type: "raw", uom: "ea", cost: 0.72, wt: 0.09, cat: "Fasteners", reorderPt: 300, reorderQty: 1000, leadDays: 3 },
    { id: "it-6", sku: "WLD-WIRE-035", name: "Welding Wire .035 ER70S-6", type: "raw", uom: "spool", cost: 42, wt: 33, cat: "Consumables", reorderPt: 10, reorderQty: 25, leadDays: 5 },
    { id: "it-7", sku: "PNT-IND-BLK", name: "Industrial Enamel - Black", type: "raw", uom: "gal", cost: 38, wt: 11, cat: "Paint", reorderPt: 8, reorderQty: 20, leadDays: 4 },
    { id: "it-8", sku: "PNT-IND-GRY", name: "Industrial Primer - Gray", type: "raw", uom: "gal", cost: 32, wt: 11, cat: "Paint", reorderPt: 8, reorderQty: 20, leadDays: 4 },
    { id: "it-9", sku: "GST-TRI-6", name: 'Gusset Plate 6" Triangle', type: "component", uom: "ea", cost: 8.50, wt: 1.2, cat: "Components", reorderPt: 50, reorderQty: 100, leadDays: 0 },
    { id: "it-10", sku: "BPL-12x12", name: 'Base Plate 12x12x.5"', type: "component", uom: "ea", cost: 22, wt: 8, cat: "Components", reorderPt: 20, reorderQty: 50, leadDays: 0 },
    { id: "it-11", sku: "BRK-ASM-001", name: "Mounting Bracket Assembly", type: "assembly", uom: "ea", cost: 85.50, wt: 4.2, cat: "Assemblies", reorderPt: 20, reorderQty: 50, leadDays: 0 },
    { id: "it-12", sku: "FRM-WLD-010", name: "Structural Frame - Type A", type: "finished", uom: "ea", cost: 1250, wt: 180, cat: "Finished Goods", reorderPt: 2, reorderQty: 5, leadDays: 0 },
    { id: "it-13", sku: "STR-IND-001", name: "Industrial Stair Section", type: "finished", uom: "ea", cost: 890, wt: 145, cat: "Finished Goods", reorderPt: 1, reorderQty: 3, leadDays: 0 },
    { id: "it-14", sku: "RLS-HND-001", name: "Handrail Section 10ft", type: "finished", uom: "ea", cost: 340, wt: 55, cat: "Finished Goods", reorderPt: 3, reorderQty: 8, leadDays: 0 },
    { id: "it-15", sku: "GTE-SWG-001", name: "Swing Gate Assembly", type: "finished", uom: "ea", cost: 680, wt: 95, cat: "Finished Goods", reorderPt: 2, reorderQty: 5, leadDays: 0 },
    { id: "it-16", sku: "EMB-PLT-001", name: "Embed Plate w/ Studs", type: "finished", uom: "ea", cost: 165, wt: 18, cat: "Finished Goods", reorderPt: 10, reorderQty: 25, leadDays: 0 },
  ];

  const inventory = items.map(it => ({ id: "inv-" + it.id, itemId: it.id, warehouse: "Main", onHand: it.type === "raw" ? ri(10, 60) : ri(2, 15), reserved: 0, lotNumber: it.type === "raw" ? `LOT-${ri(1000, 9999)}` : "" }));

  const routingTemplates = {
    "it-11": [{ wcId: "wc-1", op: "Plasma cut bracket blanks", setup: 15, runPer: 4 }, { wcId: "wc-2", op: "Weld bracket assembly", setup: 10, runPer: 12 }],
    "it-12": [{ wcId: "wc-1", op: "Cut frame members", setup: 25, runPer: 15 }, { wcId: "wc-4", op: "Mill connection holes", setup: 40, runPer: 20 }, { wcId: "wc-3", op: "Weld frame assembly", setup: 20, runPer: 45 }, { wcId: "wc-5", op: "Blast, prime & finish", setup: 40, runPer: 25 }],
    "it-13": [{ wcId: "wc-1", op: "Cut stringers & treads", setup: 20, runPer: 12 }, { wcId: "wc-2", op: "Weld stair assembly", setup: 15, runPer: 40 }, { wcId: "wc-4", op: "Drill bolt patterns", setup: 30, runPer: 10 }, { wcId: "wc-5", op: "Paint stairway", setup: 35, runPer: 20 }],
    "it-14": [{ wcId: "wc-1", op: "Cut rail components", setup: 15, runPer: 6 }, { wcId: "wc-2", op: "Weld handrail", setup: 10, runPer: 18 }, { wcId: "wc-5", op: "Finish coat rail", setup: 25, runPer: 10 }],
    "it-15": [{ wcId: "wc-1", op: "Cut gate frame & pickets", setup: 20, runPer: 10 }, { wcId: "wc-3", op: "Weld gate assembly", setup: 15, runPer: 30 }, { wcId: "wc-4", op: "Machine hinge pockets", setup: 35, runPer: 12 }, { wcId: "wc-5", op: "Powder coat gate", setup: 40, runPer: 18 }],
    "it-16": [{ wcId: "wc-1", op: "Cut embed plates", setup: 10, runPer: 3 }, { wcId: "wc-2", op: "Weld studs to plate", setup: 8, runPer: 6 }],
  };

  const boms = [
    { id: "bom-1", parentItemId: "it-11", ver: 1, status: "active", lines: [{ childItemId: "it-1", qtyPer: 0.25, scrapPct: 5 }, { childItemId: "it-4", qtyPer: 8, scrapPct: 2 }, { childItemId: "it-6", qtyPer: 0.1, scrapPct: 10 }] },
    { id: "bom-2", parentItemId: "it-12", ver: 1, status: "active", lines: [{ childItemId: "it-1", qtyPer: 4, scrapPct: 3 }, { childItemId: "it-2", qtyPer: 6, scrapPct: 5 }, { childItemId: "it-11", qtyPer: 6, scrapPct: 0 }, { childItemId: "it-9", qtyPer: 12, scrapPct: 0 }, { childItemId: "it-5", qtyPer: 48, scrapPct: 5 }, { childItemId: "it-6", qtyPer: 0.8, scrapPct: 10 }, { childItemId: "it-8", qtyPer: 1.5, scrapPct: 5 }, { childItemId: "it-7", qtyPer: 2, scrapPct: 5 }] },
    { id: "bom-3", parentItemId: "it-13", ver: 1, status: "active", lines: [{ childItemId: "it-1", qtyPer: 2, scrapPct: 5 }, { childItemId: "it-3", qtyPer: 4, scrapPct: 5 }, { childItemId: "it-5", qtyPer: 24, scrapPct: 3 }, { childItemId: "it-6", qtyPer: 0.5, scrapPct: 10 }, { childItemId: "it-8", qtyPer: 1, scrapPct: 5 }, { childItemId: "it-7", qtyPer: 1.5, scrapPct: 5 }] },
    { id: "bom-4", parentItemId: "it-14", ver: 1, status: "active", lines: [{ childItemId: "it-2", qtyPer: 3, scrapPct: 5 }, { childItemId: "it-10", qtyPer: 2, scrapPct: 0 }, { childItemId: "it-4", qtyPer: 12, scrapPct: 2 }, { childItemId: "it-6", qtyPer: 0.2, scrapPct: 10 }, { childItemId: "it-7", qtyPer: 0.8, scrapPct: 5 }] },
    { id: "bom-5", parentItemId: "it-15", ver: 1, status: "active", lines: [{ childItemId: "it-2", qtyPer: 5, scrapPct: 5 }, { childItemId: "it-1", qtyPer: 1, scrapPct: 5 }, { childItemId: "it-4", qtyPer: 16, scrapPct: 2 }, { childItemId: "it-6", qtyPer: 0.4, scrapPct: 10 }, { childItemId: "it-7", qtyPer: 1.2, scrapPct: 5 }] },
    { id: "bom-6", parentItemId: "it-16", ver: 1, status: "active", lines: [{ childItemId: "it-1", qtyPer: 0.15, scrapPct: 3 }, { childItemId: "it-5", qtyPer: 4, scrapPct: 0 }, { childItemId: "it-6", qtyPer: 0.05, scrapPct: 10 }] },
  ];

  // Generate 50 MOs
  const prodIds = ["it-12", "it-13", "it-14", "it-15", "it-16", "it-11"];
  const statuses = ["draft", "confirmed", "confirmed", "in_progress", "in_progress", "in_progress", "done", "done"];
  const prios = ["low", "medium", "medium", "high", "critical"];
  const ops = ["Mike R.", "Sarah T.", "Jose G.", "Kim P.", "Dave L.", "Amy W.", "Brian K.", "Lisa M."];
  const mos = [];
  for (let j = 0; j < 50; j++) {
    const iid = pick(prodIds); const it = items.find(x => x.id === iid);
    const routing = routingTemplates[iid] || [];
    const st = pick(statuses); const pr = pick(prios);
    const qty = iid === "it-16" ? ri(10, 40) : iid === "it-11" ? ri(5, 20) : ri(1, 6);
    const ps = addDays(td(), ri(-14, 18));
    const dur = Math.max(2, Math.ceil(routing.reduce((s, r) => s + (r.setup + r.runPer * qty) / 60, 0) / 8));
    const pe = addDays(ps, dur);
    const qp = st === "done" ? qty : st === "in_progress" ? ri(0, Math.max(1, qty - 1)) : 0;
    const moOps = routing.map((r, oi) => {
      const pSetup = r.setup, pRun = +(r.runPer * qty).toFixed(1);
      let oSt = "pending", aSetup = 0, aRun = 0, oper = "";
      if (st === "done") { oSt = "done"; aSetup = +(pSetup * rf(0.85, 1.2)).toFixed(1); aRun = +(pRun * rf(0.8, 1.25)).toFixed(1); oper = pick(ops); }
      else if (st === "in_progress") { if (oi === 0) { oSt = "done"; aSetup = +(pSetup * rf(0.9, 1.1)).toFixed(1); aRun = +(pRun * rf(0.85, 1.15)).toFixed(1); oper = pick(ops); } else if (oi === 1 && routing.length > 2) { oSt = "in_progress"; aSetup = +(pSetup * rf(0.9, 1.1)).toFixed(1); aRun = +(pRun * rf(0.2, 0.6)).toFixed(1); oper = pick(ops); } }
      return { id: `op-${j}-${oi}`, seq: oi + 1, wcId: r.wcId, desc: r.op, pSetup, pRun, aSetup, aRun, status: oSt, operator: oper, scrap: oSt === "done" ? ri(0, Math.floor(qty * 0.04)) : 0 };
    });
    const cust = Math.random() < 0.5 && it.type === "finished" ? pick(contacts.filter(c => c.type === "customer")) : null;
    // Build materials array from BOM for this MO
    const bom = boms.find(b => b.parentItemId === iid);
    const moMaterials = bom ? bom.lines.map(l => ({ itemId: l.childItemId, qtyPer: l.qtyPer, scrapPct: l.scrapPct })) : [];
    mos.push({ id: `MO-${String(1001 + j)}`, name: `${it.name}${cust ? ` - ${cust.name}` : ''}`, itemId: iid, bomId: bom?.id || null, qty, qtyDone: qp, status: st, priority: pr, planStart: ps, planEnd: pe, actualStart: st !== "draft" ? addDays(ps, ri(-1, 2)) : "", actualEnd: st === "done" ? addDays(pe, ri(-2, 3)) : "", customer: cust?.name || "", soId: "", operations: moOps, materials: moMaterials, notes: Math.random() < 0.15 ? pick(["Rush", "Hold for QC", "Customer pickup", "Requires cert"]) : "" });
  }

  const purchaseOrders = [
    { id: "PO-001", vendorId: "ve-1", date: addDays(td(), -10), expected: addDays(td(), -1), status: "received", lines: [{ itemId: "it-1", qtyOrd: 20, qtyRcv: 20, cost: 275 }, { itemId: "it-2", qtyOrd: 30, qtyRcv: 30, cost: 78 }] },
    { id: "PO-002", vendorId: "ve-2", date: addDays(td(), -4), expected: addDays(td(), 4), status: "ordered", lines: [{ itemId: "it-4", qtyOrd: 2000, qtyRcv: 0, cost: 0.42 }, { itemId: "it-5", qtyOrd: 1000, qtyRcv: 0, cost: 0.68 }] },
    { id: "PO-003", vendorId: "ve-3", date: addDays(td(), -2), expected: addDays(td(), 6), status: "ordered", lines: [{ itemId: "it-6", qtyOrd: 25, qtyRcv: 0, cost: 39.50 }] },
  ];

  return { workCenters, contacts, items, inventory, boms, routingTemplates, manufacturingOrders: mos, purchaseOrders, salesOrders: [] };
}

// ═══════════════════════════════════════════════════════════════════════
// DB
// ═══════════════════════════════════════════════════════════════════════
class DB {
  constructor() { this.d = null; this.s = new Set(); }
  async init() { try { const r = await window.storage.get("erp-v4"); if (r?.value) { this.d = JSON.parse(r.value); if (!this.d.routingTemplates) throw 0; } else throw 0; } catch { this.d = seed(); await this.sv(); } }
  async sv() { try { await window.storage.set("erp-v4", JSON.stringify(this.d)); } catch {} this.s.forEach(f => f()); }
  sub(f) { this.s.add(f); return () => this.s.delete(f); }
  g(c) { return this.d?.[c] || (c === "routingTemplates" ? {} : []); }
  f(c, id) { return this.g(c).find(r => r.id === id); }
  async put(c, id, u) { const i = this.d[c].findIndex(r => r.id === id); if (i >= 0) { this.d[c][i] = { ...this.d[c][i], ...u }; await this.sv(); } }
  async add(c, r) { if (Array.isArray(this.d[c])) this.d[c].push(r); else this.d[c] = { ...this.d[c], ...r }; await this.sv(); }
  async del(c, id) { if (Array.isArray(this.d[c])) { this.d[c] = this.d[c].filter(r => r.id !== id); await this.sv(); } }
  async setRT(itemId, rt) { if (!this.d.routingTemplates) this.d.routingTemplates = {}; this.d.routingTemplates[itemId] = rt; await this.sv(); }
  async reset() { this.d = seed(); await this.sv(); }
}
const db = new DB();
function useDB() { const [, f] = useReducer(x => x + 1, 0); useEffect(() => db.sub(f), []); return db; }

// ═══════════════════════════════════════════════════════════════════════
// UI PRIMITIVES
// ═══════════════════════════════════════════════════════════════════════
const Badge = ({ s }) => {
  const c = { draft:"bg-slate-100 text-slate-600", confirmed:"bg-sky-100 text-sky-700", in_progress:"bg-amber-100 text-amber-700", done:"bg-emerald-100 text-emerald-700", cancelled:"bg-red-100 text-red-600", pending:"bg-slate-100 text-slate-500", operational:"bg-emerald-100 text-emerald-700", maintenance:"bg-amber-100 text-amber-700", offline:"bg-red-100 text-red-600", ordered:"bg-sky-100 text-sky-700", received:"bg-emerald-100 text-emerald-700", partial:"bg-amber-100 text-amber-700", low:"bg-slate-100 text-slate-500", medium:"bg-sky-100 text-sky-700", high:"bg-orange-100 text-orange-700", critical:"bg-red-100 text-red-700", raw:"bg-slate-100 text-slate-600", component:"bg-cyan-100 text-cyan-700", assembly:"bg-indigo-100 text-indigo-700", finished:"bg-emerald-100 text-emerald-700", customer:"bg-sky-100 text-sky-700", vendor:"bg-amber-100 text-amber-700", active:"bg-emerald-100 text-emerald-700" };
  return <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium whitespace-nowrap ${c[s] || "bg-gray-100 text-gray-600"}`}>{(s||"").replace(/_/g," ")}</span>;
};
const Ic = ({ d, sz=16 }) => <svg width={sz} height={sz} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={d}/></svg>;
const I = { plus:"M12 5v14M5 12h14", x:"M18 6L6 18M6 6l12 12", save:"M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2zM17 21v-8H7v8M7 3v5h8", edit:"M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z", trash:"M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2", search:"M11 17.25a6.25 6.25 0 110-12.5 6.25 6.25 0 010 12.5zM16 16l4.5 4.5", chev:"M6 9l6 6 6-6", chevR:"M9 18l6-6-6-6", refresh:"M23 4v6h-6M1 20v-6h6M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15", check:"M20 6L9 17l-5-5", play:"M5 3l14 9-14 9V3z", pkg:"M16.5 9.4l-9-5.19M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16zM3.27 6.96L12 12.01l8.73-5.05M12 22.08V12", factory:"M2 20h20M5 20V10l4 4V10l4 4V4h6v16", tool:"M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.77-3.77a6 6 0 01-7.94 7.94l-6.91 6.91a2.12 2.12 0 01-3-3l6.91-6.91a6 6 0 017.94-7.94l-3.76 3.76z", layers:"M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5", cart:"M1 1h4l2.68 13.39a2 2 0 002 1.61h9.72a2 2 0 002-1.61L23 6H6", truck:"M1 3h15v13H1zM16 8h4l3 3v5h-7V8zM5.5 18.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5zM18.5 18.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5z", users:"M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 7a4 4 0 100-8 4 4 0 000 8M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75", home:"M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2zM9 22V12h6v10", settings:"M12 15a3 3 0 100-6 3 3 0 000 6z", warehouse:"M22 12h-4l-3 9L9 3l-3 9H2", chart:"M18 20V10M12 20V4M6 20v-6", clock:"M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10zM12 6v6l4 2", download:"M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3" };

const Btn = ({ children, v="primary", ...p }) => {
  const cls = v==="primary"?"bg-sky-600 text-white hover:bg-sky-700 shadow-sm":v==="danger"?"bg-red-600 text-white hover:bg-red-700":v==="success"?"bg-emerald-600 text-white hover:bg-emerald-700":"bg-white text-gray-700 border border-gray-300 hover:bg-gray-50";
  return <button {...p} className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${cls} disabled:opacity-40 ${p.className||""}`}>{children}</button>;
};
const Inp = p => <input {...p} className={`w-full px-3 py-1.5 rounded-lg border border-gray-300 text-sm focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none ${p.className||""}`}/>;
const Sel = ({ opts, ...p }) => <select {...p} className={`px-3 py-1.5 rounded-lg border border-gray-300 text-sm focus:ring-2 focus:ring-sky-500 outline-none ${p.className||""}`}>{opts.map(o=><option key={o.v} value={o.v}>{o.l}</option>)}</select>;
const Field = ({ l, children, cl="" }) => <div className={cl}><label className="block text-xs font-medium text-gray-500 mb-1">{l}</label>{children}</div>;
const Modal = ({ title, onClose, wide, children }) => (
  <div className="fixed inset-0 bg-black/40 flex items-start justify-center pt-8 z-50 overflow-y-auto pb-8" onClick={onClose}>
    <div className={`bg-white rounded-xl shadow-2xl ${wide?"w-full max-w-4xl":"w-full max-w-lg"} mx-4 my-4`} onClick={e=>e.stopPropagation()}>
      <div className="flex items-center justify-between px-5 py-3 border-b border-gray-200"><h3 className="font-semibold text-gray-900">{title}</h3><button onClick={onClose} className="p-1 hover:bg-gray-100 rounded"><Ic d={I.x}/></button></div>
      <div className="px-5 py-4 max-h-[75vh] overflow-y-auto">{children}</div>
    </div>
  </div>
);
const KPI = ({ l, v, sub, icon, color="sky" }) => { const bg={sky:"bg-sky-50",emerald:"bg-emerald-50",amber:"bg-amber-50",red:"bg-red-50",violet:"bg-violet-50",slate:"bg-slate-50"}; const fg={sky:"text-sky-600",emerald:"text-emerald-600",amber:"text-amber-600",red:"text-red-600",violet:"text-violet-600",slate:"text-slate-600"}; return <div className="bg-white rounded-xl border border-gray-200 p-4 flex items-start gap-3"><div className={`${bg[color]} p-2 rounded-lg ${fg[color]}`}><Ic d={icon} sz={18}/></div><div><div className="text-xl font-bold text-gray-900">{v}</div><div className="text-xs text-gray-500">{l}</div>{sub&&<div className="text-xs text-gray-400 mt-0.5">{sub}</div>}</div></div>; };

const confirm2 = (msg) => window.confirm(msg);

// ═══════════════════════════════════════════════════════════════════════
// WORK CENTERS — Full CRUD
// ═══════════════════════════════════════════════════════════════════════
const WorkCenters = () => {
  const d = useDB();
  const wcs = d.g("workCenters");
  const mos = d.g("manufacturingOrders").filter(m => m.status === "in_progress" || m.status === "confirmed");
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({});

  const openNew = () => { setForm({ id: uid(), name: "", hourlyRate: 0, setupTimeMin: 0, efficiencyPct: 100, capacityHrsDay: 8, dept: "", status: "operational", notes: "" }); setEditing("new"); };
  const openEdit = wc => { setForm({ ...wc }); setEditing(wc.id); };
  const save = async () => {
    if (editing === "new") await d.add("workCenters", form);
    else await d.put("workCenters", editing, form);
    setEditing(null);
  };
  const remove = async (id) => { if (confirm2("Delete this work center?")) { await d.del("workCenters", id); setEditing(null); } };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center"><div><h2 className="text-xl font-bold text-gray-900">Work Centers</h2><p className="text-sm text-gray-500">Configure shop floor stations</p></div><Btn onClick={openNew}><Ic d={I.plus} sz={14}/> Add work center</Btn></div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {wcs.map(wc => {
          const activeOps = []; mos.forEach(m => (m.operations||[]).forEach(op => { if (op.wcId === wc.id && op.status !== "done") activeOps.push(op); }));
          const hrs = activeOps.reduce((s, o) => s + (o.pSetup + o.pRun - o.aSetup - o.aRun) / 60, 0);
          const util = Math.min(100, Math.round(hrs / Math.max(1, wc.capacityHrsDay) * 100));
          return (
            <div key={wc.id} className="bg-white rounded-xl border border-gray-200 p-4 hover:shadow-md transition-shadow cursor-pointer" onClick={() => openEdit(wc)}>
              <div className="flex justify-between items-start mb-2"><div><h3 className="font-semibold text-gray-900">{wc.name}</h3><span className="text-xs text-gray-400">{wc.dept}</span></div><Badge s={wc.status}/></div>
              <div className="grid grid-cols-2 gap-2 text-xs mb-3">
                <div><span className="text-gray-400">Rate</span><br/><strong>{fmt$(wc.hourlyRate)}/hr</strong></div>
                <div><span className="text-gray-400">Setup</span><br/><strong>{wc.setupTimeMin} min</strong></div>
                <div><span className="text-gray-400">Efficiency</span><br/><strong>{wc.efficiencyPct}%</strong></div>
                <div><span className="text-gray-400">Capacity</span><br/><strong>{wc.capacityHrsDay} hrs/day</strong></div>
              </div>
              {wc.notes && <p className="text-[10px] text-gray-400 mb-2">{wc.notes}</p>}
              <div className="flex justify-between text-xs mb-1"><span className="text-gray-500">Queue: {activeOps.length} ops</span><span className={util > 90 ? "text-red-600 font-medium" : "text-gray-500"}>{util}%</span></div>
              <div className="h-2 bg-gray-100 rounded-full"><div className={`h-full rounded-full ${util > 90 ? "bg-red-500" : util > 60 ? "bg-amber-400" : "bg-sky-500"}`} style={{ width: `${util}%` }} /></div>
            </div>
          );
        })}
      </div>
      {editing && (
        <Modal title={editing === "new" ? "New work center" : "Edit work center"} onClose={() => setEditing(null)}>
          <div className="grid grid-cols-2 gap-3">
            <Field l="Name" cl="col-span-2"><Inp value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. CNC Lathe #3" /></Field>
            <Field l="Department"><Inp value={form.dept} onChange={e => setForm({ ...form, dept: e.target.value })} placeholder="e.g. Machining" /></Field>
            <Field l="Status"><Sel value={form.status} onChange={e => setForm({ ...form, status: e.target.value })} opts={[{v:"operational",l:"Operational"},{v:"maintenance",l:"Maintenance"},{v:"offline",l:"Offline"}]} /></Field>
            <Field l="Hourly rate ($)"><Inp type="number" step="0.01" value={form.hourlyRate} onChange={e => setForm({ ...form, hourlyRate: +e.target.value })} /></Field>
            <Field l="Default setup time (min)"><Inp type="number" value={form.setupTimeMin} onChange={e => setForm({ ...form, setupTimeMin: +e.target.value })} /></Field>
            <Field l="Efficiency %"><Inp type="number" value={form.efficiencyPct} onChange={e => setForm({ ...form, efficiencyPct: +e.target.value })} /></Field>
            <Field l="Capacity (hrs/day)"><Inp type="number" value={form.capacityHrsDay} onChange={e => setForm({ ...form, capacityHrsDay: +e.target.value })} /></Field>
            <Field l="Notes" cl="col-span-2"><Inp value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} placeholder="Equipment model, notes..." /></Field>
          </div>
          <div className="flex justify-between mt-6">
            <div>{editing !== "new" && <Btn v="danger" onClick={() => remove(editing)}><Ic d={I.trash} sz={14}/> Delete</Btn>}</div>
            <div className="flex gap-2"><Btn v="secondary" onClick={() => setEditing(null)}>Cancel</Btn><Btn onClick={save} disabled={!form.name}><Ic d={I.save} sz={14}/> Save</Btn></div>
          </div>
        </Modal>
      )}
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════
// INVENTORY — Full CRUD + adjustments + receiving
// ═══════════════════════════════════════════════════════════════════════
const Inventory = () => {
  const d = useDB();
  const inv = d.g("inventory"); const items = d.g("items");
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({});
  const [showAdd, setShowAdd] = useState(false);
  const [addForm, setAddForm] = useState({ itemId: "", warehouse: "Main", onHand: 0, reserved: 0, lotNumber: "" });
  const [filter, setFilter] = useState("");

  const enriched = inv.map(r => { const it = items.find(i => i.id === r.itemId); return { ...r, item: it, avail: r.onHand - r.reserved, low: it && (r.onHand - r.reserved) <= it.reorderPt }; })
    .filter(r => !filter || r.item?.name.toLowerCase().includes(filter.toLowerCase()) || r.item?.sku.toLowerCase().includes(filter.toLowerCase()))
    .sort((a, b) => (b.low ? 1 : 0) - (a.low ? 1 : 0));

  const adjust = r => { setForm({ ...r }); setEditing(r.id); };
  const saveAdj = async () => { await d.put("inventory", editing, { onHand: form.onHand, reserved: form.reserved, lotNumber: form.lotNumber }); setEditing(null); };
  const saveNew = async () => {
    const existing = inv.find(r => r.itemId === addForm.itemId && r.warehouse === addForm.warehouse);
    if (existing) { await d.put("inventory", existing.id, { onHand: existing.onHand + addForm.onHand, lotNumber: addForm.lotNumber || existing.lotNumber }); }
    else { await d.add("inventory", { id: uid(), ...addForm }); }
    setShowAdd(false); setAddForm({ itemId: "", warehouse: "Main", onHand: 0, reserved: 0, lotNumber: "" });
  };

  const itemsNotInInv = items.filter(it => !inv.find(r => r.itemId === it.id));

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center flex-wrap gap-2">
        <div><h2 className="text-xl font-bold text-gray-900">Inventory</h2><p className="text-sm text-gray-500">{inv.length} stock records — click to adjust</p></div>
        <div className="flex gap-2">
          <Inp placeholder="Filter items..." value={filter} onChange={e => setFilter(e.target.value)} className="!w-44" />
          <Btn onClick={() => setShowAdd(true)}><Ic d={I.plus} sz={14}/> Add stock</Btn>
        </div>
      </div>
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm"><thead><tr className="bg-gray-50 border-b text-xs text-gray-500 uppercase"><th className="px-3 py-2 text-left">Item</th><th className="px-3 py-2">Type</th><th className="px-3 py-2">Warehouse</th><th className="px-3 py-2 text-right">On hand</th><th className="px-3 py-2 text-right">Reserved</th><th className="px-3 py-2 text-right">Available</th><th className="px-3 py-2 text-left">Lot #</th><th className="px-3 py-2"></th></tr></thead>
        <tbody className="divide-y divide-gray-50">{enriched.map(r => (
          <tr key={r.id} className={`${r.low ? "bg-red-50/50" : "hover:bg-sky-50/30"} cursor-pointer`} onClick={() => adjust(r)}>
            <td className="px-3 py-2"><div className="font-medium text-gray-900 text-xs">{r.item?.name}</div><div className="text-[10px] text-gray-400 font-mono">{r.item?.sku}</div></td>
            <td className="px-3 py-2 text-center"><Badge s={r.item?.type}/></td>
            <td className="px-3 py-2 text-center text-gray-600 text-xs">{r.warehouse}</td>
            <td className="px-3 py-2 text-right font-medium">{fmtN(r.onHand)}</td>
            <td className="px-3 py-2 text-right text-amber-600">{r.reserved}</td>
            <td className={`px-3 py-2 text-right font-bold ${r.low ? "text-red-600" : "text-emerald-700"}`}>{r.avail}{r.low ? " ⚠" : ""}</td>
            <td className="px-3 py-2 font-mono text-[10px] text-gray-400">{r.lotNumber || "—"}</td>
            <td className="px-3 py-2"><button className="text-sky-500 hover:text-sky-700"><Ic d={I.edit} sz={13}/></button></td>
          </tr>
        ))}</tbody></table>
      </div>
      {editing && (
        <Modal title="Adjust inventory" onClose={() => setEditing(null)}>
          <p className="text-sm text-gray-600 mb-3">Adjusting: <strong>{form.item?.name}</strong> ({form.warehouse})</p>
          <div className="grid grid-cols-3 gap-3">
            <Field l="Qty on hand"><Inp type="number" value={form.onHand} onChange={e => setForm({ ...form, onHand: +e.target.value })} /></Field>
            <Field l="Qty reserved"><Inp type="number" value={form.reserved} onChange={e => setForm({ ...form, reserved: +e.target.value })} /></Field>
            <Field l="Lot number"><Inp value={form.lotNumber || ""} onChange={e => setForm({ ...form, lotNumber: e.target.value })} /></Field>
          </div>
          <div className="flex justify-end gap-2 mt-5"><Btn v="secondary" onClick={() => setEditing(null)}>Cancel</Btn><Btn onClick={saveAdj}><Ic d={I.save} sz={14}/> Save</Btn></div>
        </Modal>
      )}
      {showAdd && (
        <Modal title="Add / receive stock" onClose={() => setShowAdd(false)}>
          <div className="grid grid-cols-2 gap-3">
            <Field l="Item" cl="col-span-2"><Sel value={addForm.itemId} onChange={e => setAddForm({ ...addForm, itemId: e.target.value })} opts={[{ v: "", l: "Select item..." }, ...items.map(it => ({ v: it.id, l: `${it.sku} — ${it.name}` }))]} className="w-full" /></Field>
            <Field l="Warehouse"><Inp value={addForm.warehouse} onChange={e => setAddForm({ ...addForm, warehouse: e.target.value })} /></Field>
            <Field l="Quantity to add"><Inp type="number" value={addForm.onHand} onChange={e => setAddForm({ ...addForm, onHand: +e.target.value })} /></Field>
            <Field l="Lot number"><Inp value={addForm.lotNumber} onChange={e => setAddForm({ ...addForm, lotNumber: e.target.value })} placeholder="Optional" /></Field>
          </div>
          <div className="flex justify-end gap-2 mt-5"><Btn v="secondary" onClick={() => setShowAdd(false)}>Cancel</Btn><Btn onClick={saveNew} disabled={!addForm.itemId || addForm.onHand <= 0}><Ic d={I.download} sz={14}/> Receive stock</Btn></div>
        </Modal>
      )}
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════
// PURCHASING — Create POs, receive against them → updates inventory
// ═══════════════════════════════════════════════════════════════════════
const Purchasing = () => {
  const d = useDB();
  const pos = d.g("purchaseOrders"); const items = d.g("items").filter(i => i.type === "raw" || i.type === "component");
  const vendors = d.g("contacts").filter(c => c.type === "vendor");
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({});
  const [receiving, setReceiving] = useState(null);
  const [rcvQtys, setRcvQtys] = useState({});

  const openNew = () => {
    setForm({ id: `PO-${String(pos.length + 4).padStart(3, "0")}`, vendorId: vendors[0]?.id || "", date: td(), expected: addDays(td(), 7), status: "draft", lines: [{ itemId: items[0]?.id || "", qtyOrd: 0, qtyRcv: 0, cost: 0 }] });
    setEditing("new");
  };
  const addLine = () => setForm({ ...form, lines: [...form.lines, { itemId: items[0]?.id || "", qtyOrd: 0, qtyRcv: 0, cost: 0 }] });
  const updLine = (i, k, v) => { const ls = [...form.lines]; ls[i] = { ...ls[i], [k]: k === "itemId" ? v : +v }; if (k === "itemId") { const it = items.find(x => x.id === v); if (it) ls[i].cost = it.cost; } setForm({ ...form, lines: ls }); };
  const rmLine = i => setForm({ ...form, lines: form.lines.filter((_, j) => j !== i) });
  const save = async () => {
    if (editing === "new") await d.add("purchaseOrders", form);
    else await d.put("purchaseOrders", editing, form);
    setEditing(null);
  };
  const confirmPO = async (po) => { await d.put("purchaseOrders", po.id, { status: "ordered" }); };

  // RECEIVE — this is the key integration: receiving updates inventory
  const openReceive = (po) => { const qtys = {}; po.lines.forEach((l, i) => { qtys[i] = l.qtyOrd - l.qtyRcv; }); setRcvQtys(qtys); setReceiving(po); };
  const doReceive = async () => {
    const po = receiving;
    const newLines = po.lines.map((l, i) => ({ ...l, qtyRcv: l.qtyRcv + (rcvQtys[i] || 0) }));
    const allReceived = newLines.every(l => l.qtyRcv >= l.qtyOrd);
    const someReceived = newLines.some(l => l.qtyRcv > po.lines.find((_, j) => j === newLines.indexOf(l))?.qtyRcv);
    await d.put("purchaseOrders", po.id, { lines: newLines, status: allReceived ? "received" : "partial" });
    // Update inventory for each received line
    const inv = d.g("inventory");
    for (let i = 0; i < newLines.length; i++) {
      const qty = rcvQtys[i] || 0;
      if (qty <= 0) continue;
      const existing = inv.find(r => r.itemId === newLines[i].itemId && r.warehouse === "Main");
      if (existing) { await d.put("inventory", existing.id, { onHand: existing.onHand + qty }); }
      else { await d.add("inventory", { id: uid(), itemId: newLines[i].itemId, warehouse: "Main", onHand: qty, reserved: 0, lotNumber: `RCV-${po.id}` }); }
    }
    setReceiving(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center"><div><h2 className="text-xl font-bold text-gray-900">Purchase Orders</h2><p className="text-sm text-gray-500">Create POs and receive into inventory</p></div><Btn onClick={openNew}><Ic d={I.plus} sz={14}/> New PO</Btn></div>
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm"><thead><tr className="bg-gray-50 border-b text-xs text-gray-500 uppercase"><th className="px-3 py-2 text-left">PO #</th><th className="px-3 py-2 text-left">Vendor</th><th className="px-3 py-2">Items</th><th className="px-3 py-2 text-right">Value</th><th className="px-3 py-2">Expected</th><th className="px-3 py-2">Status</th><th className="px-3 py-2">Actions</th></tr></thead>
        <tbody className="divide-y divide-gray-50">{pos.map(p => {
          const v = d.f("contacts", p.vendorId);
          const val = p.lines.reduce((s, l) => s + l.qtyOrd * l.cost, 0);
          return (
            <tr key={p.id} className="hover:bg-sky-50/30">
              <td className="px-3 py-2 font-mono text-xs font-semibold text-sky-700">{p.id}</td>
              <td className="px-3 py-2 text-gray-900 text-xs">{v?.name}</td>
              <td className="px-3 py-2 text-center text-xs text-gray-600">{p.lines.length} line(s)</td>
              <td className="px-3 py-2 text-right font-medium text-xs">{fmt$(val)}</td>
              <td className="px-3 py-2 text-xs text-gray-600">{p.expected}</td>
              <td className="px-3 py-2 text-center"><Badge s={p.status}/></td>
              <td className="px-3 py-2 text-center">
                <div className="flex gap-1 justify-center">
                  {p.status === "draft" && <Btn v="secondary" className="!text-xs !px-2 !py-1" onClick={() => confirmPO(p)}>Confirm</Btn>}
                  {(p.status === "ordered" || p.status === "partial") && <Btn v="success" className="!text-xs !px-2 !py-1" onClick={() => openReceive(p)}><Ic d={I.download} sz={12}/> Receive</Btn>}
                  {p.status === "draft" && <button onClick={() => { setForm({ ...p }); setEditing(p.id); }} className="text-sky-500 hover:text-sky-700 p-1"><Ic d={I.edit} sz={13}/></button>}
                </div>
              </td>
            </tr>
          );
        })}</tbody></table>
      </div>
      {editing && (
        <Modal title={editing === "new" ? "New purchase order" : `Edit ${form.id}`} onClose={() => setEditing(null)} wide>
          <div className="grid grid-cols-2 gap-3 mb-4">
            <Field l="Vendor"><Sel value={form.vendorId} onChange={e => setForm({ ...form, vendorId: e.target.value })} opts={vendors.map(v => ({ v: v.id, l: v.name }))} className="w-full" /></Field>
            <Field l="Status"><Sel value={form.status} onChange={e => setForm({ ...form, status: e.target.value })} opts={[{v:"draft",l:"Draft"},{v:"ordered",l:"Ordered"}]} className="w-full" /></Field>
            <Field l="Order date"><Inp type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} /></Field>
            <Field l="Expected date"><Inp type="date" value={form.expected} onChange={e => setForm({ ...form, expected: e.target.value })} /></Field>
          </div>
          <div className="border rounded-lg overflow-hidden mb-3">
            <table className="w-full text-xs"><thead><tr className="bg-gray-50 text-gray-500 uppercase"><th className="px-2 py-1.5 text-left">Item</th><th className="px-2 py-1.5 text-right">Qty</th><th className="px-2 py-1.5 text-right">Unit cost</th><th className="px-2 py-1.5 text-right">Subtotal</th><th className="px-2 py-1.5 w-8"></th></tr></thead>
            <tbody>{form.lines.map((l, i) => (
              <tr key={i} className="border-t border-gray-100">
                <td className="px-2 py-1.5"><Sel value={l.itemId} onChange={e => updLine(i, "itemId", e.target.value)} opts={items.map(it => ({ v: it.id, l: `${it.sku} — ${it.name}` }))} className="w-full !text-xs" /></td>
                <td className="px-2 py-1.5"><Inp type="number" min="1" value={l.qtyOrd} onChange={e => updLine(i, "qtyOrd", e.target.value)} className="!w-20 text-right !text-xs" /></td>
                <td className="px-2 py-1.5"><Inp type="number" step="0.01" value={l.cost} onChange={e => updLine(i, "cost", e.target.value)} className="!w-24 text-right !text-xs" /></td>
                <td className="px-2 py-1.5 text-right font-medium">{fmt$(l.qtyOrd * l.cost)}</td>
                <td className="px-2 py-1.5"><button onClick={() => rmLine(i)} className="text-red-400 hover:text-red-600"><Ic d={I.x} sz={12}/></button></td>
              </tr>
            ))}</tbody></table>
            <div className="px-2 py-1.5 border-t flex justify-between items-center bg-gray-50"><button onClick={addLine} className="text-xs text-sky-600 font-medium">+ Add line</button><span className="text-sm font-bold">{fmt$(form.lines.reduce((s, l) => s + l.qtyOrd * l.cost, 0))}</span></div>
          </div>
          <div className="flex justify-end gap-2"><Btn v="secondary" onClick={() => setEditing(null)}>Cancel</Btn><Btn onClick={save} disabled={!form.vendorId || form.lines.length === 0}><Ic d={I.save} sz={14}/> Save</Btn></div>
        </Modal>
      )}
      {receiving && (
        <Modal title={`Receive ${receiving.id}`} onClose={() => setReceiving(null)}>
          <p className="text-sm text-gray-600 mb-3">Enter quantities received. Stock will be added to inventory automatically.</p>
          <div className="border rounded-lg overflow-hidden mb-4">
            <table className="w-full text-xs"><thead><tr className="bg-gray-50 text-gray-500 uppercase"><th className="px-3 py-2 text-left">Item</th><th className="px-3 py-2 text-right">Ordered</th><th className="px-3 py-2 text-right">Already rcvd</th><th className="px-3 py-2 text-right">Receive now</th></tr></thead>
            <tbody>{receiving.lines.map((l, i) => {
              const it = items.find(x => x.id === l.itemId) || d.g("items").find(x => x.id === l.itemId);
              const remaining = l.qtyOrd - l.qtyRcv;
              return (
                <tr key={i} className="border-t border-gray-100">
                  <td className="px-3 py-2 font-medium text-gray-800">{it?.name || l.itemId}</td>
                  <td className="px-3 py-2 text-right">{l.qtyOrd}</td>
                  <td className="px-3 py-2 text-right text-gray-500">{l.qtyRcv}</td>
                  <td className="px-3 py-2 text-right"><Inp type="number" min="0" max={remaining} value={rcvQtys[i] || 0} onChange={e => setRcvQtys({ ...rcvQtys, [i]: Math.min(remaining, +e.target.value) })} className="!w-20 text-right !text-xs" /></td>
                </tr>
              );
            })}</tbody></table>
          </div>
          <div className="flex justify-end gap-2"><Btn v="secondary" onClick={() => setReceiving(null)}>Cancel</Btn><Btn v="success" onClick={doReceive}><Ic d={I.check} sz={14}/> Receive & update inventory</Btn></div>
        </Modal>
      )}
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════
// MANUFACTURING — Customizable MOs: name anything, add any materials, edit freely
// ═══════════════════════════════════════════════════════════════════════
const Manufacturing = () => {
  const d = useDB();
  const mos = d.g("manufacturingOrders"); const items = d.g("items"); const wcs = d.g("workCenters");
  const boms = d.g("boms"); const routings = d.g("routingTemplates") || {};
  const allItems = items; // all items available for material selection
  const [view, setView] = useState("list");
  const [filter, setFilter] = useState("all"); const [search, setSearch] = useState(""); const [prioF, setPrioF] = useState("all");
  const [selected, setSelected] = useState(null);
  const [creating, setCreating] = useState(false);
  const [newMO, setNewMO] = useState({});

  const filtered = useMemo(() => mos.filter(m => {
    if (filter !== "all" && m.status !== filter) return false;
    if (prioF !== "all" && m.priority !== prioF) return false;
    if (search) { const s = search.toLowerCase(); const it = items.find(i => i.id === m.itemId); return m.id.toLowerCase().includes(s) || (m.name || "").toLowerCase().includes(s) || it?.name.toLowerCase().includes(s) || (m.customer || "").toLowerCase().includes(s); }
    return true;
  }), [mos, filter, prioF, search, items]);

  const prodItems = items.filter(i => i.type === "finished" || i.type === "assembly");

  // ── Create MO ──
  const openCreate = () => {
    setNewMO({ name: "", itemId: "", qty: 1, priority: "medium", planStart: td(), planEnd: addDays(td(), 5), customer: "", notes: "",
      materials: [], operations: []
    });
    setCreating(true);
  };

  // Load from BOM template (optional — user can also build from scratch)
  const loadFromBOM = (itemId) => {
    const bom = boms.find(b => b.parentItemId === itemId);
    const routing = routings[itemId] || [];
    const qty = newMO.qty || 1;
    const it = items.find(i => i.id === itemId);
    setNewMO({ ...newMO,
      itemId,
      name: newMO.name || it?.name || "",
      materials: bom ? bom.lines.map(l => ({ itemId: l.childItemId, qtyPer: l.qtyPer, scrapPct: l.scrapPct })) : [],
      operations: routing.map((r, i) => ({ id: uid(), seq: i + 1, wcId: r.wcId, desc: r.op, pSetup: r.setup, pRun: +(r.runPer * qty).toFixed(1), aSetup: 0, aRun: 0, status: "pending", operator: "", scrap: 0 }))
    });
  };

  const onQtyChange = (qty) => {
    const routing = routings[newMO.itemId] || [];
    setNewMO({ ...newMO, qty,
      operations: routing.length > 0 ? routing.map((r, i) => ({ id: uid(), seq: i + 1, wcId: r.wcId, desc: r.op, pSetup: r.setup, pRun: +(r.runPer * qty).toFixed(1), aSetup: 0, aRun: 0, status: "pending", operator: "", scrap: 0 })) : newMO.operations
    });
  };

  // Material line management (create modal)
  const addMaterial = () => setNewMO({ ...newMO, materials: [...newMO.materials, { itemId: allItems[0]?.id || "", qtyPer: 1, scrapPct: 0 }] });
  const updMaterial = (i, k, v) => { const ms = [...newMO.materials]; ms[i] = { ...ms[i], [k]: k === "itemId" ? v : +v }; setNewMO({ ...newMO, materials: ms }); };
  const rmMaterial = i => setNewMO({ ...newMO, materials: newMO.materials.filter((_, j) => j !== i) });

  // Operation management (create modal)
  const addOperation = () => setNewMO({ ...newMO, operations: [...newMO.operations, { id: uid(), seq: newMO.operations.length + 1, wcId: wcs[0]?.id || "", desc: "", pSetup: 0, pRun: 0, aSetup: 0, aRun: 0, status: "pending", operator: "", scrap: 0 }] });
  const updOperation = (i, k, v) => { const os = [...newMO.operations]; os[i] = { ...os[i], [k]: k === "wcId" || k === "desc" ? v : +v }; setNewMO({ ...newMO, operations: os }); };
  const rmOperation = i => { const os = newMO.operations.filter((_, j) => j !== i).map((o, j) => ({ ...o, seq: j + 1 })); setNewMO({ ...newMO, operations: os }); };

  const saveMO = async () => {
    const moId = `MO-${String(mos.length + 1051)}`;
    const bomId = boms.find(b => b.parentItemId === newMO.itemId)?.id || null;
    await d.add("manufacturingOrders", { id: moId, ...newMO, name: newMO.name || moId, bomId, qtyDone: 0, status: "draft", actualStart: "", actualEnd: "", soId: "" });
    setCreating(false);
  };

  // ── Operations management in MO detail ──
  const startOp = async (mo, opId) => {
    const ops = (mo.operations || []).map(o => o.id === opId ? { ...o, status: "in_progress" } : o);
    await d.put("manufacturingOrders", mo.id, { operations: ops, status: "in_progress", actualStart: mo.actualStart || td() });
    setSelected({ ...mo, operations: ops, status: "in_progress", actualStart: mo.actualStart || td() });
  };
  const completeOp = async (mo, opId, actualSetup, actualRun) => {
    const ops = (mo.operations || []).map(o => o.id === opId ? { ...o, status: "done", aSetup: actualSetup, aRun: actualRun, operator: o.operator || "Current user" } : o);
    const allDone = ops.every(o => o.status === "done");
    const upd = { operations: ops };
    if (allDone) { upd.status = "done"; upd.qtyDone = mo.qty; upd.actualEnd = td(); }
    await d.put("manufacturingOrders", mo.id, upd);
    setSelected({ ...mo, ...upd });
  };

  // ── Confirm MO — reserves materials from MO's own material lines ──
  const confirmMO = async (mo) => {
    const matLines = mo.materials || [];
    const inv = d.g("inventory");
    for (const line of matLines) {
      const needed = Math.ceil(line.qtyPer * (mo.qty - (mo.qtyDone || 0)) * (1 + (line.scrapPct || 0) / 100));
      const rec = inv.find(r => r.itemId === line.itemId);
      if (rec) await d.put("inventory", rec.id, { reserved: rec.reserved + needed });
    }
    await d.put("manufacturingOrders", mo.id, { status: "confirmed" });
    setSelected({ ...mo, status: "confirmed" });
  };

  // ── Complete MO — consumes MO's material lines, produces finished goods ──
  const completeMO = async (mo) => {
    const matLines = mo.materials || [];
    const inv = d.g("inventory");
    for (const line of matLines) {
      const needed = Math.ceil(line.qtyPer * mo.qty * (1 + (line.scrapPct || 0) / 100));
      const rec = inv.find(r => r.itemId === line.itemId);
      if (rec) await d.put("inventory", rec.id, { onHand: Math.max(0, rec.onHand - needed), reserved: Math.max(0, rec.reserved - needed) });
    }
    if (mo.itemId) {
      const finv = d.g("inventory").find(r => r.itemId === mo.itemId);
      if (finv) await d.put("inventory", finv.id, { onHand: finv.onHand + mo.qty });
      else await d.add("inventory", { id: uid(), itemId: mo.itemId, warehouse: "Main", onHand: mo.qty, reserved: 0, lotNumber: `MO-${mo.id}` });
    }
    const ops = (mo.operations || []).map(o => o.status !== "done" ? { ...o, status: "done", aSetup: o.pSetup, aRun: o.pRun, operator: o.operator || "Auto" } : o);
    await d.put("manufacturingOrders", mo.id, { status: "done", qtyDone: mo.qty, actualEnd: td(), operations: ops });
    setSelected({ ...mo, status: "done", qtyDone: mo.qty, actualEnd: td(), operations: ops });
  };

  // ── Edit materials on existing draft MO ──
  const addMatToSelected = async () => {
    const ms = [...(selected.materials || []), { itemId: allItems[0]?.id || "", qtyPer: 1, scrapPct: 0 }];
    await d.put("manufacturingOrders", selected.id, { materials: ms });
    setSelected({ ...selected, materials: ms });
  };
  const updMatOnSelected = async (i, k, v) => {
    const ms = [...(selected.materials || [])]; ms[i] = { ...ms[i], [k]: k === "itemId" ? v : +v };
    await d.put("manufacturingOrders", selected.id, { materials: ms });
    setSelected({ ...selected, materials: ms });
  };
  const rmMatFromSelected = async (i) => {
    const ms = (selected.materials || []).filter((_, j) => j !== i);
    await d.put("manufacturingOrders", selected.id, { materials: ms });
    setSelected({ ...selected, materials: ms });
  };
  // Edit name on existing MO
  const updateMOName = async (newName) => {
    await d.put("manufacturingOrders", selected.id, { name: newName });
    setSelected({ ...selected, name: newName });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div><h2 className="text-xl font-bold text-gray-900">Manufacturing Orders</h2><p className="text-sm text-gray-500">{mos.length} jobs total</p></div>
        <div className="flex gap-2">
          {["list", "gantt"].map(v => <button key={v} onClick={() => setView(v)} className={`px-3 py-1.5 rounded-lg text-xs font-medium ${view === v ? "bg-sky-600 text-white" : "bg-white border border-gray-300 text-gray-600"}`}>{v === "gantt" ? "Gantt" : "List"}</button>)}
          <Btn onClick={openCreate}><Ic d={I.plus} sz={14}/> New MO</Btn>
        </div>
      </div>
      <div className="flex gap-2 flex-wrap items-center">
        <Inp placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)} className="!w-40" />
        <Sel value={filter} onChange={e => setFilter(e.target.value)} opts={[{v:"all",l:"All"},{v:"draft",l:"Draft"},{v:"confirmed",l:"Confirmed"},{v:"in_progress",l:"In progress"},{v:"done",l:"Done"}]} />
        <Sel value={prioF} onChange={e => setPrioF(e.target.value)} opts={[{v:"all",l:"All priority"},{v:"critical",l:"Critical"},{v:"high",l:"High"},{v:"medium",l:"Medium"},{v:"low",l:"Low"}]} />
        <span className="text-xs text-gray-400 ml-1">{filtered.length} shown</span>
      </div>

      {view === "list" && (
        <div className="bg-white rounded-xl border border-gray-200 overflow-x-auto">
          <table className="w-full text-xs"><thead><tr className="bg-gray-50 border-b text-gray-500 uppercase tracking-wider"><th className="px-3 py-2 text-left">MO</th><th className="px-3 py-2 text-left">Job name</th><th className="px-3 py-2">Customer</th><th className="px-3 py-2 text-center">Qty</th><th className="px-3 py-2 text-center">Progress</th><th className="px-3 py-2 text-center">Mats</th><th className="px-3 py-2 text-center">Ops</th><th className="px-3 py-2">Priority</th><th className="px-3 py-2">Start</th><th className="px-3 py-2">End</th><th className="px-3 py-2">Status</th></tr></thead>
          <tbody className="divide-y divide-gray-50">{filtered.map(m => {
            const it = items.find(i => i.id === m.itemId); const pct = m.qty > 0 ? Math.round((m.qtyDone || 0) / m.qty * 100) : 0;
            const opsDone = (m.operations || []).filter(o => o.status === "done").length;
            const overdue = (m.status === "confirmed" || m.status === "in_progress") && m.planEnd < td();
            return (
              <tr key={m.id} onClick={() => setSelected(m)} className={`cursor-pointer ${overdue ? "bg-red-50/50 hover:bg-red-50" : "hover:bg-sky-50/40"}`}>
                <td className="px-3 py-2 font-mono font-semibold text-sky-700">{m.id}</td>
                <td className="px-3 py-2"><div className="font-medium text-gray-900">{m.name || it?.name || m.id}</div>{it && <div className="text-[10px] text-gray-400">{it.sku}</div>}</td>
                <td className="px-3 py-2 text-center text-gray-600">{m.customer || "—"}</td>
                <td className="px-3 py-2 text-center">{m.qtyDone || 0}/{m.qty}</td>
                <td className="px-3 py-2"><div className="flex items-center gap-1 justify-center"><div className="w-14 h-1.5 bg-gray-100 rounded-full"><div className={`h-full rounded-full ${pct>=100?"bg-emerald-500":"bg-sky-500"}`} style={{width:`${pct}%`}}/></div><span className="text-gray-500 w-7 text-right">{pct}%</span></div></td>
                <td className="px-3 py-2 text-center text-gray-500">{(m.materials || []).length}</td>
                <td className="px-3 py-2 text-center text-gray-500">{opsDone}/{(m.operations||[]).length}</td>
                <td className="px-3 py-2"><Badge s={m.priority}/></td>
                <td className="px-3 py-2 text-gray-600">{m.planStart}</td>
                <td className="px-3 py-2">{overdue ? <span className="text-red-600 font-medium">{m.planEnd} ⚠</span> : <span className="text-gray-600">{m.planEnd}</span>}</td>
                <td className="px-3 py-2"><Badge s={m.status}/></td>
              </tr>
            );
          })}</tbody></table>
          {filtered.length === 0 && <div className="py-12 text-center text-gray-400">No matching jobs</div>}
        </div>
      )}

      {view === "gantt" && (() => {
        const act = filtered.filter(m => m.status !== "cancelled" && m.planStart && m.planEnd).sort((a, b) => a.planStart.localeCompare(b.planStart));
        if (!act.length) return <div className="bg-white rounded-xl border p-12 text-center text-gray-400">No scheduled jobs</div>;
        const allD = act.flatMap(m => [m.planStart, m.planEnd]); const mn = allD.reduce((a, b) => a < b ? a : b); const mx = allD.reduce((a, b) => a > b ? a : b);
        const tot = Math.max(daysBetween(mn, mx) + 2, 14); const dw = Math.max(18, Math.min(32, 700 / tot));
        const dates = []; for (let i = 0; i < tot; i++) dates.push(addDays(mn, i));
        const priC = { critical: "bg-red-400", high: "bg-orange-400", medium: "bg-sky-400", low: "bg-slate-300" };
        return (
          <div className="bg-white rounded-xl border overflow-x-auto"><div style={{ minWidth: 280 + tot * dw }}>
            <div className="flex border-b bg-gray-50 sticky top-0 z-10"><div className="w-[280px] shrink-0 px-3 py-1.5 text-[10px] font-medium text-gray-500 border-r">Job</div><div className="flex">{dates.map((dt, i) => { const isT = dt === td(); const isW = [0,6].includes(new Date(dt+"T12:00:00").getDay()); return <div key={i} className={`text-center text-[9px] py-1.5 border-r border-gray-100 ${isT?"bg-sky-100 font-bold text-sky-700":isW?"bg-gray-50 text-gray-400":"text-gray-500"}`} style={{width:dw}}>{new Date(dt+"T12:00:00").getDate()}</div>; })}</div></div>
            {act.slice(0, 35).map(m => { const it = items.find(i => i.id === m.itemId); const sd = daysBetween(mn, m.planStart); const dur = daysBetween(m.planStart, m.planEnd) + 1; const pct = m.qty > 0 ? Math.round((m.qtyDone||0)/m.qty*100) : 0;
              return <div key={m.id} className="flex border-b border-gray-50 hover:bg-sky-50/20 group" onClick={() => setSelected(m)} style={{cursor:"pointer"}}>
                <div className="w-[280px] shrink-0 px-2 py-1 border-r border-gray-100 flex items-center gap-1.5"><span className="font-mono text-[9px] text-sky-600 font-bold w-12">{m.id}</span><span className="text-[10px] text-gray-800 truncate flex-1">{m.name || it?.name || m.id}</span><Badge s={m.priority}/></div>
                <div className="flex relative" style={{height:24}}>{dates.map((dt,i)=><div key={i} className={`border-r border-gray-50 ${dt===td()?"bg-sky-50":""}`} style={{width:dw}}/>)}<div className={`absolute top-0.5 rounded-sm ${priC[m.priority]} opacity-75 group-hover:opacity-100`} style={{left:sd*dw+1,width:Math.max(dur*dw-2,dw-2),height:18}}>{pct>0&&<div className="absolute inset-y-0 left-0 bg-black/15 rounded-l-sm" style={{width:`${pct}%`}}/>}<span className="absolute inset-0 flex items-center justify-center text-white text-[8px] font-bold">{(m.qtyDone||0)}/{m.qty}</span></div></div>
              </div>;
            })}
          </div></div>
        );
      })()}

      {/* ══════ CREATE MO MODAL ══════ */}
      {creating && (
        <Modal title="Create manufacturing order" onClose={() => setCreating(false)} wide>
          <div className="grid grid-cols-2 gap-3 mb-4">
            <Field l="Job name (anything you want)" cl="col-span-2"><Inp value={newMO.name} onChange={e => setNewMO({ ...newMO, name: e.target.value })} placeholder='e.g. "Smith Residence Railing" or "Batch 47 Brackets"' /></Field>
            <Field l="Product (optional — or leave blank for custom job)" cl="col-span-2">
              <div className="flex gap-2">
                <Sel value={newMO.itemId} onChange={e => setNewMO({ ...newMO, itemId: e.target.value })} opts={[{ v: "", l: "— No product (custom job) —" }, ...items.map(it => ({ v: it.id, l: `${it.sku} — ${it.name}` }))]} className="flex-1" />
                {newMO.itemId && boms.find(b => b.parentItemId === newMO.itemId) && <Btn v="secondary" onClick={() => loadFromBOM(newMO.itemId)}>Load BOM + routing</Btn>}
              </div>
            </Field>
            <Field l="Quantity"><Inp type="number" min="1" value={newMO.qty} onChange={e => onQtyChange(+e.target.value)} /></Field>
            <Field l="Priority"><Sel value={newMO.priority} onChange={e => setNewMO({ ...newMO, priority: e.target.value })} opts={[{v:"low",l:"Low"},{v:"medium",l:"Medium"},{v:"high",l:"High"},{v:"critical",l:"Critical"}]} className="w-full" /></Field>
            <Field l="Planned start"><Inp type="date" value={newMO.planStart} onChange={e => setNewMO({ ...newMO, planStart: e.target.value })} /></Field>
            <Field l="Planned end"><Inp type="date" value={newMO.planEnd} onChange={e => setNewMO({ ...newMO, planEnd: e.target.value })} /></Field>
            <Field l="Customer (optional)"><Inp value={newMO.customer} onChange={e => setNewMO({ ...newMO, customer: e.target.value })} placeholder="Customer name" /></Field>
            <Field l="Notes"><Inp value={newMO.notes} onChange={e => setNewMO({ ...newMO, notes: e.target.value })} /></Field>
          </div>

          {/* ── Editable materials table ── */}
          <div className="mb-4">
            <div className="flex justify-between items-center mb-2"><h4 className="text-xs font-semibold text-gray-500 uppercase">Materials / components</h4><button onClick={addMaterial} className="text-xs text-sky-600 font-medium hover:text-sky-800">+ Add material</button></div>
            {newMO.materials.length === 0 ? <div className="border border-dashed border-gray-300 rounded-lg p-4 text-center text-xs text-gray-400">No materials added yet. Add items manually or load from a BOM template above.</div> : (
            <div className="border rounded-lg overflow-hidden">
              <table className="w-full text-xs"><thead><tr className="bg-gray-50 text-gray-400 uppercase"><th className="px-2 py-1.5 text-left">Item</th><th className="px-2 py-1.5 text-right">Qty per unit</th><th className="px-2 py-1.5 text-right">Scrap %</th><th className="px-2 py-1.5 text-right">Total needed</th><th className="px-2 py-1.5 text-right">In stock</th><th className="px-2 py-1.5 text-center">Status</th><th className="px-2 py-1.5 w-6"></th></tr></thead>
              <tbody>{newMO.materials.map((ml, i) => {
                const it = allItems.find(x => x.id === ml.itemId);
                const needed = Math.ceil(ml.qtyPer * newMO.qty * (1 + (ml.scrapPct || 0) / 100));
                const inv = d.g("inventory").find(r => r.itemId === ml.itemId);
                const avail = inv ? inv.onHand - inv.reserved : 0;
                const ok = avail >= needed;
                return (
                  <tr key={i} className="border-t border-gray-100">
                    <td className="px-2 py-1"><Sel value={ml.itemId} onChange={e => updMaterial(i, "itemId", e.target.value)} opts={allItems.map(x => ({ v: x.id, l: `${x.sku} — ${x.name}` }))} className="!text-xs w-full" /></td>
                    <td className="px-2 py-1"><Inp type="number" step="0.01" min="0" value={ml.qtyPer} onChange={e => updMaterial(i, "qtyPer", e.target.value)} className="!w-20 text-right !text-xs" /></td>
                    <td className="px-2 py-1"><Inp type="number" min="0" max="100" value={ml.scrapPct} onChange={e => updMaterial(i, "scrapPct", e.target.value)} className="!w-16 text-right !text-xs" /></td>
                    <td className="px-2 py-1 text-right font-medium">{needed}</td>
                    <td className={`px-2 py-1 text-right ${ok ? "text-emerald-700" : "text-red-600 font-medium"}`}>{avail}</td>
                    <td className="px-2 py-1 text-center">{ok ? <span className="text-emerald-600">✓</span> : <span className="text-red-600">✗ -{needed - avail}</span>}</td>
                    <td className="px-2 py-1"><button onClick={() => rmMaterial(i)} className="text-red-400 hover:text-red-600"><Ic d={I.x} sz={12}/></button></td>
                  </tr>
                );
              })}</tbody></table>
              <div className="px-2 py-1 bg-gray-50 border-t text-right text-xs font-medium text-gray-600">
                Material cost est: {fmt$(newMO.materials.reduce((s, ml) => { const it = allItems.find(x => x.id === ml.itemId); return s + (it?.cost || 0) * ml.qtyPer * newMO.qty * (1 + (ml.scrapPct || 0) / 100); }, 0))}
              </div>
            </div>)}
          </div>

          {/* ── Editable operations table ── */}
          <div className="mb-4">
            <div className="flex justify-between items-center mb-2"><h4 className="text-xs font-semibold text-gray-500 uppercase">Operations / routing</h4><button onClick={addOperation} className="text-xs text-sky-600 font-medium hover:text-sky-800">+ Add operation</button></div>
            {newMO.operations.length === 0 ? <div className="border border-dashed border-gray-300 rounded-lg p-4 text-center text-xs text-gray-400">No operations. Add manually or load from a routing template.</div> : (
            <div className="border rounded-lg overflow-hidden">
              <table className="w-full text-xs"><thead><tr className="bg-gray-50 text-gray-400 uppercase"><th className="px-2 py-1.5">#</th><th className="px-2 py-1.5 text-left">Work center</th><th className="px-2 py-1.5 text-left">Operation</th><th className="px-2 py-1.5 text-right">Setup (min)</th><th className="px-2 py-1.5 text-right">Run (min)</th><th className="px-2 py-1.5 w-6"></th></tr></thead>
              <tbody>{newMO.operations.map((op, i) => (
                <tr key={i} className="border-t border-gray-100">
                  <td className="px-2 py-1 text-center text-gray-500">{i + 1}</td>
                  <td className="px-2 py-1"><Sel value={op.wcId} onChange={e => updOperation(i, "wcId", e.target.value)} opts={wcs.map(w => ({ v: w.id, l: w.name }))} className="!text-xs w-full" /></td>
                  <td className="px-2 py-1"><Inp value={op.desc} onChange={e => updOperation(i, "desc", e.target.value)} placeholder="Operation description" className="!text-xs" /></td>
                  <td className="px-2 py-1"><Inp type="number" min="0" value={op.pSetup} onChange={e => updOperation(i, "pSetup", e.target.value)} className="!w-16 text-right !text-xs" /></td>
                  <td className="px-2 py-1"><Inp type="number" min="0" value={op.pRun} onChange={e => updOperation(i, "pRun", e.target.value)} className="!w-16 text-right !text-xs" /></td>
                  <td className="px-2 py-1"><button onClick={() => rmOperation(i)} className="text-red-400 hover:text-red-600"><Ic d={I.x} sz={12}/></button></td>
                </tr>
              ))}</tbody></table>
            </div>)}
          </div>

          <div className="flex justify-end gap-2"><Btn v="secondary" onClick={() => setCreating(false)}>Cancel</Btn><Btn onClick={saveMO} disabled={!newMO.name && !newMO.itemId}><Ic d={I.save} sz={14}/> Create MO</Btn></div>
        </Modal>
      )}

      {/* ══════ MO DETAIL MODAL ══════ */}
      {selected && (
        <Modal title={`${selected.id}`} onClose={() => setSelected(null)} wide>
          <div className="space-y-4">
            {/* Editable name */}
            <div>
              <label className="block text-[10px] font-medium text-gray-400 mb-0.5">Job name</label>
              {selected.status === "draft" ? (
                <Inp value={selected.name || ""} onChange={e => updateMOName(e.target.value)} className="!text-lg !font-semibold" placeholder="Name this job..." />
              ) : (
                <div className="text-lg font-semibold text-gray-900">{selected.name || items.find(i => i.id === selected.itemId)?.name || selected.id}</div>
              )}
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
              <div><span className="text-gray-400 block">Status</span><Badge s={selected.status}/></div>
              <div><span className="text-gray-400 block">Priority</span><Badge s={selected.priority}/></div>
              <div><span className="text-gray-400 block">Quantity</span><strong>{selected.qtyDone||0} / {selected.qty}</strong></div>
              <div><span className="text-gray-400 block">Customer</span>{selected.customer || "Stock"}</div>
              <div><span className="text-gray-400 block">Product</span>{items.find(i => i.id === selected.itemId)?.name || "Custom job"}</div>
              <div><span className="text-gray-400 block">Plan start</span>{selected.planStart}</div>
              <div><span className="text-gray-400 block">Plan end</span>{selected.planEnd}</div>
              <div><span className="text-gray-400 block">Actual end</span>{selected.actualEnd || "—"}</div>
            </div>
            {selected.notes && <div className="bg-amber-50 border border-amber-200 rounded p-2 text-xs text-amber-800">{selected.notes}</div>}

            {/* Time + cost summary */}
            {(() => { const ops = selected.operations || []; const tp = ops.reduce((s, o) => s + o.pSetup + o.pRun, 0); const ta = ops.reduce((s, o) => s + o.aSetup + o.aRun, 0); const lc = ops.reduce((s, o) => { const wc = wcs.find(w => w.id === o.wcId); return s + (o.aSetup + o.aRun) / 60 * (wc?.hourlyRate || 0); }, 0);
              const matCost = (selected.materials || []).reduce((s, ml) => { const it = allItems.find(x => x.id === ml.itemId); return s + (it?.cost || 0) * ml.qtyPer * selected.qty * (1 + (ml.scrapPct || 0) / 100); }, 0);
              return <div className="grid grid-cols-4 gap-2"><div className="bg-slate-50 rounded-lg p-2.5 text-center"><div className="text-base font-bold">{(tp/60).toFixed(1)}h</div><div className="text-[10px] text-gray-500">Planned</div></div><div className="bg-slate-50 rounded-lg p-2.5 text-center"><div className={`text-base font-bold ${ta>tp*1.1?"text-red-600":""}`}>{(ta/60).toFixed(1)}h</div><div className="text-[10px] text-gray-500">Actual</div></div><div className="bg-slate-50 rounded-lg p-2.5 text-center"><div className="text-base font-bold">{fmt$(lc)}</div><div className="text-[10px] text-gray-500">Labor</div></div><div className="bg-slate-50 rounded-lg p-2.5 text-center"><div className="text-base font-bold">{fmt$(matCost)}</div><div className="text-[10px] text-gray-500">Material</div></div></div>;
            })()}

            {/* ── Materials section (editable on draft) ── */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <h4 className="text-xs font-semibold text-gray-500 uppercase">Materials ({(selected.materials || []).length})</h4>
                {selected.status === "draft" && <button onClick={addMatToSelected} className="text-xs text-sky-600 font-medium hover:text-sky-800">+ Add material</button>}
              </div>
              {(selected.materials || []).length === 0 ? <div className="text-xs text-gray-400 py-2">No materials assigned to this job.</div> : (
              <div className="border rounded-lg overflow-hidden">
                <table className="w-full text-[11px]"><thead><tr className="bg-gray-50 text-gray-500 uppercase"><th className="px-2 py-1.5 text-left">Item</th><th className="px-2 py-1.5 text-right">Qty/unit</th><th className="px-2 py-1.5 text-right">Scrap%</th><th className="px-2 py-1.5 text-right">Total</th><th className="px-2 py-1.5 text-right">In stock</th><th className="px-2 py-1.5 text-right">Cost</th>{selected.status === "draft" && <th className="px-2 py-1.5 w-6"></th>}</tr></thead>
                <tbody>{(selected.materials || []).map((ml, i) => {
                  const it = allItems.find(x => x.id === ml.itemId);
                  const needed = Math.ceil(ml.qtyPer * selected.qty * (1 + (ml.scrapPct || 0) / 100));
                  const inv = d.g("inventory").find(r => r.itemId === ml.itemId);
                  const avail = inv ? inv.onHand - inv.reserved : 0;
                  const ok = avail >= needed;
                  return (
                    <tr key={i} className="border-t border-gray-50">
                      {selected.status === "draft" ? (
                        <td className="px-2 py-1"><Sel value={ml.itemId} onChange={e => updMatOnSelected(i, "itemId", e.target.value)} opts={allItems.map(x => ({ v: x.id, l: `${x.sku} — ${x.name}` }))} className="!text-[11px] w-full" /></td>
                      ) : (
                        <td className="px-2 py-1 text-gray-800 font-medium">{it?.name}<span className="text-gray-400 ml-1 font-mono text-[9px]">{it?.sku}</span></td>
                      )}
                      {selected.status === "draft" ? (
                        <td className="px-2 py-1"><Inp type="number" step="0.01" value={ml.qtyPer} onChange={e => updMatOnSelected(i, "qtyPer", e.target.value)} className="!w-16 text-right !text-[11px]" /></td>
                      ) : (
                        <td className="px-2 py-1 text-right">{ml.qtyPer}</td>
                      )}
                      {selected.status === "draft" ? (
                        <td className="px-2 py-1"><Inp type="number" value={ml.scrapPct} onChange={e => updMatOnSelected(i, "scrapPct", e.target.value)} className="!w-14 text-right !text-[11px]" /></td>
                      ) : (
                        <td className="px-2 py-1 text-right text-gray-500">{ml.scrapPct}%</td>
                      )}
                      <td className="px-2 py-1 text-right font-medium">{needed}</td>
                      <td className={`px-2 py-1 text-right ${ok ? "text-emerald-700" : "text-red-600 font-medium"}`}>{avail}{!ok && ` (short ${needed - avail})`}</td>
                      <td className="px-2 py-1 text-right text-gray-500">{fmt$((it?.cost || 0) * needed)}</td>
                      {selected.status === "draft" && <td className="px-2 py-1"><button onClick={() => rmMatFromSelected(i)} className="text-red-400 hover:text-red-600"><Ic d={I.x} sz={11}/></button></td>}
                    </tr>
                  );
                })}</tbody></table>
              </div>)}
            </div>

            {/* Operations table */}
            <div><h4 className="text-xs font-semibold text-gray-500 uppercase mb-2">Operations ({(selected.operations || []).length})</h4>
            {(selected.operations || []).length === 0 ? <div className="text-xs text-gray-400 py-2">No operations defined.</div> : (
            <div className="border rounded-lg overflow-hidden"><table className="w-full text-[11px]"><thead><tr className="bg-gray-50 text-gray-500 uppercase"><th className="px-2 py-1.5">#</th><th className="px-2 py-1.5 text-left">Work center</th><th className="px-2 py-1.5 text-left">Operation</th><th className="px-2 py-1.5 text-right">P.Setup</th><th className="px-2 py-1.5 text-right">P.Run</th><th className="px-2 py-1.5 text-right">A.Setup</th><th className="px-2 py-1.5 text-right">A.Run</th><th className="px-2 py-1.5">Operator</th><th className="px-2 py-1.5">Status</th><th className="px-2 py-1.5">Action</th></tr></thead>
            <tbody>{(selected.operations || []).map((op, i) => {
              const wc = wcs.find(w => w.id === op.wcId);
              return (
                <tr key={op.id} className={op.status === "done" ? "bg-emerald-50/30" : op.status === "in_progress" ? "bg-amber-50/30" : ""}>
                  <td className="px-2 py-1.5 text-center text-gray-500">{op.seq}</td>
                  <td className="px-2 py-1.5 font-medium text-gray-800">{wc?.name || op.wcId}</td>
                  <td className="px-2 py-1.5 text-gray-600">{op.desc}</td>
                  <td className="px-2 py-1.5 text-right text-gray-500">{op.pSetup}m</td>
                  <td className="px-2 py-1.5 text-right text-gray-500">{op.pRun}m</td>
                  <td className="px-2 py-1.5 text-right">{op.aSetup > 0 ? `${op.aSetup}m` : "—"}</td>
                  <td className={`px-2 py-1.5 text-right ${op.aRun > op.pRun * 1.1 ? "text-red-600 font-medium" : ""}`}>{op.aRun > 0 ? `${op.aRun}m` : "—"}</td>
                  <td className="px-2 py-1.5 text-gray-600">{op.operator || "—"}</td>
                  <td className="px-2 py-1.5"><Badge s={op.status}/></td>
                  <td className="px-2 py-1.5">
                    {op.status === "pending" && (i === 0 || (selected.operations || [])[i-1]?.status === "done") && selected.status !== "draft" && <button onClick={() => startOp(selected, op.id)} className="text-sky-600 hover:text-sky-800 font-medium">Start</button>}
                    {op.status === "in_progress" && <button onClick={() => completeOp(selected, op.id, op.pSetup, op.pRun)} className="text-emerald-600 hover:text-emerald-800 font-medium">Complete</button>}
                  </td>
                </tr>
              );
            })}</tbody></table></div>)}</div>

            {/* Action buttons */}
            <div className="flex gap-2 flex-wrap border-t border-gray-200 pt-3">
              {selected.status === "draft" && <Btn onClick={() => confirmMO(selected)}><Ic d={I.check} sz={14}/> Confirm & reserve materials</Btn>}
              {selected.status === "in_progress" && <Btn v="success" onClick={() => completeMO(selected)}><Ic d={I.check} sz={14}/> Complete MO (consume materials + add to stock)</Btn>}
              {selected.status !== "done" && selected.status !== "cancelled" && <Btn v="danger" onClick={async () => { await d.put("manufacturingOrders", selected.id, { status: "cancelled" }); setSelected({ ...selected, status: "cancelled" }); }}>Cancel</Btn>}
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════
// REMAINING MODULES (lighter weight)
// ═══════════════════════════════════════════════════════════════════════
const Contacts = () => { const d = useDB(); const cs = d.g("contacts"); return <div className="space-y-4"><h2 className="text-xl font-bold text-gray-900">Contacts</h2><div className="bg-white rounded-xl border overflow-hidden"><table className="w-full text-sm"><thead><tr className="bg-gray-50 border-b text-xs text-gray-500 uppercase"><th className="px-3 py-2 text-left">Name</th><th className="px-3 py-2">Type</th><th className="px-3 py-2 text-left">Email</th><th className="px-3 py-2 text-left">Phone</th><th className="px-3 py-2">Terms</th></tr></thead><tbody className="divide-y divide-gray-50">{cs.map(c=><tr key={c.id}><td className="px-3 py-2 font-medium text-gray-900">{c.name}</td><td className="px-3 py-2 text-center"><Badge s={c.type}/></td><td className="px-3 py-2 text-gray-600 text-xs">{c.email}</td><td className="px-3 py-2 text-gray-600 text-xs">{c.phone}</td><td className="px-3 py-2 text-center text-xs">{c.terms}</td></tr>)}</tbody></table></div></div>; };
const Items = () => { const d = useDB(); const [ft,setFt]=useState("all"); const its = d.g("items").filter(i=>ft==="all"||i.type===ft); return <div className="space-y-4"><div className="flex justify-between items-center"><h2 className="text-xl font-bold text-gray-900">Items</h2><Sel value={ft} onChange={e=>setFt(e.target.value)} opts={[{v:"all",l:"All"},{v:"raw",l:"Raw"},{v:"component",l:"Component"},{v:"assembly",l:"Assembly"},{v:"finished",l:"Finished"}]}/></div><div className="bg-white rounded-xl border overflow-hidden"><table className="w-full text-sm"><thead><tr className="bg-gray-50 border-b text-xs text-gray-500 uppercase"><th className="px-3 py-2 text-left">SKU</th><th className="px-3 py-2 text-left">Name</th><th className="px-3 py-2">Type</th><th className="px-3 py-2 text-right">Cost</th><th className="px-3 py-2 text-right">Reorder pt</th></tr></thead><tbody className="divide-y divide-gray-50">{its.map(i=><tr key={i.id}><td className="px-3 py-2 font-mono text-xs text-gray-500">{i.sku}</td><td className="px-3 py-2 font-medium text-gray-900">{i.name}</td><td className="px-3 py-2 text-center"><Badge s={i.type}/></td><td className="px-3 py-2 text-right">{fmt$(i.cost)}</td><td className="px-3 py-2 text-right text-gray-500">{i.reorderPt}</td></tr>)}</tbody></table></div></div>; };
const BOMs = () => { const d = useDB(); const boms = d.g("boms"); const items = d.g("items"); const rts = d.g("routingTemplates")||{}; const wcs = d.g("workCenters"); const [exp,setExp]=useState(null);
  return <div className="space-y-4"><h2 className="text-xl font-bold text-gray-900">BOMs + Routing</h2>{boms.map(b=>{ const p = items.find(i=>i.id===b.parentItemId); const rt = rts[b.parentItemId]||[]; const o = exp===b.id; const mc = b.lines.reduce((s,l)=>{const c=items.find(i=>i.id===l.childItemId);return s+(c?.cost||0)*l.qtyPer*(1+l.scrapPct/100);},0);
    return <div key={b.id} className="bg-white rounded-xl border"><div className="flex items-center justify-between px-4 py-3 cursor-pointer hover:bg-gray-50" onClick={()=>setExp(o?null:b.id)}><div className="flex items-center gap-2"><Ic d={o?I.chev:I.chevR} sz={12}/><span className="font-medium text-gray-900">{p?.name}</span><span className="font-mono text-[10px] text-gray-400">{p?.sku}</span></div><div className="flex items-center gap-2"><Badge s={b.status}/><span className="text-sm font-medium text-gray-700">{fmt$(mc)}</span><span className="text-xs text-gray-400">{rt.length} ops</span></div></div>
    {o && <div className="px-4 pb-4 border-t grid grid-cols-1 lg:grid-cols-2 gap-4 pt-3"><div><h4 className="text-xs font-semibold text-gray-500 uppercase mb-1">Materials</h4><table className="w-full text-xs"><tbody>{b.lines.map((l,i)=>{const c=items.find(x=>x.id===l.childItemId);return <tr key={i} className="border-t border-gray-50"><td className="py-1 text-gray-800">{c?.name}</td><td className="py-1 text-right">{l.qtyPer} {c?.uom}</td><td className="py-1 text-right text-gray-400">{l.scrapPct}%</td></tr>;})}</tbody></table></div><div><h4 className="text-xs font-semibold text-gray-500 uppercase mb-1">Routing</h4>{rt.map((r,i)=>{const wc=wcs.find(w=>w.id===r.wcId);return <div key={i} className="flex items-center gap-1.5 text-xs py-0.5"><span className="w-4 h-4 rounded-full bg-sky-100 text-sky-700 flex items-center justify-center text-[9px] font-bold">{i+1}</span><span className="font-medium">{wc?.name}</span><span className="text-gray-400">·</span><span className="text-gray-600">{r.op}</span><span className="text-gray-400 ml-auto">{r.setup}m + {r.runPer}m/ea</span></div>;})}</div></div>}</div>;
  })}</div>; };

const MRPEngine = () => { const d = useDB(); const [res, setRes] = useState(null);
  const run = () => { const its = d.g("items"); const inv = d.g("inventory"); const boms = d.g("boms"); const mos = d.g("manufacturingOrders").filter(m=>m.status!=="done"&&m.status!=="cancelled"); const pos = d.g("purchaseOrders").filter(p=>p.status==="ordered"||p.status==="partial");
    const dem = {}; mos.forEach(mo=>{
      // Use MO's own materials if available, fall back to BOM
      const matLines = (mo.materials && mo.materials.length > 0) ? mo.materials : (() => { const bom = boms.find(b => b.id === mo.bomId); return bom ? bom.lines.map(l => ({ itemId: l.childItemId, qtyPer: l.qtyPer, scrapPct: l.scrapPct })) : []; })();
      const rem=mo.qty-(mo.qtyDone||0);if(rem<=0)return;matLines.forEach(l=>{dem[l.itemId]=(dem[l.itemId]||0)+l.qtyPer*rem*(1+(l.scrapPct||0)/100);});
    });
    const pl=[]; Object.entries(dem).forEach(([iid,g])=>{const it=its.find(i=>i.id===iid);const ir=inv.find(r=>r.itemId===iid);const av=ir?ir.onHand-ir.reserved:0;const oo=pos.reduce((s,po)=>s+po.lines.filter(l=>l.itemId===iid).reduce((s2,l)=>s2+(l.qtyOrd-l.qtyRcv),0),0);const n=Math.max(0,g-av-oo);if(n>0)pl.push({iid,name:it?.name,sku:it?.sku,g:Math.ceil(g),av,oo,n:Math.ceil(n),oq:Math.ceil(Math.max(n,it?.reorderQty||n)),act:it?.type==="raw"||it?.type==="component"?"Purchase":"Manufacture",ld:it?.leadDays||0});});
    setRes(pl);
  };
  return <div className="space-y-4"><div className="flex justify-between items-center"><div><h2 className="text-xl font-bold text-gray-900">MRP Engine</h2><p className="text-sm text-gray-500">BOM explosion vs. active MOs</p></div><Btn onClick={run}><Ic d={I.refresh} sz={14}/> Run MRP</Btn></div>
    {!res&&<div className="bg-white rounded-xl border p-12 text-center text-gray-400"><Ic d={I.layers} sz={36}/><p className="mt-2 text-sm">Click Run MRP</p></div>}
    {res?.length===0&&<div className="bg-emerald-50 border border-emerald-200 rounded-xl p-8 text-center text-emerald-700 font-medium">All materials covered</div>}
    {res?.length>0&&<><div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-sm text-amber-800 font-medium">{res.length} shortages found</div><div className="bg-white rounded-xl border overflow-hidden"><table className="w-full text-xs"><thead><tr className="bg-gray-50 text-gray-500 uppercase"><th className="px-3 py-2 text-left">Item</th><th className="px-3 py-2 text-right">Gross</th><th className="px-3 py-2 text-right">Avail</th><th className="px-3 py-2 text-right">On order</th><th className="px-3 py-2 text-right">Net</th><th className="px-3 py-2 text-right">Order</th><th className="px-3 py-2">Action</th><th className="px-3 py-2 text-right">Lead</th></tr></thead><tbody className="divide-y divide-gray-50">{res.map(r=><tr key={r.iid}><td className="px-3 py-2"><div className="font-medium text-gray-900">{r.name}</div><div className="text-gray-400 font-mono text-[10px]">{r.sku}</div></td><td className="px-3 py-2 text-right">{fmtN(r.g)}</td><td className="px-3 py-2 text-right text-emerald-700">{fmtN(r.av)}</td><td className="px-3 py-2 text-right text-sky-600">{fmtN(r.oo)}</td><td className="px-3 py-2 text-right text-red-600 font-medium">{fmtN(r.n)}</td><td className="px-3 py-2 text-right font-bold">{fmtN(r.oq)}</td><td className="px-3 py-2 text-center"><Badge s={r.act==="Purchase"?"ordered":"confirmed"}/></td><td className="px-3 py-2 text-right">{r.ld}d</td></tr>)}</tbody></table></div></>}
  </div>;
};

const Dashboard = () => { const d = useDB(); if(!d.d)return null; const mos=d.g("manufacturingOrders"); const inv=d.g("inventory"); const its=d.g("items"); const wcs=d.g("workCenters");
  const active=mos.filter(m=>m.status==="in_progress"); const conf=mos.filter(m=>m.status==="confirmed"); const overdue=mos.filter(m=>(m.status==="confirmed"||m.status==="in_progress")&&m.planEnd<td());
  const low=inv.filter(r=>{const it=its.find(i=>i.id===r.itemId);return it&&(r.onHand-r.reserved)<=it.reorderPt;});
  const wcLoad={}; wcs.forEach(wc=>{wcLoad[wc.id]={name:wc.name,cap:wc.capacityHrsDay,load:0};}); mos.filter(m=>m.status==="in_progress"||m.status==="confirmed").forEach(m=>{(m.operations||[]).filter(op=>op.status!=="done").forEach(op=>{if(wcLoad[op.wcId])wcLoad[op.wcId].load+=(op.pSetup+op.pRun)/60;});});
  return <div className="space-y-5"><div><h2 className="text-xl font-bold text-gray-900">Dashboard</h2><p className="text-sm text-gray-500">{new Date().toLocaleDateString("en-US",{weekday:"long",year:"numeric",month:"long",day:"numeric"})}</p></div>
    <div className="grid grid-cols-2 lg:grid-cols-5 gap-3"><KPI l="In progress" v={active.length} sub={`${conf.length} confirmed`} icon={I.factory} color="sky"/><KPI l="Overdue" v={overdue.length} icon={I.clock} color={overdue.length?"red":"emerald"}/><KPI l="Low stock" v={low.length} icon={I.warehouse} color={low.length>3?"amber":"emerald"}/><KPI l="Work centers" v={wcs.length} sub={`${wcs.filter(w=>w.status==="operational").length} active`} icon={I.tool} color="slate"/><KPI l="Total MOs" v={mos.length} sub={`${mos.filter(m=>m.status==="done").length} done`} icon={I.chart} color="violet"/></div>
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <div className="bg-white rounded-xl border p-4"><h3 className="font-semibold text-gray-800 text-sm mb-2">Work center load</h3>{Object.values(wcLoad).map(wc=>{const p=Math.min(100,Math.round(wc.load/Math.max(1,wc.cap)*100));return <div key={wc.name} className="mb-2"><div className="flex justify-between text-xs mb-0.5"><span className="text-gray-700 font-medium">{wc.name}</span><span className="text-gray-500">{wc.load.toFixed(1)}h ({p}%)</span></div><div className="h-2 bg-gray-100 rounded-full"><div className={`h-full rounded-full ${p>90?"bg-red-500":p>60?"bg-amber-400":"bg-sky-500"}`} style={{width:`${p}%`}}/></div></div>;})}</div>
      <div className="bg-white rounded-xl border p-4"><h3 className="font-semibold text-gray-800 text-sm mb-2">Overdue jobs</h3>{overdue.length===0?<p className="text-xs text-gray-400 py-4 text-center">All on schedule</p>:overdue.slice(0,8).map(m=>{const it=its.find(i=>i.id===m.itemId);return <div key={m.id} className="flex justify-between items-center py-1.5 border-b border-gray-50 text-xs"><div><span className="font-mono text-sky-600 font-bold">{m.id}</span> <span className="text-gray-600">{m.name || it?.name}</span></div><div className="flex gap-2 items-center"><span className="text-red-600 font-medium">{m.planEnd}</span><Badge s={m.priority}/></div></div>;})}</div>
    </div>
  </div>;
};

// ═══════════════════════════════════════════════════════════════════════
// APP SHELL
// ═══════════════════════════════════════════════════════════════════════
const MODS = [
  { id: "dash", label: "Dashboard", icon: I.home },
  { id: "mfg", label: "Manufacturing", icon: I.factory },
  { id: "wc", label: "Work Centers", icon: I.tool },
  { id: "inv", label: "Inventory", icon: I.warehouse },
  { id: "purch", label: "Purchasing", icon: I.truck },
  { id: "bom", label: "BOMs + Routing", icon: I.layers },
  { id: "mrp", label: "MRP Engine", icon: I.settings },
  { id: "items", label: "Items", icon: I.pkg },
  { id: "contacts", label: "Contacts", icon: I.users },
];
const PG = { dash: Dashboard, mfg: Manufacturing, wc: WorkCenters, inv: Inventory, purch: Purchasing, bom: BOMs, mrp: MRPEngine, items: Items, contacts: Contacts };

export default function App() {
  const [ok, setOk] = useState(false);
  const [mod, setMod] = useState("dash");
  const [sb, setSb] = useState(true);
  useEffect(() => { db.init().then(() => setOk(true)); }, []);
  if (!ok) return <div className="h-screen flex items-center justify-center bg-gray-50"><div className="w-7 h-7 border-2 border-sky-600 border-t-transparent rounded-full animate-spin" /></div>;
  const Page = PG[mod] || Dashboard;
  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif' }}>
      <aside className={`${sb ? "w-44" : "w-11"} bg-white border-r border-gray-200 flex flex-col transition-all duration-150 shrink-0`}>
        <div className="h-11 flex items-center px-2 border-b border-gray-200 gap-1.5">
          <button onClick={() => setSb(!sb)} className="p-1 hover:bg-gray-100 rounded"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg></button>
          {sb && <span className="font-bold text-gray-900 text-[10px] tracking-widest">FORGE ERP</span>}
        </div>
        <nav className="flex-1 py-1 overflow-y-auto">
          {MODS.map(m => (
            <button key={m.id} onClick={() => setMod(m.id)} title={m.label}
              className={`w-full flex items-center gap-2 px-2.5 py-1.5 text-[11px] transition-colors ${mod === m.id ? "bg-sky-50 text-sky-700 font-semibold border-r-2 border-sky-600" : "text-gray-500 hover:bg-gray-50 hover:text-gray-800"} ${sb ? "" : "justify-center"}`}>
              <Ic d={m.icon} sz={14} />{sb && <span>{m.label}</span>}
            </button>
          ))}
        </nav>
        {sb && <div className="p-2 border-t border-gray-200"><button onClick={() => { if (confirm2("Reset all data?")) db.reset(); }} className="w-full text-[9px] text-gray-400 hover:text-red-500 py-0.5">Reset data</button></div>}
      </aside>
      <main className="flex-1 overflow-y-auto"><div className="max-w-7xl mx-auto px-4 py-3"><Page /></div></main>
    </div>
  );
}
