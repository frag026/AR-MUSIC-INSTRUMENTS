// Hand tracking with MediaPipe Hands
const HAND_CONNECTIONS = [
  [0, 1], [1, 2], [2, 3], [3, 4],       // Thumb
  [0, 5], [5, 6], [6, 7], [7, 8],       // Index
  [0, 9], [9, 10], [10, 11], [11, 12],  // Middle
  [0, 13], [13, 14], [14, 15], [15, 16], // Ring
  [0, 17], [17, 18], [18, 19], [19, 20], // Pinky
  [5, 9], [9, 13], [13, 17],            // Palm
];

const FINGERTIP_IDS = [4, 8, 12, 16, 20];

export class HandTracker {
  constructor() {
    this.hands = null;
    this.camera = null;
    this.isRunning = false;
    this.onResults = null;
    this.lastResults = null;
    this.gestureHistory = [];
    this.prevLandmarks = null;
    this.sensitivity = 0.5;
  }

  async init(videoElement, onResults) {
    this.onResults = onResults;

    // Dynamically load MediaPipe
    const { Hands } = await import('@mediapipe/hands');
    const { Camera } = await import('@mediapipe/camera_utils');

    this.hands = new Hands({
      locateFile: (file) => {
        return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
      }
    });

    this.hands.setOptions({
      maxNumHands: 2,
      modelComplexity: 1,
      minDetectionConfidence: 0.7,
      minTrackingConfidence: 0.5,
    });

    this.hands.onResults((results) => {
      this.lastResults = results;
      const processed = this.processResults(results);
      if (this.onResults) {
        this.onResults(processed);
      }
    });

    this.camera = new Camera(videoElement, {
      onFrame: async () => {
        if (this.hands && this.isRunning) {
          await this.hands.send({ image: videoElement });
        }
      },
      width: 640,
      height: 480,
    });
  }

  async start() {
    if (this.camera) {
      this.isRunning = true;
      await this.camera.start();
    }
  }

  stop() {
    this.isRunning = false;
    if (this.camera) {
      this.camera.stop();
    }
  }

  setSensitivity(value) {
    this.sensitivity = value;
  }

  processResults(results) {
    const processed = {
      hands: [],
      gestures: [],
      fingertips: [],
    };

    if (!results.multiHandLandmarks) return processed;

    results.multiHandLandmarks.forEach((landmarks, handIndex) => {
      const handedness = results.multiHandedness?.[handIndex]?.label || 'Unknown';

      // Get fingertip positions
      const fingertips = FINGERTIP_IDS.map((id) => ({
        id,
        x: landmarks[id].x,
        y: landmarks[id].y,
        z: landmarks[id].z,
      }));

      processed.fingertips.push(...fingertips);

      // Hand center (wrist to middle finger base)
      const wrist = landmarks[0];
      const middleBase = landmarks[9];
      const center = {
        x: (wrist.x + middleBase.x) / 2,
        y: (wrist.y + middleBase.y) / 2,
      };

      // Hand rotation (angle between wrist and middle finger base)
      const dy = middleBase.y - wrist.y;
      const dx = middleBase.x - wrist.x;
      const rotation = Math.atan2(dy, dx);

      // Detect gestures
      const gesture = this.detectGesture(landmarks, handIndex);
      if (gesture) {
        processed.gestures.push({ ...gesture, hand: handedness });
      }

      processed.hands.push({
        landmarks,
        handedness,
        fingertips,
        center,
        rotation,
        isOpen: this.isHandOpen(landmarks),
        isFist: !this.isHandOpen(landmarks) && this.getExtendedFingersCount(landmarks) === 0,
        gesture: gesture?.type || 'none',
        dx: this.prevLandmarks && this.prevLandmarks[handIndex] ? landmarks[9].x - this.prevLandmarks[handIndex][9].x : 0,
        dy: this.prevLandmarks && this.prevLandmarks[handIndex] ? landmarks[9].y - this.prevLandmarks[handIndex][9].y : 0,
      });
    });

    this.prevLandmarks = results.multiHandLandmarks.map(l => [...l]);
    return processed;
  }

  detectGesture(landmarks) {
    // Detect closed fist
    if (this.getExtendedFingersCount(landmarks) === 0) {
      return { type: 'fist', position: { x: landmarks[0].x, y: landmarks[0].y } };
    }

    // Open hand
    if (this.getExtendedFingersCount(landmarks) >= 4) {
      return { type: 'open_hand', position: { x: landmarks[0].x, y: landmarks[0].y } };
    }

    return null;
  }

  getExtendedFingersCount(landmarks) {
    let extendedCount = 0;
    // Thumb
    if (Math.abs(landmarks[4].x - landmarks[2].x) > 0.04) extendedCount++;
    // Other fingers
    const fingerPairs = [[8, 6], [12, 10], [16, 14], [20, 18]];
    fingerPairs.forEach(([tip, pip]) => {
      // Invert Y check because Y goes down
      if (landmarks[tip].y < landmarks[pip].y) extendedCount++;
    });
    return extendedCount;
  }

  isHandOpen(landmarks) {
    return this.getExtendedFingersCount(landmarks) >= 3;
  }

  dispose() {
    this.stop();
    if (this.hands) {
      this.hands.close();
    }
  }
}

export { HAND_CONNECTIONS, FINGERTIP_IDS };
export default HandTracker;
