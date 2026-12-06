/* =========================================================================
   4. APP STATE, PRESETS, RENDERERS & EVENT LISTENERS
   ========================================================================= */
const PRESETS = {
  production: {
    method: 'simplex',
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
  mixed: {
    method: 'twophase',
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
  dual_slide: {
    method: 'dual',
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
  sens_slide: {
    method: 'sensitivity',
    sense: 'max',
    numVars: 4,
    numCons: 3,
    obj: [3, 4, 1, 7],
    constraints: [
      { coeffs: [8, 3, 4, 1], op: '<=', rhs: 7 },
      { coeffs: [2, 6, 1, 5], op: '<=', rhs: 3 },
      { coeffs: [1, 4, 5, 2], op: '<=', rhs: 8 }
    ]
  },
  unbounded: {
    method: 'simplex',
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
    method: 'bigm',
    sense: 'max',
    numVars: 2,
    numCons: 2,
    obj: [3, 2],
    constraints: [
      { coeffs: [1, 1], op: '<=', rhs: 2 },
      { coeffs: [1, 1], op: '>=', rhs: 5 }
    ]
  }
};

const METHOD_META = {
  simplex: { label: 'Standard Simplex', sub: 'Bland\'s anti-cycling rule (from standard_simplex.cpp) · Exact fractions', rule: 'Bland\'s Rule' },
  twophase: { label: 'Two-Phase Simplex', sub: 'Phase I artificial elimination + redundant-row cleanup (from two_phase_simplex.cpp)', rule: 'Bland\'s Rule' },
  bigm: { label: 'Big-M Method', sub: 'Exact symbolic M arithmetic (zero floating-point penalty drift)', rule: 'Symbolic Big-M' },
  dual: { label: 'Dual Simplex', sub: 'Dr. Upadhyay\'s slides (from dual_simplex.m) · Most-negative x_B leaves', rule: 'Dual Max Ratio' },
  sensitivity: { label: 'Sensitivity Analysis', sub: 'All 5 post-optimality modules (from sensitivity_analysis.m) + degenerate fix', rule: 'Post-Optimality' }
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
  while (state.obj.length < newVars) state.obj.push(0);
  state.obj.length = newVars;
  while (state.constraints.length < newCons) {
    state.constraints.push({ coeffs: new Array(newVars).fill(0), op: '<=', rhs: 0 });
  }
  state.constraints.length = newCons;
  state.constraints.forEach(c => {
    while (c.coeffs.length < newVars) c.coeffs.push(0);
    c.coeffs.length = newVars;
  });
  while (state.addVarCoeffs.length < newCons) state.addVarCoeffs.push(1);
  state.addVarCoeffs.length = newCons;
}

function renderMethodTabs() {
  document.querySelectorAll('.method-btn').forEach(btn => {
    const active = btn.dataset.method === state.method;
    btn.className = active
      ? 'method-btn px-3 py-1.5 rounded-xl text-xs font-bold sunset-btn text-white transition'
      : 'method-btn px-3 py-1.5 rounded-xl text-xs font-semibold text-indigo-950/75 hover:bg-white/80 transition';
  });
  const meta = METHOD_META[state.method];
  document.getElementById('hero-method-pill').textContent = meta.label;
  document.getElementById('hero-subtitle').textContent = meta.sub;
  document.getElementById('footer-pivot-rule').textContent = meta.rule;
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
      plus.className = 'text-purple-400 font-bold text-sm';
      plus.textContent = '+';
      objWrap.appendChild(plus);
    }
    const grp = document.createElement('div');
    grp.className = 'inline-flex items-center gap-1';
    const inp = document.createElement('input');
    inp.type = 'number'; inp.step = 'any'; inp.value = state.obj[j];
    inp.setAttribute('aria-label', `Objective coefficient for x${j + 1}`);
    inp.className = 'w-16 sm:w-20 px-2 py-1.5 rounded-xl border border-purple-200 bg-white text-sm font-mono-math text-center text-indigo-950 font-semibold focus:outline-none focus:ring-2 focus:ring-fuchsia-400';
    inp.addEventListener('input', e => { state.obj[j] = parseFloat(e.target.value) || 0; });
    const lbl = document.createElement('span');
    lbl.className = 'font-mono-math text-sm font-bold text-indigo-950';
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
    row.className = 'flex items-center gap-2 bg-white/60 border border-purple-100 rounded-2xl px-3 py-2 min-w-max';

    const badge = document.createElement('span');
    badge.className = 'text-[11px] font-extrabold text-purple-400 w-5';
    badge.textContent = `C${i + 1}`;
    row.appendChild(badge);

    for (let j = 0; j < state.numVars; j++) {
      if (j > 0) {
        const plus = document.createElement('span');
        plus.className = 'text-purple-300 text-xs font-bold';
        plus.textContent = '+';
        row.appendChild(plus);
      }
      const inp = document.createElement('input');
      inp.type = 'number'; inp.step = 'any'; inp.value = con.coeffs[j];
      inp.setAttribute('aria-label', `Constraint ${i + 1} coefficient for x${j + 1}`);
      inp.className = 'w-14 sm:w-16 px-1.5 py-1 rounded-xl border border-purple-200/90 bg-white text-sm font-mono-math text-center text-indigo-950 focus:outline-none focus:ring-2 focus:ring-fuchsia-400';
      inp.addEventListener('input', e => { state.constraints[i].coeffs[j] = parseFloat(e.target.value) || 0; });
      const lbl = document.createElement('span');
      lbl.className = 'font-mono-math text-xs font-semibold text-indigo-900/75';
      lbl.textContent = formatVarName('x', j + 1);
      row.appendChild(inp); row.appendChild(lbl);
    }

    const sel = document.createElement('select');
    sel.setAttribute('aria-label', `Constraint ${i + 1} inequality sign`);
    sel.className = 'rounded-xl border border-purple-200 bg-purple-50 px-2 py-1 text-sm font-mono-math font-extrabold text-indigo-950 focus:outline-none focus:ring-2 focus:ring-fuchsia-400';
    [['<=', '≤'], ['>=', '≥'], ['=', '=']].forEach(([val, txt]) => {
      const opt = document.createElement('option');
      opt.value = val; opt.textContent = txt;
      if (con.op === val) opt.selected = true;
      sel.appendChild(opt);
    });
    sel.addEventListener('change', e => { state.constraints[i].op = e.target.value; });
    row.appendChild(sel);

    const rhsInp = document.createElement('input');
    rhsInp.type = 'number'; rhsInp.step = 'any'; rhsInp.value = con.rhs;
    rhsInp.setAttribute('aria-label', `Constraint ${i + 1} right-hand side`);
    rhsInp.className = 'w-16 sm:w-20 px-2 py-1 rounded-xl border border-purple-200 bg-white text-sm font-mono-math text-center font-bold text-indigo-950 focus:outline-none focus:ring-2 focus:ring-fuchsia-400';
    rhsInp.addEventListener('input', e => { state.constraints[i].rhs = parseFloat(e.target.value) || 0; });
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

  if (!res) return;
  iterEl.textContent = `${res.steps.length} tableau${res.steps.length === 1 ? '' : 's'}`;

  if (res.status === 'optimal') {
    badge.className = 'px-3 py-1 rounded-full text-[11px] font-bold bg-emerald-400/20 text-emerald-200 border border-emerald-300/30';
    badge.textContent = res.altOptima ? 'Optimal · Alt.' : 'Optimal Solution';
    zEl.textContent = res.optimalZ.toStr(mode);
    noteEl.textContent = res.altOptima
      ? 'Alternate optimal solutions exist (a non-basic variable has zⱼ - cⱼ = 0).'
      : `${state.sense === 'max' ? 'Maximum' : 'Minimum'} reached in ${res.steps.length} tableau${res.steps.length === 1 ? '' : 's'}.`;
    gridEl.innerHTML = res.values.map((v, i) => `
      <div class="rounded-2xl bg-white/10 border border-white/15 px-3 py-2.5 text-center">
        <div class="text-[11px] font-mono-math text-purple-200/80">${formatVarName('x', i + 1)}</div>
        <div class="text-base font-extrabold font-mono-math text-white mt-0.5">${v.toStr(mode)}</div>
      </div>
    `).join('');
  } else if (res.status === 'needs_artificial' || res.status === 'dual_not_applicable' || res.status === 'sens_requires_max_le') {
    badge.className = 'px-3 py-1 rounded-full text-[11px] font-bold bg-amber-300/20 text-amber-200 border border-amber-300/30';
    badge.textContent = 'Switch Method';
    zEl.textContent = '—';
    noteEl.innerHTML = `${res.message}
      <div class="flex flex-wrap gap-2 mt-3">
        <button type="button" id="sw-twophase" class="px-3 py-1.5 rounded-xl bg-white text-indigo-950 text-[11px] font-bold">Two-Phase</button>
        <button type="button" id="sw-bigm" class="px-3 py-1.5 rounded-xl pill-glass text-white text-[11px] font-bold">Big-M</button>
      </div>`;
    gridEl.innerHTML = '';
    document.getElementById('sw-twophase').addEventListener('click', () => { state.method = 'twophase'; renderMethodTabs(); runAndRender(); });
    document.getElementById('sw-bigm').addEventListener('click', () => { state.method = 'bigm'; renderMethodTabs(); runAndRender(); });
  } else if (res.status === 'unbounded') {
    badge.className = 'px-3 py-1 rounded-full text-[11px] font-bold bg-amber-300/20 text-amber-200 border border-amber-300/30';
    badge.textContent = 'Unbounded';
    zEl.textContent = state.sense === 'max' ? '+∞' : '-∞';
    noteEl.textContent = 'Objective improves indefinitely along an unbounded ray.';
    gridEl.innerHTML = '';
  } else if (res.status === 'infeasible') {
    badge.className = 'px-3 py-1 rounded-full text-[11px] font-bold bg-rose-400/25 text-rose-200 border border-rose-300/35';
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
      ? 'stab-btn px-3 py-1.5 rounded-xl text-xs font-bold midnight-card text-white shadow-sm transition'
      : 'stab-btn px-3 py-1.5 rounded-xl text-xs font-bold text-indigo-950/70 hover:bg-white transition';
  });

  const res = state.result;
  const mode = state.numFormat;
  if (!res || res.status !== 'optimal' || !res.sensData) {
    content.innerHTML = `<div class="rounded-2xl bg-amber-50/90 border border-amber-200 p-4 text-xs text-amber-900">
      Load a feasible <strong>MAX</strong> problem with all <strong>&le;</strong> constraints (such as the <em>Sensitivity (Slides)</em> preset) to explore post-optimality ranges.
    </div>`;
    return;
  }

  const sd = res.sensData;

  if (state.sensTab === 'rhs') {
    const rows = computeRhsRanges(sd).map(r => `
      <tr class="border-t border-purple-100">
        <td class="px-4 py-2.5 font-mono-math font-bold text-indigo-950">b${formatVarName('', r.idx)} (C${r.idx})</td>
        <td class="px-4 py-2.5 font-mono-math text-center">${r.orig.toStr(mode)}</td>
        <td class="px-4 py-2.5 font-mono-math text-center font-bold text-fuchsia-700">${r.shadow.toStr(mode)}</td>
        <td class="px-4 py-2.5 font-mono-math text-center">[${fmtBound(r.lb, mode)}, ${fmtBound(r.ub, mode)}]</td>
        <td class="px-4 py-2.5 font-mono-math text-center font-semibold text-indigo-950">[${fmtBound(r.minB, mode)}, ${fmtBound(r.maxB, mode)}]</td>
      </tr>`).join('');
    content.innerHTML = `
      <div class="overflow-x-auto custom-scroll rounded-2xl border border-purple-100 bg-white/75">
        <table class="w-full text-xs">
          <thead class="bg-purple-50/80 text-indigo-900">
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
      <tr class="border-t border-purple-100">
        <td class="px-4 py-2.5 font-mono-math font-bold text-indigo-950">${r.name}</td>
        <td class="px-4 py-2.5 text-center"><span class="px-2 py-0.5 rounded-full text-[11px] font-semibold ${r.kind === 'Basic' ? 'bg-indigo-100 text-indigo-900' : 'bg-slate-100 text-slate-600'}">${r.kind}</span></td>
        <td class="px-4 py-2.5 font-mono-math text-center">${r.orig.toStr(mode)}</td>
        <td class="px-4 py-2.5 font-mono-math text-center">[${fmtBound(r.lb, mode)}, ${fmtBound(r.ub, mode)}]</td>
        <td class="px-4 py-2.5 font-mono-math text-center font-semibold text-indigo-950">[${fmtBound(r.minC, mode)}, ${fmtBound(r.maxC, mode)}]</td>
      </tr>`).join('');
    content.innerHTML = `
      <div class="overflow-x-auto custom-scroll rounded-2xl border border-purple-100 bg-white/75">
        <table class="w-full text-xs">
          <thead class="bg-purple-50/80 text-indigo-900">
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
      <div class="flex flex-wrap items-center gap-3 text-xs">
        <label class="font-semibold text-indigo-950">Row r: <select id="ark-row" class="ml-1 rounded-xl border border-purple-200 bg-white px-2.5 py-1.5 font-bold">${rOpts}</select></label>
        <label class="font-semibold text-indigo-950">Column k: <select id="ark-col" class="ml-1 rounded-xl border border-purple-200 bg-white px-2.5 py-1.5 font-bold">${cOpts}</select></label>
      </div>
      <div class="rounded-2xl bg-white/80 border border-purple-100 p-4 text-xs space-y-2 font-mono-math">
        ${resArk.isBasic ? `
          <div class="font-sans font-bold text-indigo-950">${sd.vars[state.arkCol - 1].name} is BASIC (Sherman-Morrison exact bounds):</div>
          <div>Feasibility : ${fmtBound(resArk.lb_f, mode)} &le; &Delta;a &le; ${fmtBound(resArk.ub_f, mode)}</div>
          <div>Optimality  : ${fmtBound(resArk.lb_o, mode)} &le; &Delta;a &le; ${fmtBound(resArk.ub_o, mode)}</div>
          <div class="font-bold text-fuchsia-700 pt-1">Both hold   : ${fmtBound(resArk.lb_both, mode)} &le; &Delta;a &le; ${fmtBound(resArk.ub_both, mode)}</div>
        ` : `
          <div class="font-sans font-bold text-indigo-950">${sd.vars[state.arkCol - 1].name} is NON-BASIC (optimality condition only):</div>
          <div class="font-bold text-fuchsia-700">${fmtBound(resArk.lb, mode)} &le; &Delta;a &le; ${fmtBound(resArk.ub, mode)}</div>
        `}
      </div>`;
    document.getElementById('ark-row').addEventListener('change', e => { state.arkRow = parseInt(e.target.value, 10); renderSensitivitySection(); });
    document.getElementById('ark-col').addEventListener('change', e => { state.arkCol = parseInt(e.target.value, 10); renderSensitivitySection(); });
  } else if (state.sensTab === 'addvar') {
    while (state.addVarCoeffs.length < sd.m) state.addVarCoeffs.push(1);
    state.addVarCoeffs.length = sd.m;
    const addRes = runAddVariable(sd, state.addVarCoeffs, state.addVarCost);
    const inpRows = state.addVarCoeffs.map((val, i) => `
      <label class="inline-flex items-center gap-1 text-xs font-semibold text-indigo-900">
        a<sub>${i + 1},new</sub>
        <input type="number" step="any" data-ai="${i}" value="${val}" class="add-a-inp w-16 px-2 py-1 rounded-xl border border-purple-200 bg-white font-mono-math text-center" />
      </label>`).join('');
    content.innerHTML = `
      <div class="flex flex-wrap items-center gap-3">
        <label class="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-950">
          Cost c<sub>new</sub>
          <input id="add-c-inp" type="number" step="any" value="${state.addVarCost}" class="w-16 px-2 py-1 rounded-xl border border-purple-200 bg-white font-mono-math text-center" />
        </label>
        ${inpRows}
        <button id="btn-run-addvar" type="button" class="sunset-btn px-4 py-1.5 rounded-xl text-white text-xs font-bold">Evaluate New Variable</button>
      </div>
      <div class="rounded-2xl bg-white/80 border border-purple-100 p-4 text-xs space-y-2 font-mono-math">
        <div>y_new = B⁻¹ · a_new = [ ${addRes.yNew.map(v => v.toStr(mode)).join(', ')} ]</div>
        <div>z_new - c_new = <span class="font-bold text-fuchsia-700">${addRes.zcNew.toStr(mode)}</span></div>
        ${addRes.staysOptimal
          ? `<div class="font-sans text-emerald-700 font-semibold pt-1">z_new - c_new &ge; 0: Current basis stays optimal (x_new = 0).</div>`
          : addRes.status === 'optimal'
            ? `<div class="font-sans text-indigo-950 font-semibold pt-1">Basis updated! New Optimal Z* = <span class="font-mono-math font-bold text-fuchsia-700">${addRes.newZ.toStr(mode)}</span></div>
               <div>${addRes.vals.map((v, i) => `${i < sd.n ? formatVarName('x', i + 1) : 'x_new'} = ${v.toStr(mode)}`).join('  |  ')}</div>`
            : `<div class="font-sans text-amber-700 font-semibold pt-1">Adding this variable makes the problem unbounded.</div>`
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
      <div class="flex flex-wrap items-center gap-3 text-xs">
        <label class="font-semibold text-indigo-950">Variable to delete:
          <select id="del-var-sel" class="ml-1 rounded-xl border border-purple-200 bg-white px-3 py-1.5 font-bold">${vOpts}</select>
        </label>
        <span class="text-indigo-900/60">(Uses exact symbolic -M penalty)</span>
      </div>
      <div class="rounded-2xl bg-white/80 border border-purple-100 p-4 text-xs space-y-1.5">
        ${delRes.nonBasic
          ? `<div class="text-emerald-700 font-semibold">${sd.vars[state.delVarIdx - 1].name} is non-basic (= 0): deleting it does not change the optimal solution.</div>`
          : delRes.infeasible
            ? `<div class="text-rose-700 font-semibold">No feasible solution exists without ${sd.vars[state.delVarIdx - 1].name} (remains positive even with -M penalty).</div>`
            : `<div class="text-indigo-950 font-semibold">Re-optimized without ${sd.vars[state.delVarIdx - 1].name}: New Optimal Z* = <span class="font-mono-math font-bold text-fuchsia-700">${delRes.newZ.toStr(mode)}</span></div>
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
    cjHeaders += `<th class="px-3 py-1.5 text-center font-mono-math text-xs font-semibold text-fuchsia-700 ${isEnter ? 'bg-purple-100/80' : 'bg-white/60'}">${step.costs[j].toStr(mode)}</th>`;
    varHeaders += `<th class="px-3 py-2 text-center font-mono-math text-xs font-extrabold ${isEnter ? 'bg-purple-200/70 text-indigo-950' : 'bg-purple-50/70 text-indigo-900'}">${step.vars[j].name}</th>`;
  }

  let bodyRows = '';
  for (let i = 0; i < step.A.length; i++) {
    const isLeave = i === step.leaveRow;
    const bIdx = step.basis[i];
    let cells = '';
    for (let j = 0; j < cols; j++) {
      const isEnter = j === step.enterCol;
      let cls = 'px-3 py-2 text-center font-mono-math text-xs border-t border-purple-100';
      if (isLeave && isEnter) cls += ' pivot-elem';
      else if (isLeave) cls += ' pivot-row';
      else if (isEnter) cls += ' pivot-col';
      cells += `<td class="${cls}">${step.A[i][j].toStr(mode)}</td>`;
    }
    const ratioStr = step.ratios[i] !== null ? step.ratios[i].toStr(mode) : '—';
    bodyRows += `
      <tr>
        <td class="px-3 py-2 text-center font-mono-math text-xs text-indigo-900/70 border-t border-purple-100 ${isLeave ? 'pivot-row' : 'bg-white/40'}">${step.costs[bIdx].toStr(mode)}</td>
        <td class="px-3 py-2 text-center font-mono-math text-xs font-extrabold text-indigo-950 border-t border-purple-100 ${isLeave ? 'pivot-row' : 'bg-white/40'}">${step.vars[bIdx].name}</td>
        ${cells}
        <td class="px-3 py-2 text-center font-mono-math text-xs font-bold text-indigo-950 border-t border-purple-100 ${isLeave ? 'pivot-row' : 'bg-white/50'}">${step.rhs[i].toStr(mode)}</td>
        <td class="px-3 py-2 text-center font-mono-math text-xs text-indigo-900/60 border-t border-purple-100 ${isLeave ? 'pivot-row font-bold text-orange-900' : ''}">${ratioStr}</td>
      </tr>`;
  }

  let zcCells = '';
  for (let j = 0; j < cols; j++) {
    const isEnter = j === step.enterCol;
    zcCells += `<td class="px-3 py-2 text-center font-mono-math text-xs font-extrabold border-t-2 border-purple-200 ${isEnter ? 'bg-purple-200/60 text-indigo-950' : 'bg-purple-50/50 text-indigo-950'}">${step.zc[j].toStr(mode)}</td>`;
  }

  return `
    <div class="rounded-2xl border border-purple-100 bg-white/75 overflow-hidden shadow-sm">
      <div class="bg-gradient-to-r from-purple-50/90 to-pink-50/90 px-4 py-2.5 border-b border-purple-100 flex flex-wrap items-center justify-between gap-2">
        <div class="flex items-center gap-2">
          <span class="px-2.5 py-0.5 rounded-lg midnight-card text-white text-[11px] font-bold">${step.phase}</span>
          <span class="text-xs font-extrabold text-indigo-950">Iteration ${step.iteration}</span>
        </div>
        <span class="text-xs text-indigo-900/75 font-medium">${step.explanation}</span>
      </div>
      <div class="overflow-x-auto custom-scroll">
        <table class="w-full border-collapse">
          <thead>
            <tr>
              <th colspan="2" class="px-3 py-1.5 text-right text-[11px] font-bold uppercase text-purple-400 bg-white/60">cⱼ &rarr;</th>
              ${cjHeaders}
              <th class="px-3 py-1.5 bg-white/60"></th>
              <th class="px-3 py-1.5 bg-white/60"></th>
            </tr>
            <tr class="border-t border-purple-100">
              <th class="px-3 py-2 text-center text-xs font-bold text-indigo-900/70 bg-purple-50/70">cʙ</th>
              <th class="px-3 py-2 text-center text-xs font-extrabold text-indigo-950 bg-purple-50/70">Basis</th>
              ${varHeaders}
              <th class="px-3 py-2 text-center text-xs font-extrabold text-indigo-950 bg-purple-50/70">xʙ (RHS)</th>
              <th class="px-3 py-2 text-center text-xs font-bold text-indigo-900/70 bg-purple-50/70">Ratio</th>
            </tr>
          </thead>
          <tbody>
            ${bodyRows}
            <tr>
              <td colspan="2" class="px-3 py-2 text-right font-mono-math text-xs font-extrabold text-indigo-950 border-t-2 border-purple-200 bg-purple-50/50">${step.rowLabel}</td>
              ${zcCells}
              <td class="px-3 py-2 text-center font-mono-math text-xs font-extrabold text-fuchsia-700 border-t-2 border-purple-200 bg-fuchsia-50/70">${step.zVal.toStr(mode)}</td>
              <td class="px-3 py-2 text-center text-[10px] font-semibold text-indigo-900/60 border-t-2 border-purple-200 bg-purple-50/50">${step.optRule}</td>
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
    container.innerHTML = '<div class="text-xs text-indigo-900/60 py-6 text-center">No tableaus to display for the current configuration.</div>';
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
  const objStr = `${state.sense.toUpperCase()} Z = ${state.obj.map((c, j) => `${c} x${j + 1}`).join(' + ')}`;
  const consStr = state.constraints
    .map((con, i) => `C${i + 1}: ${con.coeffs.map((c, j) => `${c} x${j + 1}`).join(' + ')} ${con.op} ${con.rhs}`)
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
  link.href = `https://github.com/UtkarshPandey007/OptiAura/issues/new?${params.toString()}`;
}

