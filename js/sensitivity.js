/* =========================================================================
   3. SENSITIVITY ANALYSIS COMPUTATIONS (RHS, Cost, Δa_rk, Add/Delete Var)
   ========================================================================= */
function computeRhsRanges(sd) {
  const out = [];
  for (let k = 0; k < sd.m; k++) {
    let lb = -Infinity, ub = Infinity;
    for (let i = 0; i < sd.m; i++) {
      const beta = sd.B_inv[i][k];
      if (beta.isPos()) {
        const bound = sd.xB[i].neg().div(beta);
        if (lb === -Infinity || bound.cmp(lb) > 0) lb = bound;
      } else if (beta.isNeg()) {
        const bound = sd.xB[i].neg().div(beta);
        if (ub === Infinity || bound.cmp(ub) < 0) ub = bound;
      }
    }
    out.push({
      idx: k + 1,
      orig: sd.origB[k],
      shadow: sd.shadowPrices[k],
      lb, ub,
      minB: lb === -Infinity ? -Infinity : sd.origB[k].add(lb),
      maxB: ub === Infinity ? Infinity : sd.origB[k].add(ub)
    });
  }
  return out;
}

function computeCostRanges(sd) {
  const out = [];
  for (let k = 0; k < sd.n + sd.m; k++) {
    const row = sd.basis.indexOf(k);
    let lb = -Infinity, ub = Infinity;
    let kind = 'Non-basic';
    if (row === -1) {
      ub = sd.zc[k];
    } else {
      kind = 'Basic';
      for (let j = 0; j < sd.n + sd.m; j++) {
        if (j === k) continue;
        const ykj = sd.Y[row][j];
        if (ykj.isPos()) {
          const bound = sd.zc[j].neg().div(ykj);
          if (lb === -Infinity || bound.cmp(lb) > 0) lb = bound;
        } else if (ykj.isNeg()) {
          const bound = sd.zc[j].neg().div(ykj);
          if (ub === Infinity || bound.cmp(ub) < 0) ub = bound;
        }
      }
    }
    out.push({
      name: sd.vars[k].name,
      kind,
      orig: sd.c_full[k],
      lb, ub,
      minC: lb === -Infinity ? -Infinity : sd.c_full[k].add(lb),
      maxC: ub === Infinity ? Infinity : sd.c_full[k].add(ub)
    });
  }
  return out;
}

function computeArkRange(sd, rIdx, kIdx) {
  const p = sd.basis.indexOf(kIdx);
  const spR = sd.shadowPrices[rIdx];
  if (p === -1) {
    let lb = -Infinity, ub = Infinity;
    if (spR.isPos()) lb = sd.zc[kIdx].neg().div(spR);
    else if (spR.isNeg()) ub = sd.zc[kIdx].neg().div(spR);
    return { isBasic: false, lb, ub };
  } else {
    const beta_pr = sd.B_inv[p][rIdx];
    let lb_f = -Infinity, ub_f = Infinity;
    if (beta_pr.isPos()) lb_f = FM1.div(beta_pr);
    else if (beta_pr.isNeg()) ub_f = FM1.div(beta_pr);

    for (let i = 0; i < sd.m; i++) {
      if (i === p) continue;
      const Qi = beta_pr.mul(sd.xB[i]).sub(sd.B_inv[i][rIdx].mul(sd.xB[p]));
      if (Qi.isPos()) {
        const b = sd.xB[i].neg().div(Qi);
        if (lb_f === -Infinity || b.cmp(lb_f) > 0) lb_f = b;
      } else if (Qi.isNeg()) {
        const b = sd.xB[i].neg().div(Qi);
        if (ub_f === Infinity || b.cmp(ub_f) < 0) ub_f = b;
      }
    }

    let lb_o = -Infinity, ub_o = Infinity;
    const basisSet = new Set(sd.basis);
    for (let j = 0; j < sd.n + sd.m; j++) {
      if (basisSet.has(j)) continue;
      const Qo = sd.zc[j].mul(beta_pr).sub(sd.Y[p][j].mul(spR));
      if (Qo.isPos()) {
        const b = sd.zc[j].neg().div(Qo);
        if (lb_o === -Infinity || b.cmp(lb_o) > 0) lb_o = b;
      } else if (Qo.isNeg()) {
        const b = sd.zc[j].neg().div(Qo);
        if (ub_o === Infinity || b.cmp(ub_o) < 0) ub_o = b;
      }
    }
    const lb_both = (lb_f === -Infinity) ? lb_o : (lb_o === -Infinity ? lb_f : (lb_f.cmp(lb_o) >= 0 ? lb_f : lb_o));
    const ub_both = (ub_f === Infinity) ? ub_o : (ub_o === Infinity ? ub_f : (ub_f.cmp(ub_o) <= 0 ? ub_f : ub_o));
    return { isBasic: true, lb_f, ub_f, lb_o, ub_o, lb_both, ub_both };
  }
}

