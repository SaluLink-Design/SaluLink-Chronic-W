#!/usr/bin/env node
/**
 * Authi 1.0 data builder
 * - Parses the provided CSV datasets (with support for quoted, multi-line fields)
 * - Produces a consolidated JSON knowledge file for use by the SaluLink React app
 */

import fs from 'fs';
import path from 'path';

const WORKSPACE_ROOT = '/Users/tjmoipolai/Documents/Chronic Treatment app';

const FILES = {
  cardioConditions: path.join(WORKSPACE_ROOT, 'Cardiovascular System CONDITIONS.csv'),
  cardioMedicines: path.join(WORKSPACE_ROOT, 'Cardiovascular System Medicine List.csv'),
  cardioTreatment: path.join(WORKSPACE_ROOT, 'Cardiovascular System Treatment Basket.csv'),
  endoConditions: path.join(WORKSPACE_ROOT, 'Endocrine & Metabolic Disorders CONDITIONS.csv'),
  endoMedicines: path.join(WORKSPACE_ROOT, 'Endocrine & Metabolic Disorders Medicine List.csv'),
  endoTreatment: path.join(WORKSPACE_ROOT, 'Endocrine & Metabolic Disorders Treatment Basket.csv'),
};

const OUTPUT_DIR = path.join(WORKSPACE_ROOT, 'data');
const OUTPUT_FILE = path.join(OUTPUT_DIR, 'authi-1.0.json');

function ensureDir(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

// Basic RFC4180-like CSV parser with support for:
// - quoted fields
// - embedded commas
// - embedded newlines inside quoted fields
// - double-quote escaping within quoted fields
function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;
  let i = 0;
  while (i < text.length) {
    const char = text[i];
    if (inQuotes) {
      if (char === '"') {
        const next = text[i + 1];
        if (next === '"') {
          field += '"';
          i += 2;
          continue;
        } else {
          inQuotes = false;
          i += 1;
          continue;
        }
      } else {
        field += char;
        i += 1;
        continue;
      }
    } else {
      if (char === '"') {
        inQuotes = true;
        i += 1;
        continue;
      }
      if (char === ',') {
        row.push(field.trim());
        field = '';
        i += 1;
        continue;
      }
      if (char === '\n') {
        row.push(field.trim());
        rows.push(row);
        row = [];
        field = '';
        i += 1;
        continue;
      }
      if (char === '\r') {
        // Ignore CR; handle CRLF
        i += 1;
        continue;
      }
      field += char;
      i += 1;
    }
  }
  // flush last field/row
  row.push(field.trim());
  if (row.length > 1 || (row.length === 1 && row[0] !== '')) rows.push(row);
  return rows;
}

function normalizeHeaderRow(headerRow) {
  return headerRow.map((h) => h.trim());
}

function rowsToObjects(rows) {
  if (rows.length === 0) return [];
  const header = normalizeHeaderRow(rows[0]);
  const out = [];
  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    const obj = {};
    for (let j = 0; j < header.length; j++) {
      obj[header[j]] = r[j] ?? '';
    }
    out.push(obj);
  }
  return out;
}

function extractNoteFromMedicineName(nameField) {
  if (!nameField) return { medicineName: '', excludedPlans: '' };
  // Some rows include notes in the same field separated by newlines; capture them
  const parts = nameField.split(/\n+/).map((p) => p.trim()).filter(Boolean);
  const primary = parts[0] || '';
  const noteLines = parts.slice(1).join(' ');
  let excluded = '';
  if (/Not available on KeyCare plans/i.test(noteLines)) excluded = 'KeyCare';
  if (/Only Executive and Comprehensive plans/i.test(noteLines)) excluded = excluded ? (excluded + '; except Exec & Comp') : 'Except: only Exec & Comp';
  return { medicineName: primary, excludedPlans: excluded };
}

