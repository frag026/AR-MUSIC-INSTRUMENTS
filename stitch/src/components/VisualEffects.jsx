import { useEffect, useState, useRef } from 'react';
import { useApp } from '../stores/AppContext';

function ParticleBurst({ x, y, color, id }) {
  const particles = Array.from({ length: 8 }, (_, i) => {
    const angle = (i / 8) * Math.PI * 2;
    const dist = 30 + Math.random() * 40;
    return {
      tx: Math.cos(angle) * dist,
      ty: Math.sin(angle) * dist,
      delay: Math.random() * 0.1,
      size: 3 + Math.random() * 4,
    };
  });

  return (
    <>
      {particles.map((p, i) => (
        <div
          key={`${id}-${i}`}
          className="particle-burst"
          style={{
            left: x,
            top: y,
            width: p.size,
            height: p.size,
            background: color,
            boxShadow: `0 0 6px ${color}`,
            '--tx': `${p.tx}px`,
            '--ty': `${p.ty}px`,
            animationDelay: `${p.delay}s`,
          }}
        />
      ))}
    </>
  );
}

function WaveRing({ x, y, color, id }) {
  return (
    <div
      className="wave-ring"
      style={{
        left: x,
        top: y,
        borderColor: color,
        boxShadow: `0 0 10px ${color}40`,
      }}
    />
  );
}

export default function VisualEffects() {
  const { state } = useApp();
  const [effects, setEffects] = useState([]);
  const containerRef = useRef(null);

  useEffect(() => {
    if (state.visualEffects.length === 0) return;

    const latest = state.visualEffects[state.visualEffects.length - 1];
    if (!latest) return;

    const containerRect = containerRef.current?.getBoundingClientRect();
    if (!containerRect) return;

    const effect = {
      ...latest,
      id: Date.now() + Math.random(),
      x: containerRect.width / 2 + (Math.random() - 0.5) * 200,
      y: containerRect.height / 2 + (Math.random() - 0.5) * 100,
    };

    setEffects(prev => [...prev.slice(-15), effect]);

    // Cleanup after animation
    setTimeout(() => {
      setEffects(prev => prev.filter(e => e.id !== effect.id));
    }, 1500);
  }, [state.visualEffects]);

  return (
    <div ref={containerRef} className="absolute inset-0 pointer-events-none overflow-hidden z-20">
      {effects.map((effect) => {
        if (effect.type === 'particle-burst' || effect.type === 'drum-hit' || effect.type === 'bongo-hit') {
          return <ParticleBurst key={effect.id} {...effect} />;
        }
        if (effect.type === 'wave' || effect.type === 'strum-wave') {
          return <WaveRing key={effect.id} {...effect} />;
        }
        return null;
      })}
    </div>
  );
}
