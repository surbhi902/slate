'use client';

import { useEffect, useRef } from 'react';

interface Particle {
    x: number;
    y: number;
    z: number;       // 0-1 depth
    vx: number;
    vy: number;
    vz: number;
    radius: number;
    hue: string;     // css hsl string
    pulse: number;   // phase offset for glow pulsing
}

// Task-status-inspired palette: blue (todo), yellow (in-progress), purple (done)
const HUES = [
    'rgb(99,102,241)',   // indigo / primary
    'rgb(139,92,246)',   // purple / done
    'rgb(234,179,8)',    // yellow / in-progress
    'rgb(99,102,241)',   // more primary
    'rgb(99,102,241)',
];

const COUNT = 70;
const MAX_DIST = 160;
const SPEED = 0.35;
const MOUSE_FORCE = 0.06;  // how strongly particles drift toward mouse

export function ParticleBackground() {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const mouse = useRef({ x: -9999, y: -9999 });

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // ── resize ──────────────────────────────────────────────────────────
        const resize = () => {
            canvas.width = canvas.offsetWidth;
            canvas.height = canvas.offsetHeight;
        };
        resize();
        const ro = new ResizeObserver(resize);
        ro.observe(canvas);

        // ── mouse tracking ───────────────────────────────────────────────────
        const onMouseMove = (e: MouseEvent) => {
            const rect = canvas.getBoundingClientRect();
            mouse.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
        };
        const onMouseLeave = () => { mouse.current = { x: -9999, y: -9999 }; };
        canvas.addEventListener('mousemove', onMouseMove);
        canvas.addEventListener('mouseleave', onMouseLeave);

        // ── particles ────────────────────────────────────────────────────────
        const particles: Particle[] = Array.from({ length: COUNT }, () => ({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            z: Math.random(),
            vx: (Math.random() - 0.5) * SPEED,
            vy: (Math.random() - 0.5) * SPEED,
            vz: (Math.random() - 0.5) * 0.003,
            radius: Math.random() * 2.5 + 0.8,
            hue: HUES[Math.floor(Math.random() * HUES.length)] ?? HUES[0]!,
            pulse: Math.random() * Math.PI * 2,
        }));

        // ── draw loop ────────────────────────────────────────────────────────
        let raf: number;
        let t = 0;

        const draw = () => {
            t += 0.016;
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            // update + draw
            for (const p of particles) {
                // gentle drift toward mouse (creates parallax feel)
                const dx = mouse.current.x - p.x;
                const dy = mouse.current.y - p.y;
                const mdist = Math.sqrt(dx * dx + dy * dy);
                if (mdist < 300) {
                    p.vx += (dx / mdist) * MOUSE_FORCE * 0.01;
                    p.vy += (dy / mdist) * MOUSE_FORCE * 0.01;
                }

                p.x += p.vx;
                p.y += p.vy;
                p.z += p.vz;

                // clamp velocity
                p.vx = Math.max(-0.8, Math.min(0.8, p.vx));
                p.vy = Math.max(-0.8, Math.min(0.8, p.vy));

                // bounce walls
                if (p.x < 0) { p.x = 0; p.vx *= -1; }
                if (p.x > canvas.width) { p.x = canvas.width; p.vx *= -1; }
                if (p.y < 0) { p.y = 0; p.vy *= -1; }
                if (p.y > canvas.height) { p.y = canvas.height; p.vy *= -1; }
                if (p.z < 0 || p.z > 1) { p.vz *= -1; }

                // 3-D depth scale
                const depth = 0.4 + p.z * 0.6;
                const r = p.radius * depth;
                // pulsing opacity for glow
                const pulsed = depth * (0.65 + 0.35 * Math.sin(t * 1.5 + p.pulse));

                // outer glow
                const grd = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * 4);
                grd.addColorStop(0, p.hue.replace(')', `, ${pulsed * 0.6})`).replace('rgb', 'rgba'));
                grd.addColorStop(1, 'rgba(0,0,0,0)');
                ctx.beginPath();
                ctx.arc(p.x, p.y, r * 4, 0, Math.PI * 2);
                ctx.fillStyle = grd;
                ctx.fill();

                // core dot
                ctx.beginPath();
                ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
                ctx.fillStyle = p.hue.replace(')', `, ${pulsed})`).replace('rgb', 'rgba');
                ctx.fill();
            }

            // connection lines
            for (let i = 0; i < particles.length; i++) {
                for (let j = i + 1; j < particles.length; j++) {
                    const a = particles[i]!;
                    const b = particles[j]!;
                    const dx = a.x - b.x;
                    const dy = a.y - b.y;
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    if (dist < MAX_DIST) {
                        const alpha = (1 - dist / MAX_DIST) * 0.18;
                        ctx.beginPath();
                        ctx.moveTo(a.x, a.y);
                        ctx.lineTo(b.x, b.y);
                        ctx.strokeStyle = `rgba(99,102,241,${alpha})`;
                        ctx.lineWidth = 0.6;
                        ctx.stroke();
                    }
                }
            }

            raf = requestAnimationFrame(draw);
        };

        draw();

        return () => {
            cancelAnimationFrame(raf);
            ro.disconnect();
            canvas.removeEventListener('mousemove', onMouseMove);
            canvas.removeEventListener('mouseleave', onMouseLeave);
        };
    }, []);

    return (
        <canvas
            ref={canvasRef}
            className="absolute inset-0 w-full h-full"
            style={{ zIndex: 0, opacity: 0.85 }}
            aria-hidden="true"
        />
    );
}
