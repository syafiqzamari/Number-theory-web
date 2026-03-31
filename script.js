/* ============================================================
   Number Theory Visualizer — script.js
   ============================================================ */

'use strict';

/* ── Utilities ─────────────────────────────────────────────── */

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

function getSpeed() {
  const v = parseInt(document.getElementById('sieve-speed').value, 10);
  // speed 1 → 600ms, speed 10 → 30ms
  return Math.round(600 - (v - 1) * 63.3);
}

function clamp(n, lo, hi) { return Math.max(lo, Math.min(hi, n)); }

/* ── Navbar ─────────────────────────────────────────────────── */

(function initNav() {
  const navbar   = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('nav-links');

  // Scroll effect
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 20);
  }, { passive: true });

  // Hamburger toggle
  hamburger.addEventListener('click', () => {
    const open = navLinks.classList.toggle('open');
    hamburger.classList.toggle('open', open);
    hamburger.setAttribute('aria-expanded', open);
  });

  // Close mobile nav on link click
  navLinks.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      navLinks.classList.remove('open');
      hamburger.classList.remove('open');
    });
  });
})();

/* ============================================================
   SECTION 01 — PRIME NUMBERS
   ============================================================ */

/* ── Sieve State ─────────────────────────────────────────────── */
const Sieve = {
  steps      : [],   // Array of { prime, multiples[] }
  stepIndex  : 0,
  limit      : 50,
  cancelled  : false,
  running    : false,
  // composite[i] = true if marked composite
  composite  : [],
};

function computeSieveSteps(limit) {
  const composite = new Array(limit + 1).fill(false);
  const steps = [];
  for (let p = 2; p * p <= limit; p++) {
    if (!composite[p]) {
      const multiples = [];
      for (let m = p * p; m <= limit; m += p) {
        if (!composite[m]) { composite[m] = true; multiples.push(m); }
      }
      steps.push({ prime: p, multiples });
    }
  }
  return { steps, composite };
}

function initSieveGrid() {
  const limit  = clamp(parseInt(document.getElementById('sieve-limit').value, 10) || 50, 10, 200);
  Sieve.limit  = limit;
  Sieve.cancelled = false;
  Sieve.running   = false;
  Sieve.stepIndex = 0;

  const { steps, composite } = computeSieveSteps(limit);
  Sieve.steps     = steps;
  Sieve.composite = composite;

  const grid = document.getElementById('sieve-grid');
  grid.innerHTML = '';

  for (let i = 2; i <= limit; i++) {
    const cell = document.createElement('div');
    cell.className = 'grid-cell';
    cell.id = `cell-${i}`;
    cell.textContent = i;
    grid.appendChild(cell);
  }

  document.getElementById('primes-found').innerHTML = '';
  updateSieveButtons(false);
}

function getCellEl(n) { return document.getElementById(`cell-${n}`); }

function applyStepToGrid(stepIdx, instant = false) {
  const step = Sieve.steps[stepIdx];
  if (!step) return;

  const primeCell = getCellEl(step.prime);
  if (primeCell) primeCell.className = 'grid-cell cell-prime';

  step.multiples.forEach(m => {
    const c = getCellEl(m);
    if (c) c.className = 'grid-cell cell-composite';
  });
}

function finalizeGrid() {
  const limit = Sieve.limit;
  const composite = Sieve.composite;
  const primes = [];
  for (let i = 2; i <= limit; i++) {
    const c = getCellEl(i);
    if (!c) continue;
    if (!composite[i]) {
      c.className = 'grid-cell cell-prime';
      primes.push(i);
    } else if (!c.classList.contains('cell-composite')) {
      c.className = 'grid-cell cell-composite';
    }
  }
  showFoundPrimes(primes);
}

function showFoundPrimes(primes) {
  const el = document.getElementById('primes-found');
  if (primes.length === 0) { el.innerHTML = ''; return; }
  el.innerHTML = `<strong>Found ${primes.length} prime${primes.length !== 1 ? 's' : ''}:</strong> ${primes.join(', ')}`;
}

function updateSieveButtons(running) {
  document.getElementById('sieve-run').disabled  = running;
  document.getElementById('sieve-step').disabled = running;
}

