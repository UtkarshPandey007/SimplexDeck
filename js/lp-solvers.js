/* =========================================================================
   2. UNIFIED LP SOLVERS (Standard Simplex, Two-Phase, Big-M, Dual Simplex)
   ========================================================================= */
function solvePrimalCore({ vars, A, rhs, basis, costs, sense, phaseLabel, useBland, numVars, path2D, steps }) {
  const maxIter = 40;
  for (let iter = 0; iter < maxIter; iter++) {
    const rows = A.length;
    const cols = vars.length;

    // Compute z_j - c_j
    const zj = new Array(cols).fill(null).map(() => M0);
    const zc = new Array(cols);
    let zVal = M0;

    for (let i = 0; i < rows; i++) {
      const cb = costs[basis[i]];
      zVal = zVal.add(cb.mulFrac(rhs[i]));
      for (let j = 0; j < cols; j++) {
        zj[j] = zj[j].add(cb.mulFrac(A[i][j]));
      }
    }
    for (let j = 0; j < cols; j++) {
      zc[j] = zj[j].sub(costs[j]);
    }

    // Entering column selection (for MAX: enter if z_j - c_j < 0; for MIN: enter if z_j - c_j > 0)
    let enterCol = -1;
    for (let j = 0; j < cols; j++) {
      const improving = sense === 'max' ? zc[j].isNeg() : zc[j].isPos();
      if (improving) {
        if (useBland) {
          enterCol = j;
          break; // Bland's Rule: smallest index
        } else {
          if (enterCol === -1) enterCol = j;
          else if (sense === 'max' && zc[j].cmp(zc[enterCol]) < 0) enterCol = j;
          else if (sense === 'min' && zc[j].cmp(zc[enterCol]) > 0) enterCol = j;
        }
      }
    }

    // Minimum ratio test with Bland's tie-break on basicVars[i]
    let leaveRow = -1;
    const ratios = new Array(rows).fill(null);
    if (enterCol !== -1) {
      for (let i = 0; i < rows; i++) {
        if (A[i][enterCol].isPos()) {
          const r = rhs[i].div(A[i][enterCol]);
          ratios[i] = r;
          if (leaveRow === -1) {
            leaveRow = i;
          } else {
            const cmp = r.cmp(ratios[leaveRow]);
            if (cmp < 0 || (cmp === 0 && basis[i] < basis[leaveRow])) {
              leaveRow = i;
            }
          }
        }
      }
    }

    // Record 2D BFS point
    if (numVars === 2 && path2D) {
      let x1 = 0, x2 = 0;
      for (let i = 0; i < basis.length; i++) {
        if (basis[i] === 0) x1 = rhs[i].toNumber();
        if (basis[i] === 1) x2 = rhs[i].toNumber();
      }
      const last = path2D[path2D.length - 1];
      if (!last || Math.abs(last.x - x1) > 1e-9 || Math.abs(last.y - x2) > 1e-9) {
        path2D.push({ x: x1, y: x2 });
      }
    }

    let explanation = '';
    if (enterCol === -1) {
      explanation = `${phaseLabel}: Optimal (${sense === 'max' ? 'all zⱼ - cⱼ ≥ 0' : 'all zⱼ - cⱼ ≤ 0'}).`;
    } else if (leaveRow === -1) {
      explanation = `${phaseLabel}: ${vars[enterCol].name} enters, no positive pivot entries — Unbounded.`;
    } else {
      explanation = `${phaseLabel}: ${vars[enterCol].name} enters (zⱼ - cⱼ = ${zc[enterCol].toStr('frac')}), ${vars[basis[leaveRow]].name} leaves (min ratio = ${ratios[leaveRow].toStr('frac')}).`;
    }

    steps.push({
      phase: phaseLabel,
      iteration: iter,
      sense,
      rowLabel: 'zⱼ - cⱼ',
      optRule: sense === 'max' ? 'Optimal when all ≥ 0' : 'Optimal when all ≤ 0',
      vars: vars.map(v => ({ ...v })),
      costs: costs.slice(),
      basis: basis.slice(),
      A: A.map(row => row.slice()),
      rhs: rhs.slice(),
      zj,
      zc,
      zVal,
      enterCol,
      leaveRow,
      ratios,
      explanation
    });

    if (enterCol === -1) return { status: 'optimal', zVal, zc };
    if (leaveRow === -1) return { status: 'unbounded', zVal, zc };

    // Gaussian pivot
    const pivot = A[leaveRow][enterCol];
    for (let j = 0; j < cols; j++) A[leaveRow][j] = A[leaveRow][j].div(pivot);
    rhs[leaveRow] = rhs[leaveRow].div(pivot);

    for (let i = 0; i < rows; i++) {
      if (i === leaveRow) continue;
      const fac = A[i][enterCol];
      if (fac.isZero()) continue;
      for (let j = 0; j < cols; j++) A[i][j] = A[i][j].sub(fac.mul(A[leaveRow][j]));
      rhs[i] = rhs[i].sub(fac.mul(rhs[leaveRow]));
    }
    basis[leaveRow] = enterCol;
  }
  return { status: 'max_iter', zVal: M0, zc: [] };
}

