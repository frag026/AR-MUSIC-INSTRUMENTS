import { useState, useCallback, useRef } from 'react';
import { useApp } from '../stores/AppContext';
import audioEngine from '../utils/audioEngine';

const STRINGS = [
  { note: 'E4', label: 'E', color: '#ec4899', thickness: 1 },
  { note: 'B3', label: 'B', color: '#8b5cf6', thickness: 1.5 },
  { note: 'G3', label: 'G', color: '#6366f1', thickness: 2 },
  { note: 'D3', label: 'D', color: '#3b82f6', thickness: 2.5 },
  { note: 'A2', label: 'A', color: '#06b6d4', thickness: 3 },
  { note: 'E2', label: 'E', color: '#0ea5e9', thickness: 3.5 },
];

export default function GuitarInstrument() {
  const [vibratingStrings, setVibratingStrings] = useState(new Set());
  const { actions } = useApp();
  const timeouts = useRef({});

  const strumString = useCallback((index, note) => {
    audioEngine.setInstrument('guitar');
    audioEngine.playNote(note, '4n');

    setVibratingStrings(prev => new Set([...prev, index]));
    actions.addActiveNote(note);
    actions.addVisualEffect({
      type: 'wave',
      color: STRINGS[index].color,
      timestamp: Date.now(),
    });

    if (timeouts.current[index]) clearTimeout(timeouts.current[index]);
    timeouts.current[index] = setTimeout(() => {
      setVibratingStrings(prev => {
        const next = new Set(prev);
        next.delete(index);
        return next;
      });
      actions.removeActiveNote(note);
    }, 500);
  }, [actions]);

  const strumAll = useCallback(() => {
    audioEngine.setInstrument('guitar');
    audioEngine.strumGuitar();

    STRINGS.forEach((s, i) => {
      setTimeout(() => {
        setVibratingStrings(prev => new Set([...prev, i]));
        setTimeout(() => {
          setVibratingStrings(prev => {
            const next = new Set(prev);
            next.delete(i);
            return next;
          });
        }, 500);
      }, i * 40);
    });

    actions.addVisualEffect({
      type: 'strum-wave',
      color: '#06b6d4',
      timestamp: Date.now(),
    });
  }, [actions]);

  return (
    <div className="w-full flex flex-col items-center px-4">
      {/* Guitar Neck */}
      <div className="w-full max-w-lg relative">
        {/* Fret markers */}
        <div className="absolute inset-0 flex justify-between px-8 pointer-events-none">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="w-px h-full bg-purple-500/10" />
          ))}
        </div>

        {/* Fret dots */}
        <div className="absolute inset-0 flex items-center justify-around pointer-events-none px-12">
          {[3, 5, 7].map((fret) => (
            <div key={fret} className="w-2 h-2 rounded-full bg-purple-400/20" />
          ))}
        </div>

        {/* Strings */}
        <div className="flex flex-col gap-4 py-4">
          {STRINGS.map((string, index) => (
            <div
              key={string.note}
              className="flex items-center gap-3 group cursor-pointer"
              onMouseDown={() => strumString(index, string.note)}
              onTouchStart={(e) => { e.preventDefault(); strumString(index, string.note); }}
            >
              <span className="text-[10px] font-orbitron w-6 text-right" style={{ color: string.color }}>
                {string.label}
              </span>
              <div className="flex-1 relative">
                <div
                  className={`guitar-string ${vibratingStrings.has(index) ? 'vibrating' : ''}`}
                  style={{
                    height: `${string.thickness}px`,
                    background: `linear-gradient(90deg, transparent 0%, ${string.color} 10%, ${string.color} 90%, transparent 100%)`,
                    boxShadow: vibratingStrings.has(index) ? `0 0 10px ${string.color}, 0 0 20px ${string.color}` : 'none',
                  }}
                />
                {vibratingStrings.has(index) && (
                  <div
                    className="absolute inset-0 animate-pulse"
                    style={{
                      background: `linear-gradient(90deg, transparent, ${string.color}33, transparent)`,
                      filter: 'blur(4px)',
                    }}
                  />
                )}
              </div>
              <span className="text-[9px] font-rajdhani text-white/30 w-8">
                {string.note}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Strum All Button */}
      <button
        onClick={strumAll}
        className="cosmic-btn mt-3 text-xs"
      >
        ⚡ STRUM ALL
      </button>

      <p className="text-[10px] font-orbitron text-cyan-400/40 mt-2 tracking-widest">
        SWIPE STRINGS TO PLAY
      </p>
    </div>
  );
}