/* Animate full sieve */
async function animateSieve() {
  Sieve.cancelled = false;
  Sieve.running   = true;
  updateSieveButtons(true);

  const steps = Sieve.steps;
  const limit = Sieve.limit;

  for (let si = 0; si < steps.length; si++) {
    if (Sieve.cancelled) break;

    const step = steps[si];

    // Highlight current prime
    const primeCell = getCellEl(step.prime);
    if (primeCell) primeCell.className = 'grid-cell cell-current';

    await sleep(getSpeed());
    if (Sieve.cancelled) { if (primeCell) primeCell.className = 'grid-cell cell-prime'; break; }

    if (primeCell) primeCell.className = 'grid-cell cell-prime';

    // Strike out multiples
    for (let mi = 0; mi < step.multiples.length; mi++) {
      if (Sieve.cancelled) break;
      const m = step.multiples[mi];
      const c = getCellEl(m);
      if (c) c.className = 'grid-cell cell-composite';
      if (mi % 3 === 0) await sleep(Math.max(15, getSpeed() / 4));
    }

    if (Sieve.cancelled) break;
    Sieve.stepIndex = si + 1;
    await sleep(Math.max(20, getSpeed() / 2));
  }

  if (!Sieve.cancelled) finalizeGrid();

  Sieve.running = false;
  updateSieveButtons(false);
}

/* Manual step-through */
function stepSieve() {
  if (Sieve.stepIndex >= Sieve.steps.length) {
    finalizeGrid();
    return;
  }
  applyStepToGrid(Sieve.stepIndex, true);
  Sieve.stepIndex++;

  // After last step collect primes
  if (Sieve.stepIndex >= Sieve.steps.length) finalizeGrid();
}

/* Wire sieve buttons */
document.getElementById('sieve-run').addEventListener('click', () => {
  initSieveGrid();
  animateSieve();
});

document.getElementById('sieve-step').addEventListener('click', () => {
  if (Sieve.stepIndex === 0) initSieveGrid();
  if (!Sieve.running) stepSieve();
});

document.getElementById('sieve-reset').addEventListener('click', () => {
  Sieve.cancelled = true;
  setTimeout(() => initSieveGrid(), 50);
});

// Init on load
document.addEventListener('DOMContentLoaded', () => { initSieveGrid(); });

/* ── Prime Factorization ─────────────────────────────────────── */

function primeFactors(n) {
  const factors = [];
  const steps   = [];
  let d = 2;
  while (d * d <= n) {
    while (n % d === 0) {
      factors.push(d);
      steps.push({ divisor: d, before: n, after: n / d });
      n = Math.floor(n / d);
    }
    d++;
  }
  if (n > 1) {
    factors.push(n);
    steps.push({ divisor: n, before: n, after: 1 });
  }
  return { factors, steps };
}

function renderFactorization(n) {
  const { factors, steps } = primeFactors(n);
  if (factors.length === 0) {
    return '<p style="color:var(--danger)">Number must be ≥ 2.</p>';
  }

  // Build compact representation
  const countMap = {};
  factors.forEach(f => { countMap[f] = (countMap[f] || 0) + 1; });

  // Equation line
  let eqParts = [];
  for (const [p, exp] of Object.entries(countMap)) {
    eqParts.push(exp > 1 ? `${p}<sup>${exp}</sup>` : `${p}`);
  }

  // Chips
  const chips = factors.map(f => `<span class="factor-chip">${f}</span>`).join(
    '<span class="factor-op">×</span>'
  );

  // Steps table
  let tableRows = '';
  let cur = parseInt(steps[0]?.before ?? n, 10);
  for (const s of steps) {
    tableRows += `
      <div class="factor-step-row">
        <span class="fsr-num">${s.before}</span>
        <span class="fsr-div">÷ ${s.divisor}</span>
        <span class="fsr-arrow">→</span>
        <span class="fsr-result">${s.after}</span>
      </div>`;
  }

  const originalN = parseInt(document.getElementById('factor-input').value, 10);

  return `
    <div class="factor-equation">${originalN} = ${eqParts.join(' × ')}</div>
    <div class="factor-tree">${chips}</div>
    <div class="factor-steps" style="margin-top:1rem">
      <div class="factor-step-row" style="background:var(--primary);color:#fff;font-weight:700">
        <span class="fsr-num">Number</span>
        <span class="fsr-div">÷ Prime</span>
        <span class="fsr-arrow"></span>
        <span class="fsr-result">Result</span>
      </div>
      ${tableRows}
    </div>`;
}

