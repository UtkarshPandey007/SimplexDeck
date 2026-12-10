/* =========================================================================
   4. APP STATE, RENDERERS & EVENT LISTENERS
   ========================================================================= */
const METHOD_META = {
  simplex: { label: 'Standard Simplex', sub: 'Bland\'s anti-cycling rule · Exact rational arithmetic', rule: 'Bland\'s Rule' },
  twophase: { label: 'Two-Phase Simplex', sub: 'Phase I artificial elimination · Exact rational arithmetic', rule: 'Bland\'s Rule' },
  bigm: { label: 'Big-M Method', sub: 'Exact symbolic M arithmetic · Zero floating-point drift', rule: 'Symbolic Big-M' },
  dual: { label: 'Dual Simplex', sub: 'Most-negative x_B leaving rule · Dual minimum ratio test', rule: 'Dual Max Ratio' },
  sensitivity: { label: 'Sensitivity Analysis', sub: 'RHS, cost, matrix coefficient & variable post-optimality', rule: 'Post-Optimality' }
};

const METHOD_DEFAULTS = {
  simplex: {
    sense: 'max',
    numVars: 2,
    numCons: 3,
    obj: [40, 30],
    constraints: [
      { coeffs: [1, 1], op: '<=', rhs: 12 },
      { coeffs: [2, 1], op: '<=', rhs: 16 },
      { coeffs: [0, 1], op: '<=', rhs: 8 }
    ]
  },
  twophase: {
    sense: 'max',
    numVars: 2,
    numCons: 3,
    obj: [3, 5],
    constraints: [
      { coeffs: [1, 1], op: '>=', rhs: 4 },
      { coeffs: [2, 1], op: '=', rhs: 10 },
      { coeffs: [0, 1], op: '<=', rhs: 6 }
    ]
  },
  bigm: {
    sense: 'max',
    numVars: 2,
    numCons: 3,
    obj: [3, 5],
    constraints: [
      { coeffs: [1, 1], op: '>=', rhs: 4 },
      { coeffs: [2, 1], op: '=', rhs: 10 },
      { coeffs: [0, 1], op: '<=', rhs: 6 }
    ]
  },
  dual: {
    sense: 'min',
    numVars: 4,
    numCons: 3,
    obj: [6, 7, 3, 5],
    constraints: [
      { coeffs: [5, 6, -3, 4], op: '>=', rhs: 12 },
      { coeffs: [0, 1, 5, -6], op: '>=', rhs: 10 },
      { coeffs: [2, 5, 1, 1], op: '>=', rhs: 8 }
    ]
  },
  sensitivity: {
    sense: 'max',
    numVars: 4,
    numCons: 3,
    obj: [3, 4, 1, 7],
    constraints: [
      { coeffs: [8, 3, 4, 1], op: '<=', rhs: 7 },
      { coeffs: [2, 6, 1, 5], op: '<=', rhs: 3 },
      { coeffs: [1, 4, 5, 2], op: '<=', rhs: 8 }
    ]
  }
};

const GALLERY_PRESETS = {
  production: {
    label: 'Factory Production Mix',
    sense: 'max',
    numVars: 2,
    numCons: 3,
    obj: [40, 30],
    constraints: [
      { coeffs: [1, 1], op: '<=', rhs: 12 },
      { coeffs: [2, 1], op: '<=', rhs: 16 },
      { coeffs: [0, 1], op: '<=', rhs: 8 }
    ]
  },
  diet: {
    label: 'The Diet Problem',
    sense: 'min',
    numVars: 2,
    numCons: 2,
    obj: [4, 3],
    constraints: [
      { coeffs: [2, 1], op: '>=', rhs: 10 },
      { coeffs: [1, 3], op: '>=', rhs: 12 }
    ]
  },
  unbounded: {
    label: 'Unbounded Polytope',
    sense: 'max',
    numVars: 2,
    numCons: 2,
    obj: [2, 1],
    constraints: [
      { coeffs: [1, -1], op: '<=', rhs: 10 },
      { coeffs: [2, -1], op: '<=', rhs: 40 }
    ]
  },
  infeasible: {
    label: 'Infeasible Half-Spaces',
    sense: 'max',
    numVars: 2,
    numCons: 2,
    obj: [3, 2],
    constraints: [
      { coeffs: [1, 1], op: '<=', rhs: 2 },
      { coeffs: [1, 1], op: '>=', rhs: 5 }
    ]
  },
  alternate: {
    label: 'Alternate Optima Edge',
    sense: 'max',
    numVars: 2,
    numCons: 2,
    obj: [2, 4],
    constraints: [
      { coeffs: [1, 2], op: '<=', rhs: 10 },
      { coeffs: [1, 1], op: '<=', rhs: 6 }
    ]
  },
  shadow: {
    label: 'Shadow Prices & Bottlenecks',
    sense: 'max',
    numVars: 4,
    numCons: 3,
    obj: [3, 4, 1, 7],
    constraints: [
      { coeffs: [8, 3, 4, 1], op: '<=', rhs: 7 },
      { coeffs: [2, 6, 1, 5], op: '<=', rhs: 3 },
      { coeffs: [1, 4, 5, 2], op: '<=', rhs: 8 }
    ]
  }
};

const state = {
  method: 'simplex',
  sense: 'max',
  numVars: 2,
  numCons: 3,
  obj: [40, 30],
  constraints: [
    { coeffs: [1, 1], op: '<=', rhs: 12 },
    { coeffs: [2, 1], op: '<=', rhs: 16 },
    { coeffs: [0, 1], op: '<=', rhs: 8 }
  ],
  hasUserEdited: false,
  numFormat: 'frac',
  viewMode: 'step',
  currentStep: 0,
  sensTab: 'rhs',
  arkRow: 1,
  arkCol: 1,
  delVarIdx: 1,
  addVarCoeffs: [2, 7, 3],
  addVarCost: 5,
  result: null
};

function detectMethodFromLocation() {
  const valid = Object.keys(METHOD_META);
  const pathSeg = window.location.pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
  if (valid.includes(pathSeg)) return pathSeg;
  const qMethod = new URLSearchParams(window.location.search).get('method');
  if (qMethod && valid.includes(qMethod.toLowerCase())) return qMethod.toLowerCase();
  return 'simplex';
}

function applyMethodDefault(method) {
  const def = METHOD_DEFAULTS[method] || METHOD_DEFAULTS.simplex;
  state.sense = def.sense;
  state.numVars = def.numVars;
  state.numCons = def.numCons;
  state.obj = def.obj.slice();
  state.constraints = def.constraints.map(c => ({ coeffs: c.coeffs.slice(), op: c.op, rhs: c.rhs }));
  state.addVarCoeffs = new Array(def.numCons).fill(1);
  state.hasUserEdited = false;
}

