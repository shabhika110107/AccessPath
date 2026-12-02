import { useRef, useCallback, useState, useEffect } from 'react';

// Root cause of silence: speechSynthesis.speak() is blocked before a user gesture.
// Fix: only speak after the user has explicitly clicked a button (Start Navigation
// or Enable Voice). We track `unlocked` separately from `enabled`.

export function useVoiceNavigation() {
  const [enabled, setEnabled] = useState(false);
  const [supported, setSupported] = useState(true);
  const [voiceError, setVoiceError] = useState(null);

  const synthRef = useRef(null);
  const voiceRef = useRef(null);       // selected English voice
  const lastSpokenRef = useRef('');
  const unlockedRef = useRef(false);   // true after first user-gesture speak

  // Initialise synthesis and load voices
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!window.speechSynthesis) {
      setSupported(false);
      setVoiceError('Speech synthesis is not supported in this browser.');
      return;
    }
    synthRef.current = window.speechSynthesis;

    function pickVoice() {
      const voices = synthRef.current.getVoices();
      if (!voices.length) return;
      // Prefer en-IN, then en-GB, then any English voice
      voiceRef.current =
        voices.find(v => v.lang === 'en-IN') ||
        voices.find(v => v.lang === 'en-GB') ||
        voices.find(v => v.lang.startsWith('en')) ||
        voices[0];
    }

    pickVoice();
    // Chrome loads voices asynchronously
    synthRef.current.onvoiceschanged = pickVoice;

    return () => {
      if (synthRef.current) synthRef.current.onvoiceschanged = null;
    };
  }, []);

  // Core speak function — called only after user gesture
  const speak = useCallback((text, force = false) => {
    if (!enabled) return;
    if (!supported || !synthRef.current) {
      setVoiceError('Speech synthesis unavailable.');
      return;
    }
    if (!force && text === lastSpokenRef.current) return;

    lastSpokenRef.current = text;

    // Cancel any current speech before queuing new one
    try { synthRef.current.cancel(); } catch (_) {}

    const utt = new SpeechSynthesisUtterance(text);
    utt.rate = 0.9;
    utt.pitch = 1.0;
    utt.volume = 1.0;
    if (voiceRef.current) utt.voice = voiceRef.current;

    utt.onerror = e => {
      // 'interrupted' is normal when cancel() is called — not a real error
      if (e.error !== 'interrupted' && e.error !== 'canceled') {
        setVoiceError(`Speech error: ${e.error}`);
      }
    };

    try {
      synthRef.current.speak(utt);
      unlockedRef.current = true;
      setVoiceError(null);
    } catch (e) {
      setVoiceError('Could not play voice. Tap the speaker icon to enable audio.');
    }
  }, [enabled, supported]);

  // Unlock speech synthesis on first user interaction
  // Must be called from a click handler (not useEffect)
  const unlock = useCallback(() => {
    if (!synthRef.current || unlockedRef.current) return;
    // Speak a silent utterance to unlock the audio context
    const silent = new SpeechSynthesisUtterance('');
    silent.volume = 0;
    try {
      synthRef.current.speak(silent);
      unlockedRef.current = true;
    } catch (_) {}
  }, []);

  const replay = useCallback(() => {
    if (lastSpokenRef.current) speak(lastSpokenRef.current, true);
  }, [speak]);

  const announce = useCallback((type, data = {}) => {
    if (!enabled) return;
    const msgs = {
      start:        `Starting navigation to ${data.dest || 'your destination'}.`,
      turn_right:   `In ${data.dist || 10} metres, turn right.`,
      turn_left:    `In ${data.dist || 10} metres, turn left.`,
      straight:     `Walk straight for ${data.dist || 10} metres.`,
      stairs_up:    `Climb the stairs to floor ${data.floor ?? 1}.`,
      stairs_down:  `Descend the stairs to floor ${data.floor ?? 0}.`,
      elevator:     `Take the elevator to floor ${data.floor ?? 1}.`,
      enter:        `Enter ${data.name || 'the building'}.`,
      arrive:       `You have reached your destination, ${data.dest || ''}.`,
      offroute:     'You are off route. Recalculating.',
      wrong_dir:    'You are moving in the wrong direction.',
      recalc:       'Route recalculated.',
      outside:      'You are currently outside Sri Eshwar College campus.',
      poor_gps:     'GPS accuracy is low. Navigation may be less precise.',
    };
    speak(msgs[type] || String(type));
  }, [enabled, speak]);

  const toggle = useCallback(() => {
    setEnabled(v => {
      const next = !v;
      if (!next && synthRef.current) {
        try { synthRef.current.cancel(); } catch (_) {}
      }
      return next;
    });
  }, []);

  const enableVoice = useCallback(() => {
    unlock();
    setEnabled(true);
  }, [unlock]);

  const mute = useCallback(() => {
    setEnabled(false);
    try { synthRef.current?.cancel(); } catch (_) {}
  }, []);

  return {
    enabled,
    supported,
    voiceError,
    speak,
    replay,
    announce,
    toggle,
    enableVoice,
    mute,
    unlock,
  };
}
