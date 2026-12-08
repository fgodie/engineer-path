'use client';

import { useEffect, useRef } from 'react';

/*
 * Live network scene for the cyberpunk covers.
 * hero:  a perspective grid floor, a labelled topology and packets that travel
 *        hop by hop (requests in the action colour, replies in the sign colour),
 *        with ARP-style broadcast rings from the access switch.
 * cover: the grid floor and drifting data dust only, for lesson and section covers.
 * Drawn on one canvas outside React's render cycle; pauses off-screen and in
 * background tabs; draws a single still frame when reduced motion is requested.
 */

type Track = 'network' | 'system';
type Node = { id: string; x: number; y: number; label: string; kind: 'host' | 'switch' | 'router' | 'cloud' | 'server' };
type Packet = { route: number[]; seg: number; t: number; reply: boolean; speed: number; trail: { x: number; y: number }[] };

const layouts: Record<Track, { nodes: Node[]; edges: [string, string][]; routes: string[][]; pulse: string }> = {
  network: {
    nodes: [
      { id: 'pc', x: .5, y: .7, label: 'PC 10.1.20.15', kind: 'host' },
      { id: 'cam', x: .56, y: .4, label: 'CAM · PoE', kind: 'host' },
      { id: 'sw', x: .61, y: .55, label: 'SW-ACCESS', kind: 'switch' },
      { id: 'r1', x: .7, y: .34, label: 'R1 · GW .1', kind: 'router' },
      { id: 'fw', x: .78, y: .54, label: 'FW · NAT', kind: 'router' },
      { id: 'isp', x: .79, y: .2, label: 'ISP · AS64500', kind: 'cloud' },
      { id: 'dns', x: .95, y: .46, label: 'DNS :53', kind: 'server' },
      { id: 'web', x: .9, y: .7, label: 'WEB :443', kind: 'server' },
    ],
    edges: [['pc', 'sw'], ['cam', 'sw'], ['sw', 'r1'], ['r1', 'fw'], ['fw', 'isp'], ['isp', 'dns'], ['isp', 'web']],
    routes: [['pc', 'sw', 'r1', 'fw', 'isp', 'dns'], ['pc', 'sw', 'r1', 'fw', 'isp', 'web'], ['cam', 'sw', 'r1']],
    pulse: 'sw',
  },
  system: {
    nodes: [
      { id: 'client', x: .5, y: .7, label: 'CLIENT', kind: 'host' },
      { id: 'lb', x: .61, y: .52, label: 'LB :443', kind: 'switch' },
      { id: 'metrics', x: .6, y: .26, label: 'METRICS', kind: 'server' },
      { id: 'web1', x: .71, y: .33, label: 'WEB-1', kind: 'server' },
      { id: 'web2', x: .73, y: .66, label: 'WEB-2', kind: 'server' },
      { id: 'app', x: .83, y: .47, label: 'APP · API', kind: 'router' },
      { id: 'dc', x: .78, y: .18, label: 'DC · DNS', kind: 'cloud' },
      { id: 'db', x: .94, y: .6, label: 'DB :5432', kind: 'server' },
    ],
    edges: [['client', 'lb'], ['lb', 'web1'], ['lb', 'web2'], ['web1', 'app'], ['web2', 'app'], ['app', 'db'], ['app', 'dc'], ['web1', 'metrics']],
    routes: [['client', 'lb', 'web1', 'app', 'db'], ['client', 'lb', 'web2', 'app', 'db'], ['app', 'dc'], ['web1', 'metrics']],
    pulse: 'lb',
  },
};

const palette: Record<Track, { tube: string; sign: string }> = {
  network: { tube: '46,230,255', sign: '255,61,154' },
  system: { tube: '255,61,154', sign: '46,230,255' },
};

