import { useState, useCallback, useRef } from 'react';
import { useApp } from '../stores/AppContext';
import audioEngine from '../utils/audioEngine';

const DRUM_PADS = [
  { type: 'kick', label: 'KICK', color: '#3b82f6', key: '1', size: 90 },
  { type: 'snare', label: 'SNARE', color: '#8b5cf6', key: '2', size: 80 },
  { type: 'hihat', label: 'HI-HAT', color: '#06b6d4', key: '3', size: 65 },
  { type: 'tom', label: 'TOM', color: '#ec4899', key: '4', size: 75 },
];

export default function DrumInstrument() {
  const [activePads, setActivePads] = useState(new Set());
  const { actions } = useApp();
  const timeouts = useRef({});

  const hitDrum = useCallback((type) => {
    audioEngine.playDrum(type);

    setActivePads(prev => new Set([...prev, type]));
    actions.addVisualEffect({
      type: 'drum-hit',
      color: DRUM_PADS.find(p => p.type === type)?.color || '#8b5cf6',
      timestamp: Date.now(),
    });

    if (timeouts.current[type]) clearTimeout(timeouts.current[type]);
    timeouts.current[type] = setTimeout(() => {
      setActivePads(prev => {
        const next = new Set(prev);
        next.delete(type);
        return next;
      });
    }, 200);
  }, [actions]);

  // Keyboard support
  useState(() => {
    const handleKeyDown = (e) => {
      if (e.repeat) return;
      const pad = DRUM_PADS.find(p => p.key === e.key);
      if (pad) hitDrum(pad.type);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  return (
    <div className="w-full flex flex-col items-center">
      <div className="grid grid-cols-2 gap-4">
        {DRUM_PADS.map((pad) => (
          <div key={pad.type} className="flex flex-col items-center">
            <div
              className={`drum-pad flex items-center justify-center cursor-pointer select-none transition-transform ${
                activePads.has(pad.type) ? 'hit scale-95' : ''
              }`}
              style={{
                width: pad.size,
                height: pad.size,
                borderColor: activePads.has(pad.type) ? pad.color : undefined,
                boxShadow: activePads.has(pad.type) ? `0 0 30px ${pad.color}50, 0 0 60px ${pad.color}30` : undefined,
              }}
              onMouseDown={() => hitDrum(pad.type)}
              onTouchStart={(e) => { e.preventDefault(); hitDrum(pad.type); }}
            >
              {/* Inner ring */}
              <div
                className="rounded-full border flex items-center justify-center"
                style={{
                  width: pad.size * 0.6,
                  height: pad.size * 0.6,
                  borderColor: `${pad.color}40`,
                }}
              >
                <span
                  className="font-orbitron text-[10px] tracking-wider"
                  style={{ color: `${pad.color}cc` }}
                >
                  {pad.label}
                </span>
              </div>

              {/* Hit effect ripple */}
              {activePads.has(pad.type) && (
                <div
                  className="absolute inset-0 rounded-full animate-ping"
                  style={{
                    border: `2px solid ${pad.color}`,
                    opacity: 0.3,
                  }}
                />
              )}
            </div>
            <span className="text-[9px] font-rajdhani text-white/30 mt-1">
              KEY: {pad.key}
            </span>
          </div>
        ))}
      </div>

      <p className="text-[10px] font-orbitron text-purple-400/40 mt-3 tracking-widest">
        TAP PADS OR PRESS 1-4
      </p>
    </div>
  );
}
