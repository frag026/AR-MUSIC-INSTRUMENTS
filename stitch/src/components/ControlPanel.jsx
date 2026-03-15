import { useApp } from '../stores/AppContext';

const MODES = [
  { id: 'galaxy', icon: '🌌', label: 'Particle Galaxy' },
  { id: 'vortex', icon: '🌀', label: 'Energy Vortex' },
  { id: 'fractal', icon: '💠', label: 'Fractal Field' },
];

const THEMES = [
  { id: 'neon-blue', label: 'Neon Blue', color: '#3b82f6' },
  { id: 'cosmic-purple', label: 'Cosmic Purple', color: '#8b5cf6' },
  { id: 'plasma-gold', label: 'Plasma Gold', color: '#f59e0b' },
];

export default function ControlPanel() {
  const { state, actions } = useApp();

  return (
    <div className="glass-panel-strong p-3 w-full backdrop-blur-3xl bg-black/40 border-t border-purple-500/30">
      <div className="flex flex-wrap gap-6 items-start justify-center max-w-5xl mx-auto">

        {/* Visual Mode Selector */}
        <div className="flex-shrink-0">
          <h4 className="font-orbitron font-bold text-[10px] tracking-[0.2em] text-purple-400/80 mb-2">
            VISUAL MODE
          </h4>
          <div className="flex flex-col gap-1.5 pt-1">
            {MODES.map((mode) => (
              <button
                key={mode.id}
                onClick={() => actions.setVisualMode(mode.id)}
                className={`cosmic-btn text-xs px-3 py-2 text-left flex items-center justify-start ${
                  state.visualMode === mode.id ? 'active' : ''
                }`}
                style={{ minWidth: '160px' }}
                title={mode.label}
              >
                <span className="mr-3 text-lg">{mode.icon}</span>
                <span className="font-bold tracking-wider">{mode.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Sensitivity & Theme Matrix */}
        <div className="flex-1 min-w-[280px] flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-6 p-2 rounded-xl bg-purple-900/10 border border-purple-500/10">
            {/* Hand Sensitivity */}
            <div>
              <h4 className="font-orbitron text-[10px] tracking-[0.2em] text-cyan-400/80 mb-2 flex items-center justify-between">
                <span>HAND SENSITIVITY</span>
                <span className="text-[9px] font-mono">{Math.round(state.handSensitivity * 100)}%</span>
              </h4>
              <div className="flex items-center gap-2">
                <span className="text-xs">👋</span>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={state.handSensitivity * 100}
                  onChange={(e) => actions.setHandSensitivity(e.target.value / 100)}
                  className="cosmic-slider flex-1"
                />
              </div>
            </div>

            {/* Mic Sensitivity */}
            <div>
              <h4 className="font-orbitron text-[10px] tracking-[0.2em] text-cyan-400/80 mb-2 flex items-center justify-between">
                <span>AUDIO SENSITIVITY</span>
                <span className="text-[9px] font-mono">{Math.round(state.micSensitivity * 100)}%</span>
              </h4>
              <div className="flex items-center gap-2">
                <span className="text-xs">🎤</span>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={state.micSensitivity * 100}
                  onChange={(e) => actions.setMicSensitivity(e.target.value / 100)}
                  className="cosmic-slider flex-1"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between px-2">
            <div>
              <h4 className="font-orbitron text-[10px] tracking-[0.2em] text-purple-400/60 mb-2">
                COLOR PROFILE
              </h4>
              <div className="flex gap-2">
                {THEMES.map((theme) => (
                  <button
                    key={theme.id}
                    onClick={() => actions.setTheme(theme.id)}
                    className={`w-8 h-8 rounded-full border-2 transition-all ${
                      state.theme === theme.id
                        ? 'border-white scale-110 shadow-lg'
                        : 'border-transparent opacity-60 hover:opacity-100'
                    }`}
                    style={{
                      background: `radial-gradient(circle, ${theme.color} 0%, ${theme.color}40 100%)`,
                      boxShadow: state.theme === theme.id ? `0 0 20px ${theme.color}` : 'none',
                    }}
                    title={theme.label}
                  />
                ))}
              </div>
            </div>
            
            <button
              onClick={actions.toggleTutorial}
              className="cosmic-btn text-xs px-4 py-2 mt-4 self-end"
            >
              📖 GESTURE GUIDE
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
