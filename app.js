'use strict';

// ── Data ───────────────────────────────────────────────────────────────────
const UNITS = {
  length: {
    label: 'Length',
    units: ['mm', 'cm', 'm', 'km', 'in', 'ft', 'yd', 'mi'],
    // All conversions go through metres as the base unit
    toBase: {
      mm: v => v / 1000,
      cm: v => v / 100,
      m:  v => v,
      km: v => v * 1000,
      in: v => v * 0.0254,
      ft: v => v * 0.3048,
      yd: v => v * 0.9144,
      mi: v => v * 1609.344,
    },
    fromBase: {
      mm: v => v * 1000,
      cm: v => v * 100,
      m:  v => v,
      km: v => v / 1000,
      in: v => v / 0.0254,
      ft: v => v / 0.3048,
      yd: v => v / 0.9144,
      mi: v => v / 1609.344,
    },
    formulaFactors: {
      mm: { cm: '÷ 10', m: '÷ 1,000', km: '÷ 1,000,000', in: '÷ 25.4', ft: '÷ 304.8', yd: '÷ 914.4', mi: '÷ 1,609,344' },
      cm: { mm: '× 10', m: '÷ 100', km: '÷ 100,000', in: '÷ 2.54', ft: '÷ 30.48', yd: '÷ 91.44', mi: '÷ 160,934.4' },
      m:  { mm: '× 1,000', cm: '× 100', km: '÷ 1,000', in: '× 39.3701', ft: '× 3.28084', yd: '× 1.09361', mi: '× 0.000621371' },
      km: { mm: '× 1,000,000', cm: '× 100,000', m: '× 1,000', in: '× 39,370.1', ft: '× 3,280.84', yd: '× 1,093.61', mi: '× 0.621371' },
      in: { mm: '× 25.4', cm: '× 2.54', m: '× 0.0254', km: '× 0.0000254', ft: '÷ 12', yd: '÷ 36', mi: '÷ 63,360' },
      ft: { mm: '× 304.8', cm: '× 30.48', m: '× 0.3048', km: '× 0.0003048', in: '× 12', yd: '÷ 3', mi: '÷ 5,280' },
      yd: { mm: '× 914.4', cm: '× 91.44', m: '× 0.9144', km: '× 0.0009144', in: '× 36', ft: '× 3', mi: '÷ 1,760' },
      mi: { mm: '× 1,609,344', cm: '× 160,934.4', m: '× 1,609.344', km: '× 1.609344', in: '× 63,360', ft: '× 5,280', yd: '× 1,760' },
    },
  },
  weight: {
    label: 'Weight',
    units: ['mg', 'g', 'kg', 't', 'oz', 'lb'],
    // Base unit: grams
    toBase: {
      mg: v => v / 1000,
      g:  v => v,
      kg: v => v * 1000,
      t:  v => v * 1_000_000,
      oz: v => v * 28.34952,
      lb: v => v * 453.59237,
    },
    fromBase: {
      mg: v => v * 1000,
      g:  v => v,
      kg: v => v / 1000,
      t:  v => v / 1_000_000,
      oz: v => v / 28.34952,
      lb: v => v / 453.59237,
    },
    formulaFactors: {
      mg: { g: '÷ 1,000', kg: '÷ 1,000,000', t: '÷ 1,000,000,000', oz: '÷ 28,349.52', lb: '÷ 453,592.37' },
      g:  { mg: '× 1,000', kg: '÷ 1,000', t: '÷ 1,000,000', oz: '÷ 28.34952', lb: '÷ 453.59237' },
      kg: { mg: '× 1,000,000', g: '× 1,000', t: '÷ 1,000', oz: '× 35.27396', lb: '× 2.20462' },
      t:  { mg: '× 1,000,000,000', g: '× 1,000,000', kg: '× 1,000', oz: '× 35,273.96', lb: '× 2,204.62' },
      oz: { mg: '× 28,349.52', g: '× 28.34952', kg: '× 0.02834952', t: '× 0.00002834952', lb: '÷ 16' },
      lb: { mg: '× 453,592.37', g: '× 453.59237', kg: '× 0.45359237', t: '× 0.00045359237', oz: '× 16' },
    },
  },
  temperature: {
    label: 'Temperature',
    units: ['°C', '°F', 'K'],
    // Special handling – no simple multiplicative factor
    convert(value, from, to) {
      if (from === to) return value;
      // Normalise to Celsius first
      let celsius;
      if (from === '°C') celsius = value;
      else if (from === '°F') celsius = (value - 32) * 5 / 9;
      else celsius = value - 273.15; // Kelvin
      // Convert from Celsius to target
      if (to === '°C') return celsius;
      if (to === '°F') return celsius * 9 / 5 + 32;
      return celsius + 273.15; // Kelvin
    },
    formulaText(from, to) {
      const map = {
        '°C→°F': '(°C × 9/5) + 32',
        '°C→K':  '°C + 273.15',
        '°F→°C': '(°F − 32) × 5/9',
        '°F→K':  '(°F − 32) × 5/9 + 273.15',
        'K→°C':  'K − 273.15',
        'K→°F':  '(K − 273.15) × 9/5 + 32',
      };
      return map[`${from}→${to}`] || `${from} = ${to}`;
    },
  },
  area: {
    label: 'Area',
    units: ['mm²', 'cm²', 'm²', 'km²', 'ft²', 'acre'],
    // Base unit: m²
    toBase: {
      'mm²':  v => v / 1_000_000,
      'cm²':  v => v / 10_000,
      'm²':   v => v,
      'km²':  v => v * 1_000_000,
      'ft²':  v => v * 0.09290304,
      'acre': v => v * 4046.8564224,
    },
    fromBase: {
      'mm²':  v => v * 1_000_000,
      'cm²':  v => v * 10_000,
      'm²':   v => v,
      'km²':  v => v / 1_000_000,
      'ft²':  v => v / 0.09290304,
      'acre': v => v / 4046.8564224,
    },
    formulaFactors: {
      'mm²':  { 'cm²': '÷ 100', 'm²': '÷ 1,000,000', 'km²': '÷ 1,000,000,000,000', 'ft²': '÷ 92,903.04', 'acre': '÷ 4,046,856,422.4' },
      'cm²':  { 'mm²': '× 100', 'm²': '÷ 10,000', 'km²': '÷ 10,000,000,000', 'ft²': '÷ 929.0304', 'acre': '÷ 40,468,564.224' },
      'm²':   { 'mm²': '× 1,000,000', 'cm²': '× 10,000', 'km²': '÷ 1,000,000', 'ft²': '× 10.7639', 'acre': '÷ 4,046.856' },
      'km²':  { 'mm²': '× 10¹²', 'cm²': '× 10¹⁰', 'm²': '× 1,000,000', 'ft²': '× 10,763,910.4', 'acre': '× 247.105' },
      'ft²':  { 'mm²': '× 92,903.04', 'cm²': '× 929.0304', 'm²': '× 0.09290304', 'km²': '× 9.29×10⁻⁸', 'acre': '÷ 43,560' },
      'acre': { 'mm²': '× 4,046,856,422.4', 'cm²': '× 40,468,564.224', 'm²': '× 4,046.856', 'km²': '× 0.00404686', 'ft²': '× 43,560' },
    },
  },
};

