import { useState, useCallback, useRef } from 'react';
import { useApp } from '../stores/AppContext';
import audioEngine from '../utils/audioEngine';

export default function BongoInstrument() {
  const [activeZones, setActiveZones] = useState({ high: false, low: false });
  const { actions } = useApp();
  const timeouts = useRef({});

  const hitBongo = useCallback((type) => {
    audioEngine.playBongo(type);

    setActiveZones(prev => ({ ...prev, [type]: true }));
    actions.addVisualEffect({
      type: 'bongo-hit',
      color: type === 'high' ? '#f59e0b' : '#ef4444',
      timestamp: Date.now(),
    });

    if (timeouts.current[type]) clearTimeout(timeouts.current[type]);
    timeouts.current[type] = setTimeout(() => {
      setActiveZones(prev => ({ ...prev, [type]: false }));
    }, 200);
  }, [actions]);

  return (
    <div className="w-full flex flex-col items-center">
      <div className="flex gap-6 items-center">
        {/* High Bongo */}
        <div className="flex flex-col items-center">
          <div
            className={`bongo-pad flex items-center justify-center cursor-pointer select-none ${
              activeZones.high ? 'hit' : ''
            }`}
            style={{ width: 100, height: 100 }}
            onMouseDown={() => hitBongo('high')}
            onTouchStart={(e) => { e.preventDefault(); hitBongo('high'); }}
          >
            <div className="flex flex-col items-center">
              <div
                className="rounded-full border-2 flex items-center justify-center mb-1"
                style={{
                  width: 55,
                  height: 55,
                  borderColor: activeZones.high ? '#f59e0b' : 'rgba(245,158,11,0.3)',
                  background: activeZones.high ? 'radial-gradient(circle, rgba(245,158,11,0.3) 0%, transparent 70%)' : 'transparent',
                }}
              >
                <span className="font-orbitron text-[10px] text-amber-400/80">HIGH</span>
              </div>
            </div>

            {activeZones.high && (
              <>
                <div className="absolute inset-0 rounded-full animate-ping border-2 border-amber-400 opacity-20" />
                <div
                  className="absolute inset-0 rounded-full"
                  style={{
                    background: 'radial-gradient(circle, rgba(245,158,11,0.2) 0%, transparent 70%)',
                    animation: 'drumHit 0.3s ease-out',
                  }}
                />
              </>
            )}
          </div>
          <span className="text-[9px] font-rajdhani text-amber-400/40 mt-1">KEY: Q</span>
        </div>

        {/* Center Divider */}
        <div className="flex flex-col items-center gap-1 opacity-30">
          <div className="w-px h-8 bg-gradient-to-b from-transparent via-purple-400 to-transparent" />
          <span className="text-[8px] font-orbitron text-purple-400 tracking-widest rotate-90">BONGO</span>
          <div className="w-px h-8 bg-gradient-to-b from-transparent via-purple-400 to-transparent" />
        </div>

        {/* Low Bongo */}
        <div className="flex flex-col items-center">
          <div
            className={`bongo-pad flex items-center justify-center cursor-pointer select-none ${
              activeZones.low ? 'hit' : ''
            }`}
            style={{
              width: 120,
              height: 120,
              borderColor: activeZones.low ? '#ef4444' : 'rgba(239,68,68,0.3)',
            }}
            onMouseDown={() => hitBongo('low')}
            onTouchStart={(e) => { e.preventDefault(); hitBongo('low'); }}
          >
            <div
              className="rounded-full border-2 flex items-center justify-center"
              style={{
                width: 70,
                height: 70,
                borderColor: activeZones.low ? '#ef4444' : 'rgba(239,68,68,0.3)',
                background: activeZones.low ? 'radial-gradient(circle, rgba(239,68,68,0.3) 0%, transparent 70%)' : 'transparent',
              }}
            >
              <span className="font-orbitron text-[10px] text-red-400/80">LOW</span>
            </div>

            {activeZones.low && (
              <>
                <div className="absolute inset-0 rounded-full animate-ping border-2 border-red-400 opacity-20" />
                <div
                  className="absolute inset-0 rounded-full"
                  style={{
                    background: 'radial-gradient(circle, rgba(239,68,68,0.2) 0%, transparent 70%)',
                    animation: 'drumHit 0.3s ease-out',
                  }}
                />
              </>
            )}
          </div>
          <span className="text-[9px] font-rajdhani text-red-400/40 mt-1">KEY: P</span>
        </div>
      </div>

      <p className="text-[10px] font-orbitron text-amber-400/40 mt-3 tracking-widest">
        TAP DRUMS TO PLAY
      </p>
    </div>
  );
}