function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.remove('hidden');
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.add('hidden'), 2400);
}

function syncDimensions(newVars, newCons) {
  state.numVars = newVars;
  state.numCons = newCons;
  while (state.obj.length < newVars) state.obj.push('');
  state.obj.length = newVars;
  while (state.constraints.length < newCons) {
    state.constraints.push({ coeffs: new Array(newVars).fill(''), op: '<=', rhs: '' });
  }
  state.constraints.length = newCons;
  state.constraints.forEach(c => {
    while (c.coeffs.length < newVars) c.coeffs.push('');
    c.coeffs.length = newVars;
  });
  while (state.addVarCoeffs.length < newCons) state.addVarCoeffs.push(1);
  state.addVarCoeffs.length = newCons;
}

function renderMethodTabs() {
  document.querySelectorAll('.method-btn').forEach(btn => {
    const active = btn.dataset.method === state.method;
    btn.className = active
      ? 'method-btn px-3 py-1.5 rounded-lg font-mono-ui text-xs font-medium bg-[#F3B562] text-[#1F1D24] transition'
      : 'method-btn px-3 py-1.5 rounded-lg font-mono-ui text-xs text-[rgba(242,236,226,0.65)] hover:text-[#F2ECE2] hover:bg-[#34303D] transition';
  });
  const meta = METHOD_META[state.method];
  document.getElementById('hero-method-pill').textContent = meta.label;
  document.getElementById('hero-subtitle').textContent = meta.sub;
  document.getElementById('footer-pivot-rule').textContent = meta.rule;
  document.title = `${meta.label} — SimplexDeck`;
}

function renderFormInputs() {
  document.getElementById('num-vars').value = String(state.numVars);
  document.getElementById('num-cons').value = String(state.numCons);
  document.getElementById('obj-sense').value = state.sense;

  const objWrap = document.getElementById('obj-inputs');
  objWrap.innerHTML = '';
  for (let j = 0; j < state.numVars; j++) {
    if (j > 0) {
      const plus = document.createElement('span');
      plus.className = 'text-[#F3B562] font-mono-math font-bold text-sm';
      plus.textContent = '+';
      objWrap.appendChild(plus);
    }
    const grp = document.createElement('div');
    grp.className = 'inline-flex items-center gap-1';
    const inp = document.createElement('input');
    inp.type = 'number'; inp.step = 'any'; inp.placeholder = '0'; inp.value = state.obj[j];
    inp.setAttribute('aria-label', `Objective coefficient for x${j + 1}`);
    inp.className = 'w-16 sm:w-20 px-2 py-1.5 rounded-lg border border-[rgba(242,236,226,0.22)] bg-[#1D1A23] text-sm font-mono-math text-center text-[#F2ECE2] font-semibold focus:outline-none focus:border-[#F3B562]';
    inp.addEventListener('input', e => { state.obj[j] = e.target.value; state.hasUserEdited = true; });
    const lbl = document.createElement('span');
    lbl.className = 'font-mono-math text-sm font-bold text-[#F2ECE2]';
    lbl.textContent = formatVarName('x', j + 1);
    grp.appendChild(inp); grp.appendChild(lbl);
    objWrap.appendChild(grp);
  }

  const varNames = [];
  for (let j = 0; j < state.numVars; j++) varNames.push(formatVarName('x', j + 1));
  document.getElementById('nonneg-label').textContent = `${varNames.join(', ')} ≥ 0`;

  const conWrap = document.getElementById('constraints-container');
  conWrap.innerHTML = '';
  state.constraints.forEach((con, i) => {
    const row = document.createElement('div');
    row.className = 'flex items-center gap-2 bg-[#231F29] border border-[rgba(242,236,226,0.15)] rounded-xl px-3 py-2 min-w-max';

    const badge = document.createElement('span');
    badge.className = 'font-mono-ui text-[11px] text-[#F3B562] w-6';
    badge.textContent = `C${i + 1}`;
    row.appendChild(badge);

    for (let j = 0; j < state.numVars; j++) {
      if (j > 0) {
        const plus = document.createElement('span');
        plus.className = 'text-[rgba(242,236,226,0.45)] text-xs font-mono-math';
        plus.textContent = '+';
        row.appendChild(plus);
      }
      const inp = document.createElement('input');
      inp.type = 'number'; inp.step = 'any'; inp.placeholder = '0'; inp.value = con.coeffs[j];
      inp.setAttribute('aria-label', `Constraint ${i + 1} coefficient for x${j + 1}`);
      inp.className = 'w-14 sm:w-16 px-1.5 py-1 rounded-lg border border-[rgba(242,236,226,0.22)] bg-[#1D1A23] text-sm font-mono-math text-center text-[#F2ECE2] focus:outline-none focus:border-[#F3B562]';
      inp.addEventListener('input', e => { state.constraints[i].coeffs[j] = e.target.value; state.hasUserEdited = true; });
      const lbl = document.createElement('span');
      lbl.className = 'font-mono-math text-xs text-[rgba(242,236,226,0.75)]';
      lbl.textContent = formatVarName('x', j + 1);
      row.appendChild(inp); row.appendChild(lbl);
    }

    const sel = document.createElement('select');
    sel.setAttribute('aria-label', `Constraint ${i + 1} inequality sign`);
    sel.className = 'rounded-lg border border-[rgba(184,137,62,0.5)] bg-[#34303D] px-2 py-1 text-sm font-mono-math font-bold text-[#F3B562] focus:outline-none focus:border-[#F3B562]';
    [['<=', '≤'], ['>=', '≥'], ['=', '=']].forEach(([val, txt]) => {
      const opt = document.createElement('option');
      opt.value = val; opt.textContent = txt;
      if (con.op === val) opt.selected = true;
      sel.appendChild(opt);
    });
    sel.addEventListener('change', e => { state.constraints[i].op = e.target.value; state.hasUserEdited = true; });
    row.appendChild(sel);

    const rhsInp = document.createElement('input');
    rhsInp.type = 'number'; rhsInp.step = 'any'; rhsInp.placeholder = '0'; rhsInp.value = con.rhs;
    rhsInp.setAttribute('aria-label', `Constraint ${i + 1} right-hand side`);
    rhsInp.className = 'w-16 sm:w-20 px-2 py-1 rounded-lg border border-[rgba(242,236,226,0.22)] bg-[#1D1A23] text-sm font-mono-math text-center font-bold text-[#F2ECE2] focus:outline-none focus:border-[#F3B562]';
    rhsInp.addEventListener('input', e => { state.constraints[i].rhs = e.target.value; state.hasUserEdited = true; });
    row.appendChild(rhsInp);

    conWrap.appendChild(row);
  });
}