function runAndRender() {
  state.result = solveLP({
    sense: state.sense,
    numVars: state.numVars,
    objCoeffs: state.obj,
    constraints: state.constraints
  }, state.method);
  state.currentStep = 0;
  renderSolutionCard();
  renderHeroVisual();
  renderSensitivitySection();
  renderTableaus();
  updateBugReportLink();
}

function loadPreset(key) {
  const p = PRESETS[key];
  if (!p) return;
  state.method = p.method;
  state.sense = p.sense;
  state.numVars = p.numVars;
  state.numCons = p.numCons;
  state.obj = p.obj.slice();
  state.constraints = p.constraints.map(c => ({ coeffs: c.coeffs.slice(), op: c.op, rhs: c.rhs }));
  renderMethodTabs();
  renderFormInputs();
  runAndRender();
}

function copySolutionSummary() {
  const res = state.result;
  if (!res) return;
  const mode = state.numFormat;
  let text = `OptiAura Solution (${METHOD_META[state.method].label}, ${state.sense.toUpperCase()})\nStatus: ${res.status}\n`;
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
    state.method = btn.dataset.method;
    renderMethodTabs();
    runAndRender();
  });
});

document.querySelectorAll('.preset-btn').forEach(btn => {
  btn.addEventListener('click', () => loadPreset(btn.dataset.preset));
});

