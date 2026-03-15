import { useApp } from '../stores/AppContext';
import PianoInstrument from './PianoInstrument';
import GuitarInstrument from './GuitarInstrument';
import DrumInstrument from './DrumInstrument';
import BongoInstrument from './BongoInstrument';

const INSTRUMENT_MAP = {
  piano: { component: PianoInstrument, icon: '🎹', label: 'PIANO' },
  synth: { component: PianoInstrument, icon: '🎛️', label: 'SYNTH' },
  guitar: { component: GuitarInstrument, icon: '🎸', label: 'GUITAR' },
  drums: { component: DrumInstrument, icon: '🥁', label: 'DRUMS' },
  bongo: { component: BongoInstrument, icon: '🪘', label: 'BONGO' },
};

export default function InstrumentPanel() {
  const { state } = useApp();
  const currentInstrument = INSTRUMENT_MAP[state.instrument] || INSTRUMENT_MAP.piano;
  const InstrumentComponent = currentInstrument.component;

  return (
    <div className="glass-panel holographic p-4 w-full max-w-2xl mx-auto relative overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-center gap-3 mb-4">
        <div className="h-px flex-1 bg-gradient-to-r from-transparent to-purple-500/30" />
        <div className="flex items-center gap-2">
          <span className="text-lg">{currentInstrument.icon}</span>
          <h3 className="font-orbitron text-sm tracking-[0.3em] text-purple-300">
            {currentInstrument.label}
          </h3>
        </div>
        <div className="h-px flex-1 bg-gradient-to-l from-transparent to-purple-500/30" />
      </div>

      {/* Scan line decoration */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-blue-400/50 to-transparent" />
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-purple-400/50 to-transparent" />

      {/* Corner decorations */}
      <div className="absolute top-2 left-2 w-3 h-3 border-t border-l border-purple-400/30" />
      <div className="absolute top-2 right-2 w-3 h-3 border-t border-r border-purple-400/30" />
      <div className="absolute bottom-2 left-2 w-3 h-3 border-b border-l border-purple-400/30" />
      <div className="absolute bottom-2 right-2 w-3 h-3 border-b border-r border-purple-400/30" />

      {/* Instrument */}
      <div className="relative z-10">
        <InstrumentComponent />
      </div>

      {/* Holographic overlay shimmer */}
      <div
        className="absolute inset-0 pointer-events-none opacity-5"
        style={{
          background: 'linear-gradient(45deg, transparent 30%, rgba(139,92,246,0.3) 50%, transparent 70%)',
          backgroundSize: '200% 200%',
          animation: 'shimmer 3s linear infinite',
        }}
      />
    </div>
  );
}
