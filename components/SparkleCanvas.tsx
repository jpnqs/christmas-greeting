"use client";

import { useEffect, useRef } from "react";

type Flake = { x: number; y: number; r: number; vy: number; sway: number; phase: number };
type Spark = {
  x: number; y: number; vx: number; vy: number;
  life: number; max: number; size: number; sprite: HTMLCanvasElement; rot: number;
};

const COLORS = ["#ffd700", "#fff4b0", "#ff4d6d", "#4ade80", "#ffffff", "#7dd3fc", "#f9a8d4"];
const MAX_SPARKS = 350;
const MAX_FLAKES = 450;
const SPRITE = 64;

export function burst(x: number, y: number, amount = 50) {
  window.dispatchEvent(new CustomEvent("sparkle-burst", { detail: { x, y, amount } }));
}

// Pre-render each glowing star / dot once, so the frame loop only does cheap drawImage calls
// instead of shadowBlur (which is very expensive per draw).
function makeSprite(color: string, star: boolean) {
  const c = document.createElement("canvas");
  c.width = c.height = SPRITE;
  const g = c.getContext("2d")!;
  const m = SPRITE / 2;
  const glow = g.createRadialGradient(m, m, 0, m, m, m);
  glow.addColorStop(0, color);
  glow.addColorStop(0.25, color + "99");
  glow.addColorStop(1, color + "00");
  g.fillStyle = glow;
  g.fillRect(0, 0, SPRITE, SPRITE);
  g.fillStyle = "#fff";
  g.beginPath();
  if (star) {
    for (let i = 0; i < 8; i++) {
      const rad = i % 2 === 0 ? m * 0.9 : m * 0.22;
      const a = (i * Math.PI) / 4;
      g.lineTo(m + Math.cos(a) * rad, m + Math.sin(a) * rad);
    }
    g.closePath();
  } else {
    g.arc(m, m, m * 0.18, 0, Math.PI * 2);
  }
  g.fill();
  return c;
}

export default function SparkleCanvas({ snowLevel }: { snowLevel: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const snowRef = useRef(snowLevel);
  snowRef.current = snowLevel;

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const stars = COLORS.map((c) => makeSprite(c, true));
    const dots = COLORS.map((c) => makeSprite(c, false));
    let w = 0, h = 0, dpr = 1;
    const flakes: Flake[] = [];
    const sparks: Spark[] = [];

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    };
    resize();
    window.addEventListener("resize", resize);

    const newFlake = (top = false): Flake => ({
      x: Math.random() * w,
      y: top ? -10 : Math.random() * h,
      r: 1 + Math.random() * 3.2,
      vy: 0.4 + Math.random() * 1.2,
      sway: 0.3 + Math.random() * 1.2,
      phase: Math.random() * Math.PI * 2,
    });

    const addSpark = (x: number, y: number, speed: number, star: boolean) => {
      if (sparks.length >= MAX_SPARKS) sparks.shift();
      const a = Math.random() * Math.PI * 2;
      const s = Math.random() * speed;
      const max = 40 + Math.random() * 50;
      const ci = (Math.random() * COLORS.length) | 0;
      sparks.push({
        x, y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s - (star ? 2 : 0.5),
        life: max, max,
        size: star ? 10 + Math.random() * 14 : 6 + Math.random() * 6,
        sprite: star ? stars[ci] : dots[ci],
        rot: Math.random() * Math.PI,
      });
    };

    let lastMove = 0;
    const onMove = (e: PointerEvent) => {
      if (reduced) return;
      const now = performance.now();
      if (now - lastMove < 16) return; // at most one sparkle per frame
      lastMove = now;
      addSpark(e.clientX, e.clientY, 1.4, Math.random() < 0.4);
    };
    const onClick = (e: MouseEvent) => {
      for (let i = 0; i < 30; i++) addSpark(e.clientX, e.clientY, 6, Math.random() < 0.6);
    };
    const onBurst = (e: Event) => {
      const { x, y, amount } = (e as CustomEvent).detail;
      for (let i = 0; i < Math.min(amount, 120); i++) addSpark(x, y, 9, Math.random() < 0.7);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("click", onClick);
    window.addEventListener("sparkle-burst", onBurst);

    let raf = 0;
    let t = 0;
    let prev = performance.now();
    const loop = (now: number) => {
      // frame-rate independent speed (works the same on 60/120/144 Hz screens)
      const dt = Math.min((now - prev) / 16.67, 3);
      prev = now;
      t += dt;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      // snow: all flakes in a single path, one fill call
      const target = Math.min(Math.round((w / 12) * snowRef.current), MAX_FLAKES);
      while (flakes.length < target) flakes.push(newFlake(flakes.length > 20));
      if (flakes.length > target) flakes.length = target;
      const speed = (0.6 + snowRef.current * 0.4) * dt;
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      for (const f of flakes) {
        f.y += f.vy * speed;
        f.x += Math.sin(t * 0.01 + f.phase) * f.sway * 0.5 * dt;
        if (f.y > h + 10) Object.assign(f, newFlake(true));
        ctx.moveTo(f.x + f.r, f.y);
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      }
      ctx.fill();

      // sparkles: pre-rendered sprites
      if (sparks.length) {
        ctx.globalCompositeOperation = "lighter";
        let alive = 0;
        for (let i = 0; i < sparks.length; i++) {
          const s = sparks[i];
          s.life -= dt;
          if (s.life <= 0) continue;
          s.vy += 0.08 * dt;
          s.vx *= 0.98;
          s.x += s.vx * dt;
          s.y += s.vy * dt;
          s.rot += 0.08 * dt;
          const k = s.life / s.max;
          const size = s.size * (0.5 + k * 0.5);
          const c = Math.cos(s.rot) * dpr, sn = Math.sin(s.rot) * dpr;
          ctx.globalAlpha = k;
          ctx.setTransform(c, sn, -sn, c, s.x * dpr, s.y * dpr);
          ctx.drawImage(s.sprite, -size, -size, size * 2, size * 2);
          sparks[alive++] = s;
        }
        sparks.length = alive;
        ctx.globalCompositeOperation = "source-over";
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("click", onClick);
      window.removeEventListener("sparkle-burst", onBurst);
    };
  }, []);

  return <canvas ref={canvasRef} className="fx-canvas" aria-hidden />;
}