function renderSolutionCard() {
  const res = state.result;
  const mode = state.numFormat;
  const badge = document.getElementById('status-badge');
  const zEl = document.getElementById('z-readout');
  const noteEl = document.getElementById('status-note');
  const gridEl = document.getElementById('var-readout-grid');
  const iterEl = document.getElementById('footer-iter-count');

  if (!res) {
    badge.className = 'px-3 py-1 rounded-full font-mono-ui text-[11px] bg-[#231F29] text-[rgba(242,236,226,0.75)] border border-[rgba(242,236,226,0.25)]';
    badge.textContent = 'Ready';
    zEl.textContent = '—';
    noteEl.textContent = 'Enter your objective and constraints below, then click Solve Model.';
    gridEl.innerHTML = '';
    iterEl.textContent = '0 tableaus';
    return;
  }
  iterEl.textContent = `${res.steps.length} tableau${res.steps.length === 1 ? '' : 's'}`;

  if (res.status === 'optimal') {
    badge.className = 'px-3 py-1 rounded-full font-mono-ui text-[11px] bg-[#F3B562] text-[#1F1D24] font-medium';
    badge.textContent = res.altOptima ? 'Optimal · Alt.' : 'Optimal Solution';
    zEl.textContent = res.optimalZ.toStr(mode);
    noteEl.textContent = res.altOptima
      ? 'Alternate optimal solutions exist (a non-basic variable has zⱼ - cⱼ = 0).'
      : `${state.sense === 'max' ? 'Maximum' : 'Minimum'} reached in ${res.steps.length} tableau${res.steps.length === 1 ? '' : 's'}.`;
    gridEl.innerHTML = res.values.map((v, i) => `
      <div class="rounded-xl bg-[#1D1A23] border border-[rgba(242,236,226,0.15)] px-3 py-2.5 text-center">
        <div class="text-[11px] font-mono-math text-[rgba(242,236,226,0.60)]">${formatVarName('x', i + 1)}</div>
        <div class="text-base font-bold font-mono-math text-[#F2ECE2] mt-0.5">${v.toStr(mode)}</div>
      </div>
    `).join('');
  } else if (res.status === 'needs_artificial' || res.status === 'dual_not_applicable' || res.status === 'sens_requires_max_le') {
    badge.className = 'px-3 py-1 rounded-full font-mono-ui text-[11px] bg-[#231F29] text-[#F3B562] border border-[#F3B562]';
    badge.textContent = 'Switch Method';
    zEl.textContent = '—';
    noteEl.innerHTML = `${res.message}
      <div class="flex flex-wrap gap-2 mt-3">
        <button type="button" id="sw-twophase" class="px-3 py-1.5 rounded-lg bg-[#F3B562] text-[#1F1D24] font-mono-ui text-[11px] font-medium">Two-Phase</button>
        <button type="button" id="sw-bigm" class="px-3 py-1.5 rounded-lg pill-dark font-mono-ui text-[11px]">Big-M</button>
      </div>`;
    gridEl.innerHTML = '';
    document.getElementById('sw-twophase').addEventListener('click', () => { state.hasUserEdited = true; switchMethod('twophase'); });
    document.getElementById('sw-bigm').addEventListener('click', () => { state.hasUserEdited = true; switchMethod('bigm'); });
  } else if (res.status === 'unbounded') {
    badge.className = 'px-3 py-1 rounded-full font-mono-ui text-[11px] bg-[#231F29] text-[#F3B562] border border-[#B8893E]';
    badge.textContent = 'Unbounded';
    zEl.textContent = state.sense === 'max' ? '+∞' : '-∞';
    noteEl.textContent = 'Objective improves indefinitely along an unbounded ray.';
    gridEl.innerHTML = '';
  } else if (res.status === 'infeasible') {
    badge.className = 'px-3 py-1 rounded-full font-mono-ui text-[11px] bg-[#3B1F26] text-[#F7B6BE] border border-[#A84A5A]';
    badge.textContent = 'Infeasible';
    zEl.textContent = 'None';
    noteEl.textContent = 'No feasible point satisfies all constraints simultaneously.';
    gridEl.innerHTML = '';
  }
}

/* =========================================================================
   5. SENSITIVITY ANALYSIS UI RENDERER
   ========================================================================= */