function buildConditionsMap(conditionsRows, systemLabel) {
  // Input columns vary slightly by file, normalize keys
  // Expected headers (examples):
  // - CHRONIC CONDITIONS | ICD-Code | ICD-CODE DESCRIPTION
  // - CHRONIC CONDITIONS | ICD-CODE | ICD-CODE Description
  const nameKey = 'CHRONIC CONDITIONS';
  const codeKey = Object.keys(conditionsRows[0] || {}).find((k) => k.toLowerCase().startsWith('icd-code')) || 'ICD-Code';
  const descKey = Object.keys(conditionsRows[0] || {}).find((k) => k.toLowerCase().includes('description')) || 'ICD-CODE DESCRIPTION';

  const map = new Map();
  for (const r of conditionsRows) {
    const name = (r[nameKey] || '').trim();
    const code = (r[codeKey] || '').trim();
    const description = (r[descKey] || '').trim();
    if (!name || !code) continue;
    if (!map.has(name)) map.set(name, []);
    map.get(name).push({ code, description });
  }
  const obj = {};
  for (const [name, icd10] of map.entries()) {
    obj[name] = { icd10, treatment: { diagnostic: [], ongoing: [] }, medicines: [] };
  }
  return obj;
}

function buildTreatmentFromRows(treatmentRows, system) {
  // Headers (Cardio example):
  // CONDITION,DIAGNOSTIC BASKET,DIAGNOSTIC BASKET,DIAGNOSTIC BASKET,ONGOING MANAGEMENT BASKET,ONGOING MANAGEMENT BASKET,ONGOING MANAGEMENT BASKET,NUMBER OF SPECIALISTS WE COVER EACH YEAR
  const conditionKey = 'CONDITION';
  const diagDescKey = 'PROCEDURE OR TEST DESCRIPTION';
  const diagCodeKey = 'PROCEDURE OR TEST CODE';
  const diagQtyKey = 'NUMBER OF PROCEDURES OR TESTS WE COVER';
  const ongoingDescKey = 'PROCEDURE OR TEST DESCRIPTION';
  const ongoingCodeKey = 'PROCEDURE OR TEST CODE';
  const ongoingQtyKey = 'NUMBER OF PROCEDURES OR TESTS WE COVER';
  const specialistsKey = Object.keys(treatmentRows[0] || {}).find((k) => k.toLowerCase().includes('specialists')) || 'NUMBER OF SPECIALISTS WE COVER EACH YEAR';

  // Because of duplicated header labels for diagnostic vs ongoing, we must rely on column order.
  // Reconstruct indices from the first row order.
  const header = Object.keys(treatmentRows[0] || {});
  const idx = {
    condition: header.indexOf('CONDITION'),
    diagDesc: header.indexOf('DIAGNOSTIC BASKET') + 1, // first desc after CONDITION
    diagCode: header.indexOf('DIAGNOSTIC BASKET') + 2,
    diagQty: header.indexOf('DIAGNOSTIC BASKET') + 3,
    ongoingDesc: header.indexOf('ONGOING MANAGEMENT BASKET') + 1,
    ongoingCode: header.indexOf('ONGOING MANAGEMENT BASKET') + 2,
    ongoingQty: header.indexOf('ONGOING MANAGEMENT BASKET') + 3,
    specialists: header.indexOf(specialistsKey),
  };

  const byCondition = new Map();
  for (const r of treatmentRows) {
    const cols = Object.values(r);
    const condition = (cols[idx.condition] || '').trim();
    if (!condition) continue;
    if (!byCondition.has(condition)) byCondition.set(condition, { diagnostic: [], ongoing: [], specialistsPerYear: null });

    const diagDesc = (cols[idx.diagDesc] || '').trim();
    const diagCode = (cols[idx.diagCode] || '').trim();
    const diagQty = (cols[idx.diagQty] || '').trim();
    if (diagDesc || diagCode || diagQty) {
      byCondition.get(condition).diagnostic.push({ description: diagDesc, code: diagCode, covered: diagQty });
    }

    const ongoingDesc = (cols[idx.ongoingDesc] || '').trim();
    const ongoingCode = (cols[idx.ongoingCode] || '').trim();
    const ongoingQty = (cols[idx.ongoingQty] || '').trim();
    if (ongoingDesc || ongoingCode || ongoingQty) {
      byCondition.get(condition).ongoing.push({ description: ongoingDesc, code: ongoingCode, covered: ongoingQty });
    }

    const specialistsRaw = idx.specialists >= 0 ? (cols[idx.specialists] || '').trim() : '';
    if (specialistsRaw) {
      const n = parseInt(specialistsRaw.replace(/[^0-9]/g, ''), 10);
      if (!Number.isNaN(n)) byCondition.get(condition).specialistsPerYear = n;
    }
  }
  return byCondition;
}