function solveDualSimplex(problem) {
  const { sense, numVars, objCoeffs, constraints } = problem;
  const notes = [];
  let c = objCoeffs.map(v => new Frac(v));
  if (sense === 'min') {
    c = c.map(v => v.neg());
    notes.push('Standardized MIN objective to MAX (-cᵀx).');
  }

  const A_std = [];
  const b_std = [];
  constraints.forEach((con, idx) => {
    const row = con.coeffs.map(v => new Frac(v));
    const r = new Frac(con.rhs);
    if (con.op === '<=') {
      A_std.push(row); b_std.push(r);
    } else if (con.op === '>=') {
      A_std.push(row.map(v => v.neg())); b_std.push(r.neg());
    } else {
      A_std.push(row); b_std.push(r);
      A_std.push(row.map(v => v.neg())); b_std.push(r.neg());
      notes.push(`Split equality constraint C${idx + 1} into ≤ and ≥ rows.`);
    }
  });

  const m = A_std.length;
  const n = numVars;
  const vars = [];
  for (let j = 0; j < n; j++) vars.push({ name: formatVarName('x', j + 1), type: 'decision', origCost: c[j] });
  for (let i = 0; i < m; i++) vars.push({ name: formatVarName('s', i + 1), type: 'slack', origCost: F0 });

  const Y = A_std.map((row, i) => {
    const full = row.slice();
    for (let k = 0; k < m; k++) full.push(k === i ? F1 : F0);
    return full;
  });
  const xB = b_std.slice();
  let zc = vars.map(v => new MVal(v.origCost.neg(), F0));
  let Z_val = M0;
  const basis = [];
  for (let i = 0; i < m; i++) basis.push(n + i);
  const costs = vars.map(v => new MVal(v.origCost, F0));

  const steps = [];
  const path2D = [];
  let finalStatus = 'optimal';

  for (let iter = 0; iter < 40; iter++) {
    if (numVars === 2) {
      let x1 = 0, x2 = 0;
      for (let i = 0; i < m; i++) {
        if (basis[i] === 0) x1 = xB[i].toNumber();
        if (basis[i] === 1) x2 = xB[i].toNumber();
      }
      path2D.push({ x: x1, y: x2 });
    }

    // Check dual feasibility: all z_j - c_j >= 0
    if (zc.some(v => v.isNeg())) {
      steps.push({
        phase: 'Dual Simplex',
        iteration: iter,
        sense: 'max',
        rowLabel: 'zⱼ - cⱼ',
        optRule: 'Requires all zⱼ - cⱼ ≥ 0',
        vars: vars.map(v => ({ ...v })),
        costs: costs.slice(),
        basis: basis.slice(),
        A: Y.map(r => r.slice()),
        rhs: xB.slice(),
        zj: zc.map((v, j) => v.add(costs[j])),
        zc: zc.slice(),
        zVal: Z_val,
        enterCol: -1,
        leaveRow: -1,
        ratios: new Array(m).fill(null),
        explanation: 'Dual Simplex not applicable: initial tableau has negative zⱼ - cⱼ (not dual-feasible).'
      });
      return {
        status: 'dual_not_applicable',
        message: 'Dual Simplex requires an initially dual-feasible tableau (all zⱼ - cⱼ ≥ 0 after converting to MAX). Use Two-Phase or Big-M for this problem.',
        notes,
        steps,
        path2D
      };
    }

    // Leaving row: most negative x_Bi (Bland tie-break on basis[i])
    let leaveRow = -1;
    for (let i = 0; i < m; i++) {
      if (xB[i].isNeg()) {
        if (leaveRow === -1) leaveRow = i;
        else {
          const cmp = xB[i].cmp(xB[leaveRow]);
          if (cmp < 0 || (cmp === 0 && basis[i] < basis[leaveRow])) leaveRow = i;
        }
      }
    }

    // Entering column: max { (z_j - c_j) / y_rj } for y_rj < 0
    let enterCol = -1;
    let bestRatio = null;
    if (leaveRow !== -1) {
      for (let j = 0; j < n + m; j++) {
        if (Y[leaveRow][j].isNeg()) {
          const r = zc[j].c.div(Y[leaveRow][j]);
          if (enterCol === -1 || r.cmp(bestRatio) > 0) {
            enterCol = j;
            bestRatio = r;
          }
        }
      }
    }

    let explanation = '';
    if (leaveRow === -1) {
      explanation = 'Dual Simplex: All x_B ≥ 0 and all zⱼ - cⱼ ≥ 0 — Optimal Basic Feasible Solution reached!';
    } else if (enterCol === -1) {
      explanation = `Dual Simplex: ${vars[basis[leaveRow]].name} has x_B < 0, but all entries in its row are ≥ 0 — Problem is Infeasible.`;
    } else {
      explanation = `Dual Simplex: ${vars[basis[leaveRow]].name} leaves (most negative x_B = ${xB[leaveRow].toStr('frac')}), ${vars[enterCol].name} enters (max ratio = ${bestRatio.toStr('frac')}).`;
    }

    steps.push({
      phase: 'Dual Simplex',
      iteration: iter,
      sense: 'max',
      rowLabel: 'zⱼ - cⱼ',
      optRule: 'Optimal when all x_B ≥ 0',
      vars: vars.map(v => ({ ...v })),
      costs: costs.slice(),
      basis: basis.slice(),
      A: Y.map(r => r.slice()),
      rhs: xB.slice(),
      zj: zc.map((v, j) => v.add(costs[j])),
      zc: zc.slice(),
      zVal: Z_val,
      enterCol,
      leaveRow,
      ratios: new Array(m).fill(null),
      explanation
    });

    if (leaveRow === -1) { finalStatus = 'optimal'; break; }
    if (enterCol === -1) { finalStatus = 'infeasible'; break; }

    // Pivot on (leaveRow, enterCol)
    const piv = Y[leaveRow][enterCol];
    for (let j = 0; j < n + m; j++) Y[leaveRow][j] = Y[leaveRow][j].div(piv);
    xB[leaveRow] = xB[leaveRow].div(piv);

    for (let i = 0; i < m; i++) {
      if (i === leaveRow) continue;
      const fac = Y[i][enterCol];
      if (fac.isZero()) continue;
      for (let j = 0; j < n + m; j++) Y[i][j] = Y[i][j].sub(fac.mul(Y[leaveRow][j]));
      xB[i] = xB[i].sub(fac.mul(xB[leaveRow]));
    }
    const zFac = zc[enterCol].c;
    for (let j = 0; j < n + m; j++) zc[j] = new MVal(zc[j].c.sub(zFac.mul(Y[leaveRow][j])), F0);
    Z_val = new MVal(Z_val.c.sub(zFac.mul(xB[leaveRow])), F0);
    basis[leaveRow] = enterCol;
  }

  const values = new Array(numVars).fill(F0);
  let optimalZ = F0;
  if (finalStatus === 'optimal') {
    for (let i = 0; i < m; i++) {
      if (basis[i] < numVars) values[basis[i]] = xB[i];
    }
    for (let j = 0; j < numVars; j++) {
      optimalZ = optimalZ.add(new Frac(objCoeffs[j]).mul(values[j]));
    }
  }

  return {
    status: finalStatus,
    altOptima: false,
    optimalZ,
    values,
    notes,
    steps,
    path2D
  };
}

