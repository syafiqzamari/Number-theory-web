'use strict';

/* ============================================================
   UTILITIES
   ============================================================ */

const HEX_DIGITS = '0123456789ABCDEF';

function clamp(n, lo, hi) { return Math.max(lo, Math.min(hi, n)); }

const sleep = ms => new Promise(r => setTimeout(r, ms));

function getSieveSpeed() {
  const v = parseInt(document.getElementById('sieve-speed').value, 10);
  return Math.round(600 - (v - 1) * 63.3); // speed 1 → 600ms, speed 10 → 30ms
}

/* ============================================================
   SECTION 1 — DIVISIBILITY
   ============================================================ */

function findDivisors() {
  const n = parseInt(document.getElementById('div-num').value, 10);
  const el = document.getElementById('div-result');

  if (isNaN(n) || n < 1 || n > 10000) {
    el.innerHTML = '<p style="color:#b91c1c;margin-top:0.5rem">Please enter a number between 1 and 10,000.</p>';
    return;
  }

  const divisors = [];
  for (let i = 1; i <= n; i++) {
    if (n % i === 0) divisors.push(i);
  }

  const chips = divisors
    .map(d => `<span class="divisor-chip">${d}</span>`)
    .join('');

  el.innerHTML = `
    <div class="result-box" style="margin-top:0.5rem">
      <p style="margin-bottom:0.5rem"><strong>Divisors of ${n}:</strong></p>
      <div class="divisor-chips">${chips}</div>
      <p style="margin-top:0.4rem;font-size:0.85rem;color:#6b7280">
        ${n} has <strong>${divisors.length}</strong> divisor${divisors.length !== 1 ? 's' : ''}.
        ${divisors.length === 2 ? `<strong>${n} is prime.</strong>` : ''}
      </p>
    </div>`;
}

function checkDivides() {
  const a = parseInt(document.getElementById('div-a').value, 10);
  const b = parseInt(document.getElementById('div-b').value, 10);
  const el = document.getElementById('div-check-result');

  if (isNaN(a) || isNaN(b) || a < 1 || b < 1) {
    el.innerHTML = '<p style="color:#b91c1c;margin-top:0.5rem">Please enter positive integers for a and b.</p>';
    return;
  }

  const remainder = b % a;
  const k = Math.floor(b / a);
  const divides = remainder === 0;

  if (divides) {
    el.innerHTML = `
      <div class="result-box result-ok" style="margin-top:0.5rem">
        <strong>${a} | ${b} &nbsp;✓</strong><br>
        ${b} = <strong>${k}</strong> × ${a} + 0<br>
        The remainder is 0, so ${a} divides ${b}.
      </div>`;
  } else {
    el.innerHTML = `
      <div class="result-box result-fail" style="margin-top:0.5rem">
        <strong>${a} ∤ ${b} &nbsp;✗</strong><br>
        ${b} = <strong>${k}</strong> × ${a} + <strong>${remainder}</strong><br>
        The remainder is ${remainder} ≠ 0, so ${a} does not divide ${b}.
      </div>`;
  }
}

document.getElementById('div-find-btn').addEventListener('click', findDivisors);
document.getElementById('div-check-btn').addEventListener('click', checkDivides);

/* ============================================================
   SECTION 2 — BASE EXPANSION
   ============================================================ */

function decimalToBase(n, base) {
  if (n === 0) return { result: '0', steps: [] };
  const steps = [];
  let num = n;
  while (num > 0) {
    const remainder = num % base;
    const quotient  = Math.floor(num / base);
    steps.push({ dividend: num, quotient, remainder });
    num = quotient;
  }
  const result = steps.map(s => HEX_DIGITS[s.remainder]).reverse().join('');
  return { result, steps };
}

