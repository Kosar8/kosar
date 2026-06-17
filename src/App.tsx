import React, { useState, useRef, useEffect } from "react";
import { radioStations } from "./data";
import { Language, RadioStation, ChatMessage, VoiceHistoryItem } from "./types";
import MapTab from "./components/MapTab";
import RadioTab from "./components/RadioTab";
import WeatherTab from "./components/WeatherTab";
import AIChatTab from "./components/AIChatTab";
import GPSDashboardTab from "./components/GPSDashboardTab";
import SignsTab from "./components/SignsTab";
import EmergencyTab from "./components/EmergencyTab";
import { 
  Compass, 
  Map as MapIcon, 
  Radio as RadioIcon, 
  CloudSun, 
  Sparkles, 
  Smartphone, 
  ShieldAlert, 
  Menu, 
  BookOpen, 
  AlertOctagon, 
  Languages,
  Activity,
  ChevronDown,
  Mic,
  MicOff
} from "lucide-react";

export default function App() {
  // Global App States
  const [language, setLanguage] = useState<Language>("kd");
  const [activeTab, setActiveTab] = useState<"map" | "radio" | "weather" | "ai" | "signs" | "dashboard" | "emergency">("map");

  // State Preservation caches (for map coordinates, zoom level & types)
  const [currentMapStyle, setCurrentMapStyle] = useState<string>("satellite"); // Default Satellite view
  const [savedZoom, setSavedZoom] = useState<number>(9);
  const [savedCenter, setSavedCenter] = useState<[number, number]>([36.1912, 44.0091]); // Centered around Erbil

  // Continuous background radio global context
  const [currentStation, setCurrentStation] = useState<RadioStation>(radioStations[1]); // Kurdistan24 as default
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [volume, setVolume] = useState<number>(0.8);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // AI assistant chat history logs caches
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([
    {
      id: "greet",
      role: "model",
      content: "سڵاو! من کۆسار ئای-م، یاریدەدەری گەشتیاری و لێخوڕینی نەخشەی چیای کوردستان. چۆن دەتوانم ئەمڕۆ یارمەتیت بدەم؟",
      timestamp: new Date()
    }
  ]);

  // Hands-free Voice Command tab switcher States
  const [isListening, setIsListening] = useState<boolean>(false);
  const [voiceCommandFeedback, setVoiceCommandFeedback] = useState<{
    text: string;
    matchedTab: string;
    timestamp: number;
  } | null>(null);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [voiceHistory, setVoiceHistory] = useState<VoiceHistoryItem[]>([]);
  const [speechSupported] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return !!((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);
  });

  const listeningRef = useRef<boolean>(false);
  const recognitionRef = useRef<any>(null);

  // Handle HTML5 Audio element behaviors
  useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio(currentStation.streamUrl);
    } else {
      audioRef.current.src = currentStation.streamUrl;
    }

    if (isPlaying) {
      audioRef.current.play().catch((err) => {
        console.warn("Continuous audio playback blocked by browser security. Requires user active click.", err instanceof Error ? err.message : String(err));
        setIsPlaying(false);
      });
    }

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, [currentStation]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(() => {
          setIsPlaying(false);
        });
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying]);

  // Support language switches
  const tr = {
    brandName: { kd: "کۆسار", en: "Kosar v2", ar: "كوسار" },
    brandSub: { kd: "گەشتیاری کوردستان", en: "Kurdistan Companion", ar: "دليل كردستان" },
    tabMap: { kd: "نەخشە", en: "Map", ar: "الخريطة" },
    tabRadio: { kd: "ڕادیۆ", en: "Radio", ar: "الراديو" },
    tabWeather: { kd: "کەش‌وهەوا", en: "Weather", ar: "الطقس" },
    tabAI: { kd: "کۆسار ئای", en: "Kosar AI", ar: "كوسار آي" },
    tabTools: { kd: "ئامرازەکان", en: "HUD Tools", ar: "الأدوات" },
    toolsTitle: { kd: "بژاردە ناوازەکانی کۆسار", en: "Premium GPS Modules", ar: "الخدمات الإضافية" },
    subSigns: { kd: "یاساکانی هاتوچۆ", en: "Road Signs Grid", ar: "إشارات المرور" },
    subGPS: { kd: "داشبۆردی جی‌پی‌ئێس", en: "GPS Dashboard", ar: "لوحة الجي‌بي‌إس" },
    subEmergency: { kd: "فریاکەوتن (SOS)", en: "Emergency (SOS)", ar: "الاتصال الطارئ" }
  };

  const handleLangToggle = () => {
    const sequence: Language[] = ["kd", "en", "ar"];
    const currentIndex = sequence.indexOf(language);
    const nextIndex = (currentIndex + 1) % sequence.length;
    setLanguage(sequence[nextIndex]);
    
    // Update greet message language to match choice
    const isDefault = chatHistory.length === 1 && chatHistory[0].id === "greet";
    if (isDefault) {
      const nextLang = sequence[nextIndex];
      setChatHistory([
        {
          id: "greet",
          role: "model",
          content: nextLang === "kd" 
            ? "سڵاو! من کۆسار ئای-م، یاریدەدەری گەشتیاری و لێخوڕینی نەخشەی چیای کوردستان. چۆن دەتوانم ئەمڕۆ یارمەتیت بدەم؟"
            : nextLang === "en"
            ? "Hello! I am Kosar AI, your premium Kurdistan travel guide and highway safety assistant. How can I help you today?"
            : "مرحباً! أنا كوسار آي، مساعدك الذكي للإرشاد السياحي والسلامة المرورية في كردستان. كيف يمكنني مساعدتك اليوم؟",
          timestamp: new Date()
        }
      ]);
    }
  };

  // Voice suggestions dictionary for driver hints ticker
  const voiceSuggestions = {
    kd: "بڵێ: 'نەخشە'، 'ڕادیۆ'، 'کەش'، 'کۆسار ئای'، 'داشبۆرد'، 'یاساکان'، 'فریاکەوتن'",
    en: "Speak: 'Map', 'Radio', 'Weather', 'Chat', 'Dashboard', 'Signs', 'Emergency'",
    ar: "قل: 'الخريطة'، 'الراديو'، 'الطقس'، 'الدردشة'، 'لوحة القيادة'، 'إشارات'، 'طوارئ'"
  };

  // Safe substring checking and matching spoken words to their active tabs hands-free
  const matchSpeechToTab = (transcript: string): "map" | "radio" | "weather" | "ai" | "signs" | "dashboard" | "emergency" | null => {
    const text = transcript.toLowerCase().trim();
    const clean = text.replace(/[.,\/#!$%\^&\*;:{}\"=\-_`~()?]/g, "").trim();

    // 1. Emergency SOS Tab
    if (
      clean.includes("فریا") || 
      clean.includes("ئێس ئۆ") || 
      clean.includes("emergency") || 
      clean.includes("sos") || 
      clean.includes("help") || 
      clean.includes("danger") || 
      clean.includes("طوارئ") || 
      clean.includes("شرطة")
    ) {
      return "emergency";
    }

    // 2. GPS Dashboard Speedometer HUD Tab
    if (
      clean.includes("داشبۆرد") || 
      clean.includes("خێرایی") || 
      clean.includes("dashboard") || 
      clean.includes("hud") || 
      clean.includes("speed") || 
      clean.includes("لوحة") || 
      clean.includes("سرع")
    ) {
      return "dashboard";
    }

    // 3. Traffic Regulatory & warning Signs Tab
    if (
      clean.includes("نیشانە") || 
      clean.includes("یاساکان") || 
      clean.includes("یاسای هاتوچۆ") || 
      clean.includes("ترافیک") || 
      clean.includes("rules") || 
      clean.includes("signs") || 
      clean.includes("إشارة") || 
      clean.includes("اشار") || 
      clean.includes("علامات")
    ) {
      return "signs";
    }

    // 4. Map Tab
    if (
      clean.includes("نەخشە") || 
      clean.includes("سەتەلایت") || 
      clean.includes("ماپ") || 
      clean.includes("map") || 
      clean.includes("satell") || 
      clean.includes("navig") || 
      clean.includes("خريطة") || 
      clean.includes("الخريطة") || 
      clean.includes("ساتلايت")
    ) {
      return "map";
    }

    // 5. Radio Continuous Station Tab
    if (
      clean.includes("ڕادیۆ") || 
      clean.includes("رادیۆ") || 
      clean.includes("مۆسیقا") || 
      clean.includes("گۆرانی") || 
      clean.includes("radio") || 
      clean.includes("music") || 
      clean.includes("song") || 
      clean.includes("أغاني") || 
      clean.includes("راديو") || 
      clean.includes("الراديو")
    ) {
      return "radio";
    }

    // 6. Weather Forecast Tab
    if (
      clean.includes("کەش") || 
      clean.includes("باران") || 
      clean.includes("weather") || 
      clean.includes("forecast") || 
      clean.includes("temp") || 
      clean.includes("طقس") || 
      clean.includes("الجو") || 
      clean.includes("حرار")
    ) {
      return "weather";
    }

    // 7. Kosar AI Assistant Tab
    if (
      clean.includes("کۆسار") || 
      clean.includes("یاریدەدەر") || 
      clean.includes("چات") || 
      clean.includes("assistant") || 
      clean.includes("chat") || 
      clean.includes("ai") || 
      clean.includes("مساعد") || 
      clean.includes("دردشة")
    ) {
      return "ai";
    }

    return null;
  };

  const handleSpeechCommandText = (transcript: string) => {
    const matched = matchSpeechToTab(transcript);
    if (matched) {
      setActiveTab(matched);
      
      const tabNames: Record<string, Record<Language, string>> = {
        map: { kd: "نەخشەی سەتەلایت", en: "Satellite Map", ar: "الخريطة" },
        radio: { kd: "ڕادیۆ", en: "Live News Radio", ar: "الراديو" },
        weather: { kd: "کەش‌وهەوا", en: "Weather Forecast", ar: "حالة الطقس" },
        ai: { kd: "کۆسار ئای یاریدەدەر", en: "Kosar AI Assistant", ar: "كوسار آي" },
        dashboard: { kd: "داشبۆردی جی‌پی‌ئێس", en: "GPS HUD Dashboard", ar: "لوحة الجي‌بي‌إس" },
        signs: { kd: "یاساکانی هاتوچۆ", en: "Road Signs Grid", ar: "إشارات المرور" },
        emergency: { kd: "فریاکەوتن (SOS)", en: "Emergency (SOS)", ar: "الاتصال الطارئ" }
      };

      const resolvedTabName = tabNames[matched]?.[language] || matched;
      
      setVoiceCommandFeedback({
        text: transcript,
        matchedTab: resolvedTabName,
        timestamp: Date.now()
      });

      setVoiceHistory((prev) => [
        {
          id: Math.random().toString(),
          text: transcript,
          matchedTab: resolvedTabName,
          timestamp: new Date(),
          success: true
        },
        ...prev
      ].slice(0, 10));
    } else {
      // Show feedback that we heard some words but they didn't match any command
      setVoiceCommandFeedback({
        text: transcript,
        matchedTab: "",
        timestamp: Date.now()
      });

      setVoiceHistory((prev) => [
        {
          id: Math.random().toString(),
          text: transcript,
          matchedTab: "",
          timestamp: new Date(),
          success: false
        },
        ...prev
      ].slice(0, 10));
    }
  };

  // Sync stateful isListening with mutable ref & instantiate Web Speech engine
  useEffect(() => {
    listeningRef.current = isListening;
    if (isListening) {
      startSpeechRecognition();
    } else {
      stopSpeechRecognition();
    }
    return () => {
      stopSpeechRecognition();
    };
  }, [isListening]);

  // Restart speech recognition automatically if language choices update
  useEffect(() => {
    if (isListening && recognitionRef.current) {
      stopSpeechRecognition();
      const restartTimer = setTimeout(() => {
        if (listeningRef.current) {
          startSpeechRecognition();
        }
      }, 350);
      return () => clearTimeout(restartTimer);
    }
  }, [language]);

  // Auto-cleanup speech command feedbacks after 3.8s
  useEffect(() => {
    if (!voiceCommandFeedback) return;
    const feedbackTimer = setTimeout(() => {
      setVoiceCommandFeedback(null);
    }, 3800);
    return () => clearTimeout(feedbackTimer);
  }, [voiceCommandFeedback]);

  const startSpeechRecognition = () => {
    if (!speechSupported) return;
    try {
      const SpeechLib = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (!SpeechLib) return;

      if (!recognitionRef.current) {
        const rec = new SpeechLib();
        rec.continuous = true;
        rec.interimResults = false;
        
        rec.onstart = () => {
          setVoiceError(null);
          console.log("Web Speech Engine: started listening successfully.");
        };

        rec.onerror = (event: any) => {
          console.warn("Speech Engine Error event:", event.error);
          if (event.error === "not-allowed") {
            setVoiceError("Microphone authorization restricted.");
            setIsListening(false);
          }
        };

        rec.onend = () => {
          console.log("Web Speech Engine end event.");
          // continuous hands-free drive auto restart
          if (listeningRef.current) {
            console.log("Drive Mode Persistent Auto-Restart...");
            try {
              recognitionRef.current.start();
            } catch (err) {
              console.warn("Subsequent start failed safely:", err);
            }
          }
        };

        rec.onresult = (event: any) => {
          const resultsLength = event.results.length;
          const lastResult = event.results[resultsLength - 1];
          if (lastResult.isFinal) {
            const transcript = lastResult[0].transcript;
            console.log("Heard Voice command:", transcript);
            handleSpeechCommandText(transcript);
          }
        };

        recognitionRef.current = rec;
      }

      // Select localized command recognition language profiles for accuracy
      if (language === "kd") {
        recognitionRef.current.lang = "ckb-IQ"; // Sorani Kurdish (Erbil & Kirkuk)
      } else if (language === "ar") {
        recognitionRef.current.lang = "ar-IQ"; // Arabic Iraqi
      } else {
        recognitionRef.current.lang = "en-US";
      }

      recognitionRef.current.start();
    } catch (e) {
      console.error("Initiation of speech recognition aborted:", e);
    }
  };

  const stopSpeechRecognition = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (err) {
        // Safe skip
      }
    }
  };

  return (
    <div className="w-full h-screen bg-slate-950 flex flex-col items-center justify-start overflow-hidden relative">
      
      {/* Decorative galaxy glow backdrops */}
      <div className="absolute top-0 inset-x-0 h-64 bg-gradient-to-b from-yellow-500/5 to-transparent pointer-events-none"></div>

      {/* TOP HEADER GLOBAL BAR */}
      <header className="w-full max-w-lg bg-slate-950/80 border-b border-slate-900 px-4 py-3 flex items-center justify-between z-[9999] backdrop-blur-md select-none">
        
        {/* Golden K Branded Logo and Title */}
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-600 to-yellow-400 p-0.5 shadow-lg border border-yellow-400 flex items-center justify-center">
            <span className="text-slate-950 font-black text-base tracking-tighter">K</span>
          </div>
          <div>
            <h1 className="text-sm font-black text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-100 to-yellow-400 leading-none">
              {tr.brandName[language]}
            </h1>
            <span className="text-[10px] text-slate-500 block font-sans font-medium mt-0.5">
              {tr.brandSub[language]}
            </span>
          </div>
        </div>

        {/* Top Control widgets: Persistent background music indicator + Speech command trigger + Language Toggle selector */}
        <div className="flex items-center gap-2">
          
          {/* Audio Visualizer bubble when music is actively playing in background */}
          {isPlaying && (
            <button 
              onClick={() => setActiveTab("radio")}
              className="flex items-center gap-1.5 px-2.5 py-1 bg-gradient-to-r from-yellow-500/10 to-amber-500/10 border border-yellow-500/20 text-yellow-400 rounded-full text-[9px] font-mono leading-none tracking-wider uppercase font-bold text-center animate-pulse"
            >
              <RadioIcon className="w-3 h-3 animate-spin-slow stroke-[2.5]" />
              <span>LIVE</span>
            </button>
          )}

          {/* Hands-free Voice Command Switching Toggle Button */}
          {speechSupported ? (
            <button 
              onClick={() => setIsListening(!isListening)}
              className={`w-8 h-8 rounded-xl border flex items-center justify-center transition-all cursor-pointer ${
                isListening 
                  ? "bg-emerald-500/10 border-emerald-500 text-emerald-400 ring-2 ring-emerald-500/20 animate-pulse" 
                  : "bg-slate-900 border-slate-850 text-slate-400 hover:text-slate-300 hover:bg-slate-800"
              }`}
              title={isListening ? "Hands-free driving mode active - Click to turn off speech triggers" : "Turn on Hands-free voice switches"}
              id="voice-command-toggle"
            >
              <Mic className={`w-4 h-4 ${isListening ? "animate-bounce" : ""}`} />
            </button>
          ) : (
            <button 
              disabled
              className="w-8 h-8 rounded-xl bg-slate-950 border border-slate-900 text-slate-700 cursor-not-allowed flex items-center justify-center"
              title="Hands-free Web Speech API is blocked or not supported on this browser context"
              id="voice-command-toggle-disabled"
            >
              <MicOff className="w-4 h-4" />
            </button>
          )}

          {/* Dynamic Language Switcher button - trilingual rotate list */}
          <button 
            onClick={handleLangToggle}
            className="w-8 h-8 rounded-xl bg-slate-900 border border-slate-850 hover:bg-slate-800 flex items-center justify-center gap-1 text-slate-300 transition-colors select-none text-xs"
            title="Switch System Language"
          >
            <Languages className="w-4 h-4 text-slate-400" />
            <span className="text-[10px] font-bold uppercase text-yellow-500">{language}</span>
          </button>
        </div>
      </header>

      {/* Hands-free Active Ticker Bar suggestions under global header */}
      {isListening && !voiceCommandFeedback && (
        <div className="w-full max-w-lg bg-emerald-500/[0.04] border-b border-emerald-500/10 py-1.5 px-4 flex items-center justify-between z-40 select-none animate-in fade-in duration-200">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="text-[9px] text-emerald-400 font-bold uppercase tracking-wider font-mono">Hands-Free Mode</span>
            <span className="text-[10px] text-slate-400 truncate ml-2 font-sans font-medium">
              {voiceSuggestions[language]}
            </span>
          </div>
          <span className="text-[9px] text-emerald-500 font-bold font-mono animate-pulse uppercase flex-shrink-0">LISTENING...</span>
        </div>
      )}

      {/* PRIMARY TAB CONTENT WORKSPACE WINDOW */}
      <main className="w-full max-w-lg flex-grow overflow-hidden relative bg-slate-950">

        {/* HANDS-FREE VOICE COMMAND HUD CONFIRMATION FLOATING NOTIFICATION BANNER */}
        {voiceCommandFeedback && (
          <div className="absolute top-4 left-4 right-4 z-[9999] max-w-md select-none animate-in fade-in slide-in-from-top-3 duration-350">
            <div className={`p-3.5 rounded-2xl border backdrop-blur-md shadow-2xl flex items-center gap-3.5 transition-colors ${
              voiceCommandFeedback.matchedTab 
                ? "bg-slate-950/95 border-emerald-500/40 text-emerald-100" 
                : "bg-slate-950/95 border-rose-500/30 text-slate-300"
            }`}>
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${
                voiceCommandFeedback.matchedTab 
                  ? "bg-emerald-500/20 text-emerald-400" 
                  : "bg-rose-500/10 text-rose-400"
              }`}>
                <Mic className={`w-4 h-4 ${voiceCommandFeedback.matchedTab ? "animate-bounce" : ""}`} />
              </div>
              
              <div className="flex-grow min-w-0 text-left">
                <span className="text-[9px] text-slate-500 block font-mono font-semibold uppercase tracking-wider">
                  {language === "kd" ? "ئاڕاستەی دەنگی" : language === "ar" ? "أمر صوتي" : "Automated Voice HUD"}
                </span>
                <p className="text-xs font-bold truncate text-slate-200 mt-0.5">
                  &ldquo;{voiceCommandFeedback.text}&rdquo;
                </p>
              </div>

              {voiceCommandFeedback.matchedTab ? (
                <div className="text-right flex-shrink-0">
                  <span className="text-[8px] px-1.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-black uppercase tracking-wider">
                    {language === "kd" ? "چالاککرا ➔" : language === "ar" ? "تم التوجيه ➔" : "Switched ➔"}
                  </span>
                  <span className="text-xs font-extrabold text-amber-400 block mt-1 tracking-tight">
                    {voiceCommandFeedback.matchedTab}
                  </span>
                </div>
              ) : (
                <span className="text-[9px] px-2 py-0.5 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-400 font-extrabold flex-shrink-0">
                  {language === "kd" ? "تێنەگەشتین" : language === "ar" ? "غير معروف" : "Not Found"}
                </span>
              )}
            </div>
          </div>
        )}
        
        {/* We use class toggles (.hidden) to satisfy standard frame preservation rules. 
            Leaflet and dynamic audio visualizer parameters are fully preserved when tab switching! */}
        <div className={`w-full h-full ${activeTab === "map" ? "" : "hidden"}`}>
          <MapTab 
            language={language}
            currentMapStyle={currentMapStyle}
            setCurrentMapStyle={setCurrentMapStyle}
            savedZoom={savedZoom}
            setSavedZoom={setSavedZoom}
            savedCenter={savedCenter}
            setSavedCenter={setSavedCenter}
            activeRadioStream={isPlaying}
          />
        </div>

        <div className={`w-full h-full ${activeTab === "radio" ? "" : "hidden"}`}>
          <RadioTab 
            language={language}
            currentStation={currentStation}
            setCurrentStation={setCurrentStation}
            isPlaying={isPlaying}
            setIsPlaying={setIsPlaying}
            volume={volume}
            setVolume={setVolume}
          />
        </div>

        <div className={`w-full h-full ${activeTab === "weather" ? "" : "hidden"}`}>
          <WeatherTab language={language} />
        </div>

        <div className={`w-full h-full ${activeTab === "ai" ? "" : "hidden"}`}>
          <AIChatTab 
            language={language} 
            chatHistory={chatHistory} 
            setChatHistory={setChatHistory} 
            voiceHistory={voiceHistory}
            setVoiceHistory={setVoiceHistory}
          />
        </div>

        {/* SUB TOOL MODULES TAB WINDOWS */}
        <div className={`w-full h-full ${activeTab === "dashboard" ? "" : "hidden"}`}>
          <GPSDashboardTab language={language} />
        </div>

        <div className={`w-full h-full ${activeTab === "signs" ? "" : "hidden"}`}>
          <SignsTab language={language} />
        </div>

        <div className={`w-full h-full ${activeTab === "emergency" ? "" : "hidden"}`}>
          <EmergencyTab language={language} />
        </div>

      </main>

      {/* SECONDARY ACTION HUD OVERLAYS (For signs, GPS and sos emergencies) */}
      {activeTab !== "map" && activeTab !== "radio" && activeTab !== "weather" && activeTab !== "ai" && (
        <div className="w-full max-w-lg bg-slate-950 border-t border-slate-900 px-3.5 py-2 z-50 flex-shrink-0 flex items-center justify-around gap-1">
          <button 
            onClick={() => setActiveTab("dashboard")}
            className={`flex-grow py-2 rounded-xl text-[10px] font-sans font-bold flex flex-col items-center gap-1 transition-all ${
              activeTab === "dashboard" ? "bg-yellow-500 text-slate-950" : "text-slate-400 bg-slate-900/30"
            }`}
          >
            ⏲️ {tr.subGPS[language]}
          </button>
          <button 
            onClick={() => setActiveTab("signs")}
            className={`flex-grow py-2 rounded-xl text-[10px] font-sans font-bold flex flex-col items-center gap-1 transition-all ${
              activeTab === "signs" ? "bg-yellow-500 text-slate-950" : "text-slate-400 bg-slate-900/30"
            }`}
          >
            🚦 {tr.subSigns[language]}
          </button>
          <button 
            onClick={() => setActiveTab("emergency")}
            className={`flex-grow py-2 rounded-xl text-[10px] font-sans font-bold flex flex-col items-center gap-1 transition-all ${
              activeTab === "emergency" ? "bg-red-600 text-white animate-pulse" : "text-slate-400 bg-slate-900/30"
            }`}
          >
            🚨 {tr.subEmergency[language]}
          </button>
        </div>
      )}

      {/* GLOBAL FOOTER BOTTOM NAVIGATION CONTROLLER BAR (Material Design 3 style) */}
      <footer className="w-full max-w-lg bg-slate-950/90 border-t border-slate-900 backdrop-blur-md px-1 py-1.5 z-40 select-none flex-shrink-0">
        <div className="flex justify-around items-center">
          
          {/* 1. Map Navigation View */}
          <button 
            onClick={() => setActiveTab("map")}
            className={`flex flex-col items-center gap-1 w-14 py-1.5 transition-all outline-none border-none cursor-pointer ${
              activeTab === "map" ? "text-yellow-400 scale-105" : "text-slate-500 hover:text-slate-300"
            }`}
          >
            <div className={`p-1 rounded-full ${activeTab === "map" ? "bg-yellow-500/10 ring-2 ring-yellow-500/20" : ""}`}>
              <MapIcon className="w-5 h-5" />
            </div>
            <span className="text-[9px] font-sans font-semibold tracking-wide">
              {tr.tabMap[language]}
            </span>
          </button>

          {/* 2. Kurdish Continuous Radio streams */}
          <button 
            onClick={() => setActiveTab("radio")}
            className={`flex flex-col items-center gap-1 w-14 py-1.5 transition-all outline-none border-none cursor-pointer ${
              activeTab === "radio" ? "text-yellow-400 scale-105" : "text-slate-500 hover:text-slate-300"
            }`}
          >
            <div className={`p-1 rounded-full ${activeTab === "radio" ? "bg-yellow-500/10 ring-2 ring-yellow-500/20" : ""}`}>
              <RadioIcon className="w-5 h-5" style={{ animation: isPlaying ? "spin 12s linear infinite" : "none" }} />
            </div>
            <span className="text-[9px] font-sans font-semibold tracking-wide">
              {tr.tabRadio[language]}
            </span>
          </button>

          {/* 3. Daily weather forecasts */}
          <button 
            onClick={() => setActiveTab("weather")}
            className={`flex flex-col items-center gap-1 w-14 py-1.5 transition-all outline-none border-none cursor-pointer ${
              activeTab === "weather" ? "text-yellow-400 scale-105" : "text-slate-500 hover:text-slate-300"
            }`}
          >
            <div className={`p-1 rounded-full ${activeTab === "weather" ? "bg-yellow-500/10 ring-2 ring-yellow-500/20" : ""}`}>
              <CloudSun className="w-5 h-5" />
            </div>
            <span className="text-[9px] font-sans font-semibold tracking-wide">
              {tr.tabWeather[language]}
            </span>
          </button>

          {/* 4. Live server-side Gemini assist Kurdish AI Chat */}
          <button 
            onClick={() => setActiveTab("ai")}
            className={`flex flex-col items-center gap-1 w-14 py-1.5 transition-all outline-none border-none cursor-pointer ${
              activeTab === "ai" ? "text-yellow-400 scale-105" : "text-slate-500 hover:text-slate-300"
            }`}
          >
            <div className={`p-1 rounded-full ${activeTab === "ai" ? "bg-yellow-500/10 ring-2 ring-yellow-500/20" : ""}`}>
              <Sparkles className="w-5 h-5" />
            </div>
            <span className="text-[9px] font-sans font-semibold tracking-wide">
              {tr.tabAI[language]}
            </span>
          </button>

          {/* 5. Special Tools menu (Dashboard, emergency center, SVG signs grids) */}
          <button 
            onClick={() => {
              // Toggle to subtools standard. If already in a subtool, keep it, otherwise go to GPS dashboard by default
              if (activeTab === "signs" || activeTab === "dashboard" || activeTab === "emergency") {
                setActiveTab("map"); // toggle back
              } else {
                setActiveTab("dashboard");
              }
            }}
            className={`flex flex-col items-center gap-1 w-14 py-1.5 transition-all outline-none border-none cursor-pointer ${
              activeTab === "signs" || activeTab === "dashboard" || activeTab === "emergency" ? "text-yellow-400 scale-105" : "text-slate-500 hover:text-slate-300"
            }`}
          >
            <div className={`p-1 rounded-full ${activeTab === "signs" || activeTab === "dashboard" || activeTab === "emergency" ? "bg-yellow-500/10 ring-2 ring-yellow-500/20" : ""}`}>
              <Menu className="w-5 h-5" />
            </div>
            <span className="text-[9px] font-sans font-semibold tracking-wide">
              {tr.tabTools[language]}
            </span>
          </button>

        </div>
      </footer>

    </div>
  );
}
