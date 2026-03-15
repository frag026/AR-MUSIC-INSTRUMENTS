import { useState, useCallback, useRef, useEffect } from 'react';
import { useApp } from '../stores/AppContext';
import audioEngine from '../utils/audioEngine';

const NOTES = [
  { note: 'C4', label: 'C', isBlack: false },
  { note: 'C#4', label: 'C#', isBlack: true },
  { note: 'D4', label: 'D', isBlack: false },
  { note: 'D#4', label: 'D#', isBlack: true },
  { note: 'E4', label: 'E', isBlack: false },
  { note: 'F4', label: 'F', isBlack: false },
  { note: 'F#4', label: 'F#', isBlack: true },
  { note: 'G4', label: 'G', isBlack: false },
  { note: 'G#4', label: 'G#', isBlack: true },
  { note: 'A4', label: 'A', isBlack: false },
  { note: 'A#4', label: 'A#', isBlack: true },
  { note: 'B4', label: 'B', isBlack: false },
  { note: 'C5', label: 'C', isBlack: false },
  { note: 'C#5', label: 'C#', isBlack: true },
  { note: 'D5', label: 'D', isBlack: false },
  { note: 'D#5', label: 'D#', isBlack: true },
  { note: 'E5', label: 'E', isBlack: false },
  { note: 'F5', label: 'F', isBlack: false },
  { note: 'F#5', label: 'F#', isBlack: true },
  { note: 'G5', label: 'G', isBlack: false },
  { note: 'G#5', label: 'G#', isBlack: true },
  { note: 'A5', label: 'A', isBlack: false },
  { note: 'A#5', label: 'A#', isBlack: true },
  { note: 'B5', label: 'B', isBlack: false },
];

export default function PianoInstrument() {
  const [activeKeys, setActiveKeys] = useState(new Set());
  const { actions } = useApp();
  const timeoutRefs = useRef({});

  const playKey = useCallback((note) => {
    audioEngine.playNote(note, '8n');

    setActiveKeys(prev => new Set([...prev, note]));
    actions.addActiveNote(note);
    actions.addVisualEffect({
      type: 'particle-burst',
      color: '#ff5e3a', // Updated to orange
      timestamp: Date.now(),
    });

    if (timeoutRefs.current[note]) {
      clearTimeout(timeoutRefs.current[note]);
    }
    timeoutRefs.current[note] = setTimeout(() => {
      setActiveKeys(prev => {
        const next = new Set(prev);
        next.delete(note);
        return next;
      });
      actions.removeActiveNote(note);
    }, 400); // Slightly longer for better visual feedback
  }, [actions]);

  // Keyboard support
  useEffect(() => {
    const keyMap = {
      'a': 'C4', 'w': 'C#4', 's': 'D4', 'e': 'D#4', 'd': 'E4',
      'f': 'F4', 't': 'F#4', 'g': 'G4', 'y': 'G#4', 'h': 'A4',
      'u': 'A#4', 'j': 'B4', 'k': 'C5', 'o': 'C#5', 'l': 'D5',
    };

    const handleKeyDown = (e) => {
      if (e.repeat) return;
      const note = keyMap[e.key.toLowerCase()];
      if (note) playKey(note);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [playKey]);

  const whiteKeys = NOTES.filter(n => !n.isBlack);
  const blackKeys = NOTES.filter(n => n.isBlack);

  // Calculate black key positions based on white key width
  const WHITE_KEY_WIDTH = 54;
  const BLACK_KEY_WIDTH = 34;

  const getBlackKeyOffset = (note) => {
    const notePosMap = {
      'C#4': 0.7, 'D#4': 1.7, 'F#4': 3.7, 'G#4': 4.7, 'A#4': 5.7,
      'C#5': 7.7, 'D#5': 8.7, 'F#5': 10.7, 'G#5': 11.7, 'A#5': 12.7
    };
    return (notePosMap[note] || 0) * (WHITE_KEY_WIDTH + 2);
  };

  const TOTAL_WHITE_WIDTH = whiteKeys.length * (WHITE_KEY_WIDTH + 4);

  return (
    <div className="w-full flex flex-col items-center">
      <div className="relative flex justify-center" style={{ height: 220, width: TOTAL_WHITE_WIDTH }}>
        {/* White keys */}
        <div className="flex gap-[4px] h-full">
          {whiteKeys.map((key) => (
            <div
              key={key.note}
              className={`piano-key-white cursor-pointer select-none flex flex-col items-center justify-end pb-4 ${
                activeKeys.has(key.note) ? 'active' : ''
              }`}
              style={{ width: WHITE_KEY_WIDTH }}
              onMouseDown={() => playKey(key.note)}
              onTouchStart={(e) => { e.preventDefault(); playKey(key.note); }}
            >
              <div className="flex flex-col items-center">
                <span className="text-[10px] font-orbitron font-bold text-white/40 tracking-tighter">{key.note}</span>
                <span className="text-[8px] font-rajdhani text-white/20 mt-1">{key.label}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Black keys */}
        <div className="absolute top-0 left-0 h-[60%] w-full pointer-events-none">
            {blackKeys.map((key) => (
                <div
                key={key.note}
                className={`piano-key-black absolute cursor-pointer select-none pointer-events-auto flex flex-col items-center justify-end pb-2 ${
                    activeKeys.has(key.note) ? 'active' : ''
                }`}
                style={{
                    width: BLACK_KEY_WIDTH,
                    height: '100%',
                    left: getBlackKeyOffset(key.note),
                    top: 0,
                }}
                onMouseDown={() => playKey(key.note)}
                onTouchStart={(e) => { e.preventDefault(); playKey(key.note); }}
                >
                    <span className="text-[8px] font-orbitron text-white/30">{key.label}</span>
                </div>
            ))}
        </div>
      </div>

      <div className="mt-8 glass-panel px-6 py-2 border-white/5 backdrop-blur-md">
        <p className="text-[10px] font-orbitron text-white/30 tracking-[0.4em] uppercase">
          Gestures Enabled • Real-time Tracking Active
        </p>
      </div>
    </div>
  );
}
