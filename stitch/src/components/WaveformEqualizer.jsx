import { useRef, useEffect, useState } from 'react';
import audioEngine from '../utils/audioEngine';

export default function WaveformEqualizer() {
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const WIDTH = canvas.width;
    const HEIGHT = canvas.height;

    let running = true;

    const draw = () => {
      if (!running) return;
      animRef.current = requestAnimationFrame(draw);

      const fftData = audioEngine.getFrequencyData();
      const waveData = audioEngine.getWaveformData();

      ctx.clearRect(0, 0, WIDTH, HEIGHT);

      // Background gradient
      const bgGrad = ctx.createLinearGradient(0, HEIGHT, 0, 0);
      bgGrad.addColorStop(0, 'rgba(13, 13, 43, 0.3)');
      bgGrad.addColorStop(1, 'rgba(13, 13, 43, 0)');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, WIDTH, HEIGHT);

      // Draw FFT bars
      const barCount = 32;
      const barWidth = (WIDTH / barCount) - 2;

      for (let i = 0; i < barCount; i++) {
        const value = fftData[i] || -100;
        const normalized = Math.max(0, (value + 100) / 100);
        const barHeight = normalized * HEIGHT * 0.8;

        const x = i * (barWidth + 2);
        const y = HEIGHT - barHeight;

        // Bar gradient
        const gradient = ctx.createLinearGradient(x, HEIGHT, x, y);
        gradient.addColorStop(0, 'rgba(59, 130, 246, 0.6)');
        gradient.addColorStop(0.5, 'rgba(139, 92, 246, 0.6)');
        gradient.addColorStop(1, 'rgba(236, 72, 153, 0.4)');

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.roundRect(x, y, barWidth, barHeight, [2, 2, 0, 0]);
        ctx.fill();

        // Glow cap
        if (barHeight > 2) {
          ctx.fillStyle = 'rgba(139, 92, 246, 0.8)';
          ctx.fillRect(x, y, barWidth, 2);
        }
      }

      // Draw waveform overlay
      ctx.strokeStyle = 'rgba(6, 182, 212, 0.3)';
      ctx.lineWidth = 1;
      ctx.beginPath();

      for (let i = 0; i < waveData.length; i++) {
        const x = (i / waveData.length) * WIDTH;
        const y = ((waveData[i] + 1) / 2) * HEIGHT;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    };

    draw();
    setIsAnimating(true);

    return () => {
      running = false;
      if (animRef.current) {
        cancelAnimationFrame(animRef.current);
      }
      setIsAnimating(false);
    };
  }, []);

  return (
    <div className="glass-panel p-2 relative overflow-hidden">
      <div className="flex items-center gap-2 mb-1">
        <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
        <span className="font-orbitron text-[8px] tracking-[0.2em] text-cyan-400/60">
          SPECTRUM ANALYZER
        </span>
      </div>
      <canvas
        ref={canvasRef}
        width={400}
        height={60}
        className="w-full rounded-lg"
        style={{ imageRendering: 'pixelated' }}
      />
    </div>
  );
}
