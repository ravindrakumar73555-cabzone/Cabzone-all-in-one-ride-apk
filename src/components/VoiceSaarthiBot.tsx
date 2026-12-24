import React, { useState, useEffect, useRef } from 'react';
import {
  Mic,
  Square,
  Volume2,
  X,
  Check,
  Headphones,
} from 'lucide-react';
import { LocationPoint, VehicleCategory, RideOption } from '../types';
import { POPULAR_LOCATIONS } from '../data/mockData';
import { generateLiveRideOptions } from '../services/pricingEngine';
import { getPermissionStatus } from '../services/permissionService';
import { PermissionModal } from './PermissionModal';
import saarthiGirlAvatar from '../assets/images/saarthi_girl_assistant_1795959046722.jpg';

interface VoiceSaarthiBotProps {
  pickup: LocationPoint;
  selectedCategory: VehicleCategory;
  onDestinationSelected: (loc: LocationPoint) => void;
  onCategoryChange?: (category: VehicleCategory) => void;
  onCompareRides: () => void;
  onDirectBook?: (option: RideOption) => void;
}

type ConversationStage =
  | 'intro'
  | 'ask_vehicle_type'
  | 'ask_confirmation'
  | 'booking_confirmed'
  | 'booking_cancelled';

// Comprehensive Hindi location matcher
function parseHindiDestination(rawText: string): LocationPoint | null {
  const normalized = rawText.toLowerCase().trim();
  if (!normalized) return null;

  for (const loc of POPULAR_LOCATIONS) {
    const locName = loc.name.toLowerCase();
    const shortName = loc.shortName.toLowerCase();
    const city = loc.city.toLowerCase();

    if (
      normalized.includes(shortName) ||
      normalized.includes(locName) ||
      (normalized.includes(city) && shortName.split(' ').some((w) => normalized.includes(w)))
    ) {
      return loc;
    }
  }

  const hindiKeywords: { match: RegExp; loc: LocationPoint }[] = [
    {
      match: /(रेलवे\s*स्टेशन|स्टेशन|railway\s*station|station)/i,
      loc: POPULAR_LOCATIONS.find((l) => l.shortName.includes('Station')) || POPULAR_LOCATIONS[1],
    },
    {
      match: /(घंटा\s*घर|क्लॉक\s*टावर|clock\s*tower)/i,
      loc: POPULAR_LOCATIONS.find((l) => l.shortName.includes('Clock')) || POPULAR_LOCATIONS[2],
    },
    {
      match: /(एयरपोर्ट|हवाई\s*अड्डा|airport|t3|terminal)/i,
      loc: POPULAR_LOCATIONS.find((l) => l.shortName.includes('Airport')) || POPULAR_LOCATIONS[6],
    },
    {
      match: /(मॉल|mbd|mall)/i,
      loc: POPULAR_LOCATIONS.find((l) => l.shortName.includes('Mall')) || POPULAR_LOCATIONS[3],
    },
    {
      match: /(यूनिवर्सिटी|pau|college)/i,
      loc: POPULAR_LOCATIONS.find((l) => l.shortName.includes('PAU')) || POPULAR_LOCATIONS[4],
    },
    {
      match: /(कनाट\s*प्लेस|cp|connaught)/i,
      loc: POPULAR_LOCATIONS.find((l) => l.shortName.includes('Connaught')) || POPULAR_LOCATIONS[5],
    },
    {
      match: /(हावड़ा|हावड़ा\s*स्टेशन|howrah)/i,
      loc: POPULAR_LOCATIONS.find((l) => l.shortName.includes('Howrah')) || POPULAR_LOCATIONS[0],
    },
    {
      match: /(दिल्ली|delhi|new\s*delhi)/i,
      loc: POPULAR_LOCATIONS.find((l) => l.shortName.includes('Connaught')) || POPULAR_LOCATIONS[5],
    },
  ];

  for (const item of hindiKeywords) {
    if (item.match.test(normalized)) {
      return item.loc;
    }
  }

  if (normalized.includes('जाना') || normalized.includes('chalo') || normalized.includes('chale')) {
    return POPULAR_LOCATIONS[1];
  }

  return null;
}

/**
 * Selects the warmest, most natural human female Hindi/Indian voice available on the device.
 */
function pickHumanFemaleHindiVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  if (!voices || voices.length === 0) return null;

  const scoreVoice = (v: SpeechSynthesisVoice): number => {
    const lang = v.lang.toLowerCase();
    const name = v.name.toLowerCase();
    let score = 0;

    // Language affinity
    if (lang === 'hi-in' || lang === 'hi_in') score += 60;
    else if (lang.startsWith('hi')) score += 45;
    else if (lang === 'en-in' || lang === 'en_in') score += 20;

    // Natural / Neural / Human quality engines
    if (name.includes('natural')) score += 40;
    if (name.includes('neural')) score += 35;
    if (name.includes('google') && (lang.includes('hi') || name.includes('हिन्दी') || name.includes('hindi'))) score += 35;
    if (name.includes('online')) score += 15;

    // Female human voice names (Swara, Heera, Kalpana, Lekha, Aditi, Priya, Raveena, Neerja)
    const femaleHints = ['swara', 'heera', 'kalpana', 'lekha', 'aditi', 'priya', 'raveena', 'neerja', 'kiyara', 'female', 'woman', 'हिन्दी'];
    if (femaleHints.some((hint) => name.includes(hint))) score += 30;

    // Penalize clearly male voices so Saarthi keeps a sweet female human tone
    const maleHints = ['madhur', 'prabhat', 'rishi', 'hemant', 'male', 'man'];
    if (maleHints.some((hint) => name.includes(hint))) score -= 35;

    return score;
  };

  const sorted = [...voices].sort((a, b) => scoreVoice(b) - scoreVoice(a));
  return scoreVoice(sorted[0]) > 0 ? sorted[0] : null;
}

// Synthesizes a soft warm chime via Web Audio API
function playChime(type: 'intro' | 'confirm' | 'ding' = 'intro') {
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    if (type === 'intro') {
      osc.frequency.setValueAtTime(587.33, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.15);
    } else if (type === 'confirm') {
      osc.frequency.setValueAtTime(523.25, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1046.5, ctx.currentTime + 0.2);
    } else {
      osc.frequency.setValueAtTime(659.25, ctx.currentTime);
    }

    gain.gain.setValueAtTime(0.1, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);

    osc.start();
    osc.stop(ctx.currentTime + 0.3);
  } catch {}
}