function solveLP(problem, method) {
  if (method === 'dual') return solveDualSimplex(problem);

  const { sense, numVars, objCoeffs, constraints } = problem;
  const notes = [];
  const effMethod = method === 'sensitivity' ? 'simplex' : method;

  if (method === 'sensitivity') {
    if (sense !== 'max' || constraints.some(c => c.op !== '<=' || c.rhs < 0)) {
      return {
        status: 'sens_requires_max_le',
        message: 'Post-optimality Sensitivity Analysis (matching sensitivity_analysis.m) requires a MAX problem with all "≤" constraints and RHS ≥ 0.',
        notes,
        steps: [],
        path2D: []
      };
    }
  }

  // Preprocess negative RHS
  const procCons = constraints.map((con, idx) => {
    let coeffs = con.coeffs.map(v => new Frac(v));
    let rhs = new Frac(con.rhs);
    let op = con.op;
    if (rhs.isNeg()) {
      coeffs = coeffs.map(c => c.neg());
      rhs = rhs.neg();
      if (op === '<=') op = '>=';
      else if (op === '>=') op = '<=';
      notes.push(`Constraint C${idx + 1} had negative RHS; multiplied by -1 and flipped sign to "${op}".`);
    }
    return { coeffs, op, rhs };
  });

  const hasGeOrEq = procCons.some(c => c.op === '>=' || c.op === '=');
  if (effMethod === 'simplex' && hasGeOrEq) {
    return {
      status: 'needs_artificial',
      message: 'Standard Simplex requires all constraints (after RHS ≥ 0) to be "≤". Switch to Two-Phase, Big-M, or Dual Simplex.',
      notes,
      steps: [],
      path2D: []
    };
  }

  const vars = [];
  for (let j = 0; j < numVars; j++) {
    vars.push({ name: formatVarName('x', j + 1), type: 'decision', origCost: new Frac(objCoeffs[j]) });
  }

  const m = procCons.length;
  const slackCols = new Array(m).fill(-1);
  const artCols = new Array(m).fill(-1);
  let slackCount = 0, artCount = 0;

  for (let i = 0; i < m; i++) {
    if (procCons[i].op === '<=') {
      slackCount++;
      slackCols[i] = vars.length;
      vars.push({ name: formatVarName('s', slackCount), type: 'slack', origCost: F0 });
    } else if (procCons[i].op === '>=') {
      slackCount++;
      slackCols[i] = vars.length;
      vars.push({ name: formatVarName('s', slackCount), type: 'surplus', origCost: F0 });
      artCount++;
      artCols[i] = vars.length;
      vars.push({ name: formatVarName('a', artCount), type: 'artificial', origCost: F0 });
    } else {
      artCount++;
      artCols[i] = vars.length;
      vars.push({ name: formatVarName('a', artCount), type: 'artificial', origCost: F0 });
    }
  }

  const totalVars = vars.length;
  let A = [], rhs = [], basis = [];
  for (let i = 0; i < m; i++) {
    const row = new Array(totalVars).fill(F0);
    for (let j = 0; j < numVars; j++) row[j] = procCons[i].coeffs[j];
    if (procCons[i].op === '<=') {
      row[slackCols[i]] = F1; basis.push(slackCols[i]);
    } else if (procCons[i].op === '>=') {
      row[slackCols[i]] = FM1; row[artCols[i]] = F1; basis.push(artCols[i]);
    } else {
      row[artCols[i]] = F1; basis.push(artCols[i]);
    }
    A.push(row); rhs.push(procCons[i].rhs);
  }

  const steps = [];
  const path2D = [];
  let finalStatus = 'optimal';
  let activeVars = vars;

  if (effMethod === 'simplex') {
    const costs = vars.map(v => new MVal(v.origCost, F0));
    const res = solvePrimalCore({
      vars, A, rhs, basis, costs, sense,
      phaseLabel: 'Standard Simplex',
      useBland: method !== 'sensitivity',
      numVars, path2D, steps
    });
    finalStatus = res.status;
  } else if (effMethod === 'bigm') {
    const bigMCost = sense === 'max' ? new MVal(F0, FM1) : new MVal(F0, F1);
    const costs = vars.map(v => v.type === 'artificial' ? bigMCost : new MVal(v.origCost, F0));
    notes.push(`Exact symbolic Big-M penalty assigned: ${sense === 'max' ? '-M' : '+M'} on artificial variables.`);
    const res = solvePrimalCore({
      vars, A, rhs, basis, costs, sense,
      phaseLabel: 'Big-M',
      useBland: false,
      numVars, path2D, steps
    });
    finalStatus = res.status;
    if (finalStatus === 'optimal') {
      if (basis.some((bIdx, i) => vars[bIdx].type === 'artificial' && rhs[i].isPos())) {
        finalStatus = 'infeasible';
      }
    }
  } else if (effMethod === 'twophase') {
    if (artCount === 0) {
      notes.push('No artificial variables needed; solving directly in Phase II.');
      const costs = vars.map(v => new MVal(v.origCost, F0));
      const res = solvePrimalCore({
        vars, A, rhs, basis, costs, sense,
        phaseLabel: 'Phase II',
        useBland: true,
        numVars, path2D, steps
      });
      finalStatus = res.status;
    } else {
      notes.push('Phase I minimizes W = Σ artificial variables (using Bland\'s rule from two_phase_simplex.cpp).');
      const p1Costs = vars.map(v => v.type === 'artificial' ? new MVal(F1, F0) : M0);
      const p1Res = solvePrimalCore({
        vars, A, rhs, basis, costs: p1Costs, sense: 'min',
        phaseLabel: 'Phase I',
        useBland: true,
        numVars, path2D, steps
      });
      if (p1Res.status !== 'optimal' || p1Res.zVal.c.isPos()) {
        finalStatus = 'infeasible';
      } else {
        for (let i = basis.length - 1; i >= 0; i--) {
          if (vars[basis[i]].type === 'artificial') {
            let pivotCol = -1;
            for (let j = 0; j < vars.length; j++) {
              if (vars[j].type !== 'artificial' && !A[i][j].isZero()) { pivotCol = j; break; }
            }
            if (pivotCol !== -1) {
              const p = A[i][pivotCol];
              for (let j = 0; j < vars.length; j++) A[i][j] = A[i][j].div(p);
              rhs[i] = rhs[i].div(p);
              for (let r = 0; r < A.length; r++) {
                if (r === i) continue;
                const fac = A[r][pivotCol];
                if (fac.isZero()) continue;
                for (let j = 0; j < vars.length; j++) A[r][j] = A[r][j].sub(fac.mul(A[i][j]));
                rhs[r] = rhs[r].sub(fac.mul(rhs[i]));
              }
              basis[i] = pivotCol;
            } else {
              A.splice(i, 1); rhs.splice(i, 1); basis.splice(i, 1);
              notes.push('Removed redundant zero row left by degenerate artificial variable before Phase II.');
            }
          }
        }
        const keepIdx = [];
        const oldToNew = new Map();
        vars.forEach((v, idx) => {
          if (v.type !== 'artificial') { oldToNew.set(idx, keepIdx.length); keepIdx.push(idx); }
        });
        activeVars = keepIdx.map(idx => vars[idx]);
        A = A.map(row => keepIdx.map(idx => row[idx]));
        basis = basis.map(b => oldToNew.get(b));
        const p2Costs = activeVars.map(v => new MVal(v.origCost, F0));
        const p2Res = solvePrimalCore({
          vars: activeVars, A, rhs, basis, costs: p2Costs, sense,
          phaseLabel: 'Phase II',
          useBland: true,
          numVars, path2D, steps
        });
        finalStatus = p2Res.status;
      }
    }
  }

  const values = new Array(numVars).fill(F0);
  let altOptima = false;
  let optimalZ = F0;
  let sensData = null;

  if (finalStatus === 'optimal') {
    for (let i = 0; i < basis.length; i++) {
      if (basis[i] < numVars) values[basis[i]] = rhs[i];
    }
    for (let j = 0; j < numVars; j++) {
      optimalZ = optimalZ.add(new Frac(objCoeffs[j]).mul(values[j]));
    }
    const lastStep = steps[steps.length - 1];
    if (lastStep) {
      const basisSet = new Set(lastStep.basis);
      for (let j = 0; j < lastStep.vars.length; j++) {
        if (!basisSet.has(j) && lastStep.vars[j].type !== 'artificial' && lastStep.zc[j].isZero()) {
          altOptima = true; break;
        }
      }
      if (sense === 'max' && !hasGeOrEq) {
        const B_inv = lastStep.A.map(row => row.slice(numVars, numVars + m));
        const c_full = lastStep.vars.map(v => v.origCost);
        const cB = lastStep.basis.map(b => c_full[b]);
        const shadowPrices = [];
        for (let r = 0; r < m; r++) {
          let sp = F0;
          for (let i = 0; i < m; i++) sp = sp.add(cB[i].mul(B_inv[i][r]));
          shadowPrices.push(sp);
        }
        sensData = {
          m, n: numVars,
          Y: lastStep.A,
          xB: lastStep.rhs,
          zc: lastStep.zc.map(v => v.c),
          basis: lastStep.basis,
          vars: lastStep.vars,
          c_full, cB, B_inv, shadowPrices,
          origB: procCons.map(c => c.rhs)
        };
      }
    }
  }

  return {
    status: finalStatus,
    altOptima,
    optimalZ,
    values,
    notes,
    steps,
    path2D,
    sensData
  };
}
