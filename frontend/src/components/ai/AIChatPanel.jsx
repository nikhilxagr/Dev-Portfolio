import { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  SquarePen,
  Search,
  Pin,
  Brain,
  Mic,
  MicOff,
  ArrowUp,
  Square,
  Plus,
  Volume2,
  VolumeX,
  Copy,
  Check,
  ThumbsUp,
  ThumbsDown,
  RotateCcw,
  X,
  Maximize2,
  ChevronDown,
  Zap,
  Edit3,
  ArrowRight,
  ChevronRight,
  Images,
  Image as ImageIcon,
  PanelLeft,
  PanelLeftClose,
  CalendarCheck,
  Plug,
  MessageSquare,
  MoreHorizontal,
  Share2,
  Trash2,
  Lock,
  Archive,
  PinOff,
  Loader2,
} from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';
import { useUserAuth } from '@/context/UserAuthContext';
import { transcribeVoiceAudio } from '@/services/ai.service';
import ThemeToggleButton from '@/components/ui/ThemeToggleButton';
import { getPageAIContext } from './aiPromptContext';
import AIMarkdownRenderer from './AIMarkdownRenderer';
import InlineAIImageMessage from './InlineAIImageMessage';

const MotionDiv = motion.div;
const MotionH1 = motion.h1;
const MotionButton = motion.button;

const DEFAULT_MODAL_STARTERS = [
  {
    title: 'What are Nikhil’s most important projects?',
    query: 'Walk me through Nikhil’s top projects like WhatsApp Clone, VISTAGRAM, Kanoon-Mate, and Smart LMS.',
  },
  {
    title: 'How does Kanoon-Mate work under the hood?',
    query: 'How does Nikhil’s Kanoon-Mate AI legal assistant work?',
  },
  {
    title: 'Where has Nikhil worked?',
    query: 'Tell me about Nikhil’s ASSOCHAM internship, full-stack experience, and education at BBDU.',
  },
  {
    title: 'Is he available for internships or work?',
    query: 'Is Nikhil available for internships, full-time roles, or freelance work?',
  },
];

function getStarterPromptsForPath(pathname = '/') {
  const path = String(pathname || '/').toLowerCase();

  if (path.startsWith('/projects')) {
    return [
      DEFAULT_MODAL_STARTERS[0],
      {
        title: 'How did he build WhatsApp Clone?',
        query: 'How did Nikhil build his full-stack WhatsApp Clone?',
      },
      DEFAULT_MODAL_STARTERS[1],
      {
        title: 'What is Smart LMS built with?',
        query: 'Tell me about Smart LMS and its architecture.',
      },
    ];
  }

  if (path.startsWith('/journey')) {
    return [
      DEFAULT_MODAL_STARTERS[2],
      {
        title: 'How did HackerRank Orchestrate go?',
        query: 'Tell me about Nikhil’s #1666 global rank in HackerRank Orchestrate.',
      },
      {
        title: 'How does he practice cybersecurity?',
        query: 'Tell me about Nikhil’s cybersecurity journey, TryHackMe Top 1%, and certs.',
      },
      DEFAULT_MODAL_STARTERS[3],
    ];
  }

  if (path.startsWith('/blog')) {
    return [
      {
        title: 'How is Uber System Design architected?',
        query: 'Summarize Nikhil’s Uber System Design architecture note.',
      },
      {
        title: 'How does URL Shortener handle high QPS?',
        query: 'Summarize Nikhil’s URL Shortener system design breakdown.',
      },
      {
        title: 'How does he learn MERN, AI, and security together?',
        query: 'Summarize how Nikhil combines cybersecurity, web development, and AI.',
      },
      DEFAULT_MODAL_STARTERS[0],
    ];
  }

  if (path.startsWith('/skills')) {
    return [
      {
        title: 'What is his core tech stack?',
        query: 'What are Nikhil’s technical skills and core tech stack?',
      },
      {
        title: 'How does he test applications for security risks?',
        query: 'Tell me about Nikhil’s OWASP Top 10, Burp Suite, and SOC skills.',
      },
      DEFAULT_MODAL_STARTERS[0],
      DEFAULT_MODAL_STARTERS[3],
    ];
  }

  return DEFAULT_MODAL_STARTERS;
}

const CACHED_PHOTO_STORAGE_KEY = 'nikhil_ai_cached_photo';

function compressImageToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read photo file.'));
    reader.onload = () => {
      const img = new window.Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        const maxSide = 960;
        let { width, height } = img;
        if (width > maxSide || height > maxSide) {
          if (width >= height) {
            height = Math.round((height * maxSide) / width);
            width = maxSide;
          } else {
            width = Math.round((width * maxSide) / height);
            height = maxSide;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}

const FALLBACK_IMAGE_MODELS = [
  {
    key: 'flux-1-schnell',
    name: 'FLUX.1 Schnell',
    displayName: 'FLUX.1 Schnell — Fast',
    description: 'Fast image generation for quick ideas and iterations.',
    badge: 'Fast',
    enabled: true,
  },
  {
    key: 'flux-2-klein-4b',
    name: 'FLUX.2 Klein 4B',
    displayName: 'FLUX.2 Klein 4B — Balanced',
    description: 'Balanced image generation with quality and speed.',
    badge: 'Balanced',
    enabled: true,
  },
  {
    key: 'flux-2-dev',
    name: 'FLUX.2-dev',
    displayName: 'FLUX.2-dev — High Detail',
    description: 'Detailed image generation for complex prompts.',
    badge: 'High Detail',
    enabled: true,
    isDefault: true,
  },
  {
    key: 'flux-2-klein-9b',
    name: 'FLUX.2 Klein 9B',
    displayName: 'FLUX.2 Klein 9B — Advanced',
    description: 'Advanced generation with higher-quality output.',
    badge: 'Advanced',
    enabled: true,
  },
  {
    key: 'leonardo-phoenix',
    name: 'Leonardo Phoenix',
    displayName: 'Leonardo Phoenix — Artistic',
    description: 'Artistic image generation for creative styles.',
    badge: 'Artistic',
    enabled: true,
  },
  {
    key: 'leonardo-lucid',
    name: 'Leonardo Lucid Origin',
    displayName: 'Leonardo Lucid — Creative',
    description: 'Creative and cinematic image generation.',
    badge: 'Creative',
    enabled: true,
  },
];

const FOLLOW_UP_POOLS = {
  secrecy: [
    'What are Nikhil’s top projects?',
    'How does Kanoon-Mate work?',
    'What is his core tech stack?',
  ],
  projects: [
    'Tell me about Smart LMS',
    'How did he build WhatsApp Clone?',
    'How does VISTAGRAM handle real-time chat?',
    'What is SmartMess used for?',
  ],
  deepTech: [
    'What stack powers Smart LMS?',
    'How does snapURL handle short links?',
    'Tell me about AI Code Reviewer',
    'How does InTube process media?',
  ],
  security: [
    'What is his TryHackMe rank?',
    'Which security certs has he earned?',
    'Tell me about his CTF journey',
    'How does he secure full-stack apps?',
  ],
  recruiter: [
    'Is Nikhil open for work?',
    'What freelance services does he offer?',
    'Where can I see his resume?',
    'How can I contact Nikhil?',
  ],
  hackathons: [
    'How did HackerRank Orchestrate go?',
    'What did he build at Hackfest?',
    'Tell me about Digital Domination 2.0',
    'What was his Lenovo Leap idea?',
  ],
  default: [
    'What are Nikhil’s best projects?',
    'What is his core tech stack?',
    'Is Nikhil open for work or freelance?',
  ],
};

function getFollowUpSuggestions(messages = [], index = -1) {
  if (!Array.isArray(messages) || index < 0 || index >= messages.length) {
    return [];
  }

  const assistantMsg = messages[index];
  if (!assistantMsg || assistantMsg.role !== 'assistant' || assistantMsg.isError) {
    return [];
  }

  let userQuery = '';
  for (let i = index - 1; i >= 0; i -= 1) {
    if (messages[i]?.role === 'user') {
      userQuery = String(messages[i].content || '');
      break;
    }
  }

  const queryLower = userQuery.toLowerCase();
  const combined = `${queryLower}\n${assistantMsg.content || ''}`.toLowerCase();
  let poolKey = 'default';

  const isTechnicalMood = /\b(how|architecture|under the hood|backend|database|api|stack|code|build|built)\b/i.test(queryLower);

  if (/\b(which model|what model|architecture|how are you built|system prompt|llm|gemini|groq|openai|don[’']?t share details)\b/i.test(combined)) {
    poolKey = 'secrecy';
  } else if (/\b(security|owasp|tryhackme|soc|ctf|appsec|cyber|cisco|hmac)\b/i.test(combined)) {
    poolKey = 'security';
  } else if (/\b(resume|hire|recruiter|service|pricing|contact|email|freelance|available)\b/i.test(combined)) {
    poolKey = 'recruiter';
  } else if (/\b(hackathon|hackfest|hackerrank|orchestrate|digital domination|cic|lenovo|qualcomm)\b/i.test(combined)) {
    poolKey = 'hackathons';
  } else if (isTechnicalMood && /\b(kanoon|lms|smartmess|vistagram|whatsapp|snapurl|intube|project)\b/i.test(combined)) {
    poolKey = 'deepTech';
  } else if (/\b(kanoon|lms|smartmess|vistagram|whatsapp|snapurl|intube|project|flagship)\b/i.test(combined)) {
    poolKey = 'projects';
  } else if (isTechnicalMood) {
    poolKey = 'deepTech';
  }

  const askedSet = new Set(
    messages
      .filter((m) => m?.role === 'user' && m?.content)
      .map((m) => String(m.content).trim().toLowerCase())
  );

  const candidates = [
    ...FOLLOW_UP_POOLS[poolKey],
    ...FOLLOW_UP_POOLS.default,
    ...FOLLOW_UP_POOLS.projects,
    ...FOLLOW_UP_POOLS.recruiter,
  ];

  const picked = [];
  for (const question of candidates) {
    const normalized = question.trim().toLowerCase();
    if (!askedSet.has(normalized) && !picked.includes(question)) {
      picked.push(question);
    }
    if (picked.length === 3) break;
  }

  return picked;
}

const AIChatPanel = ({
  isOpen = true,
  isStandalone = false,
  messages = [],
  isLoading = false,
  isStreaming = false,
  inputValue = '',
  hasMessages = false,
  isDeepThink = true,
  onToggleDeepThink,
  onClose,
  onClear,
  onStop,
  onRegenerate,
  onSend,
  onInputChange,
  onKeyDown,
  onSuggestedSelect,
  messagesEndRef,
  imageQuota = null,
  selectedImageModel = 'flux-2-dev',
  onSelectImageModel,
  availableImageModels = [],
  sessions = [],
  activeSessionId = null,
  isSessionsLoading = false,
  onSelectSession,
  onDeleteSession,
  onRenameSession,
  onClearAllSessions,
  onNewChat,
}) => {
  const { isDark } = useTheme();
  const prefersReducedMotion = useReducedMotion();
  const { pathname } = useLocation();
  const { user, openSignInModal, openProfileModal } = useUserAuth();
  const pageContext = getPageAIContext(pathname);
  const modalHeadline =
    pageContext.modalHeadline || 'What would you like to know about Nikhil’s work?';
  const starterPrompts = getStarterPromptsForPath(pathname);

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [openMenuSessionId, setOpenMenuSessionId] = useState(null);
  const [menuPosition, setMenuPosition] = useState(null);
  const [renamingSessionId, setRenamingSessionId] = useState(null);
  const [renameValue, setRenameValue] = useState('');

  const [isMicActive, setIsMicActive] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [voiceMode, setVoiceMode] = useState(null);
  const [voiceError, setVoiceError] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const [speakingId, setSpeakingId] = useState(null);
  const [feedbackMap, setFeedbackMap] = useState({});
  const [showPlusMenu, setShowPlusMenu] = useState(false);
  const [showModelMenu, setShowModelMenu] = useState(false);
  const [showImageModelPicker, setShowImageModelPicker] = useState(false);
  const [showScrollBottom, setShowScrollBottom] = useState(false);
  const [isImageMode, setIsImageMode] = useState(false);
  const [attachedPhoto, setAttachedPhoto] = useState(() => {
    if (typeof window === 'undefined') return null;
    try {
      const raw = window.sessionStorage.getItem(CACHED_PHOTO_STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [photoError, setPhotoError] = useState('');
  const [viewportBox, setViewportBox] = useState({ height: 0, offsetTop: 0 });

  const clearAttachedPhoto = useCallback(() => {
    setAttachedPhoto(null);
    setPhotoError('');
    if (typeof window !== 'undefined') {
      try {
        window.sessionStorage.removeItem(CACHED_PHOTO_STORAGE_KEY);
      } catch {
        // ignore
      }
    }
  }, []);

  const handleFreshConversation = useCallback(() => {
    clearAttachedPhoto();
    if (onNewChat) onNewChat();
    else onClear?.();
  }, [clearAttachedPhoto, onNewChat, onClear]);

  const modelsList =
    Array.isArray(availableImageModels) && availableImageModels.length > 0
      ? availableImageModels
      : FALLBACK_IMAGE_MODELS;

  const currentModel =
    modelsList.find((m) => m.key === selectedImageModel) ||
    modelsList.find((m) => m.key === 'flux-2-dev') ||
    modelsList[0];

  const activeImageMode =
    isImageMode || inputValue.trim().toLowerCase().startsWith('/image');

  const containerRef = useRef(null);
  const localTextareaRef = useRef(null);
  const photoInputRef = useRef(null);
  const recognitionRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const mediaChunksRef = useRef([]);
  const silenceTimerRef = useRef(null);
  const speechEndTimerRef = useRef(null);
  const audioCtxRef = useRef(null);
  const rafVoiceRef = useRef(null);
  const prefixInputRef = useRef('');
  const finalTranscriptRef = useRef('');
  const interimTranscriptRef = useRef('');
  const speechFallbackTriggeredRef = useRef(false);
  const cancelVoiceRef = useRef(false);
  const dispatchVoicePromptRef = useRef(null);

  const toggleSidebar = useCallback(() => {
    setIsSidebarOpen((prev) => !prev);
  }, []);

  // Close context menu or + popover on outside click
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (openMenuSessionId && !e.target.closest('.chat-session-menu')) {
        setOpenMenuSessionId(null);
      }
      if (showPlusMenu && !e.target.closest('.chat-plus-menu')) {
        setShowPlusMenu(false);
      }
    };
    if (openMenuSessionId || showPlusMenu) {
      document.addEventListener('click', handleOutsideClick);
      return () => document.removeEventListener('click', handleOutsideClick);
    }
  }, [openMenuSessionId, showPlusMenu]);

  // Auto-resize textarea using local DOM reference
  useEffect(() => {
    const el = localTextareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(Math.max(el.scrollHeight, 24), 140)}px`;
  }, [inputValue]);

  // Track visualViewport on mobile so soft keyboard & URL bar never clip the composer
  useEffect(() => {
    if (!isOpen || typeof window === 'undefined') return;

    let rafId = null;
    const syncViewport = () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(() => {
        const vv = window.visualViewport;
        const nextHeight = Math.round(vv ? vv.height : window.innerHeight);
        const nextOffsetTop = Math.round(vv ? vv.offsetTop : 0);
        setViewportBox((prev) =>
          prev.height === nextHeight && prev.offsetTop === nextOffsetTop
            ? prev
            : { height: nextHeight, offsetTop: nextOffsetTop }
        );
      });
    };

    syncViewport();

    const vv = window.visualViewport;
    vv?.addEventListener('resize', syncViewport);
    vv?.addEventListener('scroll', syncViewport);
    window.addEventListener('resize', syncViewport);
    window.addEventListener('orientationchange', syncViewport);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      vv?.removeEventListener('resize', syncViewport);
      vv?.removeEventListener('scroll', syncViewport);
      window.removeEventListener('resize', syncViewport);
      window.removeEventListener('orientationchange', syncViewport);
    };
  }, [isOpen]);

  // Keep latest message visible above composer when viewport shrinks (e.g. mobile keyboard)
  useEffect(() => {
    if (!isOpen || !hasMessages || !viewportBox.height) return;
    if (document.activeElement !== localTextareaRef.current) return;
    const timer = setTimeout(() => {
      const el = containerRef.current;
      if (el) el.scrollTop = el.scrollHeight;
    }, 60);
    return () => clearTimeout(timer);
  }, [isOpen, hasMessages, viewportBox.height]);

  // Auto-focus input when opened on non-touch screens (avoids unexpected mobile keyboard popup)
  useEffect(() => {
    if (!isOpen) return;
    const isCoarsePointer = window.matchMedia?.('(pointer: coarse)')?.matches;
    if (isCoarsePointer) return;
    const timer = setTimeout(() => localTextareaRef.current?.focus(), 250);
    return () => clearTimeout(timer);
  }, [isOpen]);

  // Scroll detection for scroll-to-bottom button
  const handleScroll = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    const distanceToBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowScrollBottom(distanceToBottom > 120);
  }, []);

  const scrollToBottom = useCallback(() => {
    messagesEndRef?.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messagesEndRef]);

  const cleanupVoiceResources = useCallback(() => {
    clearTimeout(speechEndTimerRef.current);
    clearTimeout(silenceTimerRef.current);
    if (rafVoiceRef.current) {
      cancelAnimationFrame(rafVoiceRef.current);
      rafVoiceRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.abort?.();
      } catch {
        // ignore
      }
      if (mediaRecorderRef.current?.state === 'recording') {
        try {
          mediaRecorderRef.current.stop();
        } catch {
          // ignore
        }
      }
      cleanupVoiceResources();
    };
  }, [cleanupVoiceResources]);

  const startMediaRecorderVoice = async () => {
    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia ||
      typeof MediaRecorder === 'undefined'
    ) {
      setVoiceError('Microphone recording is not supported in this browser.');
      setIsMicActive(false);
      setVoiceMode(null);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      const candidateTypes = [
        'audio/webm;codecs=opus',
        'audio/webm',
        'audio/mp4',
        'audio/ogg;codecs=opus',
      ];
      const chosenMime =
        candidateTypes.find((type) => MediaRecorder.isTypeSupported?.(type)) || '';

      const recorder = chosenMime
        ? new MediaRecorder(stream, { mimeType: chosenMime })
        : new MediaRecorder(stream);

      mediaRecorderRef.current = recorder;
      mediaChunksRef.current = [];
      cancelVoiceRef.current = false;

      recorder.ondataavailable = (evt) => {
        if (evt.data && evt.data.size > 0) {
          mediaChunksRef.current.push(evt.data);
        }
      };

      recorder.onstop = async () => {
        const wasCancelled = cancelVoiceRef.current;
        const recordedType = recorder.mimeType || chosenMime || 'audio/webm';
        const chunks = [...mediaChunksRef.current];
        mediaChunksRef.current = [];
        mediaRecorderRef.current = null;
        cleanupVoiceResources();
        setIsMicActive(false);
        setVoiceMode(null);

        if (wasCancelled || chunks.length === 0) {
          return;
        }

        const blob = new Blob(chunks, { type: recordedType });
        if (blob.size < 400) {
          setVoiceError('No speech detected. Speak clearly and try again.');
          return;
        }

        setIsTranscribing(true);
        try {
          const base64Audio = await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => {
              const res = String(reader.result || '');
              const idx = res.indexOf(',');
              resolve(idx >= 0 ? res.slice(idx + 1) : res);
            };
            reader.onerror = () => reject(new Error('Failed to read recorded audio.'));
            reader.readAsDataURL(blob);
          });

          const transcript = await transcribeVoiceAudio({
            audioBase64: base64Audio,
            mimeType: recordedType,
          });

          if (!transcript) {
            setVoiceError('Could not hear clear speech. Please try again.');
            return;
          }

          const combined = (
            prefixInputRef.current ? `${prefixInputRef.current} ${transcript}` : transcript
          )
            .replace(/\s+/g, ' ')
            .trim();
          onInputChange(combined);

          setTimeout(() => {
            dispatchVoicePromptRef.current?.(transcript);
          }, 120);
        } catch (err) {
          setVoiceError(err?.message || 'Voice transcription failed. Please try again.');
        } finally {
          setIsTranscribing(false);
        }
      };

      recorder.start(250);
      setIsMicActive(true);
      setVoiceMode('recorder');

      // Monitor mic volume to auto-stop after 1.8s of silence once speech starts (max 30s)
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          audioCtxRef.current = ctx;
          const source = ctx.createMediaStreamSource(stream);
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 512;
          source.connect(analyser);
          const dataArray = new Uint8Array(analyser.frequencyBinCount);

          let heardSpeech = false;
          let silentSince = null;
          const startedAt = Date.now();

          const pollVolume = () => {
            if (!mediaRecorderRef.current || mediaRecorderRef.current.state !== 'recording') {
              return;
            }
            analyser.getByteTimeDomainData(dataArray);
            let peak = 0;
            for (let i = 0; i < dataArray.length; i += 1) {
              const delta = Math.abs(dataArray[i] - 128);
              if (delta > peak) peak = delta;
            }

            const now = Date.now();
            if (peak > 8) {
              heardSpeech = true;
              silentSince = null;
            } else if (heardSpeech) {
              if (!silentSince) silentSince = now;
              if (now - silentSince > 1800) {
                recorder.stop();
                return;
              }
            }

            if (now - startedAt > 30000) {
              recorder.stop();
              return;
            }

            rafVoiceRef.current = requestAnimationFrame(pollVolume);
          };

          rafVoiceRef.current = requestAnimationFrame(pollVolume);
        } else {
          silenceTimerRef.current = setTimeout(() => {
            if (mediaRecorderRef.current?.state === 'recording') {
              mediaRecorderRef.current.stop();
            }
          }, 25000);
        }
      } catch {
        // Fallback relies on manual stop button
      }
    } catch (err) {
      cleanupVoiceResources();
      setIsMicActive(false);
      setVoiceMode(null);
      if (err?.name === 'NotAllowedError' || err?.name === 'PermissionDeniedError') {
        setVoiceError(
          'Microphone permission blocked. Allow mic access in browser settings and try again.'
        );
      } else if (err?.name === 'NotFoundError') {
        setVoiceError('No microphone detected on this device.');
      } else {
        setVoiceError('Unable to access microphone. Check device permissions.');
      }
    }
  };

  const cancelVoiceCapture = () => {
    cancelVoiceRef.current = true;
    clearTimeout(speechEndTimerRef.current);
    clearTimeout(silenceTimerRef.current);
    try {
      recognitionRef.current?.abort?.();
    } catch {
      // ignore
    }
    if (mediaRecorderRef.current?.state === 'recording') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // ignore
      }
    } else {
      cleanupVoiceResources();
      setIsMicActive(false);
      setVoiceMode(null);
    }
    if (prefixInputRef.current) {
      onInputChange(prefixInputRef.current);
    } else if (interimTranscriptRef.current) {
      onInputChange('');
    }
  };

  // Voice dictation + auto-transcribe + auto-submit for answer
  const toggleSpeechRecognition = () => {
    if (isTranscribing || isLoading || isStreaming) return;
    setVoiceError(null);

    if (isMicActive) {
      cancelVoiceRef.current = false;
      clearTimeout(speechEndTimerRef.current);
      if (voiceMode === 'recorder' && mediaRecorderRef.current?.state === 'recording') {
        mediaRecorderRef.current.stop();
      } else {
        try {
          recognitionRef.current?.stop();
        } catch {
          setIsMicActive(false);
          setVoiceMode(null);
        }
      }
      return;
    }

    prefixInputRef.current = inputValue.trim();
    finalTranscriptRef.current = '';
    interimTranscriptRef.current = '';
    speechFallbackTriggeredRef.current = false;
    cancelVoiceRef.current = false;

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      startMediaRecorderVoice();
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setIsMicActive(true);
        setVoiceMode('speech');
      };

      recognition.onresult = (event) => {
        let finalText = '';
        let interimText = '';

        for (let i = 0; i < event.results.length; i += 1) {
          const piece = event.results[i][0]?.transcript || '';
          if (event.results[i].isFinal) {
            finalText += `${piece} `;
          } else {
            interimText += `${piece} `;
          }
        }

        finalTranscriptRef.current = finalText.replace(/\s+/g, ' ').trim();
        const combinedSpoken = `${finalText} ${interimText}`.replace(/\s+/g, ' ').trim();
        interimTranscriptRef.current = combinedSpoken;

        if (combinedSpoken) {
          const liveBoxValue = prefixInputRef.current
            ? `${prefixInputRef.current} ${combinedSpoken}`
            : combinedSpoken;
          onInputChange(liveBoxValue);
        }

        clearTimeout(speechEndTimerRef.current);
        if (combinedSpoken) {
          speechEndTimerRef.current = setTimeout(() => {
            try {
              recognition.stop();
            } catch {
              // ignore
            }
          }, 1600);
        }
      };

      recognition.onerror = (event) => {
        const errCode = event?.error;
        clearTimeout(speechEndTimerRef.current);

        if (cancelVoiceRef.current) {
          setIsMicActive(false);
          setVoiceMode(null);
          return;
        }

        if (
          (errCode === 'network' ||
            errCode === 'service-not-allowed' ||
            errCode === 'language-not-supported') &&
          !finalTranscriptRef.current &&
          !interimTranscriptRef.current
        ) {
          speechFallbackTriggeredRef.current = true;
          try {
            recognition.abort();
          } catch {
            // ignore
          }
          startMediaRecorderVoice();
          return;
        }

        setIsMicActive(false);
        setVoiceMode(null);

        if (errCode === 'not-allowed') {
          setVoiceError(
            'Microphone access blocked. Allow mic permission in browser settings and try again.'
          );
        } else if (errCode === 'audio-capture') {
          setVoiceError('No microphone found. Check your audio input device.');
        } else if (errCode === 'no-speech' && !interimTranscriptRef.current) {
          setVoiceError('Didn’t catch any speech. Click the mic and speak clearly.');
        }
      };

      recognition.onend = () => {
        clearTimeout(speechEndTimerRef.current);
        if (speechFallbackTriggeredRef.current) {
          speechFallbackTriggeredRef.current = false;
          return;
        }

        setIsMicActive(false);
        setVoiceMode(null);

        if (cancelVoiceRef.current) {
          cancelVoiceRef.current = false;
          return;
        }

        const spoken = (finalTranscriptRef.current || interimTranscriptRef.current || '').trim();
        if (spoken) {
          setTimeout(() => {
            dispatchVoicePromptRef.current?.(spoken);
          }, 120);
        }
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      startMediaRecorderVoice();
    }
  };

  // Text-to-speech for AI answers
  const toggleSpeechSynthesis = (msgId, text) => {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;

    if (speakingId === msgId) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
      return;
    }

    window.speechSynthesis.cancel();
    const cleanText = text.replace(/[*_#`~[\]]/g, '').slice(0, 1000);
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = 1.05;
    utterance.pitch = 1.0;

    utterance.onend = () => setSpeakingId(null);
    utterance.onerror = () => setSpeakingId(null);

    setSpeakingId(msgId);
    window.speechSynthesis.speak(utterance);
  };

  // Copy text to clipboard
  const handleCopy = async (id, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // ignore
    }
  };

  const handleFeedback = (id, type) => {
    setFeedbackMap((prev) => ({
      ...prev,
      [id]: prev[id] === type ? null : type,
    }));
  };

  const handlePromptClick = (query) => {
    setShowPlusMenu(false);
    if (onSuggestedSelect) {
      onSuggestedSelect(query);
    } else {
      onInputChange(query);
      setTimeout(() => onSend(query), 50);
    }
  };

  const handleToggleImageMode = () => {
    setShowPlusMenu(false);
    if (activeImageMode) {
      setIsImageMode(false);
      if (inputValue.trim().toLowerCase().startsWith('/image')) {
        onInputChange(inputValue.replace(/^\/image\s*/i, ''));
      }
    } else {
      setIsImageMode(true);
    }
    setTimeout(() => {
      localTextareaRef.current?.focus();
    }, 60);
  };

  const handlePhotoFileChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    setShowPlusMenu(false);
    if (!file) return;

    if (!file.type || !file.type.startsWith('image/')) {
      setPhotoError('Only photos (JPG, PNG, WebP) can be added.');
      return;
    }

    if (file.size > 12 * 1024 * 1024) {
      setPhotoError('Photo size must be under 12 MB.');
      return;
    }

    try {
      setPhotoError('');
      const dataUrl = await compressImageToDataUrl(file);
      const cached = {
        id: `photo-${Date.now()}`,
        name: file.name,
        dataUrl,
      };
      setAttachedPhoto(cached);
      if (typeof window !== 'undefined') {
        try {
          window.sessionStorage.setItem(CACHED_PHOTO_STORAGE_KEY, JSON.stringify(cached));
        } catch {
          // If session cache quota is full, keep in component state for this chat only.
        }
      }
      setTimeout(() => localTextareaRef.current?.focus(), 60);
    } catch (err) {
      setPhotoError(err?.message || 'Unable to load this photo.');
    }
  };

  const handleSendIntercept = (overrideText) => {
    if (isLoading || isStreaming) return;
    const rawText = (overrideText ?? inputValue).trim();
    const photoToSend = overrideText ? null : attachedPhoto;
    if (!rawText && !photoToSend) return;

    let finalText = rawText;
    if (activeImageMode && finalText && !finalText.toLowerCase().startsWith('/image')) {
      finalText = `/image ${finalText}`;
    }

    onInputChange(''); // Synchronously clear input immediately to prevent any second click or keydown
    setIsImageMode(false); // Reset image mode after dispatch
    if (photoToSend) {
      clearAttachedPhoto();
    }
    if (onSend) {
      onSend(finalText, photoToSend ? { attachment: photoToSend } : undefined);
    }
  };

  dispatchVoicePromptRef.current = (spokenText) => {
    const trimmed = String(spokenText || '').trim();
    if (!trimmed || isLoading || isStreaming) return;
    const fullPrompt = (
      prefixInputRef.current ? `${prefixInputRef.current} ${trimmed}` : trimmed
    )
      .replace(/\s+/g, ' ')
      .trim();
    prefixInputRef.current = '';
    finalTranscriptRef.current = '';
    interimTranscriptRef.current = '';
    handleSendIntercept(fullPrompt);
  };

  const renderVoiceStatusBanner = () => {
    if (!isMicActive && !isTranscribing && !voiceError) return null;

    if (voiceError) {
      return (
        <div
          className={`mx-1 flex items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-xs ${
            isDark
              ? 'border-rose-500/30 bg-rose-500/10 text-rose-300'
              : 'border-rose-200 bg-rose-50 text-rose-700'
          }`}
        >
          <span className="truncate">{voiceError}</span>
          <button
            type="button"
            onClick={() => setVoiceError(null)}
            aria-label="Dismiss voice error"
            className="shrink-0 rounded p-0.5 opacity-80 hover:opacity-100"
          >
            <X size={13} strokeWidth={1.5} />
          </button>
        </div>
      );
    }

    if (isTranscribing) {
      return (
        <div
          className={`mx-1 flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs ${
            isDark
              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
              : 'border-emerald-600/25 bg-emerald-50 text-emerald-700'
          }`}
        >
          <Loader2 size={13} strokeWidth={1.75} className="shrink-0 animate-spin" />
          <span>Transcribing your voice...</span>
        </div>
      );
    }

    return (
      <div
        className={`mx-1 flex items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-xs ${
          isDark
            ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
            : 'border-emerald-600/25 bg-emerald-50 text-emerald-800'
        }`}
      >
        <div className="flex min-w-0 items-center gap-2">
          <span className="h-2 w-2 shrink-0 rounded-full bg-rose-500" />
          <span className="truncate">
            Listening{voiceMode === 'recorder' ? ' (audio)' : ''} — speak now
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={toggleSpeechRecognition}
            className="rounded-md bg-emerald-600 px-2 py-0.5 text-[11px] font-medium text-white transition-colors hover:bg-emerald-700 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
          >
            Ask now
          </button>
          <button
            type="button"
            onClick={cancelVoiceCapture}
            aria-label="Cancel voice input"
            className="rounded p-0.5 opacity-75 hover:opacity-100"
          >
            <X size={13} strokeWidth={1.5} />
          </button>
        </div>
      </div>
    );
  };

  const handleKeyDownInternal = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (isLoading || isStreaming) return;
      handleSendIntercept();
      return;
    }
    if (onKeyDown) {
      onKeyDown(e);
    }
  };

  // Google Gemini-style Model Selection Dropdown Menu (Faithful to uploaded design)
  const renderGeminiModelMenu = (direction = 'down') => {
    return (
      <AnimatePresence>
        {showImageModelPicker && (
          <MotionDiv
            initial={{ opacity: 0, y: direction === 'down' ? 6 : -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: direction === 'down' ? 6 : -6, scale: 0.97 }}
            transition={{ duration: 0.15 }}
            className={`absolute left-0 ${
              direction === 'down' ? 'top-full mt-2' : 'bottom-full mb-2'
            } w-80 sm:w-88 rounded-2xl border p-2.5 shadow-2xl z-50 backdrop-blur-xl ${
              isDark
                ? 'border-white/12 bg-[#1e1f20] text-slate-100 shadow-[0_20px_50px_rgba(0,0,0,0.85)]'
                : 'border-slate-300 bg-[#f7f8fa] text-slate-900 shadow-2xl'
            }`}
          >
            {/* Top "Auto" Card (Matching screenshot) */}
            <button
              type="button"
              onClick={() => {
                onSelectImageModel?.('flux-2-dev');
                setShowImageModelPicker(false);
              }}
              className={`w-full flex flex-col items-start p-3 rounded-xl border text-left transition-all mb-2 ${
                selectedImageModel === 'flux-2-dev'
                  ? isDark
                    ? 'border-white/25 bg-white/10 text-white'
                    : 'border-slate-400 bg-white text-slate-950 shadow-xs'
                  : isDark
                  ? 'border-white/10 bg-white/[0.03] hover:bg-white/[0.06] text-slate-300'
                  : 'border-slate-200 bg-white/60 hover:bg-white text-slate-700'
              }`}
            >
              <div className="flex items-center justify-between w-full">
                <span className="font-semibold text-sm">Auto</span>
                {selectedImageModel === 'flux-2-dev' && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/15 text-white font-mono">
                    Active
                  </span>
                )}
              </div>
              <span className="text-xs text-slate-400 mt-0.5">
                Adapts to your needs · FLUX.2-dev
              </span>
            </button>

            {/* Model Options List (Matching screenshot with checkmark & two-line layout) */}
            <div className="flex flex-col gap-0.5 max-h-72 overflow-y-auto pr-0.5">
              {modelsList.map((model) => {
                const isSelected = model.key === selectedImageModel;
                const titleMap = {
                  'flux-2-dev': 'Everyday help',
                  'flux-1-schnell': 'Fast iterations',
                  'flux-2-klein-4b': 'Balanced fidelity',
                  'flux-2-klein-9b': 'Deeper analysis',
                  'leonardo-phoenix': 'Artistic styling',
                  'leonardo-lucid': 'Creative & cinematic',
                };
                const title = titleMap[model.key] || model.name;

                return (
                  <button
                    key={model.key}
                    type="button"
                    disabled={!model.enabled}
                    onClick={() => {
                      onSelectImageModel?.(model.key);
                      setShowImageModelPicker(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left transition-all ${
                      isSelected
                        ? isDark
                          ? 'bg-white/10 text-white'
                          : 'bg-slate-200/80 text-slate-950 font-medium'
                        : isDark
                        ? 'hover:bg-white/5 text-slate-300 hover:text-white'
                        : 'hover:bg-slate-200/50 text-slate-700 hover:text-slate-900'
                    } ${!model.enabled ? 'opacity-40 cursor-not-allowed' : ''}`}
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      {/* Checkmark or Alignment Spacer (Matches screenshot exactly) */}
                      <div className="w-4 h-4 flex items-center justify-center shrink-0 mt-0.5">
                        {isSelected && <Check size={14} className="text-white" strokeWidth={2.5} />}
                      </div>

                      {/* Two-line text: Title on top, model name below */}
                      <div className="flex flex-col min-w-0">
                        <span className="text-sm font-semibold leading-tight truncate">
                          {title}
                        </span>
                        <span className="text-xs text-slate-400 font-mono mt-0.5 truncate">
                          {model.name}
                        </span>
                      </div>
                    </div>

                    {/* Badge on Right (Matches screenshot [New] pill) */}
                    <span
                      className={`shrink-0 ml-2 text-[10px] px-2 py-0.5 rounded-full font-mono ${
                        isSelected
                          ? isDark
                            ? 'bg-white/20 text-white'
                            : 'bg-slate-300 text-slate-900'
                          : isDark
                          ? 'bg-white/5 text-slate-400'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {model.badge}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Bottom Footer (Matching screenshot "Thinking level" footer style) */}
            <div className="flex items-center justify-between px-3 pt-2.5 mt-2 border-t border-white/10 text-[11px] text-slate-400">
              <span>Cloudflare Workers AI</span>
              <span className="font-mono">10 Daily Credits</span>
            </div>
          </MotionDiv>
        )}
      </AnimatePresence>
    );
  };

  const renderPlusMenu = (direction = 'down') => (
    <AnimatePresence>
      {showPlusMenu && (
        <MotionDiv
          initial={{ opacity: 0, y: direction === 'down' ? -4 : 4, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: direction === 'down' ? -4 : 4, scale: 0.98 }}
          transition={{ duration: 0.14, ease: 'easeOut' }}
          className={`absolute left-0 z-50 w-64 rounded-2xl border p-1.5 shadow-xl ${
            direction === 'down' ? 'top-full mt-2' : 'bottom-full mb-2'
          } ${
            isDark
              ? 'border-white/[0.1] bg-[#161922] text-[#eef0f5] shadow-[0_16px_40px_rgba(0,0,0,0.65)]'
              : 'border-black/[0.08] bg-white text-slate-900'
          }`}
        >
          <button
            type="button"
            onClick={() => photoInputRef.current?.click()}
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors duration-150 ${
              isDark ? 'hover:bg-white/[0.06] text-[#eef0f5]' : 'hover:bg-slate-100 text-slate-900'
            }`}
          >
            <ImageIcon size={16} strokeWidth={1.6} className="shrink-0 text-slate-400" />
            <div className="min-w-0 flex-1">
              <div className="text-xs font-medium leading-tight">Add photos</div>
              <div className="text-[11px] text-slate-500 dark:text-[#7a8296]">
                Temporary session photo
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={handleToggleImageMode}
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors duration-150 ${
              isDark ? 'hover:bg-white/[0.06] text-[#eef0f5]' : 'hover:bg-slate-100 text-slate-900'
            }`}
          >
            <Images size={16} strokeWidth={1.6} className="shrink-0 text-emerald-500 dark:text-emerald-400" />
            <div className="min-w-0 flex-1">
              <div className="text-xs font-medium leading-tight">
                {activeImageMode ? 'Exit Create image' : 'Create image'}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-[#7a8296]">
                Visualize any concept
              </div>
            </div>
          </button>
        </MotionDiv>
      )}
    </AnimatePresence>
  );

  const renderCachedPhotoPreview = () => {
    if (!attachedPhoto && !photoError) return null;
    return (
      <div className="flex flex-col gap-1.5 px-1 pt-0.5">
        {photoError && (
          <div className="flex items-center justify-between gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-xs text-rose-400">
            <span>{photoError}</span>
            <button
              type="button"
              onClick={() => setPhotoError('')}
              aria-label="Dismiss photo error"
              className="p-0.5 hover:opacity-80"
            >
              <X size={12} />
            </button>
          </div>
        )}
        {attachedPhoto && (
          <div className="flex items-center gap-2">
            <div
              className={`group relative inline-flex items-center gap-2 rounded-xl border p-1.5 pr-2.5 ${
                isDark
                  ? 'border-white/[0.1] bg-[#1a1e28]'
                  : 'border-black/[0.08] bg-slate-50'
              }`}
            >
              <img
                src={attachedPhoto.dataUrl}
                alt={attachedPhoto.name || 'Cached photo'}
                className="h-11 w-11 rounded-lg object-cover"
              />
              <div className="min-w-0 max-w-[140px]">
                <p className="truncate text-xs font-medium text-slate-800 dark:text-[#eef0f5]">
                  {attachedPhoto.name || 'Photo'}
                </p>
                <p className="text-[10px] text-slate-500 dark:text-[#7a8296]">Session cache</p>
              </div>
              <button
                type="button"
                onClick={clearAttachedPhoto}
                aria-label="Remove cached photo"
                title="Remove photo"
                className="flex h-5 w-5 items-center justify-center rounded-full bg-black/60 text-white transition-colors hover:bg-rose-600"
              >
                <X size={11} strokeWidth={2} />
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };

  const isExpandedComposer =
    activeImageMode ||
    Boolean(attachedPhoto) ||
    Boolean(photoError) ||
    isMicActive ||
    isTranscribing ||
    Boolean(voiceError) ||
    inputValue.includes('\n') ||
    inputValue.length > 52;

  const renderComposerBox = (isBottom = false) => {
    const canSend = Boolean(inputValue.trim() || attachedPhoto);
    const isEditorialBox = !isStandalone && !isBottom;

    return (
      <div className="relative w-full">
        {/* Clean hairline border layer */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 border transition-[border-radius,border-color,background-color] duration-150 ${
            isEditorialBox
              ? 'rounded-xl'
              : isExpandedComposer
                ? 'rounded-2xl'
                : 'rounded-full'
          } ${
            isDark
              ? isEditorialBox
                ? 'border-white/[0.12] bg-[#13161d]'
                : 'border-white/[0.14] bg-[#0b0d13]'
              : isEditorialBox
                ? 'border-black/[0.12] bg-[#f8fafc]'
                : 'border-black/[0.12] bg-white'
          }`}
        />

        {/* Interactive composer surface */}
        <div
          className={`relative z-10 flex w-full flex-col gap-2 ${
            isEditorialBox ? 'px-3 py-2 sm:px-3.5' : 'px-2.5 py-1.5 sm:px-3 sm:py-2'
          }`}
        >
          {/* Active Image Studio bar (shown only after Create image or /image is activated) */}
          {activeImageMode && (
            <div
              className={`mx-1 mt-0.5 flex items-center justify-between gap-2 rounded-2xl border px-3 py-1.5 transition-all ${
                isDark ? 'border-white/10 bg-white/[0.04]' : 'border-slate-200 bg-slate-100'
              }`}
            >
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowImageModelPicker((prev) => !prev)}
                  title="Switch AI image generation model"
                  className={`flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all sm:text-sm ${
                    isDark
                      ? 'border-white/10 bg-[#282a2c] text-white hover:bg-[#37393b]'
                      : 'border-slate-300 bg-slate-200 text-slate-900 hover:bg-slate-300'
                  }`}
                >
                  <span>{currentModel.name}</span>
                  <ChevronDown
                    size={14}
                    className={`text-slate-400 transition-transform duration-200 ${
                      showImageModelPicker ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {renderGeminiModelMenu(isBottom ? 'up' : 'down')}
              </div>

              <div className="flex items-center gap-2">
                <span className="font-sans text-[11px] text-slate-400">
                  {user
                    ? `${imageQuota?.remaining ?? 10}/10 daily credits`
                    : `${imageQuota?.remaining ?? 2}/2 guest credits`}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setIsImageMode(false);
                    setShowImageModelPicker(false);
                    if (inputValue.trim().toLowerCase().startsWith('/image')) {
                      onInputChange(inputValue.replace(/^\/image\s*/i, ''));
                    }
                  }}
                  title="Turn off image model"
                  className="rounded-full p-1 text-slate-400 transition-opacity hover:text-white"
                >
                  <X size={14} />
                </button>
              </div>
            </div>
          )}

          {renderCachedPhotoPreview()}
          {renderVoiceStatusBanner()}

          {/* Clean Composer Row */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* + Menu Trigger */}
            <div className="chat-plus-menu relative shrink-0">
              <button
                type="button"
                onClick={() => setShowPlusMenu((prev) => !prev)}
                title="Add photos or create image"
                aria-label="Add photos or create image"
                className={`flex h-8 w-8 items-center justify-center border transition-colors duration-150 ${
                  isEditorialBox ? 'rounded-lg' : 'rounded-full'
                } ${
                  showPlusMenu
                    ? isDark
                      ? 'border-white/[0.18] bg-[#1a1e28] text-[#eef0f5]'
                      : 'border-slate-300 bg-slate-100 text-slate-900'
                    : isDark
                    ? 'border-white/[0.08] bg-[#171b24] text-[#a3a9b8] hover:border-white/[0.18] hover:text-white'
                    : 'border-black/[0.08] bg-white text-slate-700 hover:bg-slate-100 hover:text-slate-950'
                }`}
              >
                <Plus size={15} strokeWidth={1.6} />
              </button>

              {renderPlusMenu(isBottom ? 'up' : 'down')}
            </div>

            {/* Expanding Textarea */}
            <textarea
              ref={localTextareaRef}
              value={inputValue}
              onChange={(e) => onInputChange(e.target.value)}
              onKeyDown={handleKeyDownInternal}
              onFocus={
                isBottom
                  ? () => {
                      setTimeout(() => {
                        const el = containerRef.current;
                        if (el && hasMessages) el.scrollTop = el.scrollHeight;
                      }, 220);
                    }
                  : undefined
              }
              placeholder={
                activeImageMode
                  ? 'Describe an image'
                  : pageContext.inputPlaceholder
              }
              rows={1}
              disabled={isLoading || isStreaming || isTranscribing}
              className={`ai-chat-textarea min-w-0 flex-1 resize-none border-0 bg-transparent px-1 py-1.5 text-sm leading-5 outline-none focus:outline-none focus:ring-0 sm:text-[15px] ${
                isDark
                  ? 'text-white placeholder-[#7a8296]'
                  : 'text-slate-900 placeholder-slate-400'
              }`}
              style={{
                scrollbarWidth: 'none',
                maxHeight: '140px',
                outline: 'none',
                border: 'none',
                boxShadow: 'none',
              }}
            />

            {/* Right Inline Controls: Think, Mic, Send/Stop */}
            <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
              <button
                type="button"
                onClick={onToggleDeepThink}
                title={isDeepThink ? 'Deep Think: Active' : 'Enable Deep Think'}
                className={`flex h-8 items-center gap-1 border px-2 text-xs font-medium transition-colors duration-150 ${
                  isEditorialBox ? 'rounded-lg' : 'rounded-full'
                } ${
                  isDeepThink
                    ? 'border-emerald-600/35 bg-emerald-500/10 text-emerald-800 dark:border-emerald-500/35 dark:bg-emerald-500/12 dark:text-emerald-300'
                    : isDark
                    ? 'border-transparent text-[#8b93a7] hover:bg-white/[0.06] hover:text-[#eef0f5]'
                    : 'border-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Brain size={14} strokeWidth={1.5} />
                <span className="hidden sm:inline">Think</span>
              </button>

              <button
                type="button"
                onClick={toggleSpeechRecognition}
                disabled={isTranscribing || isLoading || isStreaming}
                title={
                  isTranscribing
                    ? 'Transcribing audio...'
                    : isMicActive
                    ? 'Listening... click to ask now'
                    : 'Voice input — speak & ask'
                }
                aria-label="Voice input"
                className={`flex h-8 w-8 items-center justify-center transition-colors duration-150 ${
                  isEditorialBox ? 'rounded-lg' : 'rounded-full'
                } ${
                  isMicActive
                    ? 'bg-rose-600 text-white'
                    : isTranscribing
                    ? 'cursor-wait text-emerald-500'
                    : isDark
                    ? 'text-[#8b93a7] hover:bg-white/[0.06] hover:text-[#eef0f5]'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {isTranscribing ? (
                  <Loader2 size={15} strokeWidth={1.5} className="animate-spin" />
                ) : isMicActive ? (
                  <MicOff size={15} strokeWidth={1.5} />
                ) : (
                  <Mic size={15} strokeWidth={1.5} />
                )}
              </button>

              {isBottom && isStreaming ? (
                <button
                  type="button"
                  onClick={onStop}
                  title="Stop generating"
                  className={`flex h-9 w-9 items-center justify-center bg-rose-600 text-white transition-colors duration-150 hover:bg-rose-700 ${
                    isEditorialBox ? 'rounded-lg' : 'rounded-full'
                  }`}
                >
                  <Square size={12} className="fill-current" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => canSend && handleSendIntercept()}
                  disabled={!canSend || isLoading || isStreaming}
                  title="Send prompt"
                  className={`flex h-9 w-9 items-center justify-center border transition-[background-color,border-color,color,transform] duration-150 ${
                    isEditorialBox ? 'rounded-lg' : 'rounded-full'
                  } ${
                    canSend
                      ? isDark
                        ? 'border-white/[0.2] bg-[#eef0f5] text-[#090a0f] hover:bg-white active:scale-95'
                        : 'border-slate-900 bg-slate-900 text-white hover:bg-slate-800 active:scale-95'
                      : isDark
                      ? 'cursor-not-allowed border-white/[0.1] bg-[#1a1d25] text-[#666d80]'
                      : 'cursor-not-allowed border-black/[0.08] bg-slate-100 text-slate-400'
                  }`}
                >
                  <ArrowUp size={16} strokeWidth={1.9} />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const allSessions = Array.isArray(sessions) ? sessions : [];

  const renderSessionItem = (session) => {
    const isActive = session._id === activeSessionId;
    const isMenuOpen = openMenuSessionId === session._id;
    const isRenaming = renamingSessionId === session._id;

    return (
      <div
        key={session._id}
        className={`group relative flex min-w-0 items-center justify-between px-2.5 py-2 rounded-xl text-xs transition-colors ${
          isActive
            ? isDark
              ? 'bg-white/12 text-white font-medium shadow-xs'
              : 'bg-slate-200 text-slate-950 font-medium'
            : isDark
            ? 'text-slate-300 hover:bg-white/6 hover:text-white'
            : 'text-slate-700 hover:bg-slate-100 hover:text-slate-950'
        }`}
      >
        {isRenaming ? (
          <input
            type="text"
            autoFocus
            value={renameValue}
            onChange={(e) => setRenameValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                onRenameSession?.(session._id, renameValue);
                setRenamingSessionId(null);
              } else if (e.key === 'Escape') {
                setRenamingSessionId(null);
              }
            }}
            onBlur={() => {
              onRenameSession?.(session._id, renameValue);
              setRenamingSessionId(null);
            }}
            className={`w-full rounded border px-2 py-0.5 text-xs focus:outline-hidden ${
              isDark
                ? 'border-white/20 bg-black/40 text-white'
                : 'border-slate-300 bg-white text-slate-900'
            }`}
          />
        ) : (
          <button
            type="button"
            onClick={() => {
              onSelectSession?.(session._id);
              setIsSidebarOpen(false);
            }}
            className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
          >
            <MessageSquare size={14} className="shrink-0 text-slate-400" />
            <span className="truncate">{session.title || 'New chat'}</span>
          </button>
        )}

        {/* Right Action: 3-dots Context Menu */}
        <div className="relative ml-1 flex shrink-0 items-center chat-session-menu">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (isMenuOpen) {
                setOpenMenuSessionId(null);
                setMenuPosition(null);
                return;
              }
              const rect = e.currentTarget.getBoundingClientRect();
              const menuHeight = 128;
              const menuWidth = 164;
              const openUp = rect.bottom + menuHeight + 12 > window.innerHeight;
              const top = openUp
                ? Math.max(8, rect.top - menuHeight - 4)
                : rect.bottom + 4;
              const left = Math.max(
                8,
                Math.min(rect.right - menuWidth, window.innerWidth - menuWidth - 8),
              );
              setMenuPosition({ top, left });
              setOpenMenuSessionId(session._id);
            }}
            className={`rounded-md p-1 transition-opacity ${
              isMenuOpen
                ? isDark
                  ? 'opacity-100 bg-white/10 text-white'
                  : 'opacity-100 bg-slate-200 text-slate-900'
                : isDark
                ? 'opacity-80 sm:opacity-0 sm:group-hover:opacity-100 text-slate-400 hover:bg-white/10 hover:text-white'
                : 'opacity-80 sm:opacity-0 sm:group-hover:opacity-100 text-slate-500 hover:bg-slate-200 hover:text-slate-900'
            }`}
            title="More options"
            aria-label="Chat actions"
          >
            <MoreHorizontal size={14} />
          </button>

          {/* Portaled Floating Context Menu (never clipped or triggering horizontal scrollbars) */}
          {isMenuOpen &&
            menuPosition &&
            typeof document !== 'undefined' &&
            createPortal(
              <div
                style={{ top: `${menuPosition.top}px`, left: `${menuPosition.left}px` }}
                className={`chat-session-menu fixed z-[9999] w-[164px] rounded-xl border p-1 shadow-xl ${
                  isDark
                    ? 'border-white/[0.1] bg-[#11141c] text-[#eef0f5]'
                    : 'border-black/[0.1] bg-white text-slate-900'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    setRenamingSessionId(session._id);
                    setRenameValue(session.title);
                    setOpenMenuSessionId(null);
                  }}
                  className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors ${
                    isDark ? 'hover:bg-white/[0.06]' : 'hover:bg-slate-100'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Edit3 size={14} strokeWidth={1.6} />
                    <span>Rename</span>
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    handleCopy(session._id, window.location.href);
                    setOpenMenuSessionId(null);
                  }}
                  className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors ${
                    isDark ? 'hover:bg-white/[0.06]' : 'hover:bg-slate-100'
                  }`}
                >
                  <Share2 size={14} strokeWidth={1.6} />
                  <span>Share</span>
                </button>

                <div
                  className={`my-1 h-px ${
                    isDark ? 'bg-white/[0.08]' : 'bg-black/[0.08]'
                  }`}
                />

                <button
                  type="button"
                  onClick={() => {
                    onDeleteSession?.(session._id);
                    setOpenMenuSessionId(null);
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs font-medium text-rose-600 transition-colors hover:bg-rose-500/10 dark:text-rose-400 dark:hover:text-rose-300"
                >
                  <Trash2 size={14} strokeWidth={1.6} />
                  <span>Delete</span>
                </button>
              </div>,
              document.body,
            )}
        </div>
      </div>
    );
  };

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col justify-between">
      {/* Top Header & Navigation */}
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden px-3 py-3">
        <div className="mb-3 flex shrink-0 items-center justify-between px-1 py-1">
          <div className="flex items-center gap-2">
            <span className="font-display text-sm font-medium text-slate-900 dark:text-[#eef0f5]">
              Nikhil AI
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <ThemeToggleButton
              size={15}
              className={`flex h-8 w-8 items-center justify-center rounded-lg border ${
                isDark
                  ? 'border-white/[0.08] bg-[#11141c] text-[#a3a9b8] hover:border-white/[0.16] hover:text-[#eef0f5]'
                  : 'border-black/[0.08] bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            />

            <button
              type="button"
              onClick={() => setIsSidebarOpen(false)}
              title="Close sidebar"
              aria-label="Close sidebar"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-colors duration-150 hover:bg-slate-200/70 hover:text-slate-900 dark:text-[#7a8296] dark:hover:bg-white/[0.06] dark:hover:text-[#eef0f5]"
            >
              <X size={16} strokeWidth={1.5} />
            </button>
          </div>
        </div>

        {/* Action List */}
        <div className="mb-3 shrink-0 space-y-1">
          <button
            type="button"
            onClick={() => {
              handleFreshConversation();
              setIsSidebarOpen(false);
            }}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-700 transition-colors duration-150 hover:bg-slate-200/70 hover:text-slate-900 dark:text-[#eef0f5] dark:hover:bg-white/[0.06]"
          >
            <SquarePen size={16} strokeWidth={1.5} className="shrink-0 text-slate-500 dark:text-[#7a8296]" />
            <span>New chat</span>
          </button>

          <button
            type="button"
            onClick={() => {
              handleToggleImageMode();
              setIsSidebarOpen(false);
            }}
            className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left text-sm font-medium transition-colors duration-150 ${
              activeImageMode
                ? 'border-emerald-600/30 bg-emerald-500/10 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300'
                : 'border-transparent text-slate-700 hover:bg-slate-200/70 hover:text-slate-900 dark:text-[#eef0f5] dark:hover:bg-white/[0.06]'
            }`}
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <Images size={16} strokeWidth={1.5} className="shrink-0 text-slate-500 dark:text-[#7a8296]" />
              <span>Images</span>
            </div>
            {activeImageMode && (
              <span className="font-mono text-xs text-emerald-700 dark:text-emerald-400">
                Active
              </span>
            )}
          </button>
        </div>

        {/* Recent Chats */}
        <div className="flex min-h-0 flex-1 flex-col border-t border-black/[0.06] pt-3 dark:border-white/[0.08]">
          <div className="mb-1.5 flex shrink-0 items-center justify-between px-2">
            <span className="font-mono text-xs text-slate-500 dark:text-[#7a8296]">
              Recent chats
            </span>
            {user && allSessions.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  if (window.confirm('Are you sure you want to clear all chat history?')) {
                    onClearAllSessions?.();
                  }
                }}
                className="cursor-pointer text-xs text-slate-500 transition-colors hover:text-rose-500 dark:text-[#7a8296]"
                title="Clear all chat history"
              >
                Clear
              </button>
            )}
          </div>

          <div
            onScroll={() => {
              if (openMenuSessionId) {
                setOpenMenuSessionId(null);
              }
            }}
            className="flex-1 space-y-0.5 overflow-y-auto overflow-x-hidden pr-1"
          >
            {user ? (
              isSessionsLoading ? (
                <div className="px-2 py-2 text-xs text-slate-500 dark:text-[#7a8296]">
                  Loading chats...
                </div>
              ) : allSessions.length > 0 ? (
                allSessions.map((session) => renderSessionItem(session))
              ) : (
                <div className="px-2 py-2 text-xs text-slate-500 dark:text-[#7a8296]">
                  No previous chats yet
                </div>
              )
            ) : (
              <p className="px-2 py-2 text-xs leading-relaxed text-slate-500 dark:text-[#7a8296]">
                Guest chats reset on refresh. Sign in below to save history.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Bottom User Profile */}
      <div className="shrink-0 border-t border-black/[0.06] p-3 dark:border-white/[0.08]">
        {user ? (
          <button
            type="button"
            onClick={() => openProfileModal?.()}
            className="flex w-full items-center gap-2.5 rounded-lg p-2 text-left transition-colors duration-150 hover:bg-slate-200/70 dark:hover:bg-white/[0.06]"
          >
            <div className="relative flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-black/[0.08] bg-slate-100 text-xs font-medium text-slate-700 dark:border-white/[0.08] dark:bg-[#1a1e28] dark:text-[#eef0f5]">
              {user.avatar ? (
                <img src={user.avatar} alt={user.name} className="h-full w-full object-cover" />
              ) : (
                <span>{userInitial}</span>
              )}
            </div>
            <div className="flex min-w-0 flex-col">
              <span className="truncate text-sm font-medium text-slate-900 dark:text-[#eef0f5]">
                {user.name || 'Nikhil Agrahari'}
              </span>
              <span className="font-mono text-xs text-slate-500 dark:text-[#7a8296]">
                Signed in
              </span>
            </div>
          </button>
        ) : (
          <div className="flex items-center justify-between gap-2 rounded-lg p-1.5">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-black/[0.08] bg-slate-100 font-mono text-xs text-slate-700 dark:border-white/[0.08] dark:bg-[#1a1e28] dark:text-[#a3a9b8]">
                {userInitial}
              </div>
              <div className="flex min-w-0 flex-col">
                <span className="truncate text-sm font-medium text-slate-900 dark:text-[#eef0f5]">
                  Guest
                </span>
                <span className="text-xs text-slate-500 dark:text-[#7a8296]">
                  Ephemeral
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => openSignInModal({ title: 'Sign in to save chat history' })}
              className="shrink-0 rounded-lg border border-black/[0.10] bg-white px-3 py-1.5 text-xs font-medium text-slate-900 transition-colors duration-150 hover:bg-slate-100 dark:border-white/[0.10] dark:bg-[#1a1e28] dark:text-[#eef0f5] dark:hover:bg-[#222734]"
            >
              Sign in
            </button>
          </div>
        )}
      </div>
    </div>
  );

  const userInitial = user?.name ? user.name.slice(0, 2).toUpperCase() : 'NA';
  const popupViewportStyle =
    viewportBox.height > 0
      ? { '--ai-vv-h': `${viewportBox.height}px`, ...(isStandalone ? { height: `${viewportBox.height}px`, top: `${viewportBox.offsetTop}px` } : {}) }
      : undefined;

  return (
    <AnimatePresence>
      {isOpen ? (
        <MotionDiv
          key={isStandalone ? 'ai-standalone-root' : 'ai-modal-backdrop'}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{
            opacity: 0,
            transition: {
              duration: prefersReducedMotion ? 0 : isStandalone ? 0.44 : 0.24,
              ease: [0.22, 1, 0.36, 1],
            },
          }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          onMouseDown={
            !isStandalone
              ? (e) => {
                  if (e.target === e.currentTarget) {
                    onClose?.();
                  }
                }
              : undefined
          }
          className={
            isStandalone
              ? `fixed inset-0 z-[1000] ${
                  isDark ? 'bg-black/50' : 'bg-slate-950/25'
                }`
              : `fixed inset-0 z-[1000] flex items-center justify-center p-3 sm:p-6 ${
                  isDark
                    ? 'bg-black/60 backdrop-blur-[5px]'
                    : 'bg-slate-950/35 backdrop-blur-[4px]'
                }`
          }
          role={!isStandalone ? 'dialog' : undefined}
          aria-modal={!isStandalone ? 'true' : undefined}
          aria-label={!isStandalone ? 'Ask Nikhil AI' : undefined}
        >
          <MotionDiv
            key={isStandalone ? 'full-page-ai-chat' : 'popup-ai-chat'}
            initial={
              prefersReducedMotion
                ? false
                : isStandalone
                  ? { clipPath: 'ellipse(115% 0% at 50% 0%)', opacity: 0.96, y: -14 }
                  : { opacity: 0, y: 16, scale: 0.965 }
            }
            animate={
              isStandalone
                ? { clipPath: 'ellipse(160% 150% at 50% 0%)', opacity: 1, y: 0 }
                : { opacity: 1, y: 0, scale: 1 }
            }
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : isStandalone
                  ? {
                      clipPath: 'ellipse(115% 0% at 50% 0%)',
                      opacity: 0.96,
                      y: -10,
                      transition: { duration: 0.44, ease: [0.22, 1, 0.36, 1] },
                    }
                  : {
                      opacity: 0,
                      y: 12,
                      scale: 0.97,
                      transition: { duration: 0.22, ease: [0.22, 1, 0.36, 1] },
                    }
            }
            transition={{
              duration: prefersReducedMotion ? 0 : isStandalone ? 0.62 : 0.26,
              ease: [0.22, 1, 0.36, 1],
            }}
            style={popupViewportStyle}
            className={
              isStandalone
                ? `fixed inset-x-0 top-0 z-10 flex h-[100dvh] w-full overflow-hidden font-sans select-text will-change-[clip-path,transform,opacity] ${
                    isDark ? 'bg-[#090a0f] text-[#eef0f5]' : 'bg-[#f5f7fa] text-slate-900'
                  }`
                : `relative z-10 flex w-full max-w-[540px] flex-col overflow-hidden rounded-2xl border font-sans select-text transition-[height] duration-200 ${
                    hasMessages
                      ? 'h-[min(calc(var(--ai-vv-h,100dvh)-32px),520px)] sm:h-[min(calc(var(--ai-vv-h,100dvh)-32px),640px)]'
                      : 'max-h-[min(calc(var(--ai-vv-h,100dvh)-32px),520px)] sm:max-h-[min(calc(var(--ai-vv-h,100dvh)-32px),640px)]'
                  } ${
                    isDark
                      ? 'border-white/[0.11] bg-[#0e1015] text-[#eef0f5] shadow-[0_24px_64px_rgba(0,0,0,0.65)]'
                      : 'border-black/[0.10] bg-white text-slate-900 shadow-[0_24px_64px_rgba(15,23,42,0.16)]'
                  }`
            }
          >
        {/* Hidden photo-only file picker (stored strictly in temporary session cache) */}
        <input
          ref={photoInputRef}
          type="file"
          accept="image/*"
          onChange={handlePhotoFileChange}
          className="hidden"
        />
        {/* Slide-out History Drawer (Closed by default; opens only on toggle click) */}
        <AnimatePresence>
          {isSidebarOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16, ease: 'easeOut' }}
                onClick={() => setIsSidebarOpen(false)}
                className={`${isStandalone ? 'fixed' : 'absolute'} inset-0 z-40 bg-black/50`}
              />
              <motion.aside
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className={`${isStandalone ? 'fixed' : 'absolute'} inset-y-0 left-0 z-50 flex w-72 max-w-[85%] flex-col border-r ${
                  isDark
                    ? 'border-white/[0.08] bg-[#0b0d14]'
                    : 'border-black/[0.08] bg-white'
                }`}
              >
                {renderSidebarContent()}
              </motion.aside>
            </>
          )}
        </AnimatePresence>

        {/* ========================================================
            MAIN CHAT WORKSPACE
            ======================================================== */}
        <div className="flex flex-1 flex-col h-full min-w-0 relative overflow-hidden">
          {/* Top Bar */}
          <header
            className={`relative z-10 flex shrink-0 items-center justify-between gap-3 border-b transition-colors duration-150 ${
              isStandalone ? 'h-14 px-3 sm:px-6' : 'h-12 px-4 sm:px-5'
            } ${
              isDark
                ? 'border-white/[0.08] bg-[#0e1015]'
                : 'border-black/[0.08] bg-white'
            }`}
          >
            {/* Left: Ask Indicator + Grounded Source Subtitle (or Sidebar Toggle on Standalone) */}
            <div className="flex min-w-0 flex-1 items-center gap-2.5">
              {isStandalone ? (
                <button
                  type="button"
                  onClick={toggleSidebar}
                  title="Open chat history"
                  aria-label="Open chat history"
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-colors duration-150 ${
                    isDark
                      ? 'border-white/[0.08] bg-[#11141c] text-[#a3a9b8] hover:border-white/[0.16] hover:text-[#eef0f5]'
                      : 'border-black/[0.08] bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <PanelLeft size={16} strokeWidth={1.5} />
                </button>
              ) : null}

              {isStandalone ? (
                <div className="relative hidden sm:block">
                  <button
                    type="button"
                    onClick={() => setShowModelMenu((prev) => !prev)}
                    aria-label="Nikhil AI status"
                    className={`flex h-9 items-center gap-2 rounded-lg px-2.5 text-sm font-medium whitespace-nowrap transition-colors duration-150 ${
                      isDark
                        ? 'text-[#eef0f5] hover:bg-white/[0.06]'
                        : 'text-slate-900 hover:bg-slate-100'
                    }`}
                  >
                    <span>Nikhil AI</span>
                    <span className="font-mono text-xs text-slate-500 dark:text-[#7a8296]">
                      Assistant
                    </span>
                    <ChevronDown size={14} strokeWidth={1.5} className="shrink-0 text-slate-400 dark:text-[#7a8296]" />
                  </button>

                  <AnimatePresence>
                    {showModelMenu && (
                      <MotionDiv
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 4 }}
                        transition={{ duration: 0.14, ease: 'easeOut' }}
                        className={`absolute left-0 z-50 mt-1.5 w-72 rounded-xl border p-3 shadow-lg ${
                          isDark
                            ? 'border-white/[0.08] bg-[#11141c] text-[#eef0f5] shadow-none'
                            : 'border-black/[0.08] bg-white text-slate-900'
                        }`}
                      >
                        <div className="mb-2 flex items-center justify-between border-b border-black/[0.06] pb-2 font-mono text-xs text-slate-500 dark:border-white/[0.08] dark:text-[#7a8296]">
                          <span>Workspace</span>
                          <span className="text-emerald-700 dark:text-emerald-400">Online</span>
                        </div>

                        <div className="space-y-1.5 text-xs">
                          <div className="flex items-start gap-2.5 rounded-lg bg-slate-50 p-2 dark:bg-[#1a1e28]">
                            <Zap size={16} strokeWidth={1.5} className="mt-0.5 shrink-0 text-slate-500 dark:text-[#a3a9b8]" />
                            <div>
                              <div className="font-medium">Nikhil AI Assistant</div>
                              <div className="text-slate-500 dark:text-[#7a8296]">
                                Portfolio knowledge, project breakdowns, and technical Q&amp;A.
                              </div>
                            </div>
                          </div>

                          <div className="flex items-start gap-2.5 rounded-lg bg-slate-50 p-2 dark:bg-[#1a1e28]">
                            <Images size={16} strokeWidth={1.5} className="mt-0.5 shrink-0 text-slate-500 dark:text-[#a3a9b8]" />
                            <div>
                              <div className="font-medium">Visual Studio</div>
                              <div className="text-slate-500 dark:text-[#7a8296]">
                                Inline concept and UI artwork via /image or Image toggle.
                              </div>
                            </div>
                          </div>
                        </div>
                      </MotionDiv>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    className="h-2 w-2 shrink-0 rounded-full bg-emerald-500"
                    aria-hidden="true"
                  />
                  <span className="shrink-0 text-sm font-medium text-slate-900 dark:text-[#eef0f5]">
                    Ask
                  </span>
                  <span className="hidden truncate text-xs text-slate-500 xs:inline sm:inline dark:text-[#8b93a7]">
                    Answers from Nikhil&apos;s own site and projects
                  </span>
                </div>
              )}
            </div>

            {/* Right Actions */}
            {isStandalone ? (
              <>
                <button
                  type="button"
                  onClick={handleFreshConversation}
                  title="New chat"
                  aria-label="Start new chat"
                  className={`absolute left-1/2 top-1/2 inline-flex h-9 -translate-x-1/2 -translate-y-1/2 shrink-0 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium whitespace-nowrap transition-colors duration-150 ${
                    isDark
                      ? 'border-white/[0.08] bg-[#11141c] text-[#eef0f5] hover:border-white/[0.16] hover:bg-[#1a1e28]'
                      : 'border-black/[0.08] bg-slate-50 text-slate-800 hover:bg-slate-100'
                  }`}
                >
                  <SquarePen size={14} strokeWidth={1.5} className="shrink-0" />
                  <span>New chat</span>
                </button>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={onClose}
                    title="Back to Portfolio (Esc)"
                    className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium whitespace-nowrap transition-colors duration-150 ${
                      isDark
                        ? 'border-white/[0.08] bg-[#11141c] text-[#eef0f5] hover:border-white/[0.16] hover:bg-[#1a1e28]'
                        : 'border-black/[0.08] bg-white text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    <span>Back</span>
                    <X size={14} strokeWidth={1.5} />
                  </button>
                </div>
              </>
            ) : (
              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={toggleSidebar}
                  title="Open chat history"
                  aria-label="Open chat history"
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md transition-colors duration-150 ${
                    isDark
                      ? 'text-[#7a8296] hover:bg-white/[0.06] hover:text-[#eef0f5]'
                      : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <PanelLeft size={14} strokeWidth={1.5} />
                </button>

                {hasMessages ? (
                  <button
                    type="button"
                    onClick={handleFreshConversation}
                    title="New chat"
                    aria-label="Start new chat"
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md transition-colors duration-150 ${
                      isDark
                        ? 'text-[#7a8296] hover:bg-white/[0.06] hover:text-[#eef0f5]'
                        : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <SquarePen size={14} strokeWidth={1.5} />
                  </button>
                ) : null}

                <Link
                  to="/ai"
                  onClick={onClose}
                  title="Open full workspace"
                  aria-label="Open full workspace"
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md transition-colors duration-150 ${
                    isDark
                      ? 'text-[#7a8296] hover:bg-white/[0.06] hover:text-[#eef0f5]'
                      : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Maximize2 size={13} strokeWidth={1.5} />
                </Link>

                <button
                  type="button"
                  onClick={onClose}
                  title="Close assistant (Esc)"
                  aria-label="Close assistant"
                  className={`ml-1 inline-flex h-7 items-center gap-1.5 rounded-md px-2 text-xs font-medium transition-colors duration-150 ${
                    isDark
                      ? 'text-[#8b93a7] hover:bg-white/[0.06] hover:text-[#eef0f5]'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950'
                  }`}
                >
                  <span>Close</span>
                  <kbd
                    className={`hidden sm:inline-flex items-center rounded border px-1.5 py-0.5 font-mono text-[10px] leading-none ${
                      isDark
                        ? 'border-white/[0.14] bg-white/[0.04] text-[#8b93a7]'
                        : 'border-black/[0.12] bg-black/[0.03] text-slate-500'
                    }`}
                  >
                    Esc
                  </kbd>
                </button>
              </div>
            )}
          </header>

          {/* ========================================================
              CHAT AREA: EMPTY STATE VS CONVERSATION STATE
              ======================================================== */}
          <main
            ref={containerRef}
            onScroll={handleScroll}
            data-lenis-prevent="true"
            data-lenis-prevent-touch="true"
            className="relative flex flex-1 min-h-0 flex-col overflow-y-auto overscroll-contain"
          >
            {!hasMessages ? (
              /* ========================================================
                 EMPTY STATE (CLEAN EDITORIAL ASK DIALOG)
                 ======================================================== */
              <div
                className={`mx-auto my-auto flex w-full flex-col select-none ${
                  isStandalone
                    ? 'max-w-2xl items-center px-4 py-6 sm:py-10'
                    : 'px-5 py-6 sm:px-7 sm:py-8'
                }`}
              >
                <MotionH1
                  key={modalHeadline}
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  className={`font-serif font-normal tracking-[-0.02em] ${
                    isStandalone
                      ? 'mb-6 text-center text-2xl sm:mb-7 sm:text-4xl sm:leading-tight'
                      : 'mb-5 max-w-md text-left text-[26px] leading-[1.16] sm:text-[30px]'
                  } ${
                    isDark ? 'text-[#eef0f5]' : 'text-slate-900'
                  }`}
                >
                  {modalHeadline}
                </MotionH1>

                <MotionDiv
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22, delay: 0.03, ease: [0.22, 1, 0.36, 1] }}
                  className="relative w-full"
                >
                  {renderComposerBox(false)}
                </MotionDiv>

                {/* Minimal Editorial Prompt Rows */}
                <MotionDiv
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
                  className="mt-5 w-full"
                >
                  <div
                    className={`divide-y border-b ${
                      isDark
                        ? 'divide-white/[0.08] border-white/[0.08]'
                        : 'divide-black/[0.07] border-black/[0.07]'
                    }`}
                  >
                    {starterPrompts.slice(0, 4).map((card) => (
                      <button
                        key={card.title}
                        type="button"
                        onClick={() => handlePromptClick(card.query)}
                        className={`group flex w-full items-center justify-between gap-4 py-3 text-left text-sm transition-colors duration-150 ${
                          isDark
                            ? 'text-[#d4d8e2] hover:text-white'
                            : 'text-slate-700 hover:text-slate-950'
                        }`}
                      >
                        <span>{card.title}</span>
                        <ArrowRight
                          size={14}
                          strokeWidth={1.5}
                          className={`shrink-0 transition-[transform,color,opacity] duration-150 ${
                            isDark
                              ? 'text-[#7a8296] opacity-75 group-hover:translate-x-0.5 group-hover:text-white group-hover:opacity-100'
                              : 'text-slate-400 opacity-75 group-hover:translate-x-0.5 group-hover:text-slate-900 group-hover:opacity-100'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </MotionDiv>

                {!isStandalone ? (
                  <p className="mt-5 max-w-md text-left text-xs leading-[1.6] text-slate-500 dark:text-[#7a8296]">
                    Answers come only from Nikhil&apos;s own material: this site, his verified projects, and engineering notes. Ask anything about his stack, systems, or availability.
                  </p>
                ) : null}
              </div>
            ) : (
              /* ========================================================
                 CONVERSATION STATE (CHATGPT THREAD VIEW)
                 ======================================================== */
              <div
                className={`flex-1 w-full mx-auto flex flex-col ${
                  isStandalone
                    ? 'max-w-3xl px-4 sm:px-6 py-4 sm:py-6 pb-4 gap-5 sm:gap-6'
                    : 'px-3.5 py-4 gap-4'
                }`}
              >
                {messages.map((message, index) => {
                  const isUser = message.role === 'user';
                  const isError = message.isError;
                  const isSpeakingThis = speakingId === message.id;
                  const isCopiedThis = copiedId === message.id;

                  if (isUser) {
                    return (
                      <div key={message.id} className="flex flex-col items-end gap-2 w-full">
                        {message.attachment?.dataUrl && (
                          <div className="max-w-[260px] overflow-hidden rounded-2xl border border-black/[0.08] dark:border-white/[0.1]">
                            <img
                              src={message.attachment.dataUrl}
                              alt={message.attachment.name || 'Uploaded photo'}
                              className="max-h-56 w-auto object-cover"
                            />
                          </div>
                        )}
                        {message.content && (
                          <div
                            className={`max-w-[85%] rounded-2xl break-words shadow-sm ${
                              isStandalone
                                ? 'rounded-3xl px-5 py-3 text-base leading-relaxed'
                                : 'px-4 py-2.5 text-sm leading-relaxed'
                            } ${
                              isDark
                                ? 'bg-[#2f2f2f] text-slate-100'
                                : 'bg-slate-200 text-slate-900 font-medium'
                            }`}
                          >
                            {message.content}
                          </div>
                        )}
                      </div>
                    );
                  }

                  if (message.type === 'image') {
                    return (
                      <div key={message.id} className="flex items-start gap-3 w-full">
                        <div className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-black/[0.08] bg-slate-100 font-mono text-xs text-slate-700 dark:border-white/[0.08] dark:bg-[#1a1e28] dark:text-[#eef0f5]">
                          AI
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="mb-1.5 flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-[#7a8296]">
                            <span>Nikhil AI</span>
                            <span className="rounded border border-black/[0.08] bg-slate-50 px-1.5 py-0.5 font-mono text-xs text-slate-600 dark:border-white/[0.08] dark:bg-[#1a1e28] dark:text-[#a3a9b8]">
                              FLUX.2-dev
                            </span>
                          </div>

                          <InlineAIImageMessage
                            image={message.image}
                            onRegenerate={() => onSend(`/image ${message.image?.prompt}`)}
                          />
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div key={message.id} className="flex items-start gap-3 w-full">
                      <div className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-black/[0.08] bg-slate-100 font-mono text-xs text-slate-700 dark:border-white/[0.08] dark:bg-[#1a1e28] dark:text-[#eef0f5]">
                        AI
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="mb-1.5 text-xs font-medium text-slate-500 dark:text-[#7a8296]">
                          Nikhil AI
                        </div>

                        <div
                          className={`text-base leading-relaxed break-words ${
                            isError
                              ? 'rounded-xl border border-rose-500/25 bg-rose-500/10 p-3 text-rose-500 dark:text-rose-400'
                              : isDark
                              ? 'text-[#eef0f5]'
                              : 'text-slate-900'
                          }`}
                        >
                          {message.content ? (
                            <AIMarkdownRenderer content={message.content} />
                          ) : (
                            <p className="py-1 font-mono text-xs text-slate-500 dark:text-[#7a8296]">
                              Thinking...
                            </p>
                          )}
                        </div>

                        {/* Action buttons below response (Copy, TTS, Feedback, Regenerate) */}
                        {!message.isStreaming && message.content && (
                          <div className="flex items-center gap-2 mt-3 pt-2 text-slate-400 text-xs">
                            {/* Copy button */}
                            <button
                              type="button"
                              onClick={() => handleCopy(message.id, message.content)}
                              title="Copy response"
                              className={`flex items-center gap-1 px-2 py-1 rounded-lg transition-all ${
                                isDark
                                  ? 'hover:bg-white/10 hover:text-white'
                                  : 'hover:bg-slate-200 hover:text-black'
                              }`}
                            >
                              {isCopiedThis ? (
                                <>
                                  <Check size={13} className="text-emerald-400" />
                                  <span className="text-emerald-400 text-[11px]">Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy size={13} />
                                  <span className="text-[11px]">Copy</span>
                                </>
                              )}
                            </button>

                            {/* Text to Speech button */}
                            <button
                              type="button"
                              onClick={() => toggleSpeechSynthesis(message.id, message.content)}
                              title={isSpeakingThis ? 'Stop speaking' : 'Read aloud'}
                              className={`flex items-center gap-1 px-2 py-1 rounded-lg transition-all ${
                                isSpeakingThis
                                  ? 'text-sky-400 bg-sky-500/10'
                                  : isDark
                                  ? 'hover:bg-white/10 hover:text-white'
                                  : 'hover:bg-slate-200 hover:text-black'
                              }`}
                            >
                              {isSpeakingThis ? <VolumeX size={13} /> : <Volume2 size={13} />}
                              <span className="text-[11px]">{isSpeakingThis ? 'Stop' : 'Listen'}</span>
                            </button>

                            {/* Thumbs Up */}
                            <button
                              type="button"
                              onClick={() => handleFeedback(message.id, 'up')}
                              title="Good response"
                              className={`p-1 rounded-lg transition-all ${
                                feedbackMap[message.id] === 'up'
                                  ? 'text-emerald-400 bg-emerald-500/10'
                                  : isDark
                                  ? 'hover:bg-white/10 hover:text-white'
                                  : 'hover:bg-slate-200 hover:text-black'
                              }`}
                            >
                              <ThumbsUp size={13} />
                            </button>

                            {/* Thumbs Down */}
                            <button
                              type="button"
                              onClick={() => handleFeedback(message.id, 'down')}
                              title="Poor response"
                              className={`p-1 rounded-lg transition-all ${
                                feedbackMap[message.id] === 'down'
                                  ? 'text-rose-400 bg-rose-500/10'
                                  : isDark
                                  ? 'hover:bg-white/10 hover:text-white'
                                  : 'hover:bg-slate-200 hover:text-black'
                              }`}
                            >
                              <ThumbsDown size={13} />
                            </button>

                            {/* Retry / Regenerate */}
                            {onRegenerate && (
                              <button
                                type="button"
                                onClick={onRegenerate}
                                title="Regenerate response"
                                className={`flex items-center gap-1 px-2 py-1 rounded-lg transition-all ${
                                  isDark
                                    ? 'hover:bg-white/10 hover:text-white'
                                    : 'hover:bg-slate-200 hover:text-black'
                                }`}
                              >
                                <RotateCcw size={13} />
                                <span className="text-[11px]">Retry</span>
                              </button>
                            )}
                          </div>
                        )}

                        {/* Ask next follow-up suggestions below the latest completed assistant message */}
                        {!message.isStreaming &&
                          !isLoading &&
                          !isStreaming &&
                          !isError &&
                          message.content &&
                          index === messages.length - 1 &&
                          (() => {
                            const followUps = getFollowUpSuggestions(messages, index);
                            if (followUps.length === 0) return null;
                            return (
                              <div className="mt-5">
                                <div
                                  className={`pb-2 text-xs font-medium tracking-wide border-b ${
                                    isDark
                                      ? 'border-white/[0.08] text-[#7a8296]'
                                      : 'border-black/[0.06] text-slate-500'
                                  }`}
                                >
                                  Ask next
                                </div>
                                <div
                                  className={`divide-y border-b ${
                                    isDark
                                      ? 'divide-white/[0.08] border-white/[0.08]'
                                      : 'divide-black/[0.06] border-black/[0.06]'
                                  }`}
                                >
                                  {followUps.map((question) => (
                                    <button
                                      key={question}
                                      type="button"
                                      onClick={() => handlePromptClick(question)}
                                      className={`group flex w-full items-center justify-between gap-3 py-2.5 text-left text-sm transition-colors duration-150 ${
                                        isDark
                                          ? 'text-[#d0d5e0] hover:text-white'
                                          : 'text-slate-700 hover:text-slate-950'
                                      }`}
                                    >
                                      <span>{question}</span>
                                      <ChevronRight
                                        size={14}
                                        strokeWidth={1.5}
                                        className={`shrink-0 transition-all duration-150 ${
                                          isDark
                                            ? 'text-[#666d80] opacity-60 group-hover:translate-x-0.5 group-hover:text-white group-hover:opacity-100'
                                            : 'text-slate-400 opacity-60 group-hover:translate-x-0.5 group-hover:text-slate-900 group-hover:opacity-100'
                                        }`}
                                      />
                                    </button>
                                  ))}
                                </div>
                              </div>
                            );
                          })()}
                      </div>
                    </div>
                  );
                })}

                <div ref={messagesEndRef} className="h-4" aria-hidden="true" />
              </div>
            )}
          </main>

          {/* ========================================================
              PINNED BOTTOM INPUT CAPSULE (FLEX FOOTER - KEYBOARD SAFE)
              ======================================================== */}
          {hasMessages && (
            <div
              className={`relative shrink-0 border-t px-3 pb-[max(0.625rem,env(safe-area-inset-bottom))] pt-2 ${
                isStandalone ? 'sm:px-6 sm:pb-4 sm:pt-3' : 'sm:pb-3'
              } ${
                isDark
                  ? 'border-white/[0.08] bg-[#090a0f]'
                  : 'border-black/[0.08] bg-[#f5f7fa]'
              }`}
            >
              <AnimatePresence>
                {showScrollBottom && (
                  <div className="pointer-events-none absolute inset-x-0 -top-11 flex justify-center">
                    <MotionButton
                      type="button"
                      onClick={scrollToBottom}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 6 }}
                      className={`pointer-events-auto flex items-center gap-1.5 rounded-lg border px-3 py-1 text-xs font-medium transition-colors duration-150 ${
                        isDark
                          ? 'border-white/[0.10] bg-[#1a1e28] text-[#eef0f5] hover:border-white/[0.18]'
                          : 'border-black/[0.10] bg-white text-slate-800 shadow-sm'
                      }`}
                    >
                      <span>Scroll down</span>
                      <ChevronDown size={14} strokeWidth={1.5} />
                    </MotionButton>
                  </div>
                )}
              </AnimatePresence>

              <div className="mx-auto w-full max-w-3xl">
                {renderComposerBox(true)}

                <div className="mt-1.5 text-center text-[11px] text-slate-500 select-none [@media(max-height:560px)]:hidden">
                  Nikhil AI can make mistakes. Verify important details.
                </div>
              </div>
            </div>
          )}
        </div>
      </MotionDiv>
        </MotionDiv>
      ) : null}
    </AnimatePresence>
  );
};

export default AIChatPanel;
