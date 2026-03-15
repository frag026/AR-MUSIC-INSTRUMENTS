export const initialState = {
  visualMode: 'galaxy', // galaxy, vortex, fractal
  theme: 'neon-blue',
  micSensitivity: 0.5,
  handSensitivity: 0.5,
  handTracking: {
    enabled: false,
    hands: [],
  },
  audioInitialized: false,
  showTutorial: false,
};

export function reducer(state, action) {
  switch (action.type) {
    case 'SET_VISUAL_MODE':
      return { ...state, visualMode: action.payload };
    case 'SET_THEME':
      return { ...state, theme: action.payload };
    case 'SET_MIC_SENSITIVITY':
      return { ...state, micSensitivity: action.payload };
    case 'SET_HAND_SENSITIVITY':
      return { ...state, handSensitivity: action.payload };
    case 'SET_HAND_TRACKING':
      return {
        ...state,
        handTracking: { ...state.handTracking, ...action.payload },
      };
    case 'SET_AUDIO_INITIALIZED':
      return { ...state, audioInitialized: action.payload };
    case 'TOGGLE_TUTORIAL':
      return { ...state, showTutorial: !state.showTutorial };
    default:
      return state;
  }
}