function buildStepsTable(n, base, data) {
  if (data.steps.length === 0) return '<p style="font-size:0.85rem;margin-top:0.4rem">0 in any base is 0.</p>';
  let rows = data.steps.map(s => `
    <tr>
      <td>${s.dividend} ÷ ${base}</td>
      <td>= ${s.quotient}</td>
      <td>remainder <span class="rem-highlight">${s.remainder}</span></td>
    </tr>`).join('');

  return `
    <p style="font-size:0.85rem;margin-bottom:0.4rem">
      Divide repeatedly by ${base}; read remainders <strong>bottom to top</strong>:
    </p>
    <table class="steps-table">${rows}</table>
    <p style="font-size:0.85rem;margin-top:0.5rem">
      Remainders bottom-to-top: <strong style="font-family:monospace">${data.result}</strong>
    </p>`;
}

function convertFromDecimal() {
  const n = parseInt(document.getElementById('base-dec-input').value, 10);
  const el = document.getElementById('base-dec-result');

  if (isNaN(n) || n < 0 || n > 65535) {
    el.innerHTML = '<p style="color:#b91c1c;margin-top:0.5rem">Please enter a number between 0 and 65535.</p>';
    return;
  }

  const bin = decimalToBase(n, 2);
  const oct = decimalToBase(n, 8);
  const hex = decimalToBase(n, 16);

  el.innerHTML = `
    <div class="result-box" style="margin-top:0.5rem">
      <table class="base-table">
        <thead>
          <tr><th>Base</th><th>Name</th><th>Result</th></tr>
        </thead>
        <tbody>
          <tr>
            <td>2</td><td>Binary</td>
            <td><span class="base-result-val">${bin.result}</span></td>
          </tr>
          <tr>
            <td>8</td><td>Octal</td>
            <td><span class="base-result-val">${oct.result}</span></td>
          </tr>
          <tr>
            <td>16</td><td>Hexadecimal</td>
            <td><span class="base-result-val">${hex.result.toUpperCase()}</span></td>
          </tr>
        </tbody>
      </table>

      <details class="steps-detail">
        <summary>Show binary conversion steps</summary>
        ${buildStepsTable(n, 2, bin)}
      </details>
      <details class="steps-detail" style="margin-top:0.5rem">
        <summary>Show octal conversion steps</summary>
        ${buildStepsTable(n, 8, oct)}
      </details>
      <details class="steps-detail" style="margin-top:0.5rem">
        <summary>Show hexadecimal conversion steps</summary>
        ${buildStepsTable(n, 16, hex)}
      </details>
    </div>`;
}

function convertToDecimal() {
  const raw  = document.getElementById('base-num-input').value.trim().toUpperCase();
  const base = parseInt(document.getElementById('base-from-input').value, 10);
  const el   = document.getElementById('base-to-dec-result');

  if (isNaN(base) || base < 2 || base > 16) {
    el.innerHTML = '<p style="color:#b91c1c;margin-top:0.5rem">Base must be between 2 and 16.</p>';
    return;
  }

  if (!raw) {
    el.innerHTML = '<p style="color:#b91c1c;margin-top:0.5rem">Please enter a number.</p>';
    return;
  }

  for (const ch of raw) {
    const val = HEX_DIGITS.indexOf(ch);
    if (val === -1 || val >= base) {
      el.innerHTML = `<p style="color:#b91c1c;margin-top:0.5rem">Invalid digit "<strong>${ch}</strong>" for base ${base}.</p>`;
      return;
    }
  }

  // Build positional table and compute total
  const len = raw.length;
  let total = 0;
  let headerCells = '', digitCells = '', powerCells = '', valueCells = '';

  for (let i = 0; i < len; i++) {
    const digit = HEX_DIGITS.indexOf(raw[i]);
    const power = len - 1 - i;
    const contribution = digit * Math.pow(base, power);
    total += contribution;

    headerCells += `<th>Position ${power}</th>`;
    digitCells  += `<td style="font-weight:700">${raw[i]}</td>`;
    powerCells  += `<td>${base}<sup>${power}</sup></td>`;
    valueCells  += `<td style="color:var(--blue);font-weight:600">${digit} × ${Math.pow(base, power)} = ${contribution}</td>`;
  }

  el.innerHTML = `
    <div class="result-box" style="margin-top:0.5rem">
      <p style="margin-bottom:0.6rem">
        <strong>${raw}<sub>(${base})</sub> = ${total}<sub>(10)</sub></strong>
      </p>
      <div style="overflow-x:auto">
        <table class="position-table">
          <thead><tr>${headerCells}</tr></thead>
          <tbody>
            <tr>${digitCells}</tr>
            <tr>${powerCells}</tr>
            <tr>${valueCells}</tr>
          </tbody>
        </table>
      </div>
      <p style="margin-top:0.6rem;font-size:0.85rem">
        Sum of all positional values = <strong>${total}</strong>
      </p>
    </div>`;
}

