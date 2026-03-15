import { useRef, useEffect, useState, useCallback } from 'react';
import { useApp } from '../stores/AppContext';
import { HandTracker, HAND_CONNECTIONS, FINGERTIP_IDS } from '../utils/handTracker';

export default function CameraHandTracking() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const trackerRef = useRef(null);
  const animFrameRef = useRef(null);
  const { state, actions } = useApp();
  const [cameraActive, setCameraActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const drawHands = useCallback((results) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (!results.hands || results.hands.length === 0) return;

    results.hands.forEach((hand) => {
      const landmarks = hand.landmarks;

      // Draw connections
      ctx.lineWidth = 2;
      HAND_CONNECTIONS.forEach(([start, end]) => {
        const s = landmarks[start];
        const e = landmarks[end];
        const gradient = ctx.createLinearGradient(
          s.x * canvas.width, s.y * canvas.height,
          e.x * canvas.width, e.y * canvas.height
        );
        gradient.addColorStop(0, 'rgba(139, 92, 246, 0.6)');
        gradient.addColorStop(1, 'rgba(59, 130, 246, 0.6)');
        ctx.strokeStyle = gradient;
        ctx.beginPath();
        ctx.moveTo(s.x * canvas.width, s.y * canvas.height);
        ctx.lineTo(e.x * canvas.width, e.y * canvas.height);
        ctx.stroke();
      });

      // Draw landmarks
      landmarks.forEach((lm, i) => {
        const x = lm.x * canvas.width;
        const y = lm.y * canvas.height;
        const isFingertip = FINGERTIP_IDS.includes(i);

        if (isFingertip) {
          // Glowing fingertip
          const glow = ctx.createRadialGradient(x, y, 0, x, y, 15);
          glow.addColorStop(0, 'rgba(0, 255, 136, 0.8)');
          glow.addColorStop(0.5, 'rgba(0, 255, 136, 0.3)');
          glow.addColorStop(1, 'rgba(0, 255, 136, 0)');
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(x, y, 15, 0, Math.PI * 2);
          ctx.fill();

          // Core dot
          ctx.fillStyle = '#00ff88';
          ctx.beginPath();
          ctx.arc(x, y, 4, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = 'rgba(139, 92, 246, 0.6)';
          ctx.beginPath();
          ctx.arc(x, y, 3, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      // Draw gesture label
      if (hand.gesture && hand.gesture !== 'none') {
        const wrist = landmarks[0];
        const x = wrist.x * canvas.width;
        const y = wrist.y * canvas.height - 30;

        ctx.font = '12px Orbitron';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#00ff88';
        ctx.shadowColor = '#00ff88';
        ctx.shadowBlur = 10;
        ctx.fillText(hand.gesture.toUpperCase(), x, y);
        ctx.shadowBlur = 0;
      }
    });

    // Update app state
    actions.setHandTracking({
      hands: results.hands,
      gestures: results.gestures,
      fingertips: results.fingertips,
    });
  }, [actions]);

  const toggleCamera = useCallback(async () => {
    if (cameraActive) {
      if (trackerRef.current) {
        trackerRef.current.stop();
      }
      setCameraActive(false);
      actions.setHandTracking({ enabled: false, hands: [], gestures: [], fingertips: [] });
      
      // Stop media tracks explicitly
      if (videoRef.current && videoRef.current.srcObject) {
        videoRef.current.srcObject.getTracks().forEach(track => track.stop());
        videoRef.current.srcObject = null;
      }
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Explicitly request camera permissions FIRST to trigger browser prompt
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480 }
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        // Need to wait for video to be ready before MediaPipe can use it
        if (videoRef.current.readyState < 2) {
          await new Promise((resolve) => {
            videoRef.current.onloadedmetadata = () => resolve();
          });
        }
        // Ensure play is called and resolved
        await videoRef.current.play();
      }

      const tracker = new HandTracker();
      await tracker.init(videoRef.current, drawHands);
      tracker.setSensitivity(state.handSensitivity); // Fix: use handSensitivity, was sensitivity
      trackerRef.current = tracker;
      await tracker.start();
      setCameraActive(true);
      actions.setHandTracking({ enabled: true });
    } catch (err) {
      console.error('Camera init failed:', err);
      if (err.name === 'NotAllowedError') {
        setError('Permission denied: Please allow camera access in your browser URL bar.');
      } else if (err.name === 'NotFoundError') {
        setError('No camera found: Please connect a webcam.');
      } else {
        setError(`Camera error: ${err.message || 'Unknown error'}`);
      }
    } finally {
      setLoading(false);
    }
  }, [cameraActive, drawHands, state.handSensitivity, actions]);

  useEffect(() => {
    if (trackerRef.current) {
      trackerRef.current.setSensitivity(state.sensitivity);
    }
  }, [state.sensitivity]);

  useEffect(() => {
    // Capture current ref values for cleanup to satisfy React hooks rules
    const currentTracker = trackerRef.current;
    const currentAnimFrame = animFrameRef.current;
    
    return () => {
      if (currentTracker) {
        currentTracker.dispose();
      }
      if (currentAnimFrame) {
        cancelAnimationFrame(currentAnimFrame);
      }
    };
  }, []);

  return (
    <div className="relative w-full h-full overflow-hidden bg-black">
      {/* Full screen video and canvas */}
      <video
        ref={videoRef}
        className="absolute inset-0 w-full h-full object-cover opacity-30"
        style={{ transform: 'scaleX(-1)' }} // Mirror
        autoPlay
        playsInline
        muted
      />
      
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full object-cover opacity-15 mix-blend-screen"
        style={{ transform: 'scaleX(-1)' }}
      />

      {/* Activation UI */}
      {!cameraActive && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 z-50">
          <button
            onClick={toggleCamera}
            disabled={loading}
            className="cosmic-btn px-8 py-4 text-lg tracking-[0.2em] font-orbitron animate-pulse-glow"
            id="camera-toggle-btn"
          >
            {loading ? 'INITIALIZING...' : 'ACTIVATE CAMERA & TRACKING'}
          </button>
          {error && (
            <p className="text-red-400 mt-4 font-rajdhani text-center max-w-md bg-black/50 p-2 rounded border border-red-500/30">
              {error}
            </p>
          )}
        </div>
      )}

      {/* Tracking Status indicator */}
      {cameraActive && (
        <div className="absolute top-[80px] right-6 p-2 bg-black/40 backdrop-blur-md rounded-lg border border-purple-500/30 font-orbitron text-[10px] tracking-widest text-white/70">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
            <span>TRACKING ACTIVE</span>
          </div>
          {state.handTracking.hands.length > 0 && (
            <div className="mt-1 text-purple-300">
              DETECTED: {state.handTracking.hands.length} HAND{state.handTracking.hands.length > 1 ? 'S' : ''}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
