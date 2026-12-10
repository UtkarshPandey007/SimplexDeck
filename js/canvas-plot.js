/* =========================================================================
   7. 2D FEASIBLE REGION PLOTTER (Dark Charcoal & Candlelit Gold Canvas)
   ========================================================================= */
function clipPolygonHalfPlane(poly, a, b, c) {
  const eps = 1e-9;
  if (!poly.length) return [];
  const out = [];
  for (let i = 0; i < poly.length; i++) {
    const cur = poly[i], nxt = poly[(i + 1) % poly.length];
    const vCur = a * cur.x + b * cur.y - c, vNxt = a * nxt.x + b * nxt.y - c;
    const inCur = vCur <= eps, inNxt = vNxt <= eps;
    if (inCur && inNxt) out.push(nxt);
    else if (inCur && !inNxt) {
      const t = vCur / (vCur - vNxt);
      out.push({ x: cur.x + t * (nxt.x - cur.x), y: cur.y + t * (nxt.y - cur.y) });
    } else if (!inCur && inNxt) {
      const t = vCur / (vCur - vNxt);
      out.push({ x: cur.x + t * (nxt.x - cur.x), y: cur.y + t * (nxt.y - cur.y) });
      out.push(nxt);
    }
  }
  return out;
}

function renderHeroVisual() {
  const canvas = document.getElementById('lp-canvas');
  const overlay = document.getElementById('highdim-overlay');
  const barsEl = document.getElementById('highdim-bars');

  if (state.numVars !== 2) {
    canvas.classList.add('opacity-0');
    overlay.classList.remove('hidden');
    const res = state.result;
    if (res && res.status === 'optimal') {
      const nums = res.values.map(v => Math.max(0, v.toNumber()));
      const maxV = Math.max(1, ...nums);
      barsEl.innerHTML = res.values.map((v, i) => {
        const pct = Math.round((Math.max(0, v.toNumber()) / maxV) * 100);
        return `
          <div class="flex items-center gap-3 text-xs font-mono-math text-[#F2ECE2]">
            <span class="w-8 text-right font-bold text-[#F3B562]">${formatVarName('x', i + 1)}</span>
            <div class="flex-1 h-2.5 rounded-full bg-[rgba(242,236,226,0.12)] overflow-hidden">
              <div class="h-full rounded-full bg-[#F3B562]" style="width:${pct}%"></div>
            </div>
            <span class="w-14 text-left font-bold">${v.toStr(state.numFormat)}</span>
          </div>`;
      }).join('');
    } else {
      barsEl.innerHTML = '<div class="font-serif-editorial text-xs text-[rgba(242,236,226,0.65)]">Solve the model to view optimal variable distribution.</div>';
    }
    return;
  }

  canvas.classList.remove('opacity-0');
  overlay.classList.add('hidden');

  const rect = canvas.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  const w = Math.max(260, rect.width);
  const h = Math.max(200, rect.height);
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, w, h);

  let maxCoord = 10;
  const cons = state.constraints.map(con => ({
    coeffs: con.coeffs.map(v => parseFloat(v) || 0),
    op: con.op,
    rhs: parseFloat(con.rhs) || 0
  }));
  if (state.result) {
    cons.forEach(con => {
      const a = con.coeffs[0], b = con.coeffs[1], r = con.rhs;
      if (Math.abs(a) > 1e-9 && r / a > 0 && r / a < 1e4) maxCoord = Math.max(maxCoord, r / a * 1.25);
      if (Math.abs(b) > 1e-9 && r / b > 0 && r / b < 1e4) maxCoord = Math.max(maxCoord, r / b * 1.25);
    });
  }
  if (state.result && state.result.path2D) {
    state.result.path2D.forEach(p => { maxCoord = Math.max(maxCoord, p.x * 1.25, p.y * 1.25); });
  }
  const mag = Math.pow(10, Math.floor(Math.log10(maxCoord)));
  maxCoord = Math.ceil(maxCoord / (mag / 2)) * (mag / 2);

  const padL = 38, padB = 26, padT = 14, padR = 18;
  const plotW = w - padL - padR, plotH = h - padT - padB;
  const toX = x => padL + (x / maxCoord) * plotW;
  const toY = y => padT + plotH - (y / maxCoord) * plotH;

  // Warm cream gridlines on charcoal
  ctx.strokeStyle = 'rgba(242, 236, 226, 0.16)';
  ctx.lineWidth = 1;
  ctx.font = '10px "DM Mono", monospace';
  ctx.fillStyle = 'rgba(242, 236, 226, 0.70)';
  for (let i = 0; i <= 4; i++) {
    const val = (maxCoord / 4) * i;
    const x = toX(val), y = toY(val);
    ctx.beginPath(); ctx.moveTo(x, padT); ctx.lineTo(x, padT + plotH); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(padL + plotW, y); ctx.stroke();
    ctx.textAlign = 'center'; ctx.fillText(Number(val.toFixed(1)).toString(), x, padT + plotH + 14);
    ctx.textAlign = 'right'; ctx.fillText(Number(val.toFixed(1)).toString(), padL - 6, y + 3);
  }

  if (!state.result) {
    ctx.strokeStyle = 'rgba(242, 236, 226, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(padL, padT); ctx.lineTo(padL, padT + plotH); ctx.lineTo(padL + plotW, padT + plotH);
    ctx.stroke();
    ctx.fillStyle = 'rgba(242, 236, 226, 0.72)';
    ctx.font = '500 12px "Newsreader", serif';
    ctx.textAlign = 'center';
    ctx.fillText('Enter constraints below and click Solve Model', padL + plotW / 2, padT + plotH / 2);
    return;
  }

  let poly = [
    { x: 0, y: 0 }, { x: maxCoord * 1.5, y: 0 },
    { x: maxCoord * 1.5, y: maxCoord * 1.5 }, { x: 0, y: maxCoord * 1.5 }
  ];
  cons.forEach(con => {
    const a = con.coeffs[0], b = con.coeffs[1], r = con.rhs;
    if (con.op === '<=') poly = clipPolygonHalfPlane(poly, a, b, r);
    else if (con.op === '>=') poly = clipPolygonHalfPlane(poly, -a, -b, -r);
    else {
      poly = clipPolygonHalfPlane(poly, a, b, r + 1e-4);
      poly = clipPolygonHalfPlane(poly, -a, -b, -r + 1e-4);
    }
  });

  ctx.save();
  ctx.beginPath(); ctx.rect(padL, padT, plotW, plotH); ctx.clip();

  if (poly.length >= 2) {
    ctx.beginPath();
    ctx.moveTo(toX(poly[0].x), toY(poly[0].y));
    for (let i = 1; i < poly.length; i++) ctx.lineTo(toX(poly[i].x), toY(poly[i].y));
    ctx.closePath();
    ctx.fillStyle = 'rgba(243, 181, 98, 0.18)';
    ctx.fill();
    ctx.strokeStyle = '#F3B562';
    ctx.lineWidth = 1.8;
    ctx.stroke();
  }

  cons.forEach(con => {
    const a = con.coeffs[0], b = con.coeffs[1], r = con.rhs, M = maxCoord * 1.2;
    const pts = [];
    if (Math.abs(b) > 1e-9) { pts.push({ x: 0, y: r / b }); pts.push({ x: M, y: (r - a * M) / b }); }
    else if (Math.abs(a) > 1e-9) { pts.push({ x: r / a, y: 0 }); pts.push({ x: r / a, y: M }); }
    if (pts.length === 2) {
      ctx.beginPath();
      ctx.moveTo(toX(pts[0].x), toY(pts[0].y));
      ctx.lineTo(toX(pts[1].x), toY(pts[1].y));
      ctx.strokeStyle = 'rgba(184, 137, 62, 0.55)';
      ctx.lineWidth = 1.2;
      ctx.setLineDash([4, 3]);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  });

  if (state.result && state.result.path2D.length) {
    const path = state.result.path2D;
    if (path.length > 1) {
      ctx.beginPath();
      ctx.moveTo(toX(path[0].x), toY(path[0].y));
      for (let i = 1; i < path.length; i++) ctx.lineTo(toX(path[i].x), toY(path[i].y));
      ctx.strokeStyle = '#F2ECE2';
      ctx.lineWidth = 2.6;
      ctx.stroke();
    }
    path.forEach((p, idx) => {
      const isLastOpt = idx === path.length - 1 && state.result.status === 'optimal';
      if (isLastOpt) {
        ctx.beginPath();
        ctx.arc(toX(p.x), toY(p.y), 11, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(243, 181, 98, 0.28)';
        ctx.fill();
      }
      ctx.beginPath();
      ctx.arc(toX(p.x), toY(p.y), isLastOpt ? 6 : 3.5, 0, Math.PI * 2);
      ctx.fillStyle = isLastOpt ? '#F3B562' : '#F2ECE2';
      ctx.fill();
      ctx.strokeStyle = isLastOpt ? '#1F1D24' : '#26232C';
      ctx.lineWidth = 2;
      ctx.stroke();
    });
  }
  ctx.restore();

  ctx.strokeStyle = 'rgba(242, 236, 226, 0.55)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(padL, padT); ctx.lineTo(padL, padT + plotH); ctx.lineTo(padL + plotW, padT + plotH);
  ctx.stroke();
}
