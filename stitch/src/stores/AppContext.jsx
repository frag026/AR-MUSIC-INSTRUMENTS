import { createContext, useContext, useReducer, useCallback } from 'react';
import { initialState, reducer } from './appReducer';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  const actions = {
    setVisualMode: useCallback((mode) =>
      dispatch({ type: 'SET_VISUAL_MODE', payload: mode }), []),
    setTheme: useCallback((theme) =>
      dispatch({ type: 'SET_THEME', payload: theme }), []),
    setMicSensitivity: useCallback((value) =>
      dispatch({ type: 'SET_MIC_SENSITIVITY', payload: value }), []),
    setHandSensitivity: useCallback((value) =>
      dispatch({ type: 'SET_HAND_SENSITIVITY', payload: value }), []),
    setHandTracking: useCallback((data) =>
      dispatch({ type: 'SET_HAND_TRACKING', payload: data }), []),
    setAudioInitialized: useCallback((value) =>
      dispatch({ type: 'SET_AUDIO_INITIALIZED', payload: value }), []),
    toggleTutorial: useCallback(() =>
      dispatch({ type: 'TOGGLE_TUTORIAL' }), []),
  };

  return (
    <AppContext.Provider value={{ state, actions, dispatch }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
}
