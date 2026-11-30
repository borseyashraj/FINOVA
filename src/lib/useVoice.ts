import { useCallback, useEffect, useRef, useState } from 'react';

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: {
    length: number;
    [i: number]: { isFinal: boolean; 0: { transcript: string } };
  };
}

function getRecognitionCtor(): (new () => SpeechRecognitionLike) | null {
  const w = window as unknown as Record<string, unknown>;
  return (w['SpeechRecognition'] ?? w['webkitSpeechRecognition'] ?? null) as
    | (new () => SpeechRecognitionLike)
    | null;
}

export const isSpeechSupported = () => getRecognitionCtor() !== null;

export type MicError = 'unsupported' | 'denied' | 'error';

interface UseVoiceReturn {
  supported: boolean;
  listening: boolean;
  transcript: string;
  error: MicError | null;
  start: () => void;
  stop: () => void;
  resetTranscript: () => void;
  clearError: () => void;
}

/**
 * Web Speech API wrapper. `onFinal` fires with the accumulated final
 * transcript each time a phrase is finalised, so callers can submit
 * complete sentences without waiting for manual stop.
 */
export function useVoice(lang: string, onFinal: (text: string) => void): UseVoiceReturn {
  const supported = isSpeechSupported();
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState<MicError | null>(null);
  const recRef = useRef<SpeechRecognitionLike | null>(null);
  const finalRef = useRef('');
  const wantListeningRef = useRef(false);
  const onFinalRef = useRef(onFinal);
  onFinalRef.current = onFinal;

  useEffect(() => {
    // Language changes take effect on the next recording session.
    if (!listening) return;
    return () => {
      try {
        recRef.current?.stop();
      } catch {
        // recognition already stopped
      }
      recRef.current = null;
      setListening(false);
    };
  }, [lang]); // eslint-disable-line react-hooks/exhaustive-deps

  const start = useCallback(() => {
    const Ctor = getRecognitionCtor();
    if (!Ctor) {
      setError('unsupported');
      return;
    }
    if (wantListeningRef.current) return;
    setError(null);
    finalRef.current = '';
    setTranscript('');

    const rec = new Ctor();
    rec.lang = lang;
    rec.continuous = true;
    rec.interimResults = true;

    rec.onresult = (e) => {
      let interim = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) {
          finalRef.current += r[0].transcript + ' ';
          onFinalRef.current(finalRef.current.trim());
        } else {
          interim += r[0].transcript;
        }
      }
      setTranscript((finalRef.current + interim).trim());
    };
    rec.onerror = (e) => {
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
        setError('denied');
      } else if (e.error !== 'aborted' && e.error !== 'no-speech') {
        setError('error');
      }
      wantListeningRef.current = false;
      setListening(false);
    };
    rec.onend = () => {
      // Chrome stops recognition after silence — restart while the user
      // still wants to be recording so continuous dictation keeps working.
      if (wantListeningRef.current) {
        try {
          rec.start();
          return;
        } catch {
          // fall through to stop
        }
      }
      wantListeningRef.current = false;
      setListening(false);
    };

    recRef.current = rec;
    wantListeningRef.current = true;
    try {
      rec.start();
      setListening(true);
    } catch {
      setError('error');
      wantListeningRef.current = false;
      setListening(false);
    }
  }, [lang]);

  const stop = useCallback(() => {
    wantListeningRef.current = false;
    try {
      recRef.current?.stop();
    } catch {
      // recognition already stopped
    }
    setListening(false);
  }, []);

  const resetTranscript = useCallback(() => {
    finalRef.current = '';
    setTranscript('');
  }, []);

  return {
    supported,
    listening,
    transcript,
    error,
    start,
    stop,
    resetTranscript,
    clearError: () => setError(null),
  };
}
