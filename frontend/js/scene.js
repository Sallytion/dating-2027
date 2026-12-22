// Orbit hero: a slowly turning constellation of interest points.
// Blue links, with a few points in red that pulse like a heartbeat.
// window.orbit.pulse(n) makes it react when someone answers.
(() => {
  const host = document.getElementById('scene');
  const tags = ['Superheroes', 'Chaat', 'Mountains', 'Arijit Singh', 'Night owl', 'Board games', 'Biryani', 'Road trips'];
  tags.forEach((t, i) => {
    const e = document.createElement('span');
    e.className = 'tagfloat';
    e.textContent = t;
    e.style.left = (6 + ((i * 37) % 76)) + '%';
    e.style.top = (8 + ((i * 29) % 78)) + '%';
    e.style.animationDelay = (i * 0.8) + 's';
    host.appendChild(e);
  });
  window.orbit = { pulse() {} };
  if (!window.THREE) return;
  const T = window.THREE;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const r = new T.WebGLRenderer({ antialias: true, alpha: true });
  r.setPixelRatio(Math.min(devicePixelRatio, 2));
  host.prepend(r.domElement);
  const scene = new T.Scene();
  const cam = new T.PerspectiveCamera(45, 1, 0.1, 100);
  cam.position.z = 9;
  const grp = new T.Group();
  scene.add(grp);

  // points on a loose shell
  const N = 150, pts = [];
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < N; i++) {
    const u = rnd() * 2 - 1, th = rnd() * Math.PI * 2, rad = 2.6 + rnd() * 1.2;
    pts.push(new T.Vector3(Math.sqrt(1 - u * u) * Math.cos(th) * rad, u * rad * 0.8, Math.sqrt(1 - u * u) * Math.sin(th) * rad));
  }
  grp.add(new T.Points(new T.BufferGeometry().setFromPoints(pts), new T.PointsMaterial({ color: 0xf2f1ed, size: 0.055 })));
  const lp = [];
  for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) if (pts[i].distanceTo(pts[j]) < 1.0) lp.push(pts[i], pts[j]);
  const lines = new T.LineSegments(new T.BufferGeometry().setFromPoints(lp), new T.LineBasicMaterial({ color: 0x4d6bff, transparent: true, opacity: 0.32 }));
  grp.add(lines);

  // a handful of red "heart" nodes, used sparingly
  const love = [];
  for (let i = 0; i < 5; i++) {
    const m = new T.Mesh(new T.SphereGeometry(0.07, 12, 8), new T.MeshBasicMaterial({ color: 0xff4d5e }));
    m.position.copy(pts[(i * 29 + 3) % N]);
    grp.add(m); love.push(m);
  }
  const core = new T.Mesh(new T.IcosahedronGeometry(0.55, 1), new T.MeshBasicMaterial({ color: 0x4d6bff, wireframe: true }));
  grp.add(core);

  let boost = 0;
  window.orbit.pulse = (n = 1) => { boost = 1; lines.material.opacity = Math.min(0.75, 0.32 + n * 0.04); };
  const size = () => { const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; r.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); };
  const ro = new ResizeObserver(size); ro.observe(host); size();
  let mx = 0, my = 0;
  addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; });
  let running = false;
  const tick = (t) => {
    grp.rotation.y += 0.0018 + boost * 0.02;
    boost *= 0.94;
    grp.rotation.x += (my * 0.4 - grp.rotation.x) * 0.04;
    grp.position.x += (mx * 0.6 - grp.position.x) * 0.04;
    core.rotation.y -= 0.01;
    core.scale.setScalar(1 + boost * 0.4);
    const beat = 1 + Math.max(0, Math.sin(t * 0.004)) ** 8 * 0.9;
    love.forEach((m, i) => m.scale.setScalar(i % 2 ? beat : 2 - beat * 0.5));
    r.render(scene, cam);
    if (running) requestAnimationFrame(tick);
  };
  const start = () => { if (reduce.matches) { running = false; r.render(scene, cam); return; } if (!running) { running = true; requestAnimationFrame(tick); } };
  reduce.addEventListener('change', start);
  start();
  if (reduce.matches) tick(0);
})();