function renderSensitivitySection() {
  const sec = document.getElementById('sensitivity-section');
  const content = document.getElementById('sens-content');
  if (state.method !== 'sensitivity') {
    sec.classList.add('hidden');
    return;
  }
  sec.classList.remove('hidden');

  document.querySelectorAll('.stab-btn').forEach(btn => {
    const active = btn.dataset.stab === state.sensTab;
    btn.className = active
      ? 'stab-btn px-3 py-1.5 rounded-lg font-mono-ui text-xs bg-[#F3B562] text-[#1F1D24] font-medium transition'
      : 'stab-btn px-3 py-1.5 rounded-lg font-mono-ui text-xs text-[rgba(242,236,226,0.65)] hover:text-[#F2ECE2] hover:bg-[#34303D] transition';
  });

  const res = state.result;
  const mode = state.numFormat;
  if (!res || res.status !== 'optimal' || !res.sensData) {
    content.innerHTML = `<div class="rounded-xl bg-[#231F29] border border-[#B8893E] p-4 font-serif-editorial text-xs sm:text-sm text-[#F2ECE2]">
      Solve a feasible <strong class="text-[#F3B562]">MAX</strong> problem with all <strong class="text-[#F3B562]">&le;</strong> constraints and RHS &ge; 0 to explore post-optimality ranges.
    </div>`;
    return;
  }

  const sd = res.sensData;

  if (state.sensTab === 'rhs') {
    const rows = computeRhsRanges(sd).map(r => `
      <tr class="border-t border-[rgba(242,236,226,0.12)]">
        <td class="px-4 py-2.5 font-mono-math font-bold text-[#F2ECE2]">b${formatVarName('', r.idx)} (C${r.idx})</td>
        <td class="px-4 py-2.5 font-mono-math text-center text-[rgba(242,236,226,0.85)]">${r.orig.toStr(mode)}</td>
        <td class="px-4 py-2.5 font-mono-math text-center font-bold text-[#F3B562]">${r.shadow.toStr(mode)}</td>
        <td class="px-4 py-2.5 font-mono-math text-center text-[rgba(242,236,226,0.85)]">[${fmtBound(r.lb, mode)}, ${fmtBound(r.ub, mode)}]</td>
        <td class="px-4 py-2.5 font-mono-math text-center font-semibold text-[#F2ECE2]">[${fmtBound(r.minB, mode)}, ${fmtBound(r.maxB, mode)}]</td>
      </tr>`).join('');
    content.innerHTML = `
      <div class="overflow-x-auto custom-scroll rounded-xl border border-[rgba(242,236,226,0.15)] bg-[#231F29]">
        <table class="w-full text-xs">
          <thead class="bg-[#1D1A23] text-[#F3B562] font-mono-ui">
            <tr>
              <th class="px-4 py-2.5 text-left">Constraint</th>
              <th class="px-4 py-2.5 text-center">Current b<sub>k</sub></th>
              <th class="px-4 py-2.5 text-center">Shadow Price (y<sub>k</sub>)</th>
              <th class="px-4 py-2.5 text-center">Allowable &Delta;b<sub>k</sub></th>
              <th class="px-4 py-2.5 text-center">Allowable Range for b<sub>k</sub></th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>`;
  } else if (state.sensTab === 'cost') {
    const rows = computeCostRanges(sd).map(r => `
      <tr class="border-t border-[rgba(242,236,226,0.12)]">
        <td class="px-4 py-2.5 font-mono-math font-bold text-[#F2ECE2]">${r.name}</td>
        <td class="px-4 py-2.5 text-center"><span class="px-2 py-0.5 rounded-full font-mono-ui text-[11px] ${r.kind === 'Basic' ? 'bg-[#F3B562] text-[#1F1D24] font-medium' : 'bg-[#34303D] text-[rgba(242,236,226,0.75)]'}">${r.kind}</span></td>
        <td class="px-4 py-2.5 font-mono-math text-center text-[rgba(242,236,226,0.85)]">${r.orig.toStr(mode)}</td>
        <td class="px-4 py-2.5 font-mono-math text-center text-[rgba(242,236,226,0.85)]">[${fmtBound(r.lb, mode)}, ${fmtBound(r.ub, mode)}]</td>
        <td class="px-4 py-2.5 font-mono-math text-center font-semibold text-[#F2ECE2]">[${fmtBound(r.minC, mode)}, ${fmtBound(r.maxC, mode)}]</td>
      </tr>`).join('');
    content.innerHTML = `
      <div class="overflow-x-auto custom-scroll rounded-xl border border-[rgba(242,236,226,0.15)] bg-[#231F29]">
        <table class="w-full text-xs">
          <thead class="bg-[#1D1A23] text-[#F3B562] font-mono-ui">
            <tr>
              <th class="px-4 py-2.5 text-left">Variable</th>
              <th class="px-4 py-2.5 text-center">Status</th>
              <th class="px-4 py-2.5 text-center">Current c<sub>k</sub></th>
              <th class="px-4 py-2.5 text-center">Allowable &Delta;c<sub>k</sub></th>
              <th class="px-4 py-2.5 text-center">Allowable Range for c<sub>k</sub></th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>`;
  } else if (state.sensTab === 'ark') {
    if (state.arkRow > sd.m) state.arkRow = 1;
    if (state.arkCol > sd.n + sd.m) state.arkCol = 1;
    const rOpts = Array.from({ length: sd.m }, (_, i) => `<option value="${i + 1}" ${state.arkRow === i + 1 ? 'selected' : ''}>Row ${i + 1} (C${i + 1})</option>`).join('');
    const cOpts = sd.vars.map((v, i) => `<option value="${i + 1}" ${state.arkCol === i + 1 ? 'selected' : ''}>Col ${i + 1} (${v.name})</option>`).join('');
    const resArk = computeArkRange(sd, state.arkRow - 1, state.arkCol - 1);
    content.innerHTML = `
      <div class="flex flex-wrap items-center gap-3 font-mono-ui text-xs">
        <label class="text-[#F2ECE2]">Row r: <select id="ark-row" class="ml-1 rounded-lg border border-[rgba(242,236,226,0.25)] bg-[#231F29] text-[#F2ECE2] px-2.5 py-1.5 font-medium">${rOpts}</select></label>
        <label class="text-[#F2ECE2]">Column k: <select id="ark-col" class="ml-1 rounded-lg border border-[rgba(242,236,226,0.25)] bg-[#231F29] text-[#F2ECE2] px-2.5 py-1.5 font-medium">${cOpts}</select></label>
      </div>
      <div class="rounded-xl bg-[#231F29] border border-[rgba(242,236,226,0.15)] p-4 text-xs space-y-2 font-mono-math text-[#F2ECE2]">
        ${resArk.isBasic ? `
          <div class="font-serif-editorial font-medium text-sm text-[#F2ECE2]">${sd.vars[state.arkCol - 1].name} is BASIC (Sherman-Morrison exact bounds):</div>
          <div>Feasibility : ${fmtBound(resArk.lb_f, mode)} &le; &Delta;a &le; ${fmtBound(resArk.ub_f, mode)}</div>
          <div>Optimality  : ${fmtBound(resArk.lb_o, mode)} &le; &Delta;a &le; ${fmtBound(resArk.ub_o, mode)}</div>
          <div class="font-bold text-[#F3B562] pt-1">Both hold   : ${fmtBound(resArk.lb_both, mode)} &le; &Delta;a &le; ${fmtBound(resArk.ub_both, mode)}</div>
        ` : `
          <div class="font-serif-editorial font-medium text-sm text-[#F2ECE2]">${sd.vars[state.arkCol - 1].name} is NON-BASIC (optimality condition only):</div>
          <div class="font-bold text-[#F3B562]">${fmtBound(resArk.lb, mode)} &le; &Delta;a &le; ${fmtBound(resArk.ub, mode)}</div>
        `}
      </div>`;
    document.getElementById('ark-row').addEventListener('change', e => { state.arkRow = parseInt(e.target.value, 10); renderSensitivitySection(); });
    document.getElementById('ark-col').addEventListener('change', e => { state.arkCol = parseInt(e.target.value, 10); renderSensitivitySection(); });
  } else if (state.sensTab === 'addvar') {
    while (state.addVarCoeffs.length < sd.m) state.addVarCoeffs.push(1);
    state.addVarCoeffs.length = sd.m;
    const addRes = runAddVariable(sd, state.addVarCoeffs, state.addVarCost);
    const inpRows = state.addVarCoeffs.map((val, i) => `
      <label class="inline-flex items-center gap-1 font-mono-ui text-xs text-[rgba(242,236,226,0.85)]">
        a<sub>${i + 1},new</sub>
        <input type="number" step="any" data-ai="${i}" value="${val}" class="add-a-inp w-16 px-2 py-1 rounded-lg border border-[rgba(242,236,226,0.22)] bg-[#1D1A23] text-[#F2ECE2] font-mono-math text-center" />
      </label>`).join('');
    content.innerHTML = `
      <div class="flex flex-wrap items-center gap-3">
        <label class="inline-flex items-center gap-1.5 font-mono-ui text-xs text-[#F2ECE2]">
          Cost c<sub>new</sub>
          <input id="add-c-inp" type="number" step="any" value="${state.addVarCost}" class="w-16 px-2 py-1 rounded-lg border border-[rgba(242,236,226,0.22)] bg-[#1D1A23] text-[#F2ECE2] font-mono-math text-center" />
        </label>
        ${inpRows}
        <button id="btn-run-addvar" type="button" class="gold-btn px-4 py-1.5 rounded-lg font-mono-ui text-xs font-medium">Evaluate New Variable</button>
      </div>
      <div class="rounded-xl bg-[#231F29] border border-[rgba(242,236,226,0.15)] p-4 text-xs space-y-2 font-mono-math text-[#F2ECE2]">
        <div>y_new = B⁻¹ · a_new = [ ${addRes.yNew.map(v => v.toStr(mode)).join(', ')} ]</div>
        <div>z_new - c_new = <span class="font-bold text-[#F3B562]">${addRes.zcNew.toStr(mode)}</span></div>
        ${addRes.staysOptimal
          ? `<div class="font-serif-editorial text-[#8CE0B3] pt-1">z_new - c_new &ge; 0: Current basis stays optimal (x_new = 0).</div>`
          : addRes.status === 'optimal'
            ? `<div class="font-serif-editorial text-[#F2ECE2] pt-1">Basis updated! New Optimal Z* = <span class="font-mono-math font-bold text-[#F3B562]">${addRes.newZ.toStr(mode)}</span></div>
               <div>${addRes.vals.map((v, i) => `${i < sd.n ? formatVarName('x', i + 1) : 'x_new'} = ${v.toStr(mode)}`).join('  |  ')}</div>`
            : `<div class="font-serif-editorial text-[#F3B562] pt-1">Adding this variable makes the problem unbounded.</div>`
        }
      </div>`;
    document.getElementById('btn-run-addvar').addEventListener('click', () => {
      state.addVarCost = parseFloat(document.getElementById('add-c-inp').value) || 0;
      document.querySelectorAll('.add-a-inp').forEach(el => {
        state.addVarCoeffs[parseInt(el.dataset.ai, 10)] = parseFloat(el.value) || 0;
      });
      renderSensitivitySection();
    });
  } else if (state.sensTab === 'delvar') {
    if (state.delVarIdx > sd.n + sd.m) state.delVarIdx = 1;
    const vOpts = sd.vars.map((v, i) => `<option value="${i + 1}" ${state.delVarIdx === i + 1 ? 'selected' : ''}>${v.name}</option>`).join('');
    const delRes = runDeleteVariable(sd, state.delVarIdx - 1);
    content.innerHTML = `
      <div class="flex flex-wrap items-center gap-3 font-mono-ui text-xs">
        <label class="text-[#F2ECE2]">Variable to delete:
          <select id="del-var-sel" class="ml-1 rounded-lg border border-[rgba(242,236,226,0.25)] bg-[#231F29] text-[#F2ECE2] px-3 py-1.5 font-medium">${vOpts}</select>
        </label>
        <span class="text-[rgba(242,236,226,0.55)]">(Uses exact symbolic -M penalty)</span>
      </div>
      <div class="rounded-xl bg-[#231F29] border border-[rgba(242,236,226,0.15)] p-4 text-xs space-y-1.5 text-[#F2ECE2]">
        ${delRes.nonBasic
          ? `<div class="text-[#8CE0B3] font-medium">${sd.vars[state.delVarIdx - 1].name} is non-basic (= 0): deleting it does not change the optimal solution.</div>`
          : delRes.infeasible
            ? `<div class="text-[#F7B6BE] font-medium">No feasible solution exists without ${sd.vars[state.delVarIdx - 1].name} (remains positive even with -M penalty).</div>`
            : `<div class="text-[#F2ECE2] font-medium">Re-optimized without ${sd.vars[state.delVarIdx - 1].name}: New Optimal Z* = <span class="font-mono-math font-bold text-[#F3B562]">${delRes.newZ.toStr(mode)}</span></div>
               <div class="font-mono-math pt-1">${delRes.vals.map((v, i) => i === state.delVarIdx - 1 ? '' : `${formatVarName('x', i + 1)} = ${v.toStr(mode)}`).filter(Boolean).join('  |  ')}</div>`
        }
      </div>`;
    document.getElementById('del-var-sel').addEventListener('change', e => { state.delVarIdx = parseInt(e.target.value, 10); renderSensitivitySection(); });
  }
}

