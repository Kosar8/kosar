import React, { useState, useRef, useEffect } from "react";
import { Language, ChatMessage, VoiceHistoryItem } from "../types";
import { Send, Sparkles, RefreshCw, SendHorizontal, Trash, MessageCircleQuestion, Mic, Check, AlertCircle, Trash2 } from "lucide-react";

interface AIChatTabProps {
  language: Language;
  chatHistory: ChatMessage[];
  setChatHistory: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  voiceHistory: VoiceHistoryItem[];
  setVoiceHistory: React.Dispatch<React.SetStateAction<VoiceHistoryItem[]>>;
}

export default function AIChatTab({
  language,
  chatHistory,
  setChatHistory,
  voiceHistory,
  setVoiceHistory
}: AIChatTabProps) {
  
  const [userInput, setUserInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll messages area upon logs update
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chatHistory, loading]);

  // Quick preset assistance templates
  const kurdishPrompts = [
    { label: "مێژووی قەڵای هەولێر 🏰", text: "دەتوانی کورتەیەکی مێژووییم بۆ باس بکەیت لەسەر قەڵای هەولێر؟" },
    { label: "یاساکانی هاتوچۆ 🚦", text: "یاسای سەرپێچی لێخوڕین و کاتەکانی کارکردنی کامێرای پۆینت تو پۆینت لە کوردستان چۆنە؟" },
    { label: "گەشت بۆ دەریاچەی دووکان 🌊", text: "پێشنیاری من بکە بۆ گەشتکردن و وەرزشە ئاوییەکان لە دەریاچەی دووکان کاتێک بە گەشتیار سەر دەکەم؟" },
    { label: "شوێنەوارەکانی ئامێدی 🏔️", text: "گرنگترین شوێنەوارەکانی نێو قەڵای ئامێدی دهۆک کامانەن؟" }
  ];

  const englishPrompts = [
    { label: "Erbil Citadel History 🏰", text: "Can you summarize the historical background and age of Erbil Citadel?" },
    { label: "Speed Camera Laws 🚦", text: "How do active average-speed Point-to-Point cameras work in Kurdistan?" },
    { label: "Waterfalls Guide 🌊", text: "What are the most beautiful natural waterfalls to visit around Soran or Bradost mountains?" }
  ];

  const arabicPrompts = [
    { label: "تاريخ قلعة أربيل 🏰", text: "هل يمكنك سرد نبذة تاريخية وصون قلعة أربيل الأثرية؟" },
    { label: "قوانين الرادار بكردستان 🚦", text: "كيف تعمل كاميرات حساب متوسط السرعة نقطة لنقطة في طرق كردستان السريعة؟" },
    { label: "مصايف دهوك وعمادية 🏔️", text: "ما هي أجمل المعالم والأنشطة السياحية في قضاء العمادية بدهوك؟" }
  ];

  const presets = language === "kd" ? kurdishPrompts : language === "en" ? englishPrompts : arabicPrompts;

  // Execute chatbot query from backend api securely
  const handleSendMessage = async (customText?: string) => {
    const textToSend = customText || userInput;
    if (!textToSend.trim()) return;

    // Append user message
    const userMsg: ChatMessage = {
      id: Math.random().toString(),
      role: "user",
      content: textToSend,
      timestamp: new Date()
    };

    setChatHistory((prev) => [...prev, userMsg]);
    if (!customText) setUserInput("");
    setLoading(true);

    try {
      // Fetch response from server-side Express Gemini endpoint
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: textToSend,
          messages: chatHistory.concat(userMsg).map((m) => ({
            role: m.role,
            content: m.content
          }))
        })
      });

      if (response.ok) {
        const result = await response.json();
        const serverMsg: ChatMessage = {
          id: Math.random().toString(),
          role: "model",
          content: result.reply,
          timestamp: new Date()
        };
        setChatHistory((prev) => [...prev, serverMsg]);
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed API query response.");
      }

    } catch (e: any) {
      console.error(e);
      // Handle fail gracefully
      const errReply: ChatMessage = {
        id: Math.random().toString(),
        role: "model",
        content: language === "kd" 
          ? "ببوورە پەرێز، هەڵەیەک ڕوویدا لە پەیوەندیکردنم بە کۆسار ئای. تکایە پاشەکەوتی کلیلەکە پشکنین بکە."
          : "Sorry, I had trouble connecting to Kosar AI. Please verify if GEMINI_API_KEY is configured correctly under Settings > Secrets.",
        timestamp: new Date()
      };
      setChatHistory((prev) => [...prev, errReply]);
    } finally {
      setLoading(false);
    }
  };

  const clearChat = () => {
    setChatHistory([
      {
        id: "greet",
        role: "model",
        content: language === "kd" 
          ? "سڵاو! من کۆسار ئای-م، یاریدەدەری گەشتیاری و لێخوڕینی نەخشەی چیای کوردستان. چۆن دەتوانم ئەمڕۆ یارمەتیت بدەم؟"
          : language === "en"
          ? "Hello! I am Kosar AI, your premium Kurdistan travel guide and highway safety assistant. How can I help you today?"
          : "مرحباً! أنا كوسار آي، مساعدك الذكي للإرشاد السياحي والسلامة المرورية في كردستان. كيف يمكنني مساعدتك اليوم؟",
        timestamp: new Date()
      }
    ]);
  };

  const tr = {
    title: { kd: "کۆسار ئای (Assistant)", en: "Kosar AI Guide", ar: "مساعد كوسار الذكي" },
    subtitle: { kd: "یاریدەدەری زیرەک بۆ گەشتکردنی بێخەم", en: "Your Kurdish travel-gpt expert on traffic and tourism", ar: "خبير الإرشاد السياحي وأنظمة المرور الذكية بكردستان" },
    helpTip: { kd: "پرسیارە ئامادەکراوەکان", en: "Suggested Questions", ar: "الأسئلة المقترحة" },
    inputPlaceholder: { kd: "پرسیارەکەت لێرە بنووسە بۆ کۆسار ئای...", en: "Ask Kosar AI about sites, rules, radars...", ar: "اسأل كوسار عن المعالم، السيطرات، السپيد..." },
    clearBtn: { kd: "سڕینەوە", en: "Clear Chat", ar: "مسح المحادثة" },
    voiceHistoryHeader: { kd: "فرمانە دەنگییەکانی لێخوڕینی بێ دەست 🎙️", en: "Driving Voice Command Log 🎙️", ar: "سجل الأوامر الصوتية للقيادة بوضوح 🎙️" },
    voicePlaceholder: { kd: "تا ئێستا هیچ فەرمانێکی دەنگی ڕوون تۆمار نەکراوە. تاقی بکەرەوە بە مایک.", en: "No spoken commands detected yet in this driving session.", ar: "لم يتم رصد أي أمر صوتي في هذه الرحلة حتى الآن." },
    switchSuccess: { kd: "گۆڕدرا", en: "Switched", ar: "تم التوجيه" },
    switchMismatched: { kd: "تێنەگەیشتین", en: "No Match", ar: "غير مطابق" }
  };

  return (
    <div className="w-full h-full bg-slate-950 flex flex-col p-5 text-slate-100 select-none overflow-hidden">
      
      {/* Small heading banner */}
      <div className="w-full max-w-md mx-auto flex justify-between items-center mb-4 text-center border-b border-slate-900 pb-3 flex-shrink-0">
        <div className="flex items-center gap-1.5 mx-auto">
          <Sparkles className="w-5 h-5 text-yellow-400 animate-pulse fill-yellow-500/20" />
          <div>
            <h1 className="text-xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-500 via-amber-400 to-yellow-600">
              {tr.title[language]}
            </h1>
          </div>
        </div>
        
        {/* Reset log buttons */}
        <button 
          onClick={clearChat}
          className="p-2 bg-slate-900 border border-slate-850 hover:bg-slate-800 text-slate-400 hover:text-white rounded-xl text-xs transition-colors flex items-center gap-1"
          title={tr.clearBtn[language]}
        >
          <Trash className="w-4 h-4 text-red-400" />
        </button>
      </div>

      {/* HANDS-FREE VOICE HISTORY LOG DRAWER */}
      <div 
        className="w-full max-w-md mx-auto mb-4 bg-slate-900/40 border border-slate-900 rounded-2xl p-3 flex flex-col gap-2 flex-shrink-0 animate-in fade-in duration-300"
        id="driving-voice-command-log"
      >
        <div className="flex items-center justify-between text-[10px] font-bold text-slate-400 border-b border-slate-900/60 pb-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <Mic className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
            <span className="truncate tracking-wide text-slate-300 font-sans">
              {tr.voiceHistoryHeader[language]}
            </span>
          </div>
          {voiceHistory.length > 0 && (
            <button 
              onClick={() => setVoiceHistory([])}
              className="text-[9px] text-red-400 hover:text-red-300 transition-colors font-bold uppercase flex items-center gap-1.5 cursor-pointer bg-transparent border-none"
              id="clear-voice-history-btn"
            >
              <Trash2 className="w-3 h-3" />
              <span>{language === "kd" ? "پاککردنەوە" : language === "ar" ? "مسح" : "Clear"}</span>
            </button>
          )}
        </div>

        {voiceHistory.length === 0 ? (
          <p className="text-[10px] text-slate-500 font-sans italic text-center py-1">
            {tr.voicePlaceholder[language]}
          </p>
        ) : (
          <div className="max-h-[85px] overflow-y-auto space-y-1.5 pr-1.5 scrollbar-thin scrollbar-thumb-slate-900">
            {voiceHistory.map((item) => (
              <div 
                key={item.id} 
                className={`p-2 rounded-xl border flex items-center justify-between gap-2 text-xs transition-all ${
                  item.success 
                    ? "bg-emerald-500/[0.03] border-emerald-500/10 hover:border-emerald-500/20" 
                    : "bg-rose-500/[0.01] border-rose-500/5 hover:border-rose-500/15"
                }`}
              >
                <div className="flex items-center gap-1.5 min-w-0 text-left">
                  <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${item.success ? "bg-emerald-400 animate-pulse" : "bg-rose-400"}`} />
                  <span className="font-bold text-slate-200 truncate pr-1 text-[11px] font-sans">
                    &ldquo;{item.text}&rdquo;
                  </span>
                </div>

                <div className="flex items-center gap-1.5 flex-shrink-0">
                  {item.success ? (
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/10 text-emerald-400 font-black tracking-wide font-sans">
                      {tr.switchSuccess[language]}: <span className="text-amber-400 font-extrabold">{item.matchedTab}</span>
                    </span>
                  ) : (
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-rose-500/10 border border-rose-500/10 text-rose-400 font-bold font-sans">
                      {tr.switchMismatched[language]}
                    </span>
                  )}
                  <span className="text-[8px] font-mono text-slate-600 font-bold flex-shrink-0">
                    {item.timestamp ? new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : ""}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* CHAT LOGS VIEWER SCROLLBODY */}
      <div 
        ref={scrollRef}
        className="flex-grow w-full max-w-md mx-auto overflow-y-auto space-y-4 pr-1 scrollbar-thin scrollbar-thumb-slate-900 pb-4"
      >
        {chatHistory.map((m) => {
          const isUser = m.role === "user";
          return (
            <div 
              key={m.id}
              className={`flex w-full ${isUser ? "justify-end" : "justify-start"}`}
            >
              <div className={`max-w-[85%] rounded-2xl px-4 py-3 shadow-lg flex flex-col gap-1 text-xs leading-relaxed font-sans font-medium ${
                isUser 
                  ? "bg-gradient-to-tr from-yellow-500 to-amber-500 text-slate-950 rounded-tr-none font-bold" 
                  : m.content.includes("verify if GEMINI_API_KEY") 
                  ? "bg-red-950/40 border border-red-500/30 text-red-200 rounded-tl-none"
                  : "bg-slate-900/40 border border-slate-850 text-slate-100 rounded-tl-none"
              }`}>
                {/* Assistant emblem label */}
                {!isUser && (
                  <span className="text-[8px] font-mono tracking-widest text-yellow-500 uppercase font-black flex items-center gap-1">
                    ✨ Kosar AI
                  </span>
                )}
                <p className="whitespace-pre-wrap">{m.content}</p>
              </div>
            </div>
          );
        })}

        {/* Loading chat responses bubble */}
        {loading && (
          <div className="flex w-full justify-start">
            <div className="bg-slate-900/30 border border-slate-850 rounded-2xl rounded-tl-none px-4 py-3 text-xs text-slate-400 flex items-center gap-2">
              <div className="w-1.5 h-1.5 bg-yellow-500 rounded-full animate-bounce delay-100"></div>
              <div className="w-1.5 h-1.5 bg-yellow-500 rounded-full animate-bounce delay-200"></div>
              <div className="w-1.5 h-1.5 bg-yellow-500 rounded-full animate-bounce delay-300"></div>
              <span className="font-mono text-[10px] lowercase text-slate-500">synthesizing response...</span>
            </div>
          </div>
        )}
      </div>

      {/* FIXED FOOTER CONTROLS / PRESETS */}
      <div className="w-full max-w-md mx-auto pt-4 border-t border-slate-900/60 space-y-3 flex-shrink-0">
        
        {/* Presets Chips deck wrapper */}
        <div className="space-y-1.5">
          <span className="text-[9px] font-bold text-yellow-500/80 uppercase tracking-wider block px-1 flex items-center gap-1">
            <MessageCircleQuestion className="w-3.5 h-3.5 text-yellow-400" />
            {tr.helpTip[language]}
          </span>
          <div className="flex gap-1.5 overflow-x-auto pb-1.5 scrollbar-none font-sans select-none">
            {presets.map((p, idx) => (
              <button 
                key={idx}
                onClick={() => handleSendMessage(p.text)}
                disabled={loading}
                className="px-3.5 py-1.5 bg-slate-900/40 hover:bg-slate-850 border border-slate-850 rounded-full text-[10px] text-slate-300 transition-all font-medium whitespace-nowrap active:scale-95 flex items-center gap-1 disabled:opacity-50"
              >
                <span>{p.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Input Text message dispatch box */}
        <div className="relative flex items-center gap-2">
          <input 
            type="text"
            placeholder={tr.inputPlaceholder[language]}
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
            disabled={loading}
            className="flex-grow bg-slate-900/50 border border-slate-850 py-3.5 pl-4 pr-12 rounded-2xl text-xs placeholder-slate-500 text-white focus:outline-none focus:border-yellow-500/40 focus:ring-1 focus:ring-yellow-500/10 font-sans disabled:opacity-50"
          />
          {/* Action icon dispatch */}
          <button 
            onClick={() => handleSendMessage()}
            disabled={loading || !userInput.trim()}
            className="absolute right-2 p-2.5 bg-gradient-to-r from-yellow-500 to-amber-500 text-slate-950 rounded-xl hover:scale-105 active:scale-95 hover:shadow-lg disabled:opacity-50 disabled:scale-100 transition-all cursor-pointer flex items-center justify-center border-none"
          >
            <SendHorizontal className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>

      </div>

    </div>
  );
}
