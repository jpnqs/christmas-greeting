"use client";

import { useEffect, useRef } from "react";

type Flake = { x: number; y: number; r: number; vy: number; sway: number; phase: number };
type Spark = {
  x: number; y: number; vx: number; vy: number;
  life: number; max: number; size: number; color: string; star: boolean; rot: number;
};

const COLORS = ["#ffd700", "#fff4b0", "#ff4d6d", "#4ade80", "#ffffff", "#7dd3fc", "#f9a8d4"];

export function burst(x: number, y: number, amount = 50) {
  window.dispatchEvent(new CustomEvent("sparkle-burst", { detail: { x, y, amount } }));
}

export default function SparkleCanvas({ snowLevel }: { snowLevel: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const snowRef = useRef(snowLevel);
  snowRef.current = snowLevel;

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0, dpr = 1;
    const flakes: Flake[] = [];
    const sparks: Spark[] = [];

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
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
      const a = Math.random() * Math.PI * 2;
      const s = Math.random() * speed;
      const max = 40 + Math.random() * 50;
      sparks.push({
        x, y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s - (star ? 2 : 0.5),
        life: max, max,
        size: star ? 4 + Math.random() * 7 : 1.5 + Math.random() * 2.5,
        color: COLORS[(Math.random() * COLORS.length) | 0],
        star,
        rot: Math.random() * Math.PI,
      });
    };

    const onMove = (e: PointerEvent) => {
      if (reduced) return;
      for (let i = 0; i < 2; i++) addSpark(e.clientX, e.clientY, 1.4, Math.random() < 0.35);
    };
    const onClick = (e: MouseEvent) => {
      for (let i = 0; i < 30; i++) addSpark(e.clientX, e.clientY, 6, Math.random() < 0.6);
    };
    const onBurst = (e: Event) => {
      const { x, y, amount } = (e as CustomEvent).detail;
      for (let i = 0; i < amount; i++) addSpark(x, y, 9, Math.random() < 0.7);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("click", onClick);
    window.addEventListener("sparkle-burst", onBurst);

    const drawStar = (x: number, y: number, r: number, rot: number) => {
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const rad = i % 2 === 0 ? r : r * 0.32;
        const a = rot + (i * Math.PI) / 4;
        ctx.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad);
      }
      ctx.closePath();
      ctx.fill();
    };

    let raf = 0;
    let t = 0;
    const loop = () => {
      t += 1;
      ctx.clearRect(0, 0, w, h);

      // snow
      const target = Math.round((w / 12) * snowRef.current);
      while (flakes.length < target) flakes.push(newFlake(flakes.length > 20));
      if (flakes.length > target) flakes.length = target;
      ctx.fillStyle = "rgba(255,255,255,0.9)";
      for (const f of flakes) {
        const speed = 0.6 + snowRef.current * 0.4;
        f.y += f.vy * speed;
        f.x += Math.sin(t * 0.01 + f.phase) * f.sway * 0.5;
        if (f.y > h + 10) Object.assign(f, newFlake(true));
        ctx.globalAlpha = 0.5 + f.r / 8;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // sparkles
      ctx.globalCompositeOperation = "lighter";
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.life--;
        if (s.life <= 0) { sparks.splice(i, 1); continue; }
        s.vy += 0.08;
        s.vx *= 0.98;
        s.x += s.vx;
        s.y += s.vy;
        s.rot += 0.08;
        const k = s.life / s.max;
        ctx.globalAlpha = k;
        ctx.fillStyle = s.color;
        ctx.shadowColor = s.color;
        ctx.shadowBlur = 12;
        if (s.star) drawStar(s.x, s.y, s.size * (0.5 + k * 0.5), s.rot);
        else { ctx.beginPath(); ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2); ctx.fill(); }
      }
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
      raf = requestAnimationFrame(loop);
    };
    loop();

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