document.getElementById('factor-btn').addEventListener('click', () => {
  const n = parseInt(document.getElementById('factor-input').value, 10);
  const el = document.getElementById('factorization-result');
  if (isNaN(n) || n < 2 || n > 10000) {
    el.innerHTML = '<p style="color:var(--danger)">Please enter a number between 2 and 10,000.</p>';
    return;
  }
  el.innerHTML = renderFactorization(n);
});

/* ============================================================
   SECTION 02 — GCD & LCM
   ============================================================ */

function gcd(a, b) {
  const steps = [];
  while (b !== 0) {
    const q = Math.floor(a / b);
    const r = a % b;
    steps.push({ a, b, q, r });
    a = b;
    b = r;
  }
  steps.push({ a, b: 0, q: null, r: null, final: true });
  return { gcd: a, steps };
}

function lcm(a, b, g) { return (a / g) * b; }

function buildGcdTable(steps) {
  let rows = '';
  steps.forEach((s, i) => {
    if (s.final) {
      rows += `<tr class="step-final step-hidden" data-idx="${i}">
        <td>—</td>
        <td colspan="3" style="color:var(--success);font-weight:700">
          GCD = ${s.a}
        </td>
      </tr>`;
    } else {
      rows += `<tr class="step-hidden" data-idx="${i}">
        <td>${i + 1}</td>
        <td>${s.a}</td>
        <td>${s.b}</td>
        <td><strong>${s.a}</strong> = ${s.q} × <strong>${s.b}</strong> + ${s.r}</td>
      </tr>`;
    }
  });

  return `<table class="gcd-table">
    <thead>
      <tr>
        <th>Step</th>
        <th>a</th>
        <th>b</th>
        <th>Division</th>
      </tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>`;
}

function showAllGcdSteps() {
  document.querySelectorAll('.gcd-table tr.step-hidden').forEach(r => {
    r.classList.remove('step-hidden');
    r.classList.add('step-visible');
  });
}

async function animateGcdSteps(steps) {
  const rows = document.querySelectorAll('.gcd-table tr.step-hidden');
  for (const row of rows) {
    row.classList.remove('step-hidden');
    row.classList.add('step-visible');
    await sleep(480);
  }
}

function renderGcdResult(a, b, g, l) {
  const el = document.getElementById('gcd-result');
  el.innerHTML = `
    <div class="result-item">
      <div class="result-label">Input a</div>
      <div class="result-value">${a}</div>
    </div>
    <div class="result-item">
      <div class="result-label">Input b</div>
      <div class="result-value">${b}</div>
    </div>
    <div class="result-item">
      <div class="result-label">GCD(a, b)</div>
      <div class="result-value" style="color:var(--success)">${g}</div>
    </div>
    <div class="result-item">
      <div class="result-label">LCM(a, b)</div>
      <div class="result-value" style="color:var(--secondary)">${l}</div>
    </div>`;
}

function renderGcdBars(a, b, g) {
  const vis = document.getElementById('gcd-bar-vis');
  vis.style.display = 'block';

  const max = Math.max(a, b);
  const pctA   = (a / max * 100).toFixed(1);
  const pctB   = (b / max * 100).toFixed(1);
  const pctGcdA = (g / a * 100).toFixed(1);
  const pctGcdB = (g / b * 100).toFixed(1);

  document.getElementById('bar-label-a').textContent   = `a = ${a}`;
  document.getElementById('bar-label-b').textContent   = `b = ${b}`;
  document.getElementById('bar-label-gcd').textContent = `gcd = ${g}`;

  // Use rAF so CSS transitions fire
  requestAnimationFrame(() => {
    document.getElementById('bar-fill-a').style.width = pctA + '%';
    document.getElementById('bar-fill-b').style.width = pctB + '%';
    document.getElementById('bar-gcd-a').style.width  = pctGcdA + '%';
    document.getElementById('bar-gcd-b').style.width  = pctGcdB + '%';
  });
}