/* =========================================================================
   6. TABLEAU RENDERER
   ========================================================================= */
function buildTableauHTML(step) {
  const mode = state.numFormat;
  const cols = step.vars.length;

  let cjHeaders = '', varHeaders = '';
  for (let j = 0; j < cols; j++) {
    const isEnter = j === step.enterCol;
    cjHeaders += `<th class="px-3 py-1.5 text-center font-mono-math text-xs font-semibold text-[#F3B562] ${isEnter ? 'bg-[rgba(243,181,98,0.12)]' : 'bg-[#1D1A23]'}">${step.costs[j].toStr(mode)}</th>`;
    varHeaders += `<th class="px-3 py-2 text-center font-mono-math text-xs font-bold ${isEnter ? 'bg-[rgba(243,181,98,0.22)] text-[#F3B562]' : 'bg-[#231F29] text-[#F2ECE2]'}">${step.vars[j].name}</th>`;
  }

  let bodyRows = '';
  for (let i = 0; i < step.A.length; i++) {
    const isLeave = i === step.leaveRow;
    const bIdx = step.basis[i];
    let cells = '';
    for (let j = 0; j < cols; j++) {
      const isEnter = j === step.enterCol;
      let cls = 'px-3 py-2 text-center font-mono-math text-xs border-t border-[rgba(242,236,226,0.12)] text-[#F2ECE2]';
      if (isLeave && isEnter) cls += ' pivot-elem';
      else if (isLeave) cls += ' pivot-row';
      else if (isEnter) cls += ' pivot-col';
      cells += `<td class="${cls}">${step.A[i][j].toStr(mode)}</td>`;
    }
    const ratioStr = step.ratios[i] !== null ? step.ratios[i].toStr(mode) : '—';
    bodyRows += `
      <tr>
        <td class="px-3 py-2 text-center font-mono-math text-xs text-[rgba(242,236,226,0.70)] border-t border-[rgba(242,236,226,0.12)] ${isLeave ? 'pivot-row' : 'bg-[#1F1C26]'}">${step.costs[bIdx].toStr(mode)}</td>
        <td class="px-3 py-2 text-center font-mono-math text-xs font-bold text-[#F2ECE2] border-t border-[rgba(242,236,226,0.12)] ${isLeave ? 'pivot-row' : 'bg-[#1F1C26]'}">${step.vars[bIdx].name}</td>
        ${cells}
        <td class="px-3 py-2 text-center font-mono-math text-xs font-bold text-[#F2ECE2] border-t border-[rgba(242,236,226,0.12)] ${isLeave ? 'pivot-row' : 'bg-[#231F29]'}">${step.rhs[i].toStr(mode)}</td>
        <td class="px-3 py-2 text-center font-mono-math text-xs border-t border-[rgba(242,236,226,0.12)] ${isLeave ? 'pivot-row font-bold text-[#F3B562]' : 'text-[rgba(242,236,226,0.55)]'}">${ratioStr}</td>
      </tr>`;
  }

  let zcCells = '';
  for (let j = 0; j < cols; j++) {
    const isEnter = j === step.enterCol;
    zcCells += `<td class="px-3 py-2 text-center font-mono-math text-xs font-bold border-t border-[rgba(184,137,62,0.45)] ${isEnter ? 'bg-[rgba(243,181,98,0.22)] text-[#F3B562]' : 'bg-[#231F29] text-[#F2ECE2]'}">${step.zc[j].toStr(mode)}</td>`;
  }

  return `
    <div class="rounded-xl border border-[rgba(242,236,226,0.15)] bg-[#1D1A23] overflow-hidden shadow-lg">
      <div class="bg-[#231F29] px-4 py-2.5 border-b border-[rgba(242,236,226,0.15)] flex flex-wrap items-center justify-between gap-2">
        <div class="flex items-center gap-2">
          <span class="px-2.5 py-0.5 rounded bg-[#F3B562] text-[#1F1D24] font-mono-ui text-[11px] font-medium">${step.phase}</span>
          <span class="font-mono-ui text-xs font-medium text-[#F2ECE2]">Iteration ${step.iteration}</span>
        </div>
        <span class="font-serif-editorial italic text-xs sm:text-sm text-[rgba(242,236,226,0.72)]">${step.explanation}</span>
      </div>
      <div class="overflow-x-auto custom-scroll">
        <table class="w-full border-collapse">
          <thead>
            <tr>
              <th colspan="2" class="px-3 py-1.5 text-right font-mono-ui text-[11px] uppercase text-[rgba(242,236,226,0.55)] bg-[#1D1A23]">cⱼ &rarr;</th>
              ${cjHeaders}
              <th class="px-3 py-1.5 bg-[#1D1A23]"></th>
              <th class="px-3 py-1.5 bg-[#1D1A23]"></th>
            </tr>
            <tr class="border-t border-[rgba(242,236,226,0.12)]">
              <th class="px-3 py-2 text-center font-mono-ui text-xs text-[rgba(242,236,226,0.65)] bg-[#231F29]">cʙ</th>
              <th class="px-3 py-2 text-center font-mono-ui text-xs text-[#F2ECE2] bg-[#231F29]">Basis</th>
              ${varHeaders}
              <th class="px-3 py-2 text-center font-mono-ui text-xs text-[#F2ECE2] bg-[#231F29]">xʙ (RHS)</th>
              <th class="px-3 py-2 text-center font-mono-ui text-xs text-[rgba(242,236,226,0.65)] bg-[#231F29]">Ratio</th>
            </tr>
          </thead>
          <tbody>
            ${bodyRows}
            <tr>
              <td colspan="2" class="px-3 py-2 text-right font-mono-math text-xs font-bold text-[#F3B562] border-t border-[rgba(184,137,62,0.45)] bg-[#231F29]">${step.rowLabel}</td>
              ${zcCells}
              <td class="px-3 py-2 text-center font-mono-math text-xs font-bold text-[#F3B562] border-t border-[rgba(184,137,62,0.45)] bg-[#2A2631]">${step.zVal.toStr(mode)}</td>
              <td class="px-3 py-2 text-center font-mono-ui text-[10px] text-[rgba(242,236,226,0.55)] border-t border-[rgba(184,137,62,0.45)] bg-[#231F29]">${step.optRule}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>`;
}