function buildMedicinesFromRows(medicineRows) {
  // Expected headers:
  // CHRONIC DISEASE LIST CONDITION | CDA... Core... | CDA... Exec... | MEDICINE CLASS | ACTIVE INGREDIENT | MEDICINE NAME AND STRENGTH
  const conditionKey = 'CHRONIC DISEASE LIST CONDITION';
  const cdaCoreKey = Object.keys(medicineRows[0] || {}).find((k) => /CORE|PRIORITY|SAVER/i.test(k)) || 'CDA FOR CORE, PRIORITY AND SAVER PLANS';
  const cdaExecKey = Object.keys(medicineRows[0] || {}).find((k) => /EXECUTIVE|COMPREHENSIVE/i.test(k)) || 'CDA FOR EXECUTIVE AND COMPREHENSIVE PLANS';
  const classKey = 'MEDICINE CLASS';
  const activeKey = 'ACTIVE INGREDIENT';
  const nameKey = 'MEDICINE NAME AND STRENGTH';

  const byCondition = new Map();
  for (const r of medicineRows) {
    const condition = (r[conditionKey] || '').trim();
    if (!condition) continue;
    const { medicineName, excludedPlans } = extractNoteFromMedicineName(r[nameKey] || '');
    if (!byCondition.has(condition)) byCondition.set(condition, []);
    byCondition.get(condition).push({
      cdaCorePrioritySaver: (r[cdaCoreKey] || '').trim(),
      cdaExecutiveComprehensive: (r[cdaExecKey] || '').trim(),
      medicineClass: (r[classKey] || '').trim(),
      activeIngredient: (r[activeKey] || '').trim(),
      medicineNameAndStrength: medicineName,
      excludedPlans: excludedPlans,
    });
  }
  return byCondition;
}

function mergeSystemData(conditionMap, treatmentByCondition, medicinesByCondition) {
  for (const condition of Object.keys(conditionMap)) {
    const t = treatmentByCondition.get(condition);
    if (t) {
      conditionMap[condition].treatment.diagnostic = t.diagnostic.filter((x) => x.description || x.code);
      conditionMap[condition].treatment.ongoing = t.ongoing.filter((x) => x.description || x.code);
      if (t.specialistsPerYear !== null) conditionMap[condition].treatment.specialistsPerYear = t.specialistsPerYear;
    }
    const meds = medicinesByCondition.get(condition);
    if (meds) conditionMap[condition].medicines = meds;
  }
  return conditionMap;
}

function readCsvObjects(filePath) {
  const text = fs.readFileSync(filePath, 'utf8');
  const rows = parseCsv(text);
  return rowsToObjects(rows);
}

function build() {
  // Cardiovascular
  const cardioConditionsRows = readCsvObjects(FILES.cardioConditions);
  const cardioTreatmentRows = readCsvObjects(FILES.cardioTreatment);
  const cardioMedicinesRows = readCsvObjects(FILES.cardioMedicines);

  const cardioConditionMap = buildConditionsMap(cardioConditionsRows, 'cardiovascular');
  const cardioTreatmentByCondition = buildTreatmentFromRows(cardioTreatmentRows, 'cardiovascular');
  const cardioMedicinesByCondition = buildMedicinesFromRows(cardioMedicinesRows);
  const cardio = mergeSystemData(cardioConditionMap, cardioTreatmentByCondition, cardioMedicinesByCondition);

  // Endocrine & Metabolic
  const endoConditionsRows = readCsvObjects(FILES.endoConditions);
  const endoTreatmentRows = readCsvObjects(FILES.endoTreatment);
  const endoMedicinesRows = readCsvObjects(FILES.endoMedicines);

  const endoConditionMap = buildConditionsMap(endoConditionsRows, 'endocrine');
  const endoTreatmentByCondition = buildTreatmentFromRows(endoTreatmentRows, 'endocrine');
  const endoMedicinesByCondition = buildMedicinesFromRows(endoMedicinesRows);
  const endocrine = mergeSystemData(endoConditionMap, endoTreatmentByCondition, endoMedicinesByCondition);

  const output = {
    version: 'Authi 1.0',
    generatedAt: new Date().toISOString(),
    systems: {
      cardiovascular: { conditions: cardio },
      endocrineMetabolic: { conditions: endocrine },
    },
    sourceFiles: FILES,
  };

  ensureDir(OUTPUT_DIR);
  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(output, null, 2), 'utf8');
  return OUTPUT_FILE;
}

const out = build();
console.log(`Authi 1.0 knowledge file written to: ${out}`);


