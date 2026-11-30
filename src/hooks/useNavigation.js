import { useState, useRef, useCallback, useEffect } from 'react';

export function useNavigation(path, directions) {
  const [stepIndex, setStepIndex] = useState(0);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const timerRef = useRef(null);

  const speak = useCallback((text) => {
    if (!voiceEnabled || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utt = new SpeechSynthesisUtterance(text);
    utt.rate = 0.95;
    window.speechSynthesis.speak(utt);
  }, [voiceEnabled]);

  const advance = useCallback(() => {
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

  useEffect(() => {
    if (running && !finished) {
      timerRef.current = setInterval(advance, 3000);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [running, finished, advance]);

  const start = useCallback(() => {
    setStepIndex(0);
    setFinished(false);
    setRunning(true);
    if (directions?.[0]) speak(directions[0].text);
  }, [directions, speak]);

  const pause = useCallback(() => setRunning(false), []);
  const resume = useCallback(() => setRunning(true), []);
  const reset = useCallback(() => { setStepIndex(0); setRunning(false); setFinished(false); }, []);
  const nextStep = useCallback(() => advance(), [advance]);

  const progress = directions?.length ? Math.round((stepIndex / (directions.length - 1)) * 100) : 0;

  return { stepIndex, running, finished, voiceEnabled, setVoiceEnabled, start, pause, resume, reset, nextStep, progress };
}
