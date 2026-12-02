import { useState, useRef, useCallback } from 'react';

export function useNavigation(directions) {
  const [stepIndex, setStepIndex] = useState(0);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);

  const goToStep = useCallback((index) => {
    if (!directions?.length) return;
    const clamped = Math.max(0, Math.min(index, directions.length - 1));
    setStepIndex(clamped);
    if (clamped >= directions.length - 1) {
      setFinished(true);
      setRunning(false);
    }
  }, [directions]);

  const nextStep = useCallback(() => {
    setStepIndex(prev => {
      const next = prev + 1;
      if (next >= (directions?.length || 0)) {
        setFinished(true);
        setRunning(false);
        return prev;
      }
      return next;
    });
  }, [directions]);

  const prevStep = useCallback(() => {
    setFinished(false);
    setStepIndex(prev => Math.max(0, prev - 1));
  }, []);

  const start = useCallback(() => {
    setStepIndex(0);
    setFinished(false);
    setRunning(true);
  }, []);

  const pause  = useCallback(() => setRunning(false), []);
  const resume = useCallback(() => { if (!finished) setRunning(true); }, [finished]);

  const restart = useCallback(() => {
    setStepIndex(0);
    setFinished(false);
    setRunning(true);
  }, []);

  const reset = useCallback(() => {
    setStepIndex(0);
    setRunning(false);
    setFinished(false);
  }, []);

  const markArrived = useCallback(() => {
    setFinished(true);
    setRunning(false);
  }, []);

  const progress = directions?.length > 1
    ? Math.round((stepIndex / (directions.length - 1)) * 100)
    : 0;

  return {
    stepIndex, running, finished,
    start, pause, resume, restart, reset, nextStep, prevStep, goToStep, markArrived,
    progress,
  };
}