document.querySelectorAll('.stab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    state.sensTab = btn.dataset.stab;
    renderSensitivitySection();
  });
});

document.getElementById('btn-quick-sens').addEventListener('click', () => {
  state.method = 'sensitivity';
  renderMethodTabs();
  runAndRender();
  document.getElementById('sensitivity-section').scrollIntoView({ behavior: 'smooth', block: 'start' });
});

document.getElementById('num-vars').addEventListener('change', e => {
  syncDimensions(parseInt(e.target.value, 10), state.numCons);
  renderFormInputs(); runAndRender();
});

document.getElementById('num-cons').addEventListener('change', e => {
  syncDimensions(state.numVars, parseInt(e.target.value, 10));
  renderFormInputs(); runAndRender();
});

document.getElementById('obj-sense').addEventListener('change', e => { state.sense = e.target.value; });
document.getElementById('btn-solve').addEventListener('click', runAndRender);
document.getElementById('btn-clear').addEventListener('click', () => {
  state.obj = new Array(state.numVars).fill(0);
  state.constraints = state.constraints.map(() => ({ coeffs: new Array(state.numVars).fill(0), op: '<=', rhs: 0 }));
  renderFormInputs(); runAndRender();
});

document.getElementById('fmt-frac').addEventListener('click', () => {
  state.numFormat = 'frac';
  document.getElementById('fmt-frac').className = 'px-2.5 py-1 rounded-lg bg-white text-indigo-950 shadow-sm transition';
  document.getElementById('fmt-dec').className = 'px-2.5 py-1 rounded-lg text-white/80 hover:text-white transition';
  renderSolutionCard(); renderHeroVisual(); renderSensitivitySection(); renderTableaus();
});

