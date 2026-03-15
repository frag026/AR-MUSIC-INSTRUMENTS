import { useState, useEffect } from 'react';

export default function CosmicHeader() {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="relative z-30 flex items-center justify-between px-6 py-3">
      {/* Left: Logo and Title */}
      <div className="flex items-center gap-3">
        {/* Animated Logo */}
        <div className="relative w-10 h-10 flex items-center justify-center">
          <div className="absolute inset-0 rounded-full border border-purple-400/30 animate-rotate-slow" />
          <div className="absolute inset-1 rounded-full border border-blue-400/20 animate-rotate-slow" style={{ animationDirection: 'reverse', animationDuration: '15s' }} />
          <span className="text-lg z-10">🌌</span>
        </div>

        <div>
          <h1 className="font-orbitron text-sm tracking-[0.25em] text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 font-bold">
            COSMIC GESTURE
          </h1>
          <p className="font-rajdhani text-[10px] tracking-[0.3em] text-purple-300/40 -mt-0.5">
            MUSIC SYSTEM
          </p>
        </div>
      </div>

      {/* Center: Status Indicators */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-1.5">
          <div className="w-1 h-1 rounded-full bg-green-400 animate-pulse" />
          <span className="font-orbitron text-[9px] tracking-wider text-green-400/60">ONLINE</span>
        </div>
        <div className="h-3 w-px bg-purple-500/20" />
        <div className="flex items-center gap-1.5">
          <span className="font-mono text-[9px] text-purple-300/40">
            {time.toLocaleTimeString('en-US', { hour12: false })}
          </span>
        </div>
      </div>

      {/* Right: Info */}
      <div className="flex items-center gap-3">
        <div className="hidden sm:flex items-center gap-3">
          {['WebGL', 'Audio', 'MediaPipe'].map((tech) => (
            <span
              key={tech}
              className="text-[8px] font-orbitron tracking-wider px-2 py-0.5 rounded-full border border-purple-500/15 text-purple-300/40"
            >
              {tech}
            </span>
          ))}
        </div>
        <div className="w-2 h-2 rounded-full bg-gradient-to-r from-blue-400 to-purple-400 animate-pulse" />
      </div>

      {/* Bottom border decoration */}
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-purple-500/30 to-transparent" />
    </header>
  );
}
