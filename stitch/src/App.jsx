import { useCallback, useEffect } from 'react';
import { useApp } from './stores/AppContext';
import audioEngine from './utils/audioEngine';
import CosmicBackground from './components/CosmicBackground';
import CosmicHeader from './components/CosmicHeader';
import CameraHandTracking from './components/CameraHandTracking';
import ControlPanel from './components/ControlPanel';
import GestureTutorial from './components/GestureTutorial';
import LandingPage from './components/LandingPage';
import PianoInstrument from './components/PianoInstrument';
import { useState } from 'react';

function AppContent() {
  const { state, actions } = useApp();
  const [showApp, setShowApp] = useState(false);

  const initAudio = useCallback(async () => {
    if (state.audioInitialized) return;
    try {
      await audioEngine.init();
      actions.setAudioInitialized(true);
    } catch (err) {
      console.error('Audio init failed:', err);
    }
  }, [state.audioInitialized, actions]);

  // Initialize audio on first user interaction
  useEffect(() => {
    const handleInteraction = () => {
      initAudio();
      window.removeEventListener('click', handleInteraction);
      window.removeEventListener('keydown', handleInteraction);
      window.removeEventListener('touchstart', handleInteraction);
    };
    window.addEventListener('click', handleInteraction);
    window.addEventListener('keydown', handleInteraction);
    window.addEventListener('touchstart', handleInteraction);
    return () => {
      window.removeEventListener('click', handleInteraction);
      window.removeEventListener('keydown', handleInteraction);
      window.removeEventListener('touchstart', handleInteraction);
    };
  }, [initAudio]);

  // Cleanup
  useEffect(() => {
    return () => {
      audioEngine.dispose();
    };
  }, []);

  // Apply theme
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.theme);
  }, [state.theme]);

  if (!showApp) {
    return <LandingPage onStart={() => setShowApp(true)} />;
  }

  return (
    <div className="relative w-full h-full flex flex-col overflow-hidden bg-black">
      {/* 
        Layer 1: Camera Feed (Full Screen Background)
        The camera tracking component will render the raw video feed full screen
      */}
      <div className="absolute inset-0 z-0">
        <CameraHandTracking />
      </div>

      {/* 
        Layer 2: Cinematic Cosmic Effects (Three.js Full Screen) 
      */}
      <div className="absolute inset-0 z-10 pointer-events-none mix-blend-screen">
        <CosmicBackground />
      </div>

      {/* Layer 3: UI Content */}
      <div className="relative z-20 flex flex-col h-full pointer-events-none">
        
        {/* Removed CosmicHeader for cleaner look */}

        {/* Song Info Card (Top Left) */}
        <div className="absolute top-6 left-6 z-30 pointer-events-auto">
          <div className="glass-panel p-4 flex items-center gap-4 border-white/10 backdrop-blur-xl">
            <div className="w-12 h-12 bg-white/10 rounded-lg flex items-center justify-center text-2xl">
              🎹
            </div>
            <div className="flex flex-col">
              <span className="font-orbitron text-sm font-black text-white tracking-widest">CLAIR DE LUNE</span>
              <span className="font-rajdhani text-xs text-gray-400">Claude Debussy</span>
            </div>
            <div className="ml-4 px-3 py-1 border border-white/20 rounded-full text-[10px] font-orbitron text-white/50">
              GUIDE
            </div>
          </div>
        </div>

        {/* Main Area (Transparent) */}
        <main className="flex-1 flex flex-col items-center justify-center gap-4 px-4 py-2 relative overflow-visible">
          {/* Centered Instrument */}
          <div className="w-full max-w-[90vw] pointer-events-auto">
            <PianoInstrument />
          </div>

          {/* Audio Init Message */}
          {!state.audioInitialized && (
            <div className="absolute top-2 left-1/2 -translate-x-1/2 z-30 pointer-events-auto">
              <div className="glass-panel px-4 py-2 flex items-center gap-2 animate-pulse cursor-pointer">
                <span className="text-xs">🎤</span>
                <span className="font-orbitron text-[10px] tracking-wider text-purple-300/60">
                  CLICK ANYWHERE TO ENABLE MICROPHONE REACTIVITY
                </span>
              </div>
            </div>
          )}
        </main>

        {/* Removed ControlPanel for cleaner look */}
      </div>

      {/* Tutorial Overlay */}
      <GestureTutorial />
    </div>
  );
}

export default function App() {
  return <AppContent />;
}
