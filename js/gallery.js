import * as THREE from 'three';

/* =========================================================================
   1. 15 CURATED EXHIBITS (3 TIERS: SOLVER / PRESET / QUOTE) & DRAWER PRESETS
   ========================================================================= */
const EXHIBITS = [
  {
    id: 'simplex',
    kind: 'solver',
    route: '/simplex',
    tag: '01 · /SIMPLEX',
    pill: 'OPEN SOLVER',
    title: 'Standard Simplex',
    subtitle: "Primal Polytope · Bland's Rule",
    description: 'Solves maximization and minimization models with ≤ constraints using Bland\'s anti-cycling rule and exact rational ratios.'
  },
  {
    id: 'quote-euler',
    kind: 'quote',
    tag: '02 · PIONEER · 1744',
    pill: 'READ STORY',
    title: 'Leonhard Euler',
    subtitle: '1744 · Principle of Extremum',
    description: 'Philosophical foundation of optimization: every physical system evolves along a maximum or minimum extremum.',
    quote: '“Nothing takes place in the world whose meaning is not that of some maximum or minimum.”',
    note: 'Euler’s calculus of variations established the mathematical language of constrained optimization centuries before linear programming.',
    ctaLabel: 'Explore Standard Simplex →',
    ctaRoute: '/simplex'
  },
  {
    id: 'preset-production',
    kind: 'preset',
    route: '/simplex?preset=production',
    tag: '03 · CASE STUDY',
    pill: 'LOAD IN SOLVER',
    title: 'Factory Production Mix',
    subtitle: 'Classic Resource Allocation',
    description: 'Maximize Z = 40x₁ + 30x₂ under labor, machine, and demand capacity bounds to locate the exact profit-maximizing vertex.'
  },
  {
    id: 'twophase',
    kind: 'solver',
    route: '/twophase',
    tag: '04 · /TWOPHASE',
    pill: 'OPEN SOLVER',
    title: 'Two-Phase Method',
    subtitle: 'Artificial Elimination · Phase I → II',
    description: 'Eliminates artificial variables in Phase I (driving W → 0), cleans degenerate rows, and optimizes Z in Phase II.'
  },
  {
    id: 'preset-diet',
    kind: 'preset',
    route: '/dual?preset=diet',
    tag: '05 · CASE STUDY',
    pill: 'LOAD IN SOLVER',
    title: 'The Diet Problem',
    subtitle: 'Stigler, 1945 · Min-Cost Nutrition',
    description: 'Minimize Z = 4x₁ + 3x₂ subject to ≥ nutritional thresholds using Dual Simplex pivots from negative slack.'
  },
  {
    id: 'quote-dantzig',
    kind: 'quote',
    tag: '06 · PIONEER · 1947',
    pill: 'READ STORY',
    title: 'George Dantzig',
    subtitle: '1947 · Father of Linear Programming',
    description: 'Invented the Simplex algorithm in 1947, transforming large-scale planning across industry, logistics, and economics.',
    quote: 'Formulated the Simplex algorithm in 1947 for U.S. Air Force planning—years after famously mistaking two unsolved statistics problems on a Berkeley blackboard for homework.',
    note: 'Dantzig proved that moving along polytope edges from vertex to vertex reaches the global optimum without enumerating every corner.',
    ctaLabel: 'Try Standard Simplex →',
    ctaRoute: '/simplex'
  },
  {
    id: 'bigm',
    kind: 'solver',
    route: '/bigm',
    tag: '07 · /BIGM',
    pill: 'OPEN SOLVER',
    title: 'Big-M Method',
    subtitle: 'Exact Symbolic M Arithmetic',
    description: 'Solves mixed-constraint LPs in a single tableau sequence using exact symbolic M penalties with zero rounding drift.'
  },
  {
    id: 'preset-infeasible',
    kind: 'preset',
    route: '/bigm?preset=infeasible',
    tag: '08 · EDGE CASE',
    pill: 'LOAD IN SOLVER',
    title: 'Infeasible Half-Spaces',
    subtitle: 'Empty Feasible Region',
    description: 'Watch Big-M prove infeasibility (∅) when conflicting x₁ + x₂ ≤ 2 and x₁ + x₂ ≥ 5 bounds trap an artificial variable.'
  },
  {
    id: 'preset-unbounded',
    kind: 'preset',
    route: '/simplex?preset=unbounded',
    tag: '09 · EDGE CASE',
    pill: 'LOAD IN SOLVER',
    title: 'Unbounded Polytope',
    subtitle: 'Objective → +∞',
    description: 'Inspect how the minimum ratio test catches an unbounded cone when an entering column has zero positive entries.'
  },
  {
    id: 'dual',
    kind: 'solver',
    route: '/dual',
    tag: '10 · /DUAL',
    pill: 'OPEN SOLVER',
    title: 'Dual Simplex',
    subtitle: 'Dual-Feasible Pivots · Most-Negative x_B',
    description: 'Starts from a dual-feasible tableau and restores primal feasibility via the dual minimum ratio test.'
  },
  {
    id: 'quote-neumann',
    kind: 'quote',
    tag: '11 · PIONEER · 1947',
    pill: 'READ STORY',
    title: 'John von Neumann',
    subtitle: '1947 · LP Duality Theory',
    description: 'Co-established the Strong Duality Theorem connecting primal optimization with dual shadow prices.',
    quote: '“If people do not believe that mathematics is simple, it is only because they do not realize how complicated life is.”',
    note: 'Formalized linear programming duality alongside George Dantzig in 1947, proving every primal maximization pairs with a symmetric dual minimization.',
    ctaLabel: 'Try Dual Simplex →',
    ctaRoute: '/dual'
  },
  {
    id: 'preset-alternate',
    kind: 'preset',
    route: '/simplex?preset=alternate',
    tag: '12 · EDGE CASE',
    pill: 'LOAD IN SOLVER',
    title: 'Alternate Optima Edge',
    subtitle: 'Infinitely Many Optimal Solutions',
    description: 'See an objective line lie flush along a constraint edge where a non-basic variable hits zⱼ - cⱼ = 0 at optimality.'
  },
  {
    id: 'sensitivity',
    kind: 'solver',
    route: '/sensitivity',
    tag: '13 · /SENSITIVITY',
    pill: 'OPEN SOLVER',
    title: 'Sensitivity Analysis',
    subtitle: 'Post-Optimality · Δb, Δc, Δa & B⁻¹',
    description: 'Computes RHS bounds & shadow prices, objective cost ranges, Δa_rk bounds, and variable addition/deletion.'
  },
  {
    id: 'preset-shadow',
    kind: 'preset',
    route: '/sensitivity?preset=shadow',
    tag: '14 · CASE STUDY',
    pill: 'LOAD IN SOLVER',
    title: 'Shadow Prices & Bottlenecks',
    subtitle: 'Marginal Value ∂Z*/∂b_k',
    description: 'Analyze a 4-variable, 3-constraint model with B⁻¹ to compute exact shadow prices and allowable RHS ranges.'
  },
  {
    id: 'quote-kantorovich',
    kind: 'quote',
    tag: '15 · PIONEER · 1939',
    pill: 'READ STORY',
    title: 'Leonid Kantorovich',
    subtitle: '1939 · 1975 Nobel Laureate',
    description: 'Pioneered linear programming in 1939 through industrial resource allocation and resolving multipliers.',
    quote: 'Independently formulated linear programming in 1939 to optimize Soviet plywood production, earning the 1975 Nobel Prize in Economics for optimal resource allocation.',
    note: 'Kantorovich’s “resolving multipliers” were the earliest formulation of modern shadow prices in sensitivity analysis.',
    ctaLabel: 'Open Sensitivity Lab →',
    ctaRoute: '/sensitivity'
  }
];