export function PacketField({ track, variant = 'hero' }: { track: Track; variant?: 'hero' | 'cover' }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const { tube, sign } = palette[track];
    const layout = layouts[track];
    let W = 0, H = 0, dpr = 1, compact = false;
    let raf = 0, last = 0, clock = 0, visible = true, spawnIn = 0, pulseIn = 1.2;
    let mx = 0, my = 0, px = 0, py = 0;
    const packets: Packet[] = [];
    const pulses: number[] = [];
    const flashes = new Map<number, number>();
    const dust = Array.from({ length: variant === 'hero' ? 34 : 22 }, () => ({ x: Math.random(), y: Math.random(), v: .01 + Math.random() * .025, r: .6 + Math.random() * 1.3 }));
    const index = (id: string) => layout.nodes.findIndex(n => n.id === id);
    const routes = layout.routes.map(r => r.map(index));
    const pulseNode = index(layout.pulse);

    function resize() {
      const rect = canvas!.getBoundingClientRect();
      W = rect.width; H = rect.height;
      compact = W / Math.max(H, 1) < .95 || W < 700;
      dpr = Math.min(window.devicePixelRatio || 1, compact ? 1.5 : 2);
      canvas!.width = Math.round(W * dpr); canvas!.height = Math.round(H * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    const pos = (n: Node, depth = 1) => ({ x: n.x * W + px * 14 * depth, y: n.y * H + py * 10 * depth });

    function spawn(seedT?: number) {
      const route = routes[Math.floor(Math.random() * routes.length)];
      const reply = Math.random() < .38;
      const path = reply ? [...route].reverse() : route;
      packets.push({ route: path, seg: seedT ? Math.floor(seedT * (path.length - 1)) : 0, t: seedT ? (seedT * (path.length - 1)) % 1 : 0, reply, speed: 1.4 + Math.random() * .9, trail: [] });
    }

    function floor() {
      const horizon = H * (variant === 'hero' && !compact ? .58 : compact ? .74 : .62);
      const vx = W * (variant === 'hero' && !compact ? .72 : .6);
      const fade = ctx!.createLinearGradient(0, 0, W, 0);
      const leftFade = variant === 'hero' && !compact ? .38 : 0;
      fade.addColorStop(0, `rgba(${tube},${leftFade ? 0 : .5})`);
      fade.addColorStop(Math.max(leftFade, .001), `rgba(${tube},${leftFade ? .05 : .5})`);
      fade.addColorStop(.75, `rgba(${tube},.55)`);
      fade.addColorStop(1, `rgba(${tube},.4)`);
      const glow = ctx!.createLinearGradient(0, horizon - 40, 0, horizon + 30);
      glow.addColorStop(0, `rgba(${sign},0)`); glow.addColorStop(.6, `rgba(${sign},.16)`); glow.addColorStop(1, `rgba(${sign},0)`);
      ctx!.fillStyle = glow; ctx!.fillRect(0, horizon - 40, W, 70);
      ctx!.lineWidth = 1;
      const span = W * 1.6;
      for (let i = -16; i <= 16; i++) {
        const bx = vx + (i / 16) * span + px * 20;
        ctx!.strokeStyle = fade; ctx!.globalAlpha = compact ? .28 : .55;
        ctx!.beginPath(); ctx!.moveTo(vx + px * 4, horizon); ctx!.lineTo(bx, H + 4); ctx!.stroke();
      }
      const rows = 14, speed = reduce.matches ? 0 : clock * .22;
      for (let k = 0; k < rows; k++) {
        const p = ((k + speed) % rows) / rows;
        const y = horizon + (H - horizon) * Math.pow(p, 2.3);
        ctx!.globalAlpha = Math.min(1, p * 1.6) * (compact ? .35 : .7);
        ctx!.strokeStyle = fade;
        ctx!.beginPath(); ctx!.moveTo(0, y); ctx!.lineTo(W, y); ctx!.stroke();
      }
      ctx!.globalAlpha = 1;
    }

    function drawDust(dt: number) {
      for (const d of dust) {
        if (!reduce.matches) { d.y -= d.v * dt; if (d.y < -.02) { d.y = 1.02; d.x = Math.random(); } }
        const a = .25 + .5 * (1 - d.y);
        ctx!.fillStyle = `rgba(${d.r > 1.4 ? sign : tube},${a * (variant === 'hero' ? .55 : .4)})`;
        ctx!.fillRect(d.x * W + px * 6, d.y * H + py * 4, d.r, d.r * 2.4);
      }
    }

    function nodeShape(n: Node, x: number, y: number, flash: number) {
      const s = n.kind === 'cloud' ? 15 : n.kind === 'router' ? 13 : 11;
      ctx!.save();
      ctx!.translate(x, y);
      ctx!.shadowColor = `rgba(${tube},.9)`; ctx!.shadowBlur = 10 + flash * 18;
      ctx!.strokeStyle = `rgba(${tube},${.75 + flash * .25})`; ctx!.lineWidth = 1.5;
      ctx!.fillStyle = `rgba(7,6,15,.85)`;
      ctx!.beginPath();
      if (n.kind === 'router' || n.kind === 'cloud') {
        for (let i = 0; i < 6; i++) { const a = Math.PI / 3 * i + Math.PI / 6; ctx!.lineTo(Math.cos(a) * s, Math.sin(a) * s); }
        ctx!.closePath();
      } else {
        const c = 4;
        ctx!.moveTo(-s, -s); ctx!.lineTo(s - c, -s); ctx!.lineTo(s, -s + c); ctx!.lineTo(s, s); ctx!.lineTo(-s + c, s); ctx!.lineTo(-s, s - c); ctx!.closePath();
      }
      ctx!.fill(); ctx!.stroke();
      ctx!.shadowBlur = 0;
      ctx!.fillStyle = `rgba(${flash > .05 ? sign : tube},${.6 + flash * .4})`;
      ctx!.fillRect(-2.5, -2.5, 5, 5);
      ctx!.restore();
      ctx!.font = '500 10.5px ui-monospace, "SF Mono", Menlo, monospace';
      ctx!.fillStyle = `rgba(236,234,255,${.62 + flash * .38})`;
      // Labels near the right edge (and under the sign) sit on the left of the node.
      const left = n.x > .86 || (n.x > .74 && n.y < .3);
      ctx!.textAlign = left ? 'right' : 'left';
      ctx!.fillText(n.label, left ? x - s - 7 : x + s + 7, y + 4);
      ctx!.textAlign = 'left';
    }

    function topology(dt: number) {
      const nodes = layout.nodes;
      ctx!.lineWidth = 1;
      for (const [a, b] of layout.edges) {
        const p = pos(nodes[index(a)]), q = pos(nodes[index(b)]);
        ctx!.strokeStyle = `rgba(${tube},.42)`;
        ctx!.setLineDash([3, 4]);
        ctx!.beginPath(); ctx!.moveTo(p.x, p.y); ctx!.lineTo(q.x, q.y); ctx!.stroke();
      }
      ctx!.setLineDash([]);
      // broadcast rings from the access switch / load balancer
      const c = pos(nodes[pulseNode]);
      for (let i = pulses.length - 1; i >= 0; i--) {
        if (!reduce.matches) pulses[i] += dt;
        const age = pulses[i];
        if (age > 2.2) { pulses.splice(i, 1); continue; }
        ctx!.strokeStyle = `rgba(${sign},${.55 * (1 - age / 2.2)})`;
        ctx!.lineWidth = 1.4;
        ctx!.beginPath(); ctx!.arc(c.x, c.y, 14 + age * 70, 0, Math.PI * 2); ctx!.stroke();
      }
      // packets
      for (let i = packets.length - 1; i >= 0; i--) {
        const k = packets[i];
        if (!reduce.matches) k.t += dt * k.speed;
        while (k.t >= 1) {
          k.t -= 1; k.seg += 1;
          flashes.set(k.route[k.seg], 1);
          if (k.seg >= k.route.length - 1) { packets.splice(i, 1); break; }
        }
        if (k.seg >= k.route.length - 1) continue;
        const a = pos(nodes[k.route[k.seg]]), b = pos(nodes[k.route[k.seg + 1]]);
        const e = k.t < .5 ? 2 * k.t * k.t : 1 - Math.pow(-2 * k.t + 2, 2) / 2;
        const x = a.x + (b.x - a.x) * e, y = a.y + (b.y - a.y) * e;
        k.trail.push({ x, y }); if (k.trail.length > 14) k.trail.shift();
        const col = k.reply ? sign : tube;
        for (let j = 1; j < k.trail.length; j++) {
          ctx!.strokeStyle = `rgba(${col},${(j / k.trail.length) * .8})`;
          ctx!.lineWidth = 2.2 * (j / k.trail.length);
          ctx!.beginPath(); ctx!.moveTo(k.trail[j - 1].x, k.trail[j - 1].y); ctx!.lineTo(k.trail[j].x, k.trail[j].y); ctx!.stroke();
        }
        ctx!.shadowColor = `rgba(${col},1)`; ctx!.shadowBlur = 14;
        ctx!.fillStyle = '#fff';
        ctx!.beginPath(); ctx!.arc(x, y, 2.6, 0, Math.PI * 2); ctx!.fill();
        ctx!.shadowBlur = 0;
      }
      nodes.forEach((n, i) => {
        const f = flashes.get(i) ?? 0;
        if (f > 0 && !reduce.matches) flashes.set(i, Math.max(0, f - dt * 2.4));
        const p = pos(n);
        nodeShape(n, p.x, p.y, f);
      });
    }

    function frame(now: number) {
      const dt = last ? Math.min((now - last) / 1000, .05) : 0;
      last = now; clock += dt;
      px += (mx - px) * Math.min(1, dt * 3); py += (my - py) * Math.min(1, dt * 3);
      ctx!.clearRect(0, 0, W, H);
      floor();
      drawDust(dt);
      if (variant === 'hero' && !compact) {
        spawnIn -= dt; pulseIn -= dt;
        if (spawnIn <= 0) { spawn(); spawnIn = .32 + Math.random() * .32; }
        if (pulseIn <= 0) { pulses.push(0); pulseIn = 3.4; }
        topology(dt);
      }
      if (visible && !reduce.matches) raf = requestAnimationFrame(frame);
    }

    function still() {
      cancelAnimationFrame(raf); last = 0;
      if (variant === 'hero') { packets.length = 0; for (let i = 0; i < 6; i++) spawn((i + .5) / 6); pulses.length = 0; pulses.push(.6); }
      frame(performance.now());
    }

    function start() {
      cancelAnimationFrame(raf); last = 0;
      if (reduce.matches) { still(); return; }
      raf = requestAnimationFrame(frame);
    }

    resize();
    if (variant === 'hero') for (let i = 0; i < 4; i++) spawn(Math.random());
    start();

    const ro = new ResizeObserver(() => { resize(); if (reduce.matches || !visible) still(); });
    ro.observe(canvas);
    const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting && !document.hidden; if (visible) start(); else cancelAnimationFrame(raf); });
    io.observe(canvas);
    const onVisibility = () => { visible = !document.hidden; if (visible) start(); else cancelAnimationFrame(raf); };
    document.addEventListener('visibilitychange', onVisibility);
    const host = canvas.parentElement;
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || !host) return;
      const r = host.getBoundingClientRect();
      mx = ((event.clientX - r.left) / r.width - .5) * 2; my = ((event.clientY - r.top) / r.height - .5) * 2;
    };
    const onLeave = () => { mx = 0; my = 0; };
    host?.addEventListener('pointermove', onMove);
    host?.addEventListener('pointerleave', onLeave);
    const onReduce = () => start();
    reduce.addEventListener('change', onReduce);
    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      host?.removeEventListener('pointermove', onMove); host?.removeEventListener('pointerleave', onLeave);
      reduce.removeEventListener('change', onReduce);
    };
  }, [track, variant]);

  return <canvas ref={ref} className={`packet-field packet-field-${variant}`} aria-hidden="true" />;
}