document.getElementById('fmt-dec').addEventListener('click', () => {
  state.numFormat = 'dec';
  document.getElementById('fmt-dec').className = 'px-2.5 py-1 rounded-lg bg-white text-indigo-950 shadow-sm transition';
  document.getElementById('fmt-frac').className = 'px-2.5 py-1 rounded-lg text-white/80 hover:text-white transition';
  renderSolutionCard(); renderHeroVisual(); renderSensitivitySection(); renderTableaus();
});

document.getElementById('view-step').addEventListener('click', () => {
  state.viewMode = 'step';
  document.getElementById('view-step').className = 'px-3 py-1 rounded-lg bg-indigo-950 text-white shadow-sm transition';
  document.getElementById('view-all').className = 'px-3 py-1 rounded-lg text-indigo-900/70 hover:text-indigo-950 transition';
  renderTableaus();
});

document.getElementById('view-all').addEventListener('click', () => {
  state.viewMode = 'all';
  document.getElementById('view-all').className = 'px-3 py-1 rounded-lg bg-indigo-950 text-white shadow-sm transition';
  document.getElementById('view-step').className = 'px-3 py-1 rounded-lg text-indigo-900/70 hover:text-indigo-950 transition';
  renderTableaus();
});

document.getElementById('btn-prev').addEventListener('click', () => {
  if (state.currentStep > 0) { state.currentStep--; renderTableaus(); }
});

document.getElementById('btn-next').addEventListener('click', () => {
  if (state.result && state.currentStep < state.result.steps.length - 1) { state.currentStep++; renderTableaus(); }
});

document.getElementById('btn-copy-summary').addEventListener('click', copySolutionSummary);
window.addEventListener('resize', renderHeroVisual);

// Boot with default production mix
loadPreset('production');
