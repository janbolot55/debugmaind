"use client";

import { useEffect, useRef } from "react";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  opacity: number;
  opacityDir: number;
}

export default function HeroCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    let particles: Particle[] = [];

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    // Инициализация частиц (снежинки / звёзды)
    const initParticles = () => {
      particles = Array.from({ length: 120 }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.3,
        vy: Math.random() * 0.2 + 0.1,
        size: Math.random() * 2 + 0.5,
        opacity: Math.random() * 0.6 + 0.2,
        opacityDir: (Math.random() - 0.5) * 0.01,
      }));
    };
    initParticles();

    // Рисуем силуэт гор
    const drawMountains = () => {
      const w = canvas.width;
      const h = canvas.height;

      // Задний план — тёмные далёкие горы
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(0, h * 0.65);
      ctx.lineTo(w * 0.08, h * 0.48);
      ctx.lineTo(w * 0.18, h * 0.62);
      ctx.lineTo(w * 0.28, h * 0.38);
      ctx.lineTo(w * 0.38, h * 0.55);
      ctx.lineTo(w * 0.50, h * 0.30);
      ctx.lineTo(w * 0.62, h * 0.52);
      ctx.lineTo(w * 0.72, h * 0.42);
      ctx.lineTo(w * 0.82, h * 0.58);
      ctx.lineTo(w * 0.92, h * 0.35);
      ctx.lineTo(w, h * 0.50);
      ctx.lineTo(w, h);
      ctx.closePath();

      const grad1 = ctx.createLinearGradient(0, h * 0.3, 0, h);
      grad1.addColorStop(0, "rgba(13, 21, 37, 0.85)");
      grad1.addColorStop(1, "rgba(6, 8, 16, 0.95)");
      ctx.fillStyle = grad1;
      ctx.fill();

      // Передний план — более тёмные ближние горы
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(0, h * 0.78);
      ctx.lineTo(w * 0.12, h * 0.62);
      ctx.lineTo(w * 0.22, h * 0.72);
      ctx.lineTo(w * 0.35, h * 0.52);
      ctx.lineTo(w * 0.45, h * 0.68);
      ctx.lineTo(w * 0.58, h * 0.48);
      ctx.lineTo(w * 0.68, h * 0.65);
      ctx.lineTo(w * 0.78, h * 0.55);
      ctx.lineTo(w * 0.88, h * 0.70);
      ctx.lineTo(w, h * 0.60);
      ctx.lineTo(w, h);
      ctx.closePath();

      const grad2 = ctx.createLinearGradient(0, h * 0.45, 0, h);
      grad2.addColorStop(0, "rgba(8, 14, 28, 0.95)");
      grad2.addColorStop(1, "rgba(6, 8, 16, 1)");
      ctx.fillStyle = grad2;
      ctx.fill();

      // Снеговые шапки — голубоватые вершины
      const peaks = [
        { x: w * 0.28, y: h * 0.38 },
        { x: w * 0.50, y: h * 0.30 },
        { x: w * 0.92, y: h * 0.35 },
        { x: w * 0.35, y: h * 0.52 },
        { x: w * 0.58, y: h * 0.48 },
      ];

      peaks.forEach(({ x, y }) => {
        const snowGrad = ctx.createRadialGradient(x, y, 0, x, y, 40);
        snowGrad.addColorStop(0, "rgba(74, 158, 255, 0.12)");
        snowGrad.addColorStop(1, "rgba(74, 158, 255, 0)");
        ctx.fillStyle = snowGrad;
        ctx.beginPath();
        ctx.arc(x, y, 40, 0, Math.PI * 2);
        ctx.fill();
      });
    };

    // Глаза снежного барса (ЖАНБОЛОТ) — два мерцающих огня
    let eyeGlow = 0;
    let eyeDir = 1;

    const drawLeopardEyes = () => {
      const w = canvas.width;
      const h = canvas.height;

      eyeGlow += 0.015 * eyeDir;
      if (eyeGlow > 1 || eyeGlow < 0) eyeDir *= -1;

      const eyeY = h * 0.42;
      const eyeSpacing = 22;
      const cx = w / 2;
      const alpha = 0.15 + eyeGlow * 0.35;

      // Левый глаз
      const lg = ctx.createRadialGradient(cx - eyeSpacing, eyeY, 0, cx - eyeSpacing, eyeY, 18);
      lg.addColorStop(0, `rgba(122, 184, 255, ${alpha})`);
      lg.addColorStop(0.4, `rgba(74, 158, 255, ${alpha * 0.6})`);
      lg.addColorStop(1, "rgba(74, 158, 255, 0)");
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.ellipse(cx - eyeSpacing, eyeY, 18, 9, 0, 0, Math.PI * 2);
      ctx.fill();

      // Правый глаз
      const rg = ctx.createRadialGradient(cx + eyeSpacing, eyeY, 0, cx + eyeSpacing, eyeY, 18);
      rg.addColorStop(0, `rgba(122, 184, 255, ${alpha})`);
      rg.addColorStop(0.4, `rgba(74, 158, 255, ${alpha * 0.6})`);
      rg.addColorStop(1, "rgba(74, 158, 255, 0)");
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.ellipse(cx + eyeSpacing, eyeY, 18, 9, 0, 0, Math.PI * 2);
      ctx.fill();
    };

    const drawParticles = () => {
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.opacity += p.opacityDir;

        if (p.opacity > 0.8 || p.opacity < 0.1) p.opacityDir *= -1;
        if (p.y > canvas.height + 5) {
          p.y = -5;
          p.x = Math.random() * canvas.width;
        }
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(122, 184, 255, ${p.opacity})`;
        ctx.fill();
      });
    };

    // Верхний градиент — туманность
    const drawNebula = () => {
      const w = canvas.width;
      const h = canvas.height;

      const grad = ctx.createRadialGradient(w * 0.5, h * 0.15, 0, w * 0.5, h * 0.15, w * 0.45);
      grad.addColorStop(0, "rgba(74, 158, 255, 0.04)");
      grad.addColorStop(0.5, "rgba(74, 158, 255, 0.02)");
      grad.addColorStop(1, "rgba(74, 158, 255, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    };

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Фон
      ctx.fillStyle = "#060810";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      drawNebula();
      drawMountains();
      drawLeopardEyes();
      drawParticles();

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full"
      style={{ pointerEvents: "none" }}
    />
  );
}