function runGcdCalc(animate) {
  const a = parseInt(document.getElementById('gcd-a').value, 10);
  const b = parseInt(document.getElementById('gcd-b').value, 10);
  const container = document.getElementById('gcd-steps-container');

  if (isNaN(a) || isNaN(b) || a < 1 || b < 1) {
    container.innerHTML = '<p style="color:var(--danger);padding:0.5rem 0">Please enter two positive integers.</p>';
    return;
  }

  const res = gcd(a, b);
  const g = res.gcd;
  const l = lcm(a, b, g);

  container.innerHTML = buildGcdTable(res.steps);
  renderGcdResult(a, b, g, l);
  renderGcdBars(a, b, g);

  if (animate) {
    animateGcdSteps(res.steps);
  } else {
    showAllGcdSteps();
  }
}

document.getElementById('gcd-calc').addEventListener('click', () => runGcdCalc(false));
document.getElementById('gcd-animate').addEventListener('click', () => runGcdCalc(true));

/* ============================================================
   SECTION 03 — MODULAR ARITHMETIC
   ============================================================ */

/* ── Modular Clock ───────────────────────────────────────────── */

function drawClock(n, value) {
  const canvas = document.getElementById('mod-clock');
  const dpr    = window.devicePixelRatio || 1;
  const size   = 300;

  canvas.width  = size * dpr;
  canvas.height = size * dpr;
  canvas.style.width  = size + 'px';
  canvas.style.height = size + 'px';

  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);

  const cx = size / 2;
  const cy = size / 2;
  const R  = size / 2 - 30;

  // Background
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.arc(cx, cy, size / 2 - 2, 0, Math.PI * 2);
  ctx.fill();

  // Outer circle
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth   = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, R + 14, 0, Math.PI * 2);
  ctx.stroke();

  const result = ((value % n) + n) % n;

  // Arc from 0 to result position
  if (result !== 0) {
    const startAngle = -Math.PI / 2;
    const endAngle   = startAngle + (result / n) * Math.PI * 2;

    const grad = ctx.createConicGradient
      ? undefined  // fallback
      : undefined;

    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, R - 4, startAngle, endAngle);
    ctx.closePath();
    ctx.fillStyle = 'rgba(37,99,235,0.1)';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(cx, cy, R - 4, startAngle, endAngle);
    ctx.strokeStyle = '#2563eb';
    ctx.lineWidth   = 3;
    ctx.stroke();
  }

  // Tick marks and labels
  for (let i = 0; i < n; i++) {
    const angle = (i / n) * Math.PI * 2 - Math.PI / 2;
    const cos   = Math.cos(angle);
    const sin   = Math.sin(angle);

    // Tick
    const tickInner = R - 8;
    const tickOuter = R + 2;
    ctx.beginPath();
    ctx.moveTo(cx + cos * tickInner, cy + sin * tickInner);
    ctx.lineTo(cx + cos * tickOuter, cy + sin * tickOuter);
    ctx.strokeStyle = i === 0 ? '#1d4ed8' : '#cbd5e1';
    ctx.lineWidth   = i === 0 ? 2.5 : 1.5;
    ctx.stroke();

    // Label
    const labelR = R + 16;
    const lx = cx + cos * labelR;
    const ly = cy + sin * labelR;
    ctx.fillStyle   = i === result ? '#1d4ed8' : (i === 0 ? '#94a3b8' : '#64748b');
    ctx.font        = `${i === result ? '700' : '500'} ${n > 16 ? '9' : '11'}px ${getComputedStyle(document.body).fontFamily}`;
    ctx.textAlign   = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(i, lx, ly);
  }

  // Center lines (spokes to result and 0)
  ctx.beginPath();
  const a0 = -Math.PI / 2;
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(a0) * (R - 4), cy + Math.sin(a0) * (R - 4));
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth   = 1.5;
  ctx.stroke();

  const aRes = (result / n) * Math.PI * 2 - Math.PI / 2;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(aRes) * (R - 4), cy + Math.sin(aRes) * (R - 4));
  ctx.strokeStyle = '#2563eb';
  ctx.lineWidth   = 2.5;
  ctx.stroke();

  // Dot at result
  const dotX = cx + Math.cos(aRes) * (R - 4);
  const dotY = cy + Math.sin(aRes) * (R - 4);
  ctx.beginPath();
  ctx.arc(dotX, dotY, 7, 0, Math.PI * 2);
  ctx.fillStyle = '#2563eb';
  ctx.fill();
  ctx.strokeStyle = '#fff';
  ctx.lineWidth   = 2;
  ctx.stroke();

  // Center dot
  ctx.beginPath();
  ctx.arc(cx, cy, 4, 0, Math.PI * 2);
  ctx.fillStyle = '#1e293b';
  ctx.fill();

  // Center label
  ctx.fillStyle    = '#1e293b';
  ctx.font         = `700 13px ${getComputedStyle(document.body).fontFamily}`;
  ctx.textAlign    = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${value} mod ${n} = ${result}`, cx, cy - 38);
}

function updateClock() {
  const n = clamp(parseInt(document.getElementById('clock-n').value, 10) || 12, 2, 24);
  const a = parseInt(document.getElementById('clock-a').value, 10) || 0;
  const result = ((a % n) + n) % n;
  document.getElementById('clock-result-text').textContent = `${a} mod ${n} = ${result}`;
  drawClock(n, a);
}

document.getElementById('clock-draw').addEventListener('click', updateClock);

/* ── Modular Operations ──────────────────────────────────────── */

function modPow(base, exp, mod) {
  if (mod === 1) return 0;
  let result = 1;
  base = ((base % mod) + mod) % mod;
  while (exp > 0) {
    if (exp % 2 === 1) result = (result * base) % mod;
    exp = Math.floor(exp / 2);
    base = (base * base) % mod;
  }
  return result;
}

function calcModOps() {
  const a = parseInt(document.getElementById('mod-a').value, 10);
  const b = parseInt(document.getElementById('mod-b').value, 10);
  const n = parseInt(document.getElementById('mod-n').value, 10);
  const el = document.getElementById('mod-results');

  if (isNaN(a) || isNaN(b) || isNaN(n) || n < 2) {
    el.innerHTML = '<p style="color:var(--danger)">Please enter valid integers (n ≥ 2).</p>';
    return;
  }

  const add  = ((a + b) % n + n) % n;
  const sub  = ((a - b) % n + n) % n;
  const mul  = ((a * b) % n + n) % n;
  const pow  = modPow(a, b < 0 ? 0 : b, n);

  el.innerHTML = `
    <div class="mod-result-card">
      <div class="mod-op-label">(a + b) mod n</div>
      <div class="mod-op-value">${add}</div>
      <div class="mod-op-expr">(${a} + ${b}) mod ${n}</div>
    </div>
    <div class="mod-result-card">
      <div class="mod-op-label">(a − b) mod n</div>
      <div class="mod-op-value">${sub}</div>
      <div class="mod-op-expr">(${a} − ${b}) mod ${n}</div>
    </div>
    <div class="mod-result-card">
      <div class="mod-op-label">(a × b) mod n</div>
      <div class="mod-op-value">${mul}</div>
      <div class="mod-op-expr">(${a} × ${b}) mod ${n}</div>
    </div>
    <div class="mod-result-card">
      <div class="mod-op-label">a^b mod n</div>
      <div class="mod-op-value">${pow}</div>
      <div class="mod-op-expr">${a}^${b >= 0 ? b : 0} mod ${n}</div>
    </div>`;
}

document.getElementById('mod-calc').addEventListener('click', calcModOps);

/* ── Fermat's Little Theorem ─────────────────────────────────── */

function isPrime(n) {
  if (n < 2) return false;
  if (n === 2) return true;
  if (n % 2 === 0) return false;
  for (let i = 3; i * i <= n; i += 2) if (n % i === 0) return false;
  return true;
}

function gcdSimple(a, b) {
  while (b) { [a, b] = [b, a % b]; }
  return a;
}

function verifyFermat() {
  const a = parseInt(document.getElementById('fermat-a').value, 10);
  const p = parseInt(document.getElementById('fermat-p').value, 10);
  const el = document.getElementById('fermat-result');

  if (isNaN(a) || isNaN(p) || a < 2 || p < 2) {
    el.innerHTML = '<p style="color:var(--danger)">Please enter integers a ≥ 2 and p ≥ 2.</p>';
    return;
  }

  const pPrime   = isPrime(p);
  const g        = gcdSimple(a, p);
  const coprimeOK = g === 1;

  // Intermediate powers for display (only up to p-1=6 or so to keep it manageable)
  const showSteps = (p - 1) <= 20;
  let stepsHtml = '';

  if (showSteps && pPrime && coprimeOK) {
    stepsHtml = '<div class="fermat-steps">';
    stepsHtml += `<div class="fermat-step"><strong>Given:</strong> a = ${a}, p = ${p}</div>`;
    stepsHtml += `<div class="fermat-step"><strong>p is prime?</strong> ${pPrime ? '✓ Yes' : '✗ No'}</div>`;
    stepsHtml += `<div class="fermat-step"><strong>gcd(a, p)?</strong> gcd(${a}, ${p}) = ${g} ${g === 1 ? '✓ coprime' : '✗ not coprime'}</div>`;
    stepsHtml += `<div class="fermat-step" style="margin-top:0.4rem"><strong>Computing a^(p−1) mod p = ${a}^${p-1} mod ${p}:</strong></div>`;

    // Show powers 1..p-1
    let cur = 1;
    for (let exp = 1; exp <= (p - 1); exp++) {
      cur = (cur * a) % p;
      const isLast = exp === p - 1;
      stepsHtml += `<div class="fermat-step ${isLast ? 'highlight' : ''}">
        &nbsp;&nbsp;&nbsp;${a}^${exp} mod ${p} = ${cur}${isLast ? ' ← a^(p−1) mod p' : ''}
      </div>`;
    }
    stepsHtml += '</div>';
  } else {
    // Just show the result for large p
    const res = modPow(a, p - 1, p);
    stepsHtml = `<div class="fermat-steps">
      <div class="fermat-step"><strong>a</strong> = ${a}, <strong>p</strong> = ${p}</div>
      <div class="fermat-step"><strong>p is prime?</strong> ${pPrime ? '✓ Yes' : '✗ No'}</div>
      <div class="fermat-step"><strong>gcd(${a}, ${p})</strong> = ${g} ${g === 1 ? '(coprime ✓)' : '(NOT coprime ✗)'}</div>
      <div class="fermat-step highlight"><strong>${a}^(${p}−1) mod ${p}</strong> = ${a}^${p-1} mod ${p} = ${res}</div>
    </div>`;
  }

  const result = modPow(a, p - 1, p);
  let verdictClass, verdictText;

  if (!pPrime) {
    verdictClass = 'warn';
    verdictText  = `⚠ p = ${p} is NOT prime — Fermat's Little Theorem does not apply.`;
  } else if (!coprimeOK) {
    verdictClass = 'warn';
    verdictText  = `⚠ gcd(${a}, ${p}) = ${g} ≠ 1 — a and p must be coprime.`;
  } else if (result === 1) {
    verdictClass = 'success';
    verdictText  = `✓ Verified! ${a}^(${p}−1) ≡ ${result} (mod ${p}) — Fermat's Little Theorem holds.`;
  } else {
    verdictClass = 'fail';
    verdictText  = `✗ Result = ${result} ≠ 1 (mod ${p}) — something went wrong (check inputs).`;
  }

  el.innerHTML = stepsHtml + `<div class="fermat-verdict ${verdictClass}">${verdictText}</div>`;
}

document.getElementById('fermat-btn').addEventListener('click', verifyFermat);

/* ============================================================
   DOMContentLoaded — init all interactive demos
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  // Draw initial clock
  updateClock();

  // Run initial factorization
  document.getElementById('factor-btn').click();

  // Run initial GCD calc
  runGcdCalc(false);

  // Run initial mod ops
  calcModOps();

  // Run initial Fermat
  verifyFermat();

  // Init sieve (already called above but ensure grid exists)
  initSieveGrid();
});

/* ── Active nav link highlighting on scroll ──────────────────── */

(function initScrollSpy() {
  const sections = document.querySelectorAll('section[id]');
  const links    = document.querySelectorAll('.nav-link');

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        links.forEach(l => {
          const href = l.getAttribute('href');
          if (href === `#${id}`) {
            l.style.color = '#fff';
          } else if (!l.classList.contains('nav-cta')) {
            l.style.color = '';
          }
        });
      }
    });
  }, { rootMargin: `-${64}px 0px -60% 0px` });

  sections.forEach(s => observer.observe(s));
})();