// ── State ──────────────────────────────────────────────────────────────────
let currentCategory = 'length';

// ── DOM refs ───────────────────────────────────────────────────────────────
const tabs         = document.querySelectorAll('.tab');
const fromValueEl  = document.getElementById('from-value');
const fromUnitEl   = document.getElementById('from-unit');
const toUnitEl     = document.getElementById('to-unit');
const resultNumber = document.getElementById('result-number');
const resultUnit   = document.getElementById('result-unit');
const formulaText  = document.getElementById('formula-text');
const swapBtn      = document.getElementById('swap-btn');

// ── Helpers ────────────────────────────────────────────────────────────────
function populateSelects(category) {
  const data = UNITS[category];
  [fromUnitEl, toUnitEl].forEach((sel, idx) => {
    sel.innerHTML = '';
    data.units.forEach(u => {
      const opt = document.createElement('option');
      opt.value = u;
      opt.textContent = u;
      sel.appendChild(opt);
    });
    // Default: from = first unit, to = second unit
    sel.selectedIndex = idx === 0 ? 0 : 1;
  });
}

function formatNumber(n) {
  if (!isFinite(n)) return 'Error';
  // Use toPrecision to avoid floating-point noise, then parse back
  const abs = Math.abs(n);
  if (abs === 0) return '0';
  if (abs >= 1e15 || (abs < 1e-6 && abs > 0)) {
    return n.toExponential(6).replace(/\.?0+e/, 'e');
  }
  // Up to 10 significant figures
  let str = parseFloat(n.toPrecision(10)).toString();
  return str;
}

function convert() {
  const raw = fromValueEl.value.trim();
  if (raw === '' || raw === '-') {
    resultNumber.textContent = '—';
    resultUnit.textContent = '';
    formulaText.textContent = 'Enter a value to see the result.';
    return;
  }
  const value = parseFloat(raw);
  if (isNaN(value)) {
    resultNumber.textContent = '—';
    return;
  }

  const from = fromUnitEl.value;
  const to   = toUnitEl.value;
  const data = UNITS[currentCategory];

  let result;
  let formula;

  if (from === to) {
    result = value;
    formula = `${from} = ${to} (same unit)`;
  } else if (currentCategory === 'temperature') {
    result = data.convert(value, from, to);
    formula = data.formulaText(from, to);
  } else {
    const inBase = data.toBase[from](value);
    result = data.fromBase[to](inBase);
    const factor = data.formulaFactors[from]?.[to] || '';
    formula = factor
      ? `${value} ${from} ${factor} = ${formatNumber(result)} ${to}`
      : `Convert ${from} → ${to}`;
  }

  resultNumber.textContent = formatNumber(result);
  resultUnit.textContent   = to;
  formulaText.textContent  = formula;
}

// ── Event listeners ────────────────────────────────────────────────────────
tabs.forEach(tab => {
  tab.addEventListener('click', () => {
    tabs.forEach(t => { t.classList.remove('active'); t.setAttribute('aria-selected', 'false'); });
    tab.classList.add('active');
    tab.setAttribute('aria-selected', 'true');
    currentCategory = tab.dataset.category;
    populateSelects(currentCategory);
    convert();
  });
});

fromValueEl.addEventListener('input', convert);
fromUnitEl.addEventListener('change', convert);
toUnitEl.addEventListener('change', convert);

swapBtn.addEventListener('click', () => {
  const tmp = fromUnitEl.value;
  fromUnitEl.value = toUnitEl.value;
  toUnitEl.value = tmp;
  convert();
});

// ── Init ───────────────────────────────────────────────────────────────────
populateSelects(currentCategory);
convert();
