import { useApp } from '../stores/AppContext';

const GESTURES = [
  {
    icon: '🖐️',
    name: 'Open Hand',
    description: 'Expand the galaxy, release built-up energy, or widen the portal',
    mode: 'All',
  },
  {
    icon: '✊',
    name: 'Closed Fist',
    description: 'Collapse the vortex core or compress particles into a singularity',
    mode: 'Galaxy / Vortex',
  },
  {
    icon: '🔄',
    name: 'Hand Rotation',
    description: 'Control the symmetry of the Fractal Field or the spiral twist',
    mode: 'Fractal / Vortex',
  },
  {
    icon: '↔️',
    name: 'Horizontal Move',
    description: 'Rotate the camera perspective and cosmic field orientation',
    mode: 'All',
  },
  {
    icon: '↕️',
    name: 'Vertical Move',
    description: 'Increase particle energy and wave intensity (higher = more intense)',
    mode: 'All',
  },
  {
    icon: '🎤',
    name: 'Audio Input',
    description: 'Directly influences particle size, glow intensity, and ring pulsing',
    mode: 'All',
  },
];

export default function GestureTutorial() {
  const { state, actions } = useApp();

  if (!state.showTutorial) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-md"
        onClick={actions.toggleTutorial}
      />

      {/* Tutorial Modal */}
      <div className="glass-panel-strong p-6 max-w-lg w-full relative z-10 max-h-[80vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="font-orbitron text-lg tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">
              GESTURE GUIDE
            </h2>
            <p className="text-xs text-purple-300/50 font-rajdhani mt-1">
              Learn how to control cosmic visuals with your hands
            </p>
          </div>
          <button
            onClick={actions.toggleTutorial}
            className="w-8 h-8 rounded-full border border-purple-400/30 flex items-center justify-center text-purple-300/60 hover:text-white hover:border-purple-400 transition-all"
          >
            ✕
          </button>
        </div>

        {/* Gesture List */}
        <div className="space-y-3">
          {GESTURES.map((gesture, index) => (
            <div
              key={index}
              className="flex items-start gap-4 p-3 rounded-xl bg-white/[0.02] border border-purple-500/10 hover:border-purple-500/25 transition-all group"
            >
              <div className="text-3xl flex-shrink-0 group-hover:scale-110 transition-transform">
                {gesture.icon}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h4 className="font-orbitron text-xs tracking-wider text-blue-300">
                    {gesture.name}
                  </h4>
                  <span className="text-[8px] px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-300/60 font-rajdhani">
                    {gesture.mode}
                  </span>
                </div>
                <p className="text-xs text-white/40 font-rajdhani mt-1">
                  {gesture.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Tips */}
        <div className="mt-6 p-3 rounded-xl bg-blue-500/5 border border-blue-500/10">
          <h4 className="font-orbitron text-[10px] tracking-wider text-blue-400/60 mb-2">
            💡 TIPS
          </h4>
          <ul className="space-y-1.5">
            <li className="text-xs text-white/40 font-rajdhani flex items-start gap-2">
              <span className="text-blue-400/60">•</span>
              Keep your hand within the camera frame for best tracking
            </li>
            <li className="text-xs text-white/40 font-rajdhani flex items-start gap-2">
              <span className="text-blue-400/60">•</span>
              Good lighting improves tracking accuracy
            </li>
            <li className="text-xs text-white/40 font-rajdhani flex items-start gap-2">
              <span className="text-blue-400/60">•</span>
              Adjust sensitivity slider for your comfort level
            </li>
            <li className="text-xs text-white/40 font-rajdhani flex items-start gap-2">
              <span className="text-blue-400/60">•</span>
              Use keyboard shortcuts for quick instrument playing
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
