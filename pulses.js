
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const canvas = document.getElementById('pulses');
  const ctx = canvas.getContext('2d');
  let nodes, pulses;

  function build() {
    canvas.width = innerWidth;
    canvas.height = innerHeight;
    nodes = new Map();
    const node = (x, y) => {
      const k = x + ',' + y;
      if (!nodes.has(k)) nodes.set(k, { x, y, next: [] });
      return nodes.get(k);
    };
    const edges = [[28,66,0,50],[0,50,0,16],[0,16,28,0],[28,0,56,16],[56,16,56,50],[56,50,28,66],[28,66,28,100],[0,84,28,68],[28,68,56,84]];
    const snap = y => (y === 68 ? 66 : y);
    for (let x = 0; x < innerWidth; x += 56)
      for (let y = 0; y < innerHeight; y += 100)
        for (const [a, b, c, d] of edges) {
          const p = node(x + a, y + snap(b)), q = node(x + c, y + snap(d));
          p.next.push(q);
          q.next.push(p);
        }
    const all = [...nodes.values()];
    const count = Math.min(18, Math.round(innerWidth / 80));
    pulses = Array.from({ length: count }, () => {
      const from = all[Math.floor(Math.random() * all.length)];
      return { from, to: from.next[0], t: 0, trail: [] };
    });
  }

  let last = 0;
  function frame(now) {
    const dt = Math.min(now - last, 50);
    last = now;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.lineWidth = 2;
    for (const p of pulses) {
      p.t += dt * 0.004;
      if (p.t >= 1) {
        const choices = p.to.next.filter(n => n !== p.from);
        const next = choices[Math.floor(Math.random() * choices.length)] || p.from;
        p.from = p.to;
        p.to = next;
        p.t = 0;
      }
      p.trail.push([p.from.x + (p.to.x - p.from.x) * p.t, p.from.y + (p.to.y - p.from.y) * p.t]);
      if (p.trail.length > 22) p.trail.shift();
      for (let i = 1; i < p.trail.length; i++) {
        ctx.strokeStyle = `rgba(94,234,212,${i / p.trail.length * 0.45})`;
        ctx.beginPath();
        ctx.moveTo(...p.trail[i - 1]);
        ctx.lineTo(...p.trail[i]);
        ctx.stroke();
      }
    }
    requestAnimationFrame(frame);
  }

  addEventListener('resize', build);
  build();
  requestAnimationFrame(frame);
})();