function renderTableaus() {
  const res = state.result;
  const notesEl = document.getElementById('preprocessing-notes');
  const container = document.getElementById('tableaus-container');
  const stepControls = document.getElementById('step-controls');
  const indicator = document.getElementById('step-indicator');
  const btnPrev = document.getElementById('btn-prev');
  const btnNext = document.getElementById('btn-next');

  if (!res || !res.steps.length) {
    notesEl.classList.add('hidden');
    container.innerHTML = `<div class="font-serif-editorial text-xs sm:text-sm text-[rgba(242,236,226,0.60)] py-6 text-center">${
      res ? 'No tableaus to display for the current configuration.' : 'Enter your model above and click Solve Model to view step-by-step tableaus.'
    }</div>`;
    stepControls.classList.add('hidden');
    return;
  }

  if (res.notes.length) {
    notesEl.classList.remove('hidden');
    notesEl.innerHTML = res.notes.map(n => `<div>&bull; ${n}</div>`).join('');
  } else {
    notesEl.classList.add('hidden');
  }

  if (state.currentStep >= res.steps.length) state.currentStep = res.steps.length - 1;
  if (state.currentStep < 0) state.currentStep = 0;

  if (state.viewMode === 'all') {
    stepControls.classList.add('hidden');
    container.innerHTML = res.steps.map(s => buildTableauHTML(s)).join('');
  } else {
    stepControls.classList.remove('hidden');
    indicator.textContent = `${state.currentStep + 1} / ${res.steps.length}`;
    btnPrev.disabled = state.currentStep === 0;
    btnNext.disabled = state.currentStep === res.steps.length - 1;
    container.innerHTML = buildTableauHTML(res.steps[state.currentStep]);
  }
}

