import { useState, useRef, useCallback, useEffect } from 'react';

export function useNavigation(directions) {
  const [stepIndex, setStepIndex] = useState(0);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(false);

  const toggleVoice = useCallback(() => setVoiceEnabled(v => !v), []);

  const speak = useCallback((text) => {
    if (!voiceEnabled || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utt = new SpeechSynthesisUtterance(text);
    utt.rate = 0.95;
    window.speechSynthesis.speak(utt);
  }, [voiceEnabled]);

  // Advance to a specific step (called by GPS segment tracker)
  const goToStep = useCallback((index) => {
    if (!directions?.length) return;
    const clamped = Math.min(index, directions.length - 1);
    setStepIndex(clamped);
    speak(directions[clamped]?.text || '');
    if (clamped >= directions.length - 1) {
      setFinished(true);
      setRunning(false);
    }
  }, [directions, speak]);

  // Manual next (demo / fallback)
  const nextStep = useCallback(() => {
    setStepIndex(prev => {
      const next = prev + 1;
      if (next >= (directions?.length || 0)) {
        setFinished(true);
        setRunning(false);
        speak('You have reached your destination.');
        return prev;
      }
      speak(directions[next]?.text || '');
      return next;
    });
  }, [directions, speak]);

  const start = useCallback(() => {
    setStepIndex(0);
    setFinished(false);
    setRunning(true);
    if (directions?.[0]) speak(directions[0].text);
  }, [directions, speak]);

  const pause = useCallback(() => setRunning(false), []);
  const resume = useCallback(() => setRunning(true), []);
  const reset = useCallback(() => {
    setStepIndex(0);
    setRunning(false);
    setFinished(false);
  }, []);

  const markArrived = useCallback(() => {
    setFinished(true);
    setRunning(false);
    speak('You have reached your destination.');
  }, [speak]);

  const progress = directions?.length > 1
    ? Math.round((stepIndex / (directions.length - 1)) * 100)
    : 0;

  return {
    stepIndex, running, finished, voiceEnabled, setVoiceEnabled, toggleVoice,
    start, pause, resume, reset, nextStep, goToStep, markArrived, progress,
  };
}
