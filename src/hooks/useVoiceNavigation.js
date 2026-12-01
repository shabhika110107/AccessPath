import { useRef, useCallback, useState } from 'react';

export function useVoiceNavigation() {
  const [enabled, setEnabled] = useState(false);
  const lastSpokenRef = useRef('');
  const synthRef = useRef(window.speechSynthesis);

  const speak = useCallback((text, force = false) => {
    if (!enabled || !synthRef.current) return;
    if (!force && text === lastSpokenRef.current) return; // avoid repeating
    lastSpokenRef.current = text;
    synthRef.current.cancel();
    const utt = new SpeechSynthesisUtterance(text);
    utt.rate = 0.92;
    utt.pitch = 1.0;
    utt.volume = 1.0;
    synthRef.current.speak(utt);
  }, [enabled]);

  const replay = useCallback((text) => speak(text, true), [speak]);

  const announce = useCallback((type, data = {}) => {
    if (!enabled) return;
    const msgs = {
      start:      `Starting navigation to ${data.dest || 'your destination'}.`,
      turn_right: `In ${data.dist || 10} metres, turn right.`,
      turn_left:  `In ${data.dist || 10} metres, turn left.`,
      straight:   `Walk straight for ${data.dist || 10} metres.`,
      stairs_up:  `Climb the stairs to Floor ${data.floor ?? 1}.`,
      stairs_down:`Descend the stairs to Floor ${data.floor ?? 0}.`,
      elevator:   `Take the elevator to Floor ${data.floor ?? 1}.`,
      enter:      `Enter ${data.name || 'the building'}.`,
      arrive:     `You have reached your destination, ${data.dest || ''}.`,
      offroute:   'You are off route. Recalculating.',
      recalc:     'Route recalculated.',
      outside:    'You are currently outside Sri Eshwar College campus.',
    };
    speak(msgs[type] || type);
  }, [enabled, speak]);

  const mute = useCallback(() => {
    setEnabled(false);
    synthRef.current?.cancel();
  }, []);

  const unmute = useCallback(() => setEnabled(true), []);
  const toggle = useCallback(() => setEnabled(v => !v), []);

  return { enabled, speak, replay, announce, mute, unmute, toggle };
}