const QUICK_PRESETS = [
  {
    name: 'Factory Production Mix',
    meta: 'Standard Simplex · MAX Z = 40x₁ + 30x₂',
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
  {
    name: 'The Diet Problem',
    meta: 'Dual Simplex · MIN Z = 4x₁ + 3x₂',
    method: 'dual',
    sense: 'min',
    numVars: 2,
    numCons: 2,
    obj: [4, 3],
    constraints: [
      { coeffs: [2, 1], op: '>=', rhs: 10 },
      { coeffs: [1, 3], op: '>=', rhs: 12 }
    ]
  },
  {
    name: 'Mixed Constraints',
    meta: 'Two-Phase / Big-M · ≥, = and ≤',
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
  {
    name: 'Shadow Prices & Bottlenecks',
    meta: 'Sensitivity · 4 Variables, RHS & Cost Ranges',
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
  }
];

function resolveRoute(routeOrMethod) {
  const raw = String(routeOrMethod || '');
  const [pathPart, queryPart] = raw.split('?');
  const id = pathPart.replace(/^\//, '');
  if (window.location.protocol === 'file:') {
    if (!id) return './index.html';
    return queryPart ? `./solver.html?method=${id}&${queryPart}` : `./solver.html?method=${id}`;
  }
  if (!id) return '/';
  return queryPart ? `/${id}?${queryPart}` : `/${id}`;
}

if (window.location.protocol === 'file:') {
  document.querySelectorAll('.subpage-link').forEach(a => {
    const m = a.dataset.subpage;
    if (m) a.href = `./solver.html?method=${m}`;
  });
  document.querySelectorAll('[data-home-link="true"]').forEach(a => {
    a.href = './index.html';
  });
}

/* =========================================================================
   2. PROCEDURAL CANVAS2D MATH ART (567 x 763) FOR ALL 15 EXHIBITS
   ========================================================================= */
function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let curY = y;
  for (let n = 0; n < words.length; n++) {
    const test = line ? `${line} ${words[n]}` : words[n];
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, curY);
      line = words[n];
      curY += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, curY);
  return curY;
}

function drawExhibitArtwork(canvas, exhibitIndex) {
  const ex = EXHIBITS[exhibitIndex];
  const W = 567;
  const H = 763;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // Deep charcoal mat interior
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#221E29');
  bg.addColorStop(0.55, '#1B1821');
  bg.addColorStop(1, '#15131A');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Tier accent border
  const tierAccent = ex.kind === 'solver' ? '#F3B562' : (ex.kind === 'preset' ? '#B9BAC6' : '#C99B72');
  ctx.strokeStyle = 'rgba(242, 236, 226, 0.16)';
  ctx.lineWidth = 2;
  ctx.strokeRect(24, 24, W - 48, H - 48);

  const px = 64, py = 104, pw = W - 128, ph = 432;
  const ox = px + 36, oy = py + ph - 36;
  const toX = t => ox + t * (pw - 76);
  const toY = t => oy - t * (ph - 76);

  function drawGridAndAxes(showAxes = true) {
    ctx.strokeStyle = 'rgba(242, 236, 226, 0.07)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 8; i++) {
      const gx = px + (pw / 8) * i;
      const gy = py + (ph / 8) * i;
      ctx.beginPath(); ctx.moveTo(gx, py); ctx.lineTo(gx, py + ph); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(px, gy); ctx.lineTo(px + pw, gy); ctx.stroke();
    }
    if (showAxes) {
      ctx.strokeStyle = 'rgba(242, 236, 226, 0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ox, py + 24);
      ctx.lineTo(ox, oy);
      ctx.lineTo(px + pw - 16, oy);
      ctx.stroke();
    }
  }

  switch (ex.id) {
    case 'simplex': {
      drawGridAndAxes(true);
      const poly = [[0, 0], [0.68, 0], [0.56, 0.34], [0.28, 0.64], [0, 0.64]];
      ctx.beginPath();
      poly.forEach(([x, y], i) => i === 0 ? ctx.moveTo(toX(x), toY(y)) : ctx.lineTo(toX(x), toY(y)));
      ctx.closePath();
      ctx.fillStyle = 'rgba(243, 181, 98, 0.16)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(242, 236, 226, 0.68)';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.setLineDash([7, 6]);
      ctx.strokeStyle = 'rgba(184, 137, 62, 0.55)';
      ctx.beginPath(); ctx.moveTo(toX(0), toY(0.92)); ctx.lineTo(toX(0.92), toY(0)); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(toX(0.24), toY(0.98)); ctx.lineTo(toX(0.74), toY(0)); ctx.stroke();
      ctx.setLineDash([]);

      const path = [[0, 0], [0, 0.64], [0.28, 0.64]];
      ctx.strokeStyle = '#F3B562';
      ctx.lineWidth = 4;
      ctx.beginPath();
      path.forEach(([x, y], i) => i === 0 ? ctx.moveTo(toX(x), toY(y)) : ctx.lineTo(toX(x), toY(y)));
      ctx.stroke();
      path.forEach(([x, y], i) => {
        ctx.beginPath();
        ctx.arc(toX(x), toY(y), i === 2 ? 10 : 6, 0, Math.PI * 2);
        ctx.fillStyle = i === 2 ? '#F3B562' : '#F2ECE2';
        ctx.fill();
      });
      break;
    }

    case 'quote-euler': {
      drawGridAndAxes(false);
      // Parabolic extremum curves
      for (let k = -1; k <= 1; k++) {
        ctx.strokeStyle = k === 0 ? '#C99B72' : 'rgba(201, 155, 114, 0.28)';
        ctx.lineWidth = k === 0 ? 3 : 1.5;
        ctx.beginPath();
        for (let s = 0; s <= 40; s++) {
          const u = (s / 40) * 2 - 1;
          const x = px + 44 + (s / 40) * (pw - 88);
          const y = py + 150 - (u * u * 75) + k * 24;
          if (s === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.fillStyle = '#C99B72';
      ctx.beginPath(); ctx.arc(W / 2, py + 150, 7, 0, Math.PI * 2); ctx.fill();

      ctx.fillStyle = '#F2ECE2';
      ctx.font = 'italic 27px "Newsreader", Georgia, serif';
      ctx.textAlign = 'left';
      wrapText(ctx, ex.quote, 64, py + 235, W - 128, 38);
      break;
    }

    case 'preset-production': {
      drawGridAndAxes(true);
      const poly = [[0, 0], [0.72, 0], [0.46, 0.48], [0.16, 0.72], [0, 0.72]];
      ctx.beginPath();
      poly.forEach(([x, y], i) => i === 0 ? ctx.moveTo(toX(x), toY(y)) : ctx.lineTo(toX(x), toY(y)));
      ctx.closePath();
      ctx.fillStyle = 'rgba(154, 155, 167, 0.16)';
      ctx.fill();
      ctx.strokeStyle = '#D2D3DE';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Golden profit contour lines
      ctx.setLineDash([6, 5]);
      for (let c = 0.45; c <= 1.05; c += 0.25) {
        ctx.strokeStyle = c > 0.9 ? '#F3B562' : 'rgba(243, 181, 98, 0.45)';
        ctx.lineWidth = c > 0.9 ? 3 : 1.5;
        ctx.beginPath(); ctx.moveTo(toX(0), toY(c)); ctx.lineTo(toX(c * 0.75), toY(0)); ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.fillStyle = '#F3B562';
      ctx.beginPath(); ctx.arc(toX(0.46), toY(0.48), 9, 0, Math.PI * 2); ctx.fill();
      break;
    }

    case 'twophase': {
      drawGridAndAxes(true);
      const midY = py + ph * 0.48;
      ctx.strokeStyle = 'rgba(242, 236, 226, 0.28)';
      ctx.setLineDash([5, 5]);
      ctx.beginPath(); ctx.moveTo(px + 12, midY); ctx.lineTo(px + pw - 12, midY); ctx.stroke();
      ctx.setLineDash([]);

      ctx.strokeStyle = '#B8893E';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(px + 56, py + 58);
      ctx.lineTo(px + 170, py + 106);
      ctx.lineTo(px + 290, midY - 22);
      ctx.lineTo(px + 370, midY - 22);
      ctx.stroke();
      ctx.fillStyle = '#F3B562';
      ctx.beginPath(); ctx.arc(px + 370, midY - 22, 8, 0, Math.PI * 2); ctx.fill();

      const poly = [[0.25, 0.15], [0.76, 0.15], [0.58, 0.44], [0.35, 0.44]];
      ctx.beginPath();
      poly.forEach(([x, y], i) => i === 0 ? ctx.moveTo(toX(x), toY(y)) : ctx.lineTo(toX(x), toY(y)));
      ctx.closePath();
      ctx.fillStyle = 'rgba(243, 181, 98, 0.16)';
      ctx.fill();
      ctx.strokeStyle = '#F3B562';
      ctx.lineWidth = 3;
      ctx.stroke();
      break;
    }

    case 'preset-diet': {
      drawGridAndAxes(true);
      // Upper-right >= feasible region
      ctx.beginPath();
      ctx.moveTo(toX(0.18), toY(0.95));
      ctx.lineTo(toX(0.28), toY(0.56));
      ctx.lineTo(toX(0.54), toY(0.30));
      ctx.lineTo(toX(0.95), toY(0.18));
      ctx.lineTo(toX(0.95), toY(0.95));
      ctx.closePath();
      ctx.fillStyle = 'rgba(154, 155, 167, 0.18)';
      ctx.fill();

      ctx.strokeStyle = '#D2D3DE';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(toX(0.14), toY(1.0)); ctx.lineTo(toX(0.58), toY(0.0)); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(toX(0.02), toY(0.68)); ctx.lineTo(toX(1.0), toY(0.14)); ctx.stroke();

      ctx.fillStyle = '#F3B562';
      ctx.beginPath(); ctx.arc(toX(0.42), toY(0.43), 9, 0, Math.PI * 2); ctx.fill();
      break;
    }

    case 'quote-dantzig': {
      drawGridAndAxes(false);
      // Glowing wireframe simplex polytope
      const pts = [
        [W / 2, py + 48],
        [W / 2 - 125, py + 150],
        [W / 2 + 125, py + 150],
        [W / 2 - 72, py + 235],
        [W / 2 + 72, py + 235]
      ];
      ctx.strokeStyle = 'rgba(201, 155, 114, 0.55)';
      ctx.lineWidth = 2;
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          ctx.beginPath(); ctx.moveTo(pts[i][0], pts[i][1]); ctx.lineTo(pts[j][0], pts[j][1]); ctx.stroke();
        }
      }
      pts.forEach(([x, y], i) => {
        ctx.beginPath();
        ctx.arc(x, y, i === 0 ? 8 : 5, 0, Math.PI * 2);
        ctx.fillStyle = i === 0 ? '#F3B562' : '#F2ECE2';
        ctx.fill();
      });

      ctx.fillStyle = '#F2ECE2';
      ctx.font = 'italic 22px "Newsreader", Georgia, serif';
      ctx.textAlign = 'left';
      wrapText(ctx, ex.quote, 64, py + 292, W - 128, 32);
      break;
    }

    case 'bigm': {
      drawGridAndAxes(true);
      for (let k = 0; k < 5; k++) {
        ctx.strokeStyle = k === 2 ? '#F3B562' : 'rgba(184, 137, 62, 0.35)';
        ctx.lineWidth = k === 2 ? 3.5 : 1.5;
        ctx.beginPath();
        ctx.moveTo(toX(0.12 + k * 0.12), toY(0.95));
        ctx.lineTo(toX(0.32 + k * 0.12), toY(0.05));
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(242, 236, 226, 0.10)';
      ctx.beginPath(); ctx.arc(toX(0.5), toY(0.5), 108, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#F3B562';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.fillStyle = '#F2ECE2';
      ctx.font = '600 82px "Oswald", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('−M', toX(0.5), toY(0.5));
      ctx.textBaseline = 'alphabetic';
      break;
    }

    case 'preset-infeasible': {
      drawGridAndAxes(true);
      // Lower-left <= 2
      ctx.beginPath();
      ctx.moveTo(toX(0), toY(0)); ctx.lineTo(toX(0.32), toY(0)); ctx.lineTo(toX(0), toY(0.32)); ctx.closePath();
      ctx.fillStyle = 'rgba(154, 155, 167, 0.25)';
      ctx.fill();
      ctx.strokeStyle = '#D2D3DE'; ctx.lineWidth = 2.5; ctx.stroke();

      // Upper-right >= 5
      ctx.beginPath();
      ctx.moveTo(toX(0.95), toY(0.28)); ctx.lineTo(toX(0.28), toY(0.95)); ctx.lineTo(toX(0.95), toY(0.95)); ctx.closePath();
      ctx.fillStyle = 'rgba(243, 181, 98, 0.20)';
      ctx.fill();
      ctx.strokeStyle = '#F3B562'; ctx.lineWidth = 2.5; ctx.stroke();

      // Empty set symbol in void gap
      ctx.fillStyle = '#F2ECE2';
      ctx.font = '500 72px "Newsreader", Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('∅', toX(0.49), toY(0.47));
      break;
    }

    case 'preset-unbounded': {
      drawGridAndAxes(true);
      // Open cone region
      ctx.beginPath();
      ctx.moveTo(toX(0), toY(0));
      ctx.lineTo(toX(0.38), toY(0));
      ctx.lineTo(toX(0.94), toY(0.56));
      ctx.lineTo(toX(0.94), toY(0.94));
      ctx.lineTo(toX(0), toY(0.94));
      ctx.closePath();
      ctx.fillStyle = 'rgba(154, 155, 167, 0.16)';
      ctx.fill();

      ctx.strokeStyle = '#D2D3DE';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(toX(0.38), toY(0)); ctx.lineTo(toX(0.94), toY(0.56)); ctx.stroke();

      // Glowing ray shooting outward
      ctx.strokeStyle = '#F3B562';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(toX(0.24), toY(0.26)); ctx.lineTo(toX(0.88), toY(0.88)); ctx.stroke();
      ctx.fillStyle = '#F3B562';
      ctx.beginPath();
      ctx.moveTo(toX(0.92), toY(0.92));
      ctx.lineTo(toX(0.81), toY(0.89));
      ctx.lineTo(toX(0.89), toY(0.81));
      ctx.closePath();
      ctx.fill();
      break;
    }

    case 'dual': {
      drawGridAndAxes(true);
      ctx.strokeStyle = 'rgba(242, 236, 226, 0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(toX(-0.04), toY(0.75)); ctx.lineTo(toX(0.95), toY(0.12)); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(toX(0.15), toY(0.95)); ctx.lineTo(toX(0.65), toY(-0.04)); ctx.stroke();

      ctx.fillStyle = 'rgba(243, 181, 98, 0.16)';
      ctx.beginPath();
      ctx.moveTo(toX(0.38), toY(0.48));
      ctx.lineTo(toX(0.92), toY(0.14));
      ctx.lineTo(toX(0.92), toY(0.92));
      ctx.lineTo(toX(0.16), toY(0.92));
      ctx.closePath();
      ctx.fill();

      const jumps = [[0.14, 0.16], [0.26, 0.32], [0.38, 0.48]];
      ctx.strokeStyle = '#F3B562';
      ctx.lineWidth = 3.5;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      jumps.forEach(([x, y], i) => i === 0 ? ctx.moveTo(toX(x), toY(y)) : ctx.lineTo(toX(x), toY(y)));
      ctx.stroke();
      ctx.setLineDash([]);
      jumps.forEach(([x, y], i) => {
        ctx.beginPath();
        ctx.arc(toX(x), toY(y), i === 2 ? 10 : 6, 0, Math.PI * 2);
        ctx.fillStyle = i === 2 ? '#F3B562' : 'rgba(242, 236, 226, 0.6)';
        ctx.fill();
      });
      break;
    }

    case 'quote-neumann': {
      drawGridAndAxes(false);
      // Mirrored primal / dual symmetry lines
      const cx = W / 2;
      ctx.strokeStyle = 'rgba(242, 236, 226, 0.25)';
      ctx.setLineDash([6, 5]);
      ctx.beginPath(); ctx.moveTo(cx, py + 24); ctx.lineTo(cx, py + 200); ctx.stroke();
      ctx.setLineDash([]);

      ctx.strokeStyle = '#C99B72';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(cx - 140, py + 44, 115, 130);
      ctx.strokeStyle = '#F3B562';
      ctx.strokeRect(cx + 25, py + 44, 115, 130);
      ctx.fillStyle = '#F2ECE2';
      ctx.font = '500 22px "DM Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('MAX cx', cx - 82, py + 116);
      ctx.fillText('MIN yb', cx + 82, py + 116);

      ctx.fillStyle = '#F2ECE2';
      ctx.font = 'italic 24px "Newsreader", Georgia, serif';
      ctx.textAlign = 'left';
      wrapText(ctx, ex.quote, 64, py + 245, W - 128, 34);
      break;
    }

    case 'preset-alternate': {
      drawGridAndAxes(true);
      const poly = [[0, 0], [0.72, 0], [0.72, 0.18], [0.28, 0.62], [0, 0.62]];
      ctx.beginPath();
      poly.forEach(([x, y], i) => i === 0 ? ctx.moveTo(toX(x), toY(y)) : ctx.lineTo(toX(x), toY(y)));
      ctx.closePath();
      ctx.fillStyle = 'rgba(154, 155, 167, 0.16)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(242, 236, 226, 0.55)';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Highlighted entire optimal edge
      ctx.strokeStyle = '#F3B562';
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(toX(0.28), toY(0.62)); ctx.lineTo(toX(0.72), toY(0.18)); ctx.stroke();
      ctx.fillStyle = '#F3B562';
      ctx.beginPath(); ctx.arc(toX(0.28), toY(0.62), 9, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(toX(0.72), toY(0.18), 9, 0, Math.PI * 2); ctx.fill();
      break;
    }

    case 'sensitivity': {
      drawGridAndAxes(true);
      const basePoly = [[0, 0], [0.62, 0], [0.50, 0.38], [0.22, 0.62], [0, 0.62]];
      const shiftPoly = [[0, 0], [0.78, 0], [0.66, 0.46], [0.34, 0.74], [0, 0.74]];

      ctx.beginPath();
      shiftPoly.forEach(([x, y], i) => i === 0 ? ctx.moveTo(toX(x), toY(y)) : ctx.lineTo(toX(x), toY(y)));
      ctx.closePath();
      ctx.fillStyle = 'rgba(184, 137, 62, 0.14)';
      ctx.fill();
      ctx.setLineDash([6, 5]);
      ctx.strokeStyle = '#B8893E'; ctx.lineWidth = 2; ctx.stroke();
      ctx.setLineDash([]);

      ctx.beginPath();
      basePoly.forEach(([x, y], i) => i === 0 ? ctx.moveTo(toX(x), toY(y)) : ctx.lineTo(toX(x), toY(y)));
      ctx.closePath();
      ctx.fillStyle = 'rgba(243, 181, 98, 0.20)';
      ctx.fill();
      ctx.strokeStyle = '#F2ECE2'; ctx.lineWidth = 2.5; ctx.stroke();

      ctx.strokeStyle = '#F3B562'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(toX(0.50), toY(0.38)); ctx.lineTo(toX(0.66), toY(0.46)); ctx.stroke();
      ctx.fillStyle = '#F3B562';
      ctx.beginPath(); ctx.arc(toX(0.50), toY(0.38), 7, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(toX(0.66), toY(0.46), 9, 0, Math.PI * 2); ctx.fill();
      break;
    }

    case 'preset-shadow': {
      drawGridAndAxes(false);
      // B^-1 matrix grid + shadow-price bars
      const gx = 84, gy = py + 36, gw = W - 168;
      ctx.strokeStyle = 'rgba(242, 236, 226, 0.25)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(gx, gy, gw, 160);
      for (let r = 1; r < 3; r++) {
        ctx.beginPath(); ctx.moveTo(gx, gy + r * 53); ctx.lineTo(gx + gw, gy + r * 53); ctx.stroke();
      }
      for (let c = 1; c < 3; c++) {
        ctx.beginPath(); ctx.moveTo(gx + c * (gw / 3), gy); ctx.lineTo(gx + c * (gw / 3), gy + 160); ctx.stroke();
      }
      ctx.fillStyle = '#B9BAC6';
      ctx.font = '500 24px "DM Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText('B⁻¹  ·  ∂Z*/∂bₖ', gx, gy - 12);

      // Dual-price sensitivity bars
      const bars = [
        ['y₁', 0.25, '#9A9BA7'],
        ['y₂', 0.88, '#F3B562'],
        ['y₃', 0.42, '#D2D3DE']
      ];
      bars.forEach(([lbl, val, col], idx) => {
        const by = gy + 215 + idx * 54;
        ctx.fillStyle = '#F2ECE2';
        ctx.font = '500 22px "DM Mono", monospace';
        ctx.fillText(lbl, gx, by + 22);
        ctx.fillStyle = 'rgba(242, 236, 226, 0.12)';
        ctx.fillRect(gx + 54, by, gw - 54, 28);
        ctx.fillStyle = col;
        ctx.fillRect(gx + 54, by, (gw - 54) * val, 28);
      });
      break;
    }

    case 'quote-kantorovich': {
      drawGridAndAxes(false);
      // Resource-allocation vectors radiating into feasible cone
      const originX = px + 68, originY = py + 210;
      const vecs = [
        [originX + 260, originY - 125, '#C99B72'],
        [originX + 300, originY - 40, '#F3B562'],
        [originX + 185, originY - 160, '#F2ECE2']
      ];
      vecs.forEach(([vx, vy, col]) => {
        ctx.strokeStyle = col;
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(originX, originY); ctx.lineTo(vx, vy); ctx.stroke();
        ctx.fillStyle = col;
        ctx.beginPath(); ctx.arc(vx, vy, 7, 0, Math.PI * 2); ctx.fill();
      });

      ctx.fillStyle = '#F2ECE2';
      ctx.font = 'italic 22px "Newsreader", Georgia, serif';
      ctx.textAlign = 'left';
      wrapText(ctx, ex.quote, 64, py + 275, W - 128, 32);
      break;
    }
  }

  // Editorial bottom caption inside artwork
  ctx.fillStyle = tierAccent;
  ctx.font = '500 18px "DM Mono", monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(ex.tag, 54, H - 148);

  ctx.fillStyle = '#F2ECE2';
  ctx.font = '500 40px "Newsreader", Georgia, serif';
  ctx.fillText(ex.title, 54, H - 96);

  ctx.fillStyle = 'rgba(242, 236, 226, 0.65)';
  ctx.font = 'italic 22px "Newsreader", Georgia, serif';
  ctx.fillText(ex.subtitle, 54, H - 56);
}

/* =========================================================================
   3. PROCEDURAL CORRIDOR & PICTURE-LIGHT TEXTURES
   ========================================================================= */
function makeVerticalGradientTex(stops) {
  const c = document.createElement('canvas');
  c.width = 4; c.height = 512;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  stops.forEach(([pos, col]) => g.addColorStop(pos, col));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 4, 512);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeFloorTex() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(256, 256, 40, 256, 256, 256);
  g.addColorStop(0, '#16141A');
  g.addColorStop(0.75, '#1F1D24');
  g.addColorStop(1, '#18161C');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makePictureLightHaloTex() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 384;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(128, 38, 8, 128, 130, 175);
  g.addColorStop(0, 'rgba(255, 196, 120, 0.95)');
  g.addColorStop(0.32, 'rgba(243, 181, 98, 0.38)');
  g.addColorStop(0.68, 'rgba(184, 137, 62, 0.10)');
  g.addColorStop(1, 'rgba(38, 35, 44, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 384);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makePlacardTexture(ex) {
  const c = document.createElement('canvas');
  c.width = 640; c.height = 260;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 640, 260);

  ctx.fillStyle = ex.kind === 'solver'
    ? 'rgba(243, 181, 98, 0.92)'
    : (ex.kind === 'preset' ? 'rgba(185, 186, 198, 0.92)' : 'rgba(201, 155, 114, 0.92)');
  ctx.font = '500 24px "DM Mono", monospace';
  ctx.fillText(ex.tag, 6, 42);

  ctx.fillStyle = '#F2ECE2';
  ctx.font = '500 50px "Newsreader", Georgia, serif';
  ctx.fillText(ex.title, 6, 112);

  ctx.fillStyle = 'rgba(242, 236, 226, 0.65)';
  ctx.font = 'italic 30px "Newsreader", Georgia, serif';
  ctx.fillText(ex.subtitle, 6, 168);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBentPlaneGeometry(w, h, cols, rr, sign) {
  const geo = new THREE.PlaneGeometry(w, h, cols, 1);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const lx = pos.getX(i);
    const sag = rr - Math.sqrt(Math.max(0, rr * rr - lx * lx));
    pos.setZ(i, sign * sag);
  }
  geo.computeVertexNormals();
  return geo;
}

/* =========================================================================
   4. LIST VIEW, QUOTE MODAL & SAVED MODELS DRAWER
   ========================================================================= */
function openQuoteModal(ex) {
  const modal = document.getElementById('quote-modal');
  if (!modal) return;
  document.getElementById('quote-modal-tag').textContent = ex.tag;
  document.getElementById('quote-modal-title').textContent = ex.title;
  document.getElementById('quote-modal-sub').textContent = ex.subtitle;
  document.getElementById('quote-modal-body').textContent = ex.quote;

  const noteEl = document.getElementById('quote-modal-note');
  if (ex.note) {
    noteEl.textContent = ex.note;
    noteEl.classList.remove('hidden');
  } else {
    noteEl.classList.add('hidden');
  }

  const cta = document.getElementById('quote-modal-cta');
  cta.textContent = ex.ctaLabel || 'Explore Solver →';
  cta.href = resolveRoute(ex.ctaRoute || '/simplex');

  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
}

function closeQuoteModal() {
  const modal = document.getElementById('quote-modal');
  if (!modal) return;
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
}

function renderListCards(artCanvases, filter = 'all') {
  const grid = document.getElementById('list-cards-grid');
  grid.innerHTML = '';
  EXHIBITS.forEach((ex, i) => {
    if (filter !== 'all' && ex.kind !== filter) return;

    const card = document.createElement(ex.kind === 'quote' ? 'button' : 'a');
    if (ex.kind === 'quote') {
      card.type = 'button';
      card.className = `list-card list-card--${ex.kind} text-left`;
      card.addEventListener('click', () => openQuoteModal(ex));
    } else {
      card.className = `list-card list-card--${ex.kind}`;
      card.href = resolveRoute(ex.route);
    }

    const mat = document.createElement('div');
    mat.className = `list-card-mat list-card-mat--${ex.kind}`;
    const thumb = document.createElement('canvas');
    thumb.width = 567; thumb.height = 763;
    thumb.className = 'w-full h-56 object-cover rounded';
    thumb.getContext('2d').drawImage(artCanvases[i], 0, 0);
    mat.appendChild(thumb);

    const tagColor = ex.kind === 'solver' ? 'text-[#F3B562]' : (ex.kind === 'preset' ? 'text-[#B9BAC6]' : 'text-[#C99B72]');
    const ctaText = ex.kind === 'solver' ? 'Open Solver →' : (ex.kind === 'preset' ? 'Load in Solver →' : 'Read Story →');

    const info = document.createElement('div');
    info.className = 'space-y-1.5';
    info.innerHTML = `
      <div class="font-mono-ui text-[11px] tracking-[0.14em] ${tagColor}">${ex.tag}</div>
      <h3 class="font-serif-editorial text-xl font-medium text-[#F2ECE2]">${ex.title}</h3>
      <p class="font-serif-editorial text-xs italic text-[rgba(242,236,226,0.65)]">${ex.subtitle}</p>
      <p class="text-xs text-[rgba(242,236,226,0.60)] leading-relaxed pt-1">${ex.description}</p>
      <div class="pt-2 font-mono-ui text-[11px] uppercase tracking-wider text-[#F2ECE2]">${ctaText}</div>
    `;
    card.appendChild(mat);
    card.appendChild(info);
    grid.appendChild(card);
  });
}

function getSavedModels() {
  try {
    const raw = localStorage.getItem('simplexdeck_saved_models');
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function launchPresetModel(model) {
  try {
    sessionStorage.setItem('simplexdeck_pending_model', JSON.stringify(model));
  } catch {
    // ignore storage errors
  }
  window.location.href = resolveRoute(model.method || 'simplex');
}

function renderDrawer() {
  const presetsWrap = document.getElementById('drawer-presets-list');
  const savedWrap = document.getElementById('drawer-saved-list');
  const badge = document.getElementById('drawer-count');

  const saved = getSavedModels();
  badge.textContent = String(QUICK_PRESETS.length + saved.length);

  presetsWrap.innerHTML = '';
  QUICK_PRESETS.forEach(p => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'w-full text-left rounded-xl bg-[#2A2631] hover:bg-[#3A3544] border border-[rgba(242,236,226,0.15)] hover:border-[#B8893E] p-3.5 transition';
    btn.innerHTML = `
      <div class="font-serif-editorial text-sm font-medium text-[#F2ECE2]">${p.name}</div>
      <div class="font-mono-ui text-[11px] text-[#F3B562] mt-1">${p.meta}</div>
    `;
    btn.addEventListener('click', () => launchPresetModel(p));
    presetsWrap.appendChild(btn);
  });

  savedWrap.innerHTML = '';
  if (!saved.length) {
    savedWrap.innerHTML = `<div class="rounded-xl border border-dashed border-[rgba(242,236,226,0.2)] p-4 text-xs text-[rgba(242,236,226,0.60)] leading-relaxed">
      No saved models yet. Open any solver and click <strong class="text-[#F2ECE2]">Save Model</strong> to bookmark it here.
    </div>`;
    return;
  }

  saved.forEach((m, idx) => {
    const card = document.createElement('div');
    card.className = 'rounded-xl bg-[#2A2631] border border-[rgba(242,236,226,0.15)] p-3.5 flex items-center justify-between gap-2';
    const launchBtn = document.createElement('button');
    launchBtn.type = 'button';
    launchBtn.className = 'text-left flex-1';
    launchBtn.innerHTML = `
      <div class="font-serif-editorial text-sm font-medium text-[#F2ECE2]">${m.name || 'Saved LP Model'}</div>
      <div class="font-mono-ui text-[11px] text-[#F3B562] mt-0.5">${(m.method || 'simplex').toUpperCase()} · ${m.numVars}v × ${m.numCons}c</div>
    `;
    launchBtn.addEventListener('click', () => launchPresetModel(m));

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'px-2 py-1 rounded text-xs text-[rgba(242,236,226,0.55)] hover:text-[#F3B562]';
    delBtn.setAttribute('aria-label', 'Delete saved model');
    delBtn.textContent = '×';
    delBtn.addEventListener('click', () => {
      const next = getSavedModels().filter((_, i) => i !== idx);
      try { localStorage.setItem('simplexdeck_saved_models', JSON.stringify(next)); } catch {}
      renderDrawer();
    });

    card.appendChild(launchBtn);
    card.appendChild(delBtn);
    savedWrap.appendChild(card);
  });
}

/* =========================================================================
   5. THREE.JS 3D CORRIDOR SCENE & INTERACTION
   ========================================================================= */
async function initGallery() {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const smallQuery = window.matchMedia('(max-width: 819px), (orientation: portrait) and (max-width: 1100px), (orientation: landscape) and (max-height: 500px)');

  const canvas = document.getElementById('gl-canvas');
  const veil = document.getElementById('veil');
  const hero = document.getElementById('gallery-hero');
  const cursorPill = document.getElementById('cursor-pill');
  const listSection = document.getElementById('list');
  const toggleHall = document.getElementById('toggle-hall');
  const toggleList = document.getElementById('toggle-list');
  const drawer = document.getElementById('presets-drawer');
  const drawerBackdrop = document.getElementById('drawer-backdrop');
  const openDrawerBtn = document.getElementById('btn-open-drawer');
  const quoteModal = document.getElementById('quote-modal');

  let activeFilter = 'all';

  // Build 15 procedural artwork canvases + textures
  const artCanvases = EXHIBITS.map((_, i) => {
    const c = document.createElement('canvas');
    drawExhibitArtwork(c, i);
    return c;
  });

  renderListCards(artCanvases, activeFilter);
  renderDrawer();

  // Wait for fonts (with 4s failsafe) so placards & artwork look crisp
  await Promise.race([
    document.fonts.ready,
    new Promise(resolve => setTimeout(resolve, 4000))
  ]);
  artCanvases.forEach((c, i) => drawExhibitArtwork(c, i));
  renderListCards(artCanvases, activeFilter);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x26232C);
  scene.fog = new THREE.Fog(0x26232C, 10, 46);

  const camera = new THREE.PerspectiveCamera(
    window.innerWidth >= window.innerHeight ? 56 : 70,
    window.innerWidth / window.innerHeight,
    0.05,
    100
  );
  camera.rotation.order = 'YXZ';

  function updateSize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w >= h ? 56 : 70;
    camera.updateProjectionMatrix();
  }
  updateSize();
  window.addEventListener('resize', updateSize);

  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const artTextures = artCanvases.map(c => {
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = maxAniso;
    return t;
  });

  // Corridor shells
  const outerWallGeo = new THREE.CylinderGeometry(18, 18, 6.2, 160, 1, true);
  const outerWallMat = new THREE.MeshBasicMaterial({
    map: makeVerticalGradientTex([
      [0, '#1C1A21'],
      [0.35, '#2A2730'],
      [0.72, '#25222B'],
      [1, '#18161C']
    ]),
    side: THREE.BackSide
  });
  const outerWall = new THREE.Mesh(outerWallGeo, outerWallMat);
  outerWall.position.y = 3.1;
  scene.add(outerWall);

  const innerWallGeo = new THREE.CylinderGeometry(12.2, 12.2, 6.2, 120, 1, true);
  const innerWallMat = new THREE.MeshBasicMaterial({
    map: makeVerticalGradientTex([
      [0, '#1E1C23'],
      [0.35, '#2E2B35'],
      [0.72, '#2A2730'],
      [1, '#1A181F']
    ]),
    side: THREE.FrontSide
  });
  const innerWall = new THREE.Mesh(innerWallGeo, innerWallMat);
  innerWall.position.y = 3.1;
  scene.add(innerWall);

  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(18, 160),
    new THREE.MeshBasicMaterial({ map: makeFloorTex() })
  );
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);

  const ceiling = new THREE.Mesh(
    new THREE.CircleGeometry(18, 160),
    new THREE.MeshBasicMaterial({ color: 0x211E26, side: THREE.BackSide })
  );
  ceiling.rotation.x = -Math.PI / 2;
  ceiling.position.y = 6.2;
  scene.add(ceiling);

  // Shared exhibit assets & 3-tier frame materials
  const PW = 1.36, PH = 1.83, PY = 1.95;
  const haloTex = makePictureLightHaloTex();
  const outerHaloGeo = createBentPlaneGeometry(1.75 * PW, 1.6 * PH, 32, 17.98, 1);
  const innerHaloGeo = createBentPlaneGeometry(1.75 * PW, 1.6 * PH, 32, 12.22, -1);
  const haloMat = new THREE.MeshBasicMaterial({
    map: haloTex,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  const shadowGeo = new THREE.PlaneGeometry(PW + 0.18, PH + 0.18);
  const shadowMat = new THREE.MeshBasicMaterial({
    color: 0x0E0C12,
    transparent: true,
    opacity: 0.55,
    depthWrite: false
  });
  const frameGeo = new THREE.BoxGeometry(PW + 0.14, PH + 0.14, 0.06);
  const frameMats = {
    solver: new THREE.MeshBasicMaterial({ color: 0xB8893E }),
    preset: new THREE.MeshBasicMaterial({ color: 0x9A9BA7 }),
    quote: new THREE.MeshBasicMaterial({ color: 0x8C6A4E })
  };
  const artGeo = new THREE.PlaneGeometry(PW, PH);
  const placardGeo = new THREE.PlaneGeometry(1.15, 0.47);
  const placardMats = EXHIBITS.map(ex => new THREE.MeshBasicMaterial({
    map: makePlacardTexture(ex),
    transparent: true,
    depthWrite: false
  }));

  const interactiveHits = [];

  function addExhibit(angle, radius, isOuter, exIndex) {
    const ex = EXHIBITS[exIndex];
    const group = new THREE.Group();
    const x = radius * Math.cos(angle);
    const z = -radius * Math.sin(angle);
    group.position.set(x, PY, z);
    if (isOuter) {
      group.lookAt(0, PY, 0);
    } else {
      group.lookAt(x * 2, PY, z * 2);
    }

    const halo = new THREE.Mesh(isOuter ? outerHaloGeo : innerHaloGeo, haloMat);
    halo.position.set(0, 0.12 * PH, 0.005);
    group.add(halo);

    const shadow = new THREE.Mesh(shadowGeo, shadowMat);
    shadow.position.set(0, -0.02, 0.01);
    group.add(shadow);

    const frame = new THREE.Mesh(frameGeo, frameMats[ex.kind] || frameMats.solver);
    frame.position.set(0, 0, 0.045);
    group.add(frame);

    const art = new THREE.Mesh(artGeo, new THREE.MeshBasicMaterial({ map: artTextures[exIndex] }));
    art.position.set(0, 0, 0.077);
    art.userData = { exIndex, angle, isOuter };
    group.add(art);
    interactiveHits.push(art);

    const placard = new THREE.Mesh(placardGeo, placardMats[exIndex]);
    placard.position.set(-PW * 0.5 + 0.57, -PH * 0.5 - 0.31, 0.02);
    group.add(placard);

    scene.add(group);
  }

  // Interleaved 15-exhibit placement:
  // Outer wall (30 slots): s % 15
  for (let s = 0; s < 30; s++) {
    addExhibit((s * 2 * Math.PI) / 30, 17.98, true, s % 15);
  }
  // Inner pillar (20 slots): (k + 7) % 15
  for (let k = 0; k < 20; k++) {
    addExhibit(((k + 0.5) * 2 * Math.PI) / 20, 12.22, false, (k + 7) % 15);
  }

  // Camera state & poses
  const isPortraitMobile = () => smallQuery.matches && window.innerHeight > window.innerWidth;
  function getWalkPose() {
    return isPortraitMobile()
      ? { r: 15.4, yaw: -0.42, y: 1.90, pitch: -0.10 }
      : { r: 15.6, yaw: -0.30, y: 1.92, pitch: -0.12 };
  }

  const D = 0.14;
  let th = isPortraitMobile() ? D + 0.9 * ((2 * Math.PI) / 30) : D;
  let targetTh = th;
  const walk0 = getWalkPose();
  let curR = walk0.r, curYaw = walk0.yaw, curY = walk0.y, curPitch = walk0.pitch;

  let mode = 'walk';
  let focusedItem = null;
  let focusAnim = null;
  let listOpen = false;
  let drawerOpen = false;
  let heroDismissed = false;
  let navigating = false;

  const isQuoteModalOpen = () => quoteModal && quoteModal.classList.contains('open');
  const pointer = new THREE.Vector2(-99, -99);
  const pointerScreen = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  const raycaster = new THREE.Raycaster();
  let hoveredHit = null;

  function applyCamera() {
    camera.position.set(curR * Math.cos(th), curY, -curR * Math.sin(th));
    camera.rotation.y = th - curYaw;
    camera.rotation.x = curPitch;
  }
  applyCamera();

  function shortestAngleDelta(from, to) {
    let d = (to - from) % (2 * Math.PI);
    if (d > Math.PI) d -= 2 * Math.PI;
    if (d < -Math.PI) d += 2 * Math.PI;
    return d;
  }

  function dismissHero() {
    if (!heroDismissed) {
      heroDismissed = true;
      hero.classList.add('faded');
    }
  }

  function startFocusOn(hit) {
    const data = hit.userData;
    focusedItem = data;
    mode = 'focus';
    dismissHero();
    const dstTh = th + shortestAngleDelta(th, data.angle);
    const dstR = data.isOuter ? 18 - 4.26 : 12.2 + 4.26;
    const dstYaw = data.isOuter ? Math.PI / 2 : -Math.PI / 2;
    const dstY = PY - 0.52;
    const dstPitch = 0;

    if (reducedMotion) {
      th = dstTh; targetTh = dstTh;
      curR = dstR; curYaw = dstYaw; curY = dstY; curPitch = dstPitch;
      focusAnim = null;
      return;
    }

    focusAnim = {
      t: 0,
      dur: 0.95,
      sTh: th, eTh: dstTh,
      sR: curR, eR: dstR,
      sYaw: curYaw, eYaw: dstYaw,
      sY: curY, eY: dstY,
      sPitch: curPitch, ePitch: dstPitch
    };
  }

  function exitFocus() {
    if (mode !== 'focus') return;
    mode = 'walk';
    focusedItem = null;
    cursorPill.classList.remove('visible');
    const wp = getWalkPose();
    targetTh = th;
    if (reducedMotion) {
      curR = wp.r; curYaw = wp.yaw; curY = wp.y; curPitch = wp.pitch;
      focusAnim = null;
      return;
    }
    focusAnim = {
      t: 0,
      dur: 0.72,
      sTh: th, eTh: th,
      sR: curR, eR: wp.r,
      sYaw: curYaw, eYaw: wp.yaw,
      sY: curY, eY: wp.y,
      sPitch: curPitch, ePitch: wp.pitch
    };
  }

  function navigateToRoute(route) {
    if (navigating) return;
    navigating = true;
    const targetUrl = resolveRoute(route);
    if (reducedMotion) {
      window.location.href = targetUrl;
      return;
    }
    veil.classList.remove('hidden-veil');
    setTimeout(() => { window.location.href = targetUrl; }, 300);
  }

  function activateFocusedExhibit(item) {
    const ex = EXHIBITS[item.exIndex];
    if (ex.kind === 'quote') {
      openQuoteModal(ex);
    } else {
      navigateToRoute(ex.route);
    }
  }

  // Input listeners
  let dragStart = null;
  let dragged = false;

  canvas.addEventListener('pointerdown', e => {
    if (listOpen || drawerOpen || isQuoteModalOpen()) return;
    dragStart = { x: e.clientX, y: e.clientY, lastX: e.clientX };
    dragged = false;
    canvas.classList.add('dragging');
  });

  window.addEventListener('pointermove', e => {
    pointerScreen.x = e.clientX;
    pointerScreen.y = e.clientY;
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;

    if (!dragStart) return;
    const dxTotal = e.clientX - dragStart.x;
    const dyTotal = e.clientY - dragStart.y;
    if (Math.hypot(dxTotal, dyTotal) > 6) {
      dragged = true;
      if (mode === 'focus') exitFocus();
      dismissHero();
    }
    if (dragged) {
      const stepDx = e.clientX - dragStart.lastX;
      targetTh -= stepDx * 0.0022;
    }
    dragStart.lastX = e.clientX;
  });

  window.addEventListener('pointerup', e => {
    if (!dragStart) return;
    canvas.classList.remove('dragging');
    const wasClick = !dragged;
    dragStart = null;
    if (!wasClick || listOpen || drawerOpen || isQuoteModalOpen()) return;

    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(interactiveHits, false);
    if (hits.length) {
      const hit = hits[0].object;
      if (mode === 'focus' && focusedItem && focusedItem.angle === hit.userData.angle && focusedItem.isOuter === hit.userData.isOuter) {
        activateFocusedExhibit(focusedItem);
      } else {
        startFocusOn(hit);
      }
    } else if (mode === 'focus') {
      exitFocus();
    }
  });

  canvas.addEventListener('wheel', e => {
    if (listOpen || drawerOpen || isQuoteModalOpen()) return;
    e.preventDefault();
    if (mode === 'focus') exitFocus();
    dismissHero();
    targetTh -= e.deltaY * 0.0016;
  }, { passive: false });

  window.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (isQuoteModalOpen()) closeQuoteModal();
      else if (drawerOpen) closeDrawer();
      else if (listOpen) setView('hall');
      else if (mode === 'focus') exitFocus();
      return;
    }
    if (listOpen || drawerOpen || isQuoteModalOpen()) return;
    if (e.key === 'ArrowRight') {
      if (mode === 'focus') exitFocus();
      dismissHero();
      targetTh += 0.22;
    } else if (e.key === 'ArrowLeft') {
      if (mode === 'focus') exitFocus();
      dismissHero();
      targetTh -= 0.22;
    } else if (e.key === 'Enter' && mode === 'focus' && focusedItem) {
      activateFocusedExhibit(focusedItem);
    }
  });

  document.getElementById('walk-prev').addEventListener('click', () => {
    if (mode === 'focus') exitFocus();
    dismissHero();
    targetTh -= 0.26;
  });
  document.getElementById('walk-next').addEventListener('click', () => {
    if (mode === 'focus') exitFocus();
    dismissHero();
    targetTh += 0.26;
  });

  // Filter chips in List View
  document.querySelectorAll('#list-filters .filter-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      activeFilter = chip.dataset.filter || 'all';
      document.querySelectorAll('#list-filters .filter-chip').forEach(c => {
        c.classList.toggle('active', c === chip);
      });
      renderListCards(artCanvases, activeFilter);
    });
  });

  // Quote modal listeners
  document.getElementById('quote-modal-close').addEventListener('click', closeQuoteModal);
  document.getElementById('quote-modal-stay').addEventListener('click', closeQuoteModal);
  quoteModal.addEventListener('click', e => {
    if (e.target === quoteModal) closeQuoteModal();
  });

  // View & Drawer controls
  function setView(next) {
    listOpen = next === 'list';
    listSection.classList.toggle('open', listOpen);
    toggleHall.classList.toggle('active', !listOpen);
    toggleList.classList.toggle('active', listOpen);
    document.getElementById('nav-hall-link').classList.toggle('active', !listOpen);
  }

  toggleHall.addEventListener('click', () => setView('hall'));
  toggleList.addEventListener('click', () => setView('list'));
  document.getElementById('btn-open-list').addEventListener('click', () => setView('list'));
  document.getElementById('btn-back-hall').addEventListener('click', () => setView('hall'));
  document.getElementById('nav-hall-link').addEventListener('click', e => {
    e.preventDefault();
    setView('hall');
  });

  function openDrawer() {
    drawerOpen = true;
    renderDrawer();
    drawer.classList.add('open');
    drawerBackdrop.classList.add('open');
    openDrawerBtn.setAttribute('aria-expanded', 'true');
  }

  function closeDrawer() {
    drawerOpen = false;
    drawer.classList.remove('open');
    drawerBackdrop.classList.remove('open');
    openDrawerBtn.setAttribute('aria-expanded', 'false');
  }

  openDrawerBtn.addEventListener('click', openDrawer);
  document.getElementById('btn-close-drawer').addEventListener('click', closeDrawer);
  drawerBackdrop.addEventListener('click', closeDrawer);

  // Opening curtain lift + forward entrance glide
  veil.classList.add('hidden-veil');
  hero.classList.add('entered');
  let openingStepper = null;
  if (!reducedMotion) {
    const startTh = th - 0.14;
    const endTh = th;
    th = startTh;
    targetTh = endTh;
    let openT = 0;
    const openDur = 1.4;
    openingStepper = dt => {
      if (heroDismissed || mode === 'focus') return false;
      openT += dt;
      const p = Math.min(1, openT / openDur);
      const expo = p === 1 ? 1 : 1 - Math.pow(2, -10 * p);
      th = startTh + (endTh - startTh) * expo;
      targetTh = th;
      return p < 1;
    };
  }

  // Render loop
  let lastTs = performance.now();
  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;

    if (openingStepper) {
      if (!openingStepper(dt)) openingStepper = null;
    } else if (focusAnim) {
      focusAnim.t += dt;
      const p = Math.min(1, focusAnim.t / focusAnim.dur);
      const q4 = 1 - Math.pow(1 - p, 4);
      const q3 = 1 - Math.pow(1 - p, 3);
      const q2 = 1 - Math.pow(1 - p, 2);
      th = focusAnim.sTh + (focusAnim.eTh - focusAnim.sTh) * q4;
      targetTh = th;
      curR = focusAnim.sR + (focusAnim.eR - focusAnim.sR) * q3;
      curY = focusAnim.sY + (focusAnim.eY - focusAnim.sY) * q3;
      curPitch = focusAnim.sPitch + (focusAnim.ePitch - focusAnim.sPitch) * q3;
      curYaw = focusAnim.sYaw + (focusAnim.eYaw - focusAnim.sYaw) * q2;
      if (p >= 1) focusAnim = null;
    } else if (mode === 'walk') {
      const k = reducedMotion ? 1 : 1 - Math.exp(-dt / 0.36);
      th += (targetTh - th) * k;
    }

    applyCamera();

    // Hover & cursor pill update
    if (!listOpen && !drawerOpen && !isQuoteModalOpen()) {
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(interactiveHits, false);
      hoveredHit = hits.length ? hits[0].object : null;
      canvas.classList.toggle('focused', Boolean(hoveredHit) || mode === 'focus');

      if (mode === 'focus' && focusedItem) {
        const ex = EXHIBITS[focusedItem.exIndex];
        cursorPill.textContent = ex.pill;
        const isTouch = 'ontouchstart' in window && pointerScreen.x === window.innerWidth / 2;
        cursorPill.style.left = `${isTouch ? window.innerWidth / 2 : pointerScreen.x}px`;
        cursorPill.style.top = `${isTouch ? window.innerHeight * 0.62 : pointerScreen.y - 26}px`;
        cursorPill.classList.add('visible');
      } else if (hoveredHit) {
        const ex = EXHIBITS[hoveredHit.userData.exIndex];
        cursorPill.textContent = ex.title.toUpperCase();
        cursorPill.style.left = `${pointerScreen.x}px`;
        cursorPill.style.top = `${pointerScreen.y - 26}px`;
        cursorPill.classList.add('visible');
      } else {
        cursorPill.classList.remove('visible');
      }
    } else {
      cursorPill.classList.remove('visible');
    }

    renderer.render(scene, camera);
  }
  requestAnimationFrame(animate);
}

initGallery();
