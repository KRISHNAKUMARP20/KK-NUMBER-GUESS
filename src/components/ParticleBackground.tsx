import React, { useEffect, useRef } from 'react';

interface ParticleBackgroundProps {
  density?: 'low' | 'medium' | 'high';
  enabled?: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  maxAlpha: number;
  color: string;
  shape: 'circle' | 'square' | 'diamond' | 'sparkle' | 'digit';
  char?: string;
  pulseSpeed: number;
  pulsePhase: number;
}

export const ParticleBackground: React.FC<ParticleBackgroundProps> = ({
  density = 'high',
  enabled = true,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!enabled) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const countMultiplier = density === 'low' ? 25 : density === 'medium' ? 50 : 85;
    const particleType: string = 'plains';

    const getColors = (): string[] => {
      switch (particleType) {
        case 'cyber':
          return ['#06B6D4', '#3B82F6', '#0284C7', '#67E8F9'];
        case 'molten':
          return ['#F97316', '#EF4444', '#FBBF24', '#DC2626'];
        case 'glacial':
          return ['#BAE6FD', '#E0F2FE', '#38BDF8', '#FFFFFF'];
        case 'neon':
          return ['#C084FC', '#E879F9', '#A855F7', '#F472B6'];
        case 'cosmic':
          return ['#F43F5E', '#A855F7', '#EC4899', '#818CF8'];
        case 'solar':
          return ['#F59E0B', '#FBBF24', '#FEF08A', '#EA580C'];
        case 'mythic':
          return ['#EAB308', '#CA8A04', '#FDE047', '#D97706'];
        case 'shadow':
          return ['#6366F1', '#4F46E5', '#818CF8', '#A5B4FC'];
        case 'celestial':
          return ['#60A5FA', '#93C5FD', '#E0E7FF', '#38BDF8'];
        case 'plains':
        default:
          return ['#38BDF8', '#818CF8', '#C084FC', '#34D399', '#F8FAFC'];
      }
    };

    const colors = getColors();
    const particles: Particle[] = [];

    for (let i = 0; i < countMultiplier; i++) {
      const color = colors[Math.floor(Math.random() * colors.length)];
      const isDigit = Math.random() < 0.14;
      const isSquare = !isDigit && particleType === 'cyber';
      const isDiamond = !isDigit && (particleType === 'glacial' || particleType === 'celestial');
      const isSparkle = !isDigit && (particleType === 'cosmic' || particleType === 'solar');

      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * (particleType === 'molten' ? 0.8 : 0.4),
        vy: particleType === 'molten' ? -(Math.random() * 1.2 + 0.4) : (Math.random() - 0.5) * 0.5,
        size: isDigit ? Math.random() * 10 + 12 : Math.random() * 3 + 1.2,
        alpha: Math.random() * 0.5 + 0.1,
        maxAlpha: isDigit ? Math.random() * 0.18 + 0.08 : Math.random() * 0.4 + 0.3,
        color,
        shape: isDigit ? 'digit' : isSquare ? 'square' : isDiamond ? 'diamond' : isSparkle ? 'sparkle' : 'circle',
        char: isDigit ? String(Math.floor(Math.random() * 10)) : undefined,
        pulseSpeed: Math.random() * 0.03 + 0.01,
        pulsePhase: Math.random() * Math.PI * 2,
      });
    }

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.pulsePhase += p.pulseSpeed;

        if (p.x < -20) p.x = width + 20;
        if (p.x > width + 20) p.x = -20;
        if (p.y < -20) p.y = height + 20;
        if (p.y > height + 20) p.y = -20;

        const currentAlpha = (Math.sin(p.pulsePhase) * 0.5 + 0.5) * p.maxAlpha;
        ctx.globalAlpha = currentAlpha;
        ctx.fillStyle = p.color;

        if (p.shape === 'digit' && p.char) {
          ctx.font = `900 ${p.size}px ui-monospace, monospace`;
          ctx.fillText(p.char, p.x, p.y);
          return;
        }

        ctx.beginPath();
        if (p.shape === 'square') {
          ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
        } else if (p.shape === 'diamond') {
          ctx.moveTo(p.x, p.y - p.size);
          ctx.lineTo(p.x + p.size, p.y);
          ctx.lineTo(p.x, p.y + p.size);
          ctx.lineTo(p.x - p.size, p.y);
          ctx.closePath();
          ctx.fill();
        } else if (p.shape === 'sparkle') {
          const s = p.size * 1.3;
          ctx.moveTo(p.x, p.y - s);
          ctx.lineTo(p.x + s * 0.3, p.y - s * 0.3);
          ctx.lineTo(p.x + s, p.y);
          ctx.lineTo(p.x + s * 0.3, p.y + s * 0.3);
          ctx.lineTo(p.x, p.y + s);
          ctx.lineTo(p.x - s * 0.3, p.y + s * 0.3);
          ctx.lineTo(p.x - s, p.y);
          ctx.lineTo(p.x - s * 0.3, p.y - s * 0.3);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
    };
  }, [density, enabled]);

  if (!enabled) return null;

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0 opacity-75"
    />
  );
};