export const VoiceSaarthiBot: React.FC<VoiceSaarthiBotProps> = ({
  pickup,
  selectedCategory,
  onDestinationSelected,
  onCategoryChange,
  onCompareRides,
  onDirectBook,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [stage, setStage] = useState<ConversationStage>('intro');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [botSpeechText, setBotSpeechText] = useState('');
  const [transcript, setTranscript] = useState('');
  const [detectedDest, setDetectedDest] = useState<LocationPoint | null>(null);
  const [cheapestOption, setCheapestOption] = useState<RideOption | null>(null);
  const [showMicPermissionModal, setShowMicPermissionModal] = useState(false);
  const [avatarLoadError, setAvatarLoadError] = useState(false);
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voiceSource, setVoiceSource] = useState<'elevenlabs' | 'device'>('device');

  // Compact base button size (48px - smaller, neater, >=44px mobile touch target)
  const BASE_BOT_SIZE = 48;

  // Scalable & Draggable Position States
  const [position, setPosition] = useState<{ x: number; y: number } | null>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('cabzone_bot_pos');
        if (saved) return JSON.parse(saved);
      } catch {}
    }
    return null;
  });

  const [scale, setScale] = useState<number>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('cabzone_bot_scale');
        if (saved) {
          const val = parseFloat(saved);
          if (!isNaN(val) && val >= 0.7 && val <= 1.55) return val;
        }
      } catch {}
    }
    return 1.0;
  });

  const [isDragging, setIsDragging] = useState(false);
  const [zoomBadgeText, setZoomBadgeText] = useState<string | null>(null);

  const isCancelledRef = useRef<boolean>(false);
  const recognitionRef = useRef<any>(null);
  const speakTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const zoomTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioUrlRef = useRef<string | null>(null);
  const ttsAbortRef = useRef<AbortController | null>(null);

  // Touch / Mouse Drag & Pinch Gesture Refs
  const dragStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const posStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const hasMovedRef = useRef<boolean>(false);
  const isPointerDownRef = useRef<boolean>(false);
  const isPinchingRef = useRef<boolean>(false);
  const initialPinchDistRef = useRef<number>(0);
  const initialScaleRef = useRef<number>(1.0);
  const lastTouchHandledAtRef = useRef<number>(0);

  // Pre-load & subscribe to browser SpeechSynthesis human voices
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    const loadVoices = () => {
      const list = window.speechSynthesis.getVoices();
      if (list.length > 0) {
        setAvailableVoices(list);
      }
    };

    loadVoices();
    window.speechSynthesis.addEventListener('voiceschanged', loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', loadVoices);
    };
  }, []);

  // Clean up active audio, speech, and recognition on unmount
  useEffect(() => {
    return () => {
      isCancelledRef.current = true;
      if (speakTimerRef.current) clearTimeout(speakTimerRef.current);
      if (zoomTimeoutRef.current) clearTimeout(zoomTimeoutRef.current);
      if (ttsAbortRef.current) {
        ttsAbortRef.current.abort();
        ttsAbortRef.current = null;
      }
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.onended = null;
        audioRef.current.onerror = null;
        audioRef.current = null;
      }
      if (audioUrlRef.current) {
        URL.revokeObjectURL(audioUrlRef.current);
        audioUrlRef.current = null;
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {}
      }
    };
  }, []);

  // Responsive default position (bottom-right, compact)
  useEffect(() => {
    if (typeof window !== 'undefined' && !position) {
      const defaultX = Math.max(12, window.innerWidth - 68);
      const defaultY = Math.max(72, window.innerHeight - 135);
      setPosition({ x: defaultX, y: defaultY });
    }
  }, [position]);

  // Keep inside viewport on window resize
  useEffect(() => {
    const handleResize = () => {
      if (typeof window === 'undefined') return;
      setPosition((prev) => {
        if (!prev) return null;
        const size = BASE_BOT_SIZE * scale;
        return {
          x: Math.max(8, Math.min(window.innerWidth - size - 8, prev.x)),
          y: Math.max(54, Math.min(window.innerHeight - size - 8, prev.y)),
        };
      });
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [scale]);

  const showZoomBadge = (text: string) => {
    setZoomBadgeText(text);
    if (zoomTimeoutRef.current) clearTimeout(zoomTimeoutRef.current);
    zoomTimeoutRef.current = setTimeout(() => setZoomBadgeText(null), 1300);
  };

  // Clamp coordinates cleanly inside screen bounds
  const clampPos = (rawX: number, rawY: number, currentScale = scale) => {
    const scaledSize = BASE_BOT_SIZE * currentScale;
    const maxX = Math.max(8, window.innerWidth - scaledSize - 8);
    const maxY = Math.max(54, window.innerHeight - scaledSize - 8);
    return {
      x: Math.max(8, Math.min(maxX, rawX)),
      y: Math.max(54, Math.min(maxY, rawY)),
    };
  };

  // Touch Drag (1 Finger) & Pinch-to-Zoom (2 Fingers)
  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2) {
      isPinchingRef.current = true;
      isPointerDownRef.current = false;
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      initialPinchDistRef.current = Math.hypot(dx, dy);
      initialScaleRef.current = scale;
      return;
    }

    if (e.touches.length === 1) {
      isPinchingRef.current = false;
      isPointerDownRef.current = true;
      hasMovedRef.current = false;
      const touch = e.touches[0];
      dragStartRef.current = { x: touch.clientX, y: touch.clientY };
      posStartRef.current = position || {
        x: Math.max(12, window.innerWidth - 68),
        y: Math.max(72, window.innerHeight - 135),
      };
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2 && isPinchingRef.current) {
      e.preventDefault();
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      if (initialPinchDistRef.current > 0) {
        const nextScale = Math.min(
          1.55,
          Math.max(0.7, Number((initialScaleRef.current * (dist / initialPinchDistRef.current)).toFixed(2)))
        );
        setScale(nextScale);
        showZoomBadge(`${Math.round(nextScale * 100)}%`);
        try {
          localStorage.setItem('cabzone_bot_scale', nextScale.toString());
        } catch {}
      }
      return;
    }

    if (e.touches.length === 1 && isPointerDownRef.current) {
      const touch = e.touches[0];
      const dx = touch.clientX - dragStartRef.current.x;
      const dy = touch.clientY - dragStartRef.current.y;

      if (!hasMovedRef.current && Math.hypot(dx, dy) > 6) {
        hasMovedRef.current = true;
        setIsDragging(true);
      }

      if (hasMovedRef.current) {
        e.preventDefault();
        const clamped = clampPos(posStartRef.current.x + dx, posStartRef.current.y + dy);
        setPosition(clamped);
      }
    }
  };

  const handleTouchEnd = () => {
    if (isPinchingRef.current) {
      isPinchingRef.current = false;
      return;
    }

    if (isPointerDownRef.current) {
      isPointerDownRef.current = false;
      setIsDragging(false);

      if (hasMovedRef.current) {
        setPosition((curr) => {
          if (curr) {
            try {
              localStorage.setItem('cabzone_bot_pos', JSON.stringify(curr));
            } catch {}
          }
          return curr;
        });
      } else {
        lastTouchHandledAtRef.current = Date.now();
        handleBotTap();
      }
    }
  };

  // Mouse Drag for desktop/trackpad
  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    isPointerDownRef.current = true;
    hasMovedRef.current = false;
    dragStartRef.current = { x: e.clientX, y: e.clientY };
    posStartRef.current = position || {
      x: Math.max(12, window.innerWidth - 68),
      y: Math.max(72, window.innerHeight - 135),
    };

    const onMouseMove = (moveEvt: MouseEvent) => {
      if (!isPointerDownRef.current) return;
      const dx = moveEvt.clientX - dragStartRef.current.x;
      const dy = moveEvt.clientY - dragStartRef.current.y;

      if (!hasMovedRef.current && Math.hypot(dx, dy) > 5) {
        hasMovedRef.current = true;
        setIsDragging(true);
      }

      if (hasMovedRef.current) {
        setPosition(clampPos(posStartRef.current.x + dx, posStartRef.current.y + dy));
      }
    };

    const onMouseUp = () => {
      isPointerDownRef.current = false;
      setIsDragging(false);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);

      if (hasMovedRef.current) {
        setPosition((curr) => {
          if (curr) {
            try {
              localStorage.setItem('cabzone_bot_pos', JSON.stringify(curr));
            } catch {}
          }
          return curr;
        });
      }
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  };

  const handleBotClick = (e: React.MouseEvent) => {
    // Ignore synthetic click immediately following touchend or drag
    if (Date.now() - lastTouchHandledAtRef.current < 450 || hasMovedRef.current) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    handleBotTap();
  };

  const stopActiveAudio = () => {
    if (speakTimerRef.current) {
      clearTimeout(speakTimerRef.current);
      speakTimerRef.current = null;
    }
    if (ttsAbortRef.current) {
      ttsAbortRef.current.abort();
      ttsAbortRef.current = null;
    }
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
      audioRef.current = null;
    }
    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  };

  // Fallback to natural human female voice on device when ElevenLabs is unavailable
  const speakWithBrowserFallback = (text: string, onDone?: () => void) => {
    if (typeof window === 'undefined' || isCancelledRef.current) return;
    setVoiceSource('device');

    if (!('speechSynthesis' in window)) {
      setIsSpeaking(false);
      if (onDone) onDone();
      return;
    }

    try {
      window.speechSynthesis.cancel();
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }

      // Brief 50ms yield prevents Chrome from dropping speech immediately after cancel()
      speakTimerRef.current = setTimeout(() => {
        if (isCancelledRef.current) return;

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'hi-IN';
        utterance.rate = 0.93;
        utterance.pitch = 1.07;
        utterance.volume = 1.0;

        const voicesNow =
          availableVoices.length > 0 ? availableVoices : window.speechSynthesis.getVoices();
        const humanVoice = pickHumanFemaleHindiVoice(voicesNow);
        if (humanVoice) {
          utterance.voice = humanVoice;
        }

        utterance.onend = () => {
          setIsSpeaking(false);
          if (!isCancelledRef.current && onDone) {
            onDone();
          }
        };

        utterance.onerror = () => {
          setIsSpeaking(false);
          if (!isCancelledRef.current && onDone) {
            onDone();
          }
        };

        window.speechSynthesis.speak(utterance);
      }, 50);
    } catch {
      setIsSpeaking(false);
      if (onDone) onDone();
    }
  };

  // Natural Human Voice Synthesizer (ElevenLabs HD server proxy with instant device fallback)
  const speakHindi = async (text: string, onDone?: () => void) => {
    if (typeof window === 'undefined') return;

    stopActiveAudio();
    setBotSpeechText(text);
    setIsSpeaking(true);

    const controller = new AbortController();
    ttsAbortRef.current = controller;

    try {
      const response = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: text.slice(0, 400), voice: 'saarthi' }),
        signal: controller.signal,
      });

      if (isCancelledRef.current || ttsAbortRef.current !== controller) {
        return;
      }

      if (!response.ok) {
        speakWithBrowserFallback(text, onDone);
        return;
      }

      const audioBlob = await response.blob();
      if (isCancelledRef.current || ttsAbortRef.current !== controller || audioBlob.size === 0) {
        if (!isCancelledRef.current && ttsAbortRef.current === controller) {
          speakWithBrowserFallback(text, onDone);
        }
        return;
      }

      const objectUrl = URL.createObjectURL(audioBlob);
      audioUrlRef.current = objectUrl;

      const audio = new Audio(objectUrl);
      audioRef.current = audio;
      setVoiceSource('elevenlabs');

      audio.onended = () => {
        if (audioUrlRef.current === objectUrl) {
          URL.revokeObjectURL(objectUrl);
          audioUrlRef.current = null;
        }
        if (audioRef.current === audio) {
          audioRef.current = null;
        }
        setIsSpeaking(false);
        if (!isCancelledRef.current && onDone) {
          onDone();
        }
      };

      audio.onerror = () => {
        if (audioUrlRef.current === objectUrl) {
          URL.revokeObjectURL(objectUrl);
          audioUrlRef.current = null;
        }
        if (audioRef.current === audio) {
          audioRef.current = null;
        }
        if (!isCancelledRef.current) {
          speakWithBrowserFallback(text, onDone);
        }
      };

      await audio.play();
    } catch (err: any) {
      if (err?.name === 'AbortError' || isCancelledRef.current) {
        return;
      }
      speakWithBrowserFallback(text, onDone);
    }
  };

  // Step 1: Start Saarthi Bot with human-like greeting
  const startSaarthiFlow = () => {
    isCancelledRef.current = false;
    setIsOpen(true);
    setTranscript('');
    setDetectedDest(null);
    setCheapestOption(null);
    setStage('intro');

    playChime('intro');

    const introText = 'नमस्ते! मेरा नाम Cabzone सारथी है, बताइए मैं आपकी क्या सहायता करूँ?';
    speakHindi(introText, () => {
      startListeningForDestination();
    });
  };

  // Step 2: Listen for Destination
  const startListeningForDestination = () => {
    if (isCancelledRef.current) return;
    setIsListening(true);
    setTranscript('आपकी बात सुन रही हूँ... बोलिए, आपको कहाँ जाना है?');

    startBrowserRecognition((spokenText) => {
      setTranscript(spokenText);
      const dest = parseHindiDestination(spokenText);
      if (dest) {
        setDetectedDest(dest);
        onDestinationSelected(dest);

        setStage('ask_vehicle_type');
        playChime('ding');
        const askVehicleText = `जी बिल्कुल, ${dest.shortName} के लिए। बताइए आप किस सवारी से जाना पसंद करेंगे — ऑटो, बाइक, या कैब?`;
        speakHindi(askVehicleText, () => {
          startListeningForVehicleType(dest);
        });
      } else {
        speakHindi('माफ़ कीजिए, जगह ठीक से समझ नहीं आई। कृपया दोबारा बोलिए, जैसे रेलवे स्टेशन या एयरपोर्ट।', () => {
          startListeningForDestination();
        });
      }
    });
  };

  // Step 3: Listen for Vehicle Type
  const startListeningForVehicleType = (dest: LocationPoint) => {
    if (isCancelledRef.current) return;
    setIsListening(true);

    startBrowserRecognition((spokenText) => {
      setTranscript(spokenText);
      const low = spokenText.toLowerCase();

      let cat: VehicleCategory = 'cabs';
      if (
        low.includes('ऑटो') ||
        low.includes('auto') ||
        low.includes('rikshaw') ||
        low.includes('रिक्शा') ||
        low.includes('बाइक') ||
        low.includes('bike') ||
        low.includes('moto') ||
        low.includes('मोटर')
      ) {
        cat = 'auto_bike';
      }

      handleSelectVehicleType(cat, dest);
    });
  };

  const handleSelectVehicleType = (cat: VehicleCategory, dest: LocationPoint) => {
    if (onCategoryChange) {
      onCategoryChange(cat);
    }

    const options = generateLiveRideOptions(pickup, dest, cat);
    const lowest = options.length > 0 ? options[0] : null;
    setCheapestOption(lowest);

    setStage('ask_confirmation');
    playChime('ding');

    if (lowest) {
      const confirmText = `आपके लिए सबसे सस्ती सवारी ${lowest.providerName} ${lowest.vehicleType} मिल गई है। इसका किराया सिर्फ ₹${lowest.finalFare} है और यह ${lowest.etaMinutes} मिनट में आ जाएगी। क्या मैं इसे आपके लिए बुक कर दूँ?`;
      speakHindi(confirmText, () => {
        startListeningForConfirmation(lowest);
      });
    } else {
      speakHindi('माफ़ कीजिए, इस रास्ते पर अभी कोई सीधी गाड़ी उपलब्ध नहीं है।', () => {
        onCompareRides();
      });
    }
  };

  // Step 4: Listen for Confirmation
  const startListeningForConfirmation = (lowest: RideOption) => {
    if (isCancelledRef.current) return;
    setIsListening(true);

    startBrowserRecognition((spokenText) => {
      setTranscript(spokenText);
      const low = spokenText.toLowerCase();

      if (
        low.includes('हाँ') ||
        low.includes('ha') ||
        low.includes('haa') ||
        low.includes('कर दो') ||
        low.includes('बुक') ||
        low.includes('yes') ||
        low.includes('chalo')
      ) {
        handleConfirmBooking(lowest);
      } else if (
        low.includes('नहीं') ||
        low.includes('na') ||
        low.includes('no') ||
        low.includes('मत करो') ||
        low.includes('रहने दो') ||
        low.includes('cancel')
      ) {
        handleCancelBooking();
      } else {
        speakHindi('क्या मैं यह सवारी बुक कर दूँ? कृपया हाँ या ना बोलिए।', () => {
          startListeningForConfirmation(lowest);
        });
      }
    });
  };

  const handleConfirmBooking = (lowest: RideOption) => {
    setStage('booking_confirmed');
    playChime('confirm');
    const successText = 'जी बहुत बढ़िया! आपकी सवारी अभी बुक की जा रही है।';
    speakHindi(successText, () => {
      setTimeout(() => {
        setIsOpen(false);
        if (onDirectBook) {
          onDirectBook(lowest);
        } else {
          onCompareRides();
        }
      }, 900);
    });
  };

  const handleCancelBooking = () => {
    setStage('booking_cancelled');
    const cancelText = 'कोई बात नहीं! आप जब चाहें स्क्रीन से अपनी पसंद की गाड़ी चुन सकते हैं। आपकी यात्रा शुभ हो!';
    speakHindi(cancelText, () => {
      setTimeout(() => {
        setIsOpen(false);
      }, 1500);
    });
  };

  const startBrowserRecognition = (onFinalTranscript: (text: string) => void) => {
    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) {
      setIsListening(false);
      return;
    }

    try {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
      const rec = new SpeechRec();
      recognitionRef.current = rec;
      rec.lang = 'hi-IN';
      rec.continuous = false;
      rec.interimResults = true;

      rec.onresult = (evt: any) => {
        let final = '';
        for (let i = evt.resultIndex; i < evt.results.length; ++i) {
          if (evt.results[i].isFinal) {
            final += evt.results[i][0].transcript;
          }
        }
        if (final) {
          setIsListening(false);
          onFinalTranscript(final);
        }
      };

      rec.onerror = () => {
        setIsListening(false);
      };

      rec.onend = () => {
        setIsListening(false);
      };

      rec.start();
    } catch {
      setIsListening(false);
    }
  };

  const handleStop = () => {
    isCancelledRef.current = true;
    stopActiveAudio();
    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch {}
    }
    setIsSpeaking(false);
    setIsListening(false);
    setIsOpen(false);
  };

  const handleBotTap = () => {
    const micStatus = getPermissionStatus('microphone');
    if (micStatus === 'granted') {
      startSaarthiFlow();
    } else {
      setShowMicPermissionModal(true);
    }
  };

  return (
    <>
      {/* 1. COMPACT DRAGGABLE & PINCH-RESIZABLE FLOATING FEMALE ASSISTANT ICON */}
      <div
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchEnd}
        onMouseDown={handleMouseDown}
        style={{
          position: 'fixed',
          left: position ? `${position.x}px` : 'auto',
          top: position ? `${position.y}px` : 'auto',
          right: position ? 'auto' : '14px',
          bottom: position ? 'auto' : '78px',
          zIndex: 45,
          touchAction: 'none',
          transform: `scale(${scale})`,
          transformOrigin: 'center center',
        }}
        className={`select-none ${isDragging ? 'cursor-grabbing scale-105' : 'cursor-grab animate-saarthi-float'} transition-shadow`}
      >
        {/* Temporary scale feedback during pinch */}
        {zoomBadgeText && (
          <div className="absolute -top-7 left-1/2 -translate-x-1/2 bg-slate-900/95 border border-[#8ce80e]/60 text-[#8ce80e] text-[10px] font-mono-num font-bold px-2 py-0.5 rounded-md whitespace-nowrap pointer-events-none shadow-md">
            {zoomBadgeText}
          </div>
        )}

        <button
          type="button"
          onClick={handleBotClick}
          className="relative w-12 h-12 rounded-full bg-slate-900 border-2 border-[#8ce80e] shadow-[0_6px_20px_rgba(140,232,14,0.35)] hover:shadow-[0_6px_24px_rgba(140,232,14,0.6)] flex items-center justify-center transition-transform active:scale-95 cursor-pointer p-0.5"
          title="Cabzone सारथी — उंगली से कहीं भी ले जाएं या बोलकर कैब बुक करें"
          aria-label="Cabzone सारथी वॉइस असिस्टेंट"
        >
          {/* Cute female assistant wearing headset with ear mic */}
          <div className="w-full h-full rounded-full overflow-hidden bg-slate-950 flex items-center justify-center">
            {!avatarLoadError ? (
              <img
                src={saarthiGirlAvatar}
                alt="Cabzone सारथी असिस्टेंट"
                referrerPolicy="no-referrer"
                draggable={false}
                onError={() => setAvatarLoadError(true)}
                className="w-full h-full object-cover object-top pointer-events-none"
              />
            ) : (
              <Headphones className="w-6 h-6 text-[#8ce80e]" />
            )}
          </div>

          {/* Compact ear-mic indicator badge */}
          <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#8ce80e] text-[#080d19] border border-[#080d19] flex items-center justify-center shadow-sm pointer-events-none">
            <Mic className="w-2.5 h-2.5 stroke-[2.75]" />
          </span>
        </button>
      </div>

      {/* 2. ACTIVE CONVERSATIONAL VOICE ASSISTANT MODAL */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="w-full max-w-lg bg-[#0d1527] border-t-2 sm:border-2 border-[#8ce80e]/80 rounded-t-3xl sm:rounded-3xl shadow-2xl p-5 space-y-4 max-h-[85vh] overflow-y-auto">
            
            {/* MODAL HEADER */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-[#8ce80e] bg-slate-900 shrink-0 flex items-center justify-center">
                  {!avatarLoadError ? (
                    <img
                      src={saarthiGirlAvatar}
                      alt="Cabzone सारथी"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top"
                    />
                  ) : (
                    <Headphones className="w-5 h-5 text-[#8ce80e]" />
                  )}
                </div>
                <div>
                  <h3 className="font-display font-black text-base sm:text-lg text-white leading-tight">
                    Cabzone सारथी
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    {voiceSource === 'elevenlabs' ? 'ElevenLabs HD आवाज़' : 'मानवीय आवाज़'} · बोलिए, आपकी सवारी तुरंत बुक होगी
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => speakHindi(botSpeechText)}
                  className="min-h-[40px] px-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-[#8ce80e] text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                  title="दोबारा सुनें"
                >
                  <Volume2 className="w-4 h-4" />
                  <span className="hidden sm:inline">दोबारा सुनें</span>
                </button>

                <button
                  type="button"
                  onClick={handleStop}
                  className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                  aria-label="बंद करें"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* BOT SPEECH BUBBLE */}
            <div className="bg-[#080d19] border border-slate-800 rounded-2xl p-4 space-y-2 shadow-inner">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-bold text-[#8ce80e]">सारथी कह रही हैं:</span>
                {isSpeaking && (
                  <span className="text-slate-400 flex items-center gap-1">
                    <Volume2 className="w-3.5 h-3.5 text-[#8ce80e]" />
                    <span>बोल रही हैं...</span>
                  </span>
                )}
              </div>

              <p className="text-base sm:text-lg font-bold text-white leading-relaxed">
                "{botSpeechText}"
              </p>
            </div>

            {/* CUSTOMER INPUT BUBBLE */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                    isListening
                      ? 'bg-rose-500 text-white shadow-[0_0_15px_rgba(244,63,94,0.6)]'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  <Mic className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <span className="text-[11px] text-slate-400 block font-semibold">
                    {isListening ? 'आपकी आवाज़ सुनी जा रही है...' : 'ग्राहक का जवाब:'}
                  </span>
                  <p className="text-xs sm:text-sm font-semibold text-slate-200 truncate">
                    {transcript || 'बोलिए... (या नीचे से चुनें)'}
                  </p>
                </div>
              </div>

              {isListening && (
                <span className="text-[11px] font-bold text-rose-400 whitespace-nowrap shrink-0">
                  माइक चालू
                </span>
              )}
            </div>

            {/* STAGE 1: Pick Destination Suggestions */}
            {stage === 'intro' && (
              <div className="space-y-1.5">
                <span className="text-[11px] text-slate-400 block font-semibold">
                  बोलें या 1-टैप में चुनें:
                </span>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {POPULAR_LOCATIONS.slice(0, 4).map((loc) => (
                    <button
                      key={loc.name}
                      type="button"
                      onClick={() => {
                        setDetectedDest(loc);
                        onDestinationSelected(loc);
                        setStage('ask_vehicle_type');
                        playChime('ding');
                        const askText = `जी बिल्कुल, ${loc.shortName} के लिए। बताइए आप किस सवारी से जाना पसंद करेंगे — ऑटो, बाइक, या कैब?`;
                        speakHindi(askText, () => {
                          startListeningForVehicleType(loc);
                        });
                      }}
                      className="min-h-[40px] py-1.5 px-3 rounded-lg bg-slate-800 hover:bg-[#8ce80e] hover:text-[#080d19] border border-slate-700 text-xs font-semibold text-slate-200 transition-all cursor-pointer whitespace-nowrap"
                    >
                      {loc.shortName} जाना है
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* STAGE 2: Choose Vehicle Category */}
            {stage === 'ask_vehicle_type' && detectedDest && (
              <div className="space-y-2">
                <span className="text-[11px] text-slate-400 block font-semibold">
                  सवारी का प्रकार चुनें (बोलें या टैप करें):
                </span>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => handleSelectVehicleType('auto_bike', detectedDest)}
                    className="min-h-[60px] py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-[#8ce80e] hover:text-[#080d19] border border-slate-700 text-xs font-bold text-white transition-all flex flex-col items-center justify-center gap-1 cursor-pointer"
                  >
                    <span className="text-xl">🛺</span>
                    <span className="whitespace-nowrap">ऑटो</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSelectVehicleType('auto_bike', detectedDest)}
                    className="min-h-[60px] py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-[#8ce80e] hover:text-[#080d19] border border-slate-700 text-xs font-bold text-white transition-all flex flex-col items-center justify-center gap-1 cursor-pointer"
                  >
                    <span className="text-xl">🏍️</span>
                    <span className="whitespace-nowrap">बाइक</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSelectVehicleType('cabs', detectedDest)}
                    className="min-h-[60px] py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-[#8ce80e] hover:text-[#080d19] border border-slate-700 text-xs font-bold text-white transition-all flex flex-col items-center justify-center gap-1 cursor-pointer"
                  >
                    <span className="text-xl">🚗</span>
                    <span className="whitespace-nowrap">कैब (AC)</span>
                  </button>
                </div>
              </div>
            )}

            {/* STAGE 3: Confirmation Box */}
            {stage === 'ask_confirmation' && cheapestOption && (
              <div className="space-y-2.5">
                <div className="bg-[#080d19] border border-[#8ce80e]/60 rounded-2xl p-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-xl shrink-0">
                      {cheapestOption.logo}
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-sm text-white truncate">
                        {cheapestOption.providerName} · {cheapestOption.vehicleType}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {cheapestOption.etaMinutes} min · ★ {cheapestOption.rating}
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-lg font-mono-num font-black text-[#8ce80e]">
                      ₹{cheapestOption.finalFare}
                    </span>
                    <span className="text-[10px] text-slate-400 block">सबसे कम किराया</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handleConfirmBooking(cheapestOption)}
                    className="min-h-[44px] py-2.5 px-4 rounded-xl font-display font-bold text-xs sm:text-sm bg-gradient-to-r from-[#8ce80e] to-[#a3e635] text-[#080d19] hover:opacity-95 active:scale-95 transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <Check className="w-4 h-4 stroke-[3]" />
                    <span>हाँ, बुक कर दो</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleCancelBooking}
                    className="min-h-[44px] py-2.5 px-4 rounded-xl font-semibold text-xs text-rose-300 hover:text-white bg-rose-950/40 hover:bg-rose-900/60 border border-rose-800/60 active:scale-95 transition-all flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
                  >
                    <span>नहीं, रहने दो</span>
                  </button>
                </div>
              </div>
            )}

            {/* FOOTER ACTIONS */}
            <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={handleStop}
                className="min-h-[40px] py-1.5 px-3 rounded-xl bg-rose-600/20 hover:bg-rose-600/30 text-rose-300 border border-rose-500/40 text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
              >
                <Square className="w-3.5 h-3.5 fill-rose-300" />
                <span>Stop (रोकें)</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  onCompareRides();
                }}
                className="min-h-[40px] text-xs text-[#8ce80e] hover:underline font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <span>सभी किराए देखें →</span>
              </button>
            </div>

          </div>
        </div>
      )}

      {/* RUNTIME MIC PERMISSION MODAL */}
      {showMicPermissionModal && (
        <PermissionModal
          permissionType="microphone"
          onGranted={() => {
            setShowMicPermissionModal(false);
            startSaarthiFlow();
          }}
          onDenied={() => {
            setShowMicPermissionModal(false);
          }}
          onClose={() => setShowMicPermissionModal(false)}
        />
      )}
    </>
  );
};