function updateBugReportLink() {
  const link = document.getElementById('btn-report-bug');
  if (!link) return;
  const res = state.result;
  const objStr = `${state.sense.toUpperCase()} Z = ${state.obj.map((c, j) => `${c === '' ? 0 : c} x${j + 1}`).join(' + ')}`;
  const consStr = state.constraints
    .map((con, i) => `C${i + 1}: ${con.coeffs.map((c, j) => `${c === '' ? 0 : c} x${j + 1}`).join(' + ')} ${con.op} ${con.rhs === '' ? 0 : con.rhs}`)
    .join('\n');
  const statusStr = res
    ? `${res.status}${res.status === 'optimal' && res.optimalZ ? ` (Z* = ${res.optimalZ.toStr(state.numFormat)})` : ''}`
    : 'not solved';
  const body = [
    '### Describe the bug',
    '<!-- What went wrong? -->',
    '',
    '### Model Snapshot (auto-filled)',
    `- **Method:** ${METHOD_META[state.method].label}`,
    `- **Objective:** ${objStr}`,
    `- **Status:** ${statusStr}`,
    '```text',
    consStr,
    '```',
    '',
    '### Expected behavior',
    '<!-- What did you expect instead? -->'
  ].join('\n');
  const params = new URLSearchParams({ labels: 'bug', body });
  link.href = `https://github.com/UtkarshPandey007/SimplexDeck/issues/new?${params.toString()}`;
}

function getNumericProblem() {
  return {
    sense: state.sense,
    numVars: state.numVars,
    objCoeffs: state.obj.map(v => parseFloat(v) || 0),
    constraints: state.constraints.map(c => ({
      coeffs: c.coeffs.map(v => parseFloat(v) || 0),
      op: c.op,
      rhs: parseFloat(c.rhs) || 0
    }))
  };
}

function renderConclusion() {
  const box = document.getElementById('tableau-conclusion');
  if (!box) return;
  const res = state.result;
  const mode = state.numFormat;

  if (!res) {
    box.classList.add('hidden');
    box.innerHTML = '';
    return;
  }

  box.classList.remove('hidden');
  let badgeCls = 'bg-[#F3B562] text-[#1F1D24] border-[#F3B562]';
  let badgeText = 'Optimal Solution';
  let summaryText = '';
  let varsHtml = '';

  if (res.status === 'optimal') {
    badgeText = res.altOptima ? 'Optimal · Alternate Optima' : 'Optimal Solution';
    const optLabel = state.sense === 'max' ? 'Maximum' : 'Minimum';
    summaryText = res.altOptima
      ? `${optLabel} value Z* = ${res.optimalZ.toStr(mode)} reached in ${res.steps.length} tableau${res.steps.length === 1 ? '' : 's'} (alternate optimal solutions exist).`
      : `${optLabel} value Z* = ${res.optimalZ.toStr(mode)} reached in ${res.steps.length} tableau${res.steps.length === 1 ? '' : 's'}.`;
    varsHtml = `
      <div class="flex flex-wrap items-center gap-2 pt-1">
        <span class="px-3 py-1.5 rounded-lg bg-[#F3B562] font-mono-math text-xs font-bold text-[#1F1D24]">
          Z* = ${res.optimalZ.toStr(mode)}
        </span>
        ${res.values.map((v, i) => `
          <span class="px-3 py-1.5 rounded-lg bg-[#1D1A23] border border-[rgba(242,236,226,0.18)] font-mono-math text-xs font-bold text-[#F2ECE2]">
            ${formatVarName('x', i + 1)} = ${v.toStr(mode)}
          </span>
        `).join('')}
      </div>`;
  } else if (res.status === 'unbounded') {
    badgeCls = 'bg-[#231F29] text-[#F3B562] border-[#B8893E]';
    badgeText = 'Unbounded';
    summaryText = `The objective improves indefinitely (${state.sense === 'max' ? '+∞' : '-∞'}) along an unbounded ray.`;
  } else if (res.status === 'infeasible') {
    badgeCls = 'bg-[#3B1F26] text-[#F7B6BE] border-[#A84A5A]';
    badgeText = 'Infeasible';
    summaryText = 'No feasible solution satisfies all constraints simultaneously.';
  } else {
    badgeCls = 'bg-[#231F29] text-[#F3B562] border-[#F3B562]';
    badgeText = 'Action Needed';
    summaryText = res.message || 'Switch solver method to continue.';
  }

  box.innerHTML = `
    <div class="flex flex-wrap items-center justify-between gap-2">
      <div class="font-mono-ui text-xs uppercase tracking-wider text-[rgba(242,236,226,0.60)]">Conclusion</div>
      <span class="px-3 py-1 rounded-full font-mono-ui text-[11px] font-medium border ${badgeCls}">${badgeText}</span>
    </div>
    <p class="font-serif-editorial text-sm sm:text-base text-[#F2ECE2] leading-relaxed">${summaryText}</p>
    ${varsHtml}
  `;
}

function renderAllViews() {
  renderSolutionCard();
  renderHeroVisual();
  renderSensitivitySection();
  renderTableaus();
  renderConclusion();
  updateBugReportLink();
}

function switchMethod(method, pushHistory = true) {
  state.method = method;
  if (pushHistory && window.location.protocol !== 'file:') {
    const targetPath = `/${method}`;
    if (window.location.pathname !== targetPath) {
      window.history.pushState({ method }, '', targetPath);
    }
  }
  if (!state.hasUserEdited) {
    applyMethodDefault(method);
    renderFormInputs();
  }
  renderMethodTabs();
  runAndRender();
}

function runAndRender() {
  state.result = solveLP(getNumericProblem(), state.method);
  state.currentStep = 0;
  renderAllViews();
}

function copySolutionSummary() {
  const res = state.result;
  if (!res) return;
  const mode = state.numFormat;
  let text = `SimplexDeck Solution (${METHOD_META[state.method].label}, ${state.sense.toUpperCase()})\nStatus: ${res.status}\n`;
  if (res.status === 'optimal') {
    text += `Optimal Z* = ${res.optimalZ.toStr(mode)}\n`;
    res.values.forEach((v, i) => { text += `x${i + 1} = ${v.toStr(mode)}\n`; });
  }
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => showToast('Solution copied to clipboard!')).catch(() => fallbackCopy(text));
  } else fallbackCopy(text);
}

function fallbackCopy(text) {
  const ta = document.createElement('textarea');
  ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
  document.body.appendChild(ta); ta.select();
  try { document.execCommand('copy'); showToast('Solution copied to clipboard!'); }
  catch (e) { showToast('Could not copy automatically.'); }
  document.body.removeChild(ta);
}

/* =========================================================================
   8. EVENT LISTENERS & BOOT
   ========================================================================= */
document.querySelectorAll('.method-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    switchMethod(btn.dataset.method, true);
  });
});

document.querySelectorAll('.stab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    state.sensTab = btn.dataset.stab;
    renderSensitivitySection();
  });
});