document.getElementById('base-convert-btn').addEventListener('click', convertFromDecimal);
document.getElementById('base-to-dec-btn').addEventListener('click', convertToDecimal);

/* ============================================================
   SECTION 3 — PRIME NUMBERS  (Sieve)
   ============================================================ */

const Sieve = {
  steps    : [],
  stepIndex: 0,
  limit    : 50,
  composite: [],
  running  : false,
  cancelled: false,
};

function computeSieve(limit) {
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

function buildSieveGrid(limit) {
  const grid = document.getElementById('sieve-grid');
  grid.innerHTML = '';
  for (let i = 2; i <= limit; i++) {
    const cell = document.createElement('div');
    cell.className = 'grid-cell';
    cell.id = `cell-${i}`;
    cell.textContent = i;
    grid.appendChild(cell);
  }
  document.getElementById('sieve-result').innerHTML = '';
}

function cell(n) { return document.getElementById(`cell-${n}`); }

function finalizeSieve() {
  const { limit, composite } = Sieve;
  const primes = [];
  for (let i = 2; i <= limit; i++) {
    const c = cell(i);
    if (!c) continue;
    if (!composite[i]) {
      c.className = 'grid-cell cell-prime';
      primes.push(i);
    } else if (!c.classList.contains('cell-composite')) {
      c.className = 'grid-cell cell-composite';
    }
  }
  document.getElementById('sieve-result').innerHTML = `
    <div class="result-box" style="margin-top:0.5rem">
      <strong>Found ${primes.length} prime${primes.length !== 1 ? 's' : ''} up to ${limit}:</strong><br>
      <span style="font-size:0.85rem;line-height:1.8">${primes.join(', ')}</span>
    </div>`;
}

function initSieve() {
  const limit = clamp(parseInt(document.getElementById('sieve-limit').value, 10) || 50, 10, 150);
  Sieve.limit    = limit;
  Sieve.cancelled = false;
  Sieve.running   = false;
  Sieve.stepIndex = 0;

  const { steps, composite } = computeSieve(limit);
  Sieve.steps     = steps;
  Sieve.composite = composite;

  buildSieveGrid(limit);
  setSieveButtons(false);
}

function setSieveButtons(running) {
  document.getElementById('sieve-run-btn').disabled  = running;
  document.getElementById('sieve-step-btn').disabled = running;
}

async function animateSieve() {
  Sieve.cancelled = false;
  Sieve.running   = true;
  setSieveButtons(true);

  for (let si = 0; si < Sieve.steps.length; si++) {
    if (Sieve.cancelled) break;
    const step = Sieve.steps[si];

    // Highlight current prime
    const pc = cell(step.prime);
    if (pc) pc.className = 'grid-cell cell-current';
    await sleep(getSieveSpeed());
    if (Sieve.cancelled) { if (pc) pc.className = 'grid-cell cell-prime'; break; }
    if (pc) pc.className = 'grid-cell cell-prime';

    // Strike multiples
    for (let mi = 0; mi < step.multiples.length; mi++) {
      if (Sieve.cancelled) break;
      const c = cell(step.multiples[mi]);
      if (c) c.className = 'grid-cell cell-composite';
      if (mi % 3 === 0) await sleep(Math.max(15, getSieveSpeed() / 4));
    }

    if (!Sieve.cancelled) {
      Sieve.stepIndex = si + 1;
      await sleep(Math.max(20, getSieveSpeed() / 2));
    }
  }

  if (!Sieve.cancelled) finalizeSieve();
  Sieve.running = false;
  setSieveButtons(false);
}

function stepSieve() {
  if (Sieve.stepIndex >= Sieve.steps.length) { finalizeSieve(); return; }
  const step = Sieve.steps[Sieve.stepIndex];
  const pc = cell(step.prime);
  if (pc) pc.className = 'grid-cell cell-prime';
  step.multiples.forEach(m => {
    const c = cell(m);
    if (c) c.className = 'grid-cell cell-composite';
  });
  Sieve.stepIndex++;
  if (Sieve.stepIndex >= Sieve.steps.length) finalizeSieve();
}

document.getElementById('sieve-run-btn').addEventListener('click', () => {
  initSieve();
  animateSieve();
});

document.getElementById('sieve-step-btn').addEventListener('click', () => {
  if (Sieve.stepIndex === 0) initSieve();
  if (!Sieve.running) stepSieve();
});

document.getElementById('sieve-reset-btn').addEventListener('click', () => {
  Sieve.cancelled = true;
  setTimeout(initSieve, 50);
});

/* ============================================================
   SECTION 3 — PRIME FACTORIZATION
   ============================================================ */

function primeFactorize(n) {
  const original = n;
  const factors  = [];
  const steps    = [];
  let d = 2;
  while (d * d <= n) {
    while (n % d === 0) {
      factors.push(d);
      steps.push({ dividend: n, divisor: d, result: Math.floor(n / d) });
      n = Math.floor(n / d);
    }
    d++;
  }
  if (n > 1) {
    factors.push(n);
    steps.push({ dividend: n, divisor: n, result: 1 });
  }
  return { original, factors, steps };
}

function factorize() {
  const n  = parseInt(document.getElementById('factor-input').value, 10);
  const el = document.getElementById('factor-result');

  if (isNaN(n) || n < 2 || n > 100000) {
    el.innerHTML = '<p style="color:#b91c1c;margin-top:0.5rem">Please enter a number between 2 and 100,000.</p>';
    return;
  }

  const { original, factors, steps } = primeFactorize(n);

  // Build exponent form
  const countMap = {};
  factors.forEach(f => { countMap[f] = (countMap[f] || 0) + 1; });
  const expForm = Object.entries(countMap)
    .map(([p, e]) => e > 1 ? `${p}<sup>${e}</sup>` : `${p}`)
    .join(' × ');

  // Factor chips
  const chips = factors
    .map(f => `<span class="factor-chip">${f}</span>`)
    .join('<span class="factor-op"> × </span>');

  // Steps table rows
  const rows = steps.map(s => `
    <tr>
      <td>${s.dividend}</td>
      <td>${s.divisor}</td>
      <td>${s.result}</td>
    </tr>`).join('');

  el.innerHTML = `
    <div class="result-box" style="margin-top:0.5rem">
      <div class="factor-equation">${original} = ${expForm}</div>
      <div class="factor-chips">${chips}</div>
      <table class="factor-step-table">
        <thead>
          <tr><th>Divide</th><th>By (prime)</th><th>Result</th></tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>`;
}

document.getElementById('factor-btn').addEventListener('click', factorize);

/* ============================================================
   INIT — run defaults on load
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  // Divisibility
  findDivisors();
  checkDivides();

  // Base expansion
  convertFromDecimal();
  convertToDecimal();

  // Primes
  initSieve();
  factorize();
});