function runAddVariable(sd, aNewArr, cNewVal) {
  const aNew = aNewArr.map(v => new Frac(v));
  const cNew = new Frac(cNewVal);
  const yNew = [];
  for (let i = 0; i < sd.m; i++) {
    let sum = F0;
    for (let k = 0; k < sd.m; k++) sum = sum.add(sd.B_inv[i][k].mul(aNew[k]));
    yNew.push(sum);
  }
  let zNew = F0;
  for (let i = 0; i < sd.m; i++) zNew = zNew.add(sd.cB[i].mul(yNew[i]));
  const zcNew = zNew.sub(cNew);
  if (!zcNew.isNeg()) {
    return { staysOptimal: true, yNew, zcNew };
  }

  const augVars = sd.vars.map(v => ({ ...v }));
  augVars.push({ name: 'x_new', type: 'decision', origCost: cNew });
  const augA = sd.Y.map((row, i) => [...row, yNew[i]]);
  const augRhs = sd.xB.slice();
  const augBasis = sd.basis.slice();
  const augCosts = augVars.map(v => new MVal(v.origCost, F0));
  const steps = [];
  const res = solvePrimalCore({
    vars: augVars, A: augA, rhs: augRhs, basis: augBasis, costs: augCosts,
    sense: 'max', phaseLabel: 'Re-opt', useBland: false, numVars: sd.n + 1, path2D: null, steps
  });
  const vals = new Array(sd.n + 1).fill(F0);
  if (res.status === 'optimal') {
    for (let i = 0; i < augBasis.length; i++) {
      if (augBasis[i] < sd.n) vals[augBasis[i]] = augRhs[i];
      else if (augBasis[i] === augVars.length - 1) vals[sd.n] = augRhs[i];
    }
  }
  return { staysOptimal: false, yNew, zcNew, status: res.status, newZ: res.zVal.c, vals };
}

function runDeleteVariable(sd, qIdx) {
  const pq = sd.basis.indexOf(qIdx);
  if (pq === -1) return { nonBasic: true };

  const delVars = sd.vars.map(v => ({ ...v }));
  const delA = sd.Y.map(r => r.slice());
  const delRhs = sd.xB.slice();
  const delBasis = sd.basis.slice();
  const delCosts = delVars.map((v, idx) => idx === qIdx ? new MVal(F0, FM1) : new MVal(v.origCost, F0));
  const steps = [];
  const res = solvePrimalCore({
    vars: delVars, A: delA, rhs: delRhs, basis: delBasis, costs: delCosts,
    sense: 'max', phaseLabel: 'Delete (-M)', useBland: false, numVars: sd.n, path2D: null, steps
  });
  const stillIn = delBasis.indexOf(qIdx);
  if (res.status !== 'optimal' || (stillIn !== -1 && delRhs[stillIn].isPos())) {
    return { nonBasic: false, infeasible: true };
  }
  const vals = new Array(sd.n).fill(F0);
  for (let i = 0; i < delBasis.length; i++) {
    if (delBasis[i] < sd.n && delBasis[i] !== qIdx) vals[delBasis[i]] = delRhs[i];
  }
  let newZ = F0;
  for (let j = 0; j < sd.n; j++) newZ = newZ.add(sd.c_full[j].mul(vals[j]));
  return { nonBasic: false, infeasible: false, newZ, vals };
}