document.getElementById('num-vars').addEventListener('change', e => {
  state.hasUserEdited = true;
  syncDimensions(parseInt(e.target.value, 10), state.numCons);
  renderFormInputs();
  if (state.result) runAndRender();
  else renderAllViews();
});

document.getElementById('num-cons').addEventListener('change', e => {
  state.hasUserEdited = true;
  syncDimensions(state.numVars, parseInt(e.target.value, 10));
  renderFormInputs();
  if (state.result) runAndRender();
  else renderAllViews();
});

document.getElementById('obj-sense').addEventListener('change', e => { state.sense = e.target.value; state.hasUserEdited = true; });
document.getElementById('btn-solve').addEventListener('click', runAndRender);
document.getElementById('btn-reset-default').addEventListener('click', () => {
  applyMethodDefault(state.method);
  renderFormInputs();
  runAndRender();
});
document.getElementById('btn-clear').addEventListener('click', () => {
  state.hasUserEdited = true;
  state.obj = new Array(state.numVars).fill('');
  state.constraints = state.constraints.map(() => ({ coeffs: new Array(state.numVars).fill(''), op: '<=', rhs: '' }));
  state.result = null;
  state.currentStep = 0;
  renderFormInputs();
  renderAllViews();
});

document.getElementById('fmt-frac').addEventListener('click', () => {
  state.numFormat = 'frac';
  document.getElementById('fmt-frac').className = 'px-2.5 py-1 rounded-md bg-[#F3B562] text-[#1F1D24] font-medium transition';
  document.getElementById('fmt-dec').className = 'px-2.5 py-1 rounded-md text-[rgba(242,236,226,0.65)] hover:text-[#F2ECE2] transition';
  renderAllViews();
});

document.getElementById('fmt-dec').addEventListener('click', () => {
  state.numFormat = 'dec';
  document.getElementById('fmt-dec').className = 'px-2.5 py-1 rounded-md bg-[#F3B562] text-[#1F1D24] font-medium transition';
  document.getElementById('fmt-frac').className = 'px-2.5 py-1 rounded-md text-[rgba(242,236,226,0.65)] hover:text-[#F2ECE2] transition';
  renderAllViews();
});

document.getElementById('view-step').addEventListener('click', () => {
  state.viewMode = 'step';
  document.getElementById('view-step').className = 'px-3 py-1 rounded-md bg-[#F3B562] text-[#1F1D24] font-medium transition';
  document.getElementById('view-all').className = 'px-3 py-1 rounded-md text-[rgba(242,236,226,0.65)] hover:text-[#F2ECE2] transition';
  renderTableaus();
});

document.getElementById('view-all').addEventListener('click', () => {
  state.viewMode = 'all';
  document.getElementById('view-all').className = 'px-3 py-1 rounded-md bg-[#F3B562] text-[#1F1D24] font-medium transition';
  document.getElementById('view-step').className = 'px-3 py-1 rounded-md text-[rgba(242,236,226,0.65)] hover:text-[#F2ECE2] transition';
  renderTableaus();
});

const saveBtn = document.getElementById('btn-save-model');
if (saveBtn) {
  saveBtn.addEventListener('click', () => {
    const prob = getNumericProblem();
    const entry = {
      name: `${METHOD_META[state.method].label} (${prob.sense.toUpperCase()})`,
      method: state.method,
      sense: prob.sense,
      numVars: prob.numVars,
      numCons: prob.constraints.length,
      obj: prob.objCoeffs,
      constraints: prob.constraints,
      savedAt: Date.now()
    };
    try {
      const existing = JSON.parse(localStorage.getItem('simplexdeck_saved_models') || '[]');
      const list = Array.isArray(existing) ? existing : [];
      list.unshift(entry);
      localStorage.setItem('simplexdeck_saved_models', JSON.stringify(list.slice(0, 12)));
      showToast('Model saved to Presets & Saved drawer!');
    } catch {
      showToast('Could not save model to browser storage.');
    }
  });
}

document.getElementById('btn-prev').addEventListener('click', () => {
  if (state.currentStep > 0) { state.currentStep--; renderTableaus(); }
});

document.getElementById('btn-next').addEventListener('click', () => {
  if (state.result && state.currentStep < state.result.steps.length - 1) { state.currentStep++; renderTableaus(); }
});

document.getElementById('btn-copy-summary').addEventListener('click', copySolutionSummary);
window.addEventListener('resize', renderHeroVisual);

window.addEventListener('popstate', () => {
  switchMethod(detectMethodFromLocation(), false);
});

if (window.location.protocol === 'file:') {
  const brand = document.getElementById('nav-home-brand');
  if (brand) brand.href = './index.html';
  document.querySelectorAll('[data-home-link="true"]').forEach(a => { a.href = './index.html'; });
}

// Boot on the subpage's method (or pending preset/saved model from Gallery drawer)
(function bootSolver() {
  let pending = null;
  try {
    const raw = sessionStorage.getItem('simplexdeck_pending_model');
    if (raw) {
      pending = JSON.parse(raw);
      sessionStorage.removeItem('simplexdeck_pending_model');
    }
  } catch {
    pending = null;
  }

  const routeMethod = detectMethodFromLocation();
  const presetKey = new URLSearchParams(window.location.search).get('preset');
  const urlPreset = presetKey ? GALLERY_PRESETS[presetKey.toLowerCase()] : null;

  if (pending && Array.isArray(pending.obj) && Array.isArray(pending.constraints)) {
    state.method = pending.method || routeMethod;
    state.sense = pending.sense || 'max';
    state.numVars = pending.numVars || pending.obj.length || 2;
    state.numCons = pending.numCons || pending.constraints.length || 2;
    state.obj = pending.obj.slice();
    state.constraints = pending.constraints.map(c => ({ coeffs: c.coeffs.slice(), op: c.op, rhs: c.rhs }));
    state.addVarCoeffs = new Array(state.numCons).fill(1);
    state.hasUserEdited = true;
    renderFormInputs();
    renderMethodTabs();
    runAndRender();
  } else if (urlPreset) {
    state.method = routeMethod;
    state.sense = urlPreset.sense;
    state.numVars = urlPreset.numVars;
    state.numCons = urlPreset.numCons;
    state.obj = urlPreset.obj.slice();
    state.constraints = urlPreset.constraints.map(c => ({ coeffs: c.coeffs.slice(), op: c.op, rhs: c.rhs }));
    state.addVarCoeffs = new Array(urlPreset.numCons).fill(1);
    state.hasUserEdited = true;
    renderFormInputs();
    renderMethodTabs();
    runAndRender();
    showToast(`Loaded preset: ${urlPreset.label}`);
  } else {
    switchMethod(routeMethod, false);
  }
})();
