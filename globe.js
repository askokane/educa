(function () {
  'use strict';

  const canvas = document.getElementById('globe');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  canvas.style.cursor = 'grab';

  let W, H, R, cx, cy;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width  = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    R  = Math.min(W, H) * 0.44;
    cx = W / 2; cy = H / 2;
  }
  window.addEventListener('resize', resize);

  // ── Members ───────────────────────────────────────────────────────
  const MEMBERS = [
    { city: 'Lagos',        country: 'Nigeria',   name: 'Maya Okonkwo',    role: 'Product',        lat:  6.45, lon:   3.39, off: 1,    tz: 'WAT · UTC+1'    },
    { city: 'Mexico City',  country: 'Mexico',    name: 'Daniel Reyes',    role: 'Engineering',    lat: 19.43, lon: -99.13, off: -6,   tz: 'CST · UTC−6'    },
    { city: 'Belgrade',     country: 'Serbia',    name: 'Aria Petrov',     role: 'Community',      lat: 44.80, lon:  20.46, off: 2,    tz: 'CEST · UTC+2'   },
    { city: 'Stockholm',    country: 'Sweden',    name: 'Jonas Lindqvist', role: 'Design',         lat: 59.33, lon:  18.07, off: 2,    tz: 'CEST · UTC+2'   },
    { city: 'Bangalore',    country: 'India',     name: 'Priya Nair',      role: 'Partnerships',   lat: 12.97, lon:  77.59, off: 5.5,  tz: 'IST · UTC+5:30' },
    { city: 'Buenos Aires', country: 'Argentina', name: 'Tomás Alvarez',   role: 'Growth',         lat:-34.60, lon: -58.38, off: -3,   tz: 'ART · UTC−3'    },
    { city: 'Singapore',    country: 'Singapore', name: 'Wei Chen',        role: 'Platform',       lat:  1.35, lon: 103.82, off: 8,    tz: 'SGT · UTC+8'    },
    { city: 'Cairo',        country: 'Egypt',     name: 'Fatima Al-Sayed', role: 'Operations',     lat: 30.04, lon:  31.24, off: 3,    tz: 'EEST · UTC+3'   },
    { city: 'Kraków',       country: 'Poland',    name: 'Lena Kowalski',   role: 'Student Pgms',   lat: 50.06, lon:  19.94, off: 2,    tz: 'CEST · UTC+2'   },
  ];

  const EDGES = [[0,2],[0,7],[0,1],[2,3],[2,7],[2,8],[3,8],[1,5],[4,6],[4,7],[5,1],[6,4],[3,4]];
  const CITY_VECS = MEMBERS.map(m => toVec(m.lat, m.lon));

  // ── 3D math ───────────────────────────────────────────────────────
  function toVec(lat, lon) {
    const a = lat*Math.PI/180, b = lon*Math.PI/180;
    return [Math.cos(a)*Math.cos(b), Math.sin(a), Math.cos(a)*Math.sin(b)];
  }

  let rotY = 0.28, rotX = -0.18;

  function rot(v) {
    const cy2 = Math.cos(rotY), sy = Math.sin(rotY);
    const x   = v[0]*cy2 + v[2]*sy, z = -v[0]*sy + v[2]*cy2, y = v[1];
    const cx2 = Math.cos(rotX), sx = Math.sin(rotX);
    return [x, y*cx2 - z*sx, y*sx + z*cx2];
  }

  function slerp(a, b, t) {
    let d = a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
    d = Math.max(-1, Math.min(1, d));
    const o = Math.acos(d), so = Math.sin(o);
    if (so < 1e-5) return a;
    const k0 = Math.sin((1-t)*o)/so, k1 = Math.sin(t*o)/so;
    return [a[0]*k0+b[0]*k1, a[1]*k0+b[1]*k1, a[2]*k0+b[2]*k1];
  }

  // ── Land mask (offscreen canvas from Natural Earth TopoJSON) ──────
  const MASK_W = 1080, MASK_H = 540;
  const maskCanvas = document.createElement('canvas');
  maskCanvas.width = MASK_W; maskCanvas.height = MASK_H;
  const mCtx = maskCanvas.getContext('2d');
  let maskData = null;   // Uint8ClampedArray once ready
  const DOTS   = [];     // filled once mask is ready

  function buildMask(land) {
    mCtx.fillStyle = '#000';
    mCtx.fillRect(0, 0, MASK_W, MASK_H);
    mCtx.fillStyle = '#fff';

    // topojson.feature returns a FeatureCollection for land-110m
    const features = land.type === 'FeatureCollection' ? land.features : [land];
    for (const feature of features) {
      const { type, coordinates } = feature.geometry;
      const polys = type === 'Polygon' ? [coordinates] : coordinates;
      for (const polygon of polys) {
        for (const ring of polygon) {
          mCtx.beginPath();
          for (const [lon, lat] of ring) {
            mCtx.lineTo((lon + 180) / 360 * MASK_W, (90 - lat) / 180 * MASK_H);
          }
          mCtx.closePath();
          mCtx.fill();
        }
      }
    }

    maskData = mCtx.getImageData(0, 0, MASK_W, MASK_H).data;
  }

  function isLand(lon, lat) {
    if (!maskData) return false;
    const x = Math.min(MASK_W-1, Math.max(0, Math.round((lon + 180) / 360 * MASK_W)));
    const y = Math.min(MASK_H-1, Math.max(0, Math.round((90 - lat)  / 180 * MASK_H)));
    return maskData[(y * MASK_W + x) * 4] > 128;
  }

  function generateDots() {
    const gold = Math.PI * (3 - Math.sqrt(5)), N = 18000;
    for (let i = 0; i < N; i++) {
      const yy = 1 - (i / (N-1)) * 2;
      const r  = Math.sqrt(1 - yy*yy), t = gold * i;
      const x  = Math.cos(t)*r, z = Math.sin(t)*r;
      const lat = Math.asin(Math.max(-1, Math.min(1, yy))) * 180/Math.PI;
      const lon = Math.atan2(z, x) * 180/Math.PI;
      if (isLand(lon, lat)) DOTS.push([x, yy, z]);
    }
  }

  fetch('https://cdn.jsdelivr.net/npm/world-atlas@2/land-110m.json')
    .then(r => r.json())
    .then(topo => {
      const land = topojson.feature(topo, topo.objects.land);
      buildMask(land);
      generateDots();
    })
    .catch(() => {});

  // ── Dragging ──────────────────────────────────────────────────────
  let dragging = false, lastX = 0, lastY = 0, velY = 0;
  const AUTO = 0.0013;

  canvas.addEventListener('pointerdown', e => {
    dragging = true; velY = 0;
    lastX = e.clientX; lastY = e.clientY;
    canvas.style.cursor = 'grabbing';
    try { canvas.setPointerCapture(e.pointerId); } catch(_) {}
  });
  canvas.addEventListener('pointermove', e => {
    if (!dragging) return;
    const dx = e.clientX - lastX, dy = e.clientY - lastY;
    velY  = -dx * 0.0007;          // negated: east should be right
    rotY -= dx * 0.006;            // negated to match screen mirror fix
    rotX  = Math.max(-1.2, Math.min(1.2, rotX + dy * 0.006));
    lastX = e.clientX; lastY = e.clientY;
  });
  window.addEventListener('pointerup', () => { dragging = false; canvas.style.cursor = 'grab'; });

  // ── Readout panel ─────────────────────────────────────────────────
  let activeIdx = 0, clock = Date.now();
  const $ = id => document.getElementById(id);

  function fmtTime(off) {
    const utc   = clock + new Date(clock).getTimezoneOffset() * 60000;
    const local = new Date(utc + off * 3600000);
    return String(local.getHours()).padStart(2,'0') + ':' + String(local.getMinutes()).padStart(2,'0');
  }

  function updatePanel() {
    const m = MEMBERS[activeIdx];
    if (!$('panel-city')) return;
    $('panel-city').textContent    = m.city;
    $('panel-country').textContent = m.country;
    $('panel-name').textContent    = m.name;
    $('panel-role').textContent    = m.role;
    $('panel-lat').textContent     = Math.abs(m.lat).toFixed(2) + '° ' + (m.lat >= 0 ? 'N' : 'S');
    $('panel-lon').textContent     = Math.abs(m.lon).toFixed(2) + '° ' + (m.lon >= 0 ? 'E' : 'W');
    $('panel-time').textContent    = fmtTime(m.off);
    $('panel-tz').textContent      = m.tz;
  }
  setInterval(() => { clock = Date.now(); updatePanel(); }, 1000);

  // ── Draw loop ─────────────────────────────────────────────────────
  function draw() {
    if (canvas.clientWidth !== W || canvas.clientHeight !== H) resize();
    if (!dragging) { rotY += AUTO + velY; velY *= 0.96; }

    ctx.clearRect(0, 0, W, H);

    // Atmosphere glow
    const glow = ctx.createRadialGradient(cx, cy, R*0.1, cx, cy, R*1.36);
    glow.addColorStop(0,    'rgba(228,226,222,0.07)');
    glow.addColorStop(0.55, 'rgba(228,226,222,0.02)');
    glow.addColorStop(1,    'rgba(228,226,222,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(cx, cy, R*1.36, 0, Math.PI*2); ctx.fill();

    // Globe rim
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI*2);
    ctx.strokeStyle = 'rgba(228,226,222,0.1)'; ctx.lineWidth = 1; ctx.stroke();

    // Land dots
    for (const d of DOTS) {
      const p   = rot(d);
      const sx  = cx - p[0]*R, sy = cy - p[1]*R;
      const front = p[2] > 0;
      const a   = front ? 0.28 + p[2]*0.55 : 0.04 + (p[2]+1)*0.04;
      ctx.beginPath(); ctx.arc(sx, sy, front ? 1.3 : 0.85, 0, Math.PI*2);
      ctx.fillStyle = `rgba(228,226,222,${a.toFixed(3)})`; ctx.fill();
    }

    // Projected city positions
    const projs = CITY_VECS.map(v => { const p = rot(v); return { x: cx - p[0]*R, y: cy - p[1]*R, z: p[2] }; });

    // Connection arcs
    ctx.lineWidth = 1;
    for (const [ai, bi] of EDGES) {
      const A = CITY_VECS[ai], B = CITY_VECS[bi];
      const steps = 30; let prev = null;
      for (let s = 0; s <= steps; s++) {
        const v  = slerp(A, B, s/steps), p = rot(v);
        const sx = cx - p[0]*R, sy = cy - p[1]*R;
        if (prev && (prev.z > 0 || p[2] > 0)) {
          const a = Math.max(0, (prev.z+p[2])/2) * 0.28 + 0.03;
          ctx.beginPath(); ctx.moveTo(prev.x, prev.y); ctx.lineTo(sx, sy);
          ctx.strokeStyle = `rgba(228,226,222,${a.toFixed(3)})`; ctx.stroke();
        }
        prev = { x: sx, y: sy, z: p[2] };
      }
    }

    // Frontmost member
    let best = -2, bi = activeIdx;
    projs.forEach((p, i) => { if (p.z > best) { best = p.z; bi = i; } });
    if (bi !== activeIdx) { activeIdx = bi; updatePanel(); }

    // Member markers
    const now = performance.now();
    projs.forEach((p, i) => {
      const { x: sx, y: sy, z } = p;
      if (z <= 0 && i !== activeIdx) {
        ctx.beginPath(); ctx.arc(sx, sy, 2, 0, Math.PI*2);
        ctx.fillStyle = 'rgba(228,226,222,0.1)'; ctx.fill();
        return;
      }
      if (i === activeIdx) {
        const pulse = (Math.sin(now / 420) + 1) / 2;
        ctx.strokeStyle = 'rgba(228,226,222,0.18)'; ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(sx, cy-R-8); ctx.lineTo(sx, cy+R+8);
        ctx.moveTo(cx-R-8, sy); ctx.lineTo(cx+R+8, sy);
        ctx.stroke();
        const ag = ctx.createRadialGradient(sx, sy, 0, sx, sy, 28);
        ag.addColorStop(0, 'rgba(228,226,222,0.28)'); ag.addColorStop(1, 'rgba(228,226,222,0)');
        ctx.fillStyle = ag; ctx.beginPath(); ctx.arc(sx, sy, 28, 0, Math.PI*2); ctx.fill();
        ctx.beginPath(); ctx.arc(sx, sy, 9+pulse*9, 0, Math.PI*2);
        ctx.strokeStyle = `rgba(228,226,222,${(0.55-pulse*0.45).toFixed(3)})`;
        ctx.lineWidth = 1.5; ctx.stroke();
        ctx.beginPath(); ctx.arc(sx, sy, 5, 0, Math.PI*2);
        ctx.fillStyle = '#e4e2de'; ctx.fill();
      } else {
        ctx.beginPath(); ctx.arc(sx, sy, 3.5, 0, Math.PI*2);
        ctx.fillStyle = 'rgba(228,226,222,0.88)'; ctx.fill();
        ctx.beginPath(); ctx.arc(sx, sy, 6.5, 0, Math.PI*2);
        ctx.strokeStyle = 'rgba(228,226,222,0.32)'; ctx.lineWidth = 1; ctx.stroke();
      }
    });

    requestAnimationFrame(draw);
  }

  resize();
  updatePanel();
  draw();
})();
