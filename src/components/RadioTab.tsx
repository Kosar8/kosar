import React, { useEffect, useState } from "react";
import { radioStations } from "../data";
import { Language, RadioStation } from "../types";
import { Play, Pause, SkipForward, SkipBack, Volume2, Heart, Share2, Disc } from "lucide-react";

interface RadioTabProps {
  language: Language;
  currentStation: RadioStation;
  setCurrentStation: (station: RadioStation) => void;
  isPlaying: boolean;
  setIsPlaying: (playing: boolean) => void;
  volume: number;
  setVolume: (vol: number) => void;
}

export default function RadioTab({
  language,
  currentStation,
  setCurrentStation,
  isPlaying,
  setIsPlaying,
  volume,
  setVolume
}: RadioTabProps) {
  
  const [favoriteIds, setFavoriteIds] = useState<string[]>(["kurdistan24"]);
  const [showNotification, setShowNotification] = useState("");

  const toggleFavorite = (id: string) => {
    setFavoriteIds((prev) => 
      prev.includes(id) ? prev.filter(fId => fId !== id) : [...prev, id]
    );
  };

  const handleNext = () => {
    const currentIndex = radioStations.findIndex(s => s.id === currentStation.id);
    const nextIndex = (currentIndex + 1) % radioStations.length;
    setCurrentStation(radioStations[nextIndex]);
    setIsPlaying(true);
  };

  const handlePrevious = () => {
    const currentIndex = radioStations.findIndex(s => s.id === currentStation.id);
    const prevIndex = (currentIndex - 1 + radioStations.length) % radioStations.length;
    setCurrentStation(radioStations[prevIndex]);
    setIsPlaying(true);
  };

  const tr = {
    title: { kd: "ڕادیۆ کۆسار", en: "Kosar Radio Hub", ar: "راديو كوسار" },
    subtitle: { kd: "تێکەڵەیەک لە دەنگ‌ و ئاوازی کوردی", en: "Your Kurdish Audio Companion", ar: "باقة من الأثير والموسيقى الكردية" },
    playingNow: { kd: "پەخشی ڕاستەوخۆ", en: "LIVE STREAMING", ar: "البث المباشر الآن" },
    channels: { kd: "ستێشەنەکانی تر", en: "Available Stations", ar: "المحطات المتاحة" },
    copyAlert: { kd: "لێنکی ڕادیۆ کۆپی کرا!", en: "Radio Stream link copied!", ar: "تم نسخ رابط بث الراديو!" }
  };

  const shareStation = (station: RadioStation) => {
    navigator.clipboard.writeText(station.streamUrl);
    setShowNotification(tr.copyAlert[language]);
    setTimeout(() => setShowNotification(""), 3000);
  };

  return (
    <div className="w-full h-full bg-slate-950 flex flex-col items-center p-5 text-slate-100 select-none overflow-y-auto">
      
      {/* Toast alert */}
      {showNotification && (
        <div className="fixed top-6 bg-yellow-500 text-slate-950 font-bold px-4 py-2 rounded-2xl shadow-xl z-50 text-xs animate-bounce font-sans">
          {showNotification}
        </div>
      )}

      {/* Top golden brand logo */}
      <div className="w-full max-w-md flex flex-col items-center text-center mt-2 mb-6">
        <h1 className="text-xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-yellow-500 to-amber-400">
          {tr.title[language]}
        </h1>
        <p className="text-[11px] text-slate-400 mt-0.5">
          {tr.subtitle[language]}
        </p>
      </div>

      {/* COMPACT INTERACTIVE MEDIA CONTROLS OVERLAY - Screen 4 in mockup */}
      <div className="w-full max-w-sm bg-slate-900/40 border border-slate-800 rounded-3xl p-6 flex flex-col items-center shadow-2xl backdrop-blur-md relative overflow-hidden">
        
        {/* Glow backdrop decorative halo */}
        <div className="absolute -top-12 -left-12 w-32 h-32 bg-yellow-500/5 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-12 -right-12 w-32 h-32 bg-amber-500/5 rounded-full blur-3xl"></div>

        {/* Custom rotating disc representing media art */}
        <div className="relative w-44 h-44 my-2 flex items-center justify-center">
          <div className="absolute inset-0 bg-yellow-500/10 rounded-full blur-xl"></div>
          
          <div className={`relative w-40 h-40 rounded-full bg-slate-950 border-4 border-slate-800 flex items-center justify-center overflow-hidden shadow-2xl transition-transform ${
            isPlaying ? "animate-spin-slow" : ""
          }`}>
            <img 
              src={currentStation.logo} 
              alt={currentStation.name}
              className="w-full h-full object-cover opacity-80"
              referrerPolicy="no-referrer"
            />
            {/* Center black vinyl spindle */}
            <div className="absolute w-12 h-12 rounded-full bg-slate-950 border-2 border-slate-800 flex items-center justify-center">
              <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
            </div>
          </div>

          {/* Mini Rotating active Disc badge */}
          {isPlaying && (
            <div className="absolute -bottom-1 -right-1 bg-yellow-500 text-slate-950 p-2 rounded-full shadow-lg ring-4 ring-slate-900">
              <Disc className="w-4 h-4 animate-spin" />
            </div>
          )}
        </div>

        {/* Frequency & Status text lines */}
        <div className="text-center mt-4 w-full">
          <span className="text-[9px] uppercase tracking-widest text-yellow-500/80 font-bold font-mono">
            {tr.playingNow[language]}
          </span>
          <h2 className="text-xl font-black tracking-tight mt-1 text-white">
            {currentStation.name}
          </h2>
          <p className="text-xs text-slate-400 font-mono mt-0.5">
            {currentStation.frequency}
          </p>
        </div>

        {/* Playback Progress bars graphic animations */}
        <div className="w-full mt-6 flex justify-center gap-1.5 h-7 items-end overflow-hidden px-8">
          {[...Array(16)].map((_, i) => (
            <div 
              key={i} 
              className={`w-1 bg-gradient-to-t from-yellow-600 to-amber-400 rounded-full transition-all duration-300 ${
                isPlaying 
                  ? "animate-audio-bar" 
                  : "h-2 bg-slate-800"
              }`}
              style={{ 
                animationDelay: `${i * 0.08}s`,
                height: isPlaying ? `${Math.floor(Math.random() * 24) + 4}px` : "6px"
              }}
            ></div>
          ))}
        </div>

        {/* Media Buttons cluster (Previous, Play, Pause, Next) */}
        <div className="flex items-center gap-6 mt-6 z-10">
          <button 
            onClick={handlePrevious}
            className="p-3 rounded-2xl bg-slate-950/80 border border-slate-800 hover:text-white text-slate-400 hover:scale-105 transition-all"
          >
            <SkipBack className="w-5 h-5" />
          </button>

          <button 
            onClick={() => setIsPlaying(!isPlaying)}
            className="p-5 rounded-full bg-gradient-to-r from-yellow-500 to-amber-500 hover:scale-105 text-slate-950 shadow-lg shadow-yellow-500/20 active:scale-95 transition-all flex items-center justify-center"
          >
            {isPlaying ? (
              <Pause className="w-6 h-6 fill-slate-950 stroke-slate-950" />
            ) : (
              <Play className="w-6 h-6 fill-slate-950 stroke-slate-950 translate-x-0.5" />
            )}
          </button>

          <button 
            onClick={handleNext}
            className="p-3 rounded-2xl bg-slate-950/80 border border-slate-800 hover:text-white text-slate-400 hover:scale-105 transition-all"
          >
            <SkipForward className="w-5 h-5" />
          </button>
        </div>

        {/* Live Volume Slider Controls */}
        <div className="w-full flex items-center gap-3.5 mt-7 px-4 z-10">
          <Volume2 className="w-4 h-4 text-slate-400" />
          <input 
            type="range" 
            min="0" 
            max="1" 
            step="0.05"
            value={volume}
            onChange={(e) => setVolume(parseFloat(e.target.value))}
            className="flex-grow accent-yellow-500 h-1 bg-slate-800 rounded-lg cursor-pointer"
          />
          <span className="text-[10px] font-mono text-slate-400 w-6 text-right">
            {Math.round(volume * 100)}%
          </span>
        </div>

        {/* Favorite & Share secondary control cluster */}
        <div className="w-full flex justify-between items-center mt-6 pt-4 border-t border-slate-800/40 px-2 text-slate-400">
          <button 
            onClick={() => toggleFavorite(currentStation.id)}
            className={`flex items-center gap-1.5 text-xs transition-all hover:text-red-400 ${
              favoriteIds.includes(currentStation.id) ? "text-red-500 font-semibold" : ""
            }`}
          >
            <Heart className={`w-4 h-4 ${favoriteIds.includes(currentStation.id) ? "fill-red-500" : ""}`} />
            <span>{favoriteIds.includes(currentStation.id) ? "Saved" : "Favorite"}</span>
          </button>

          <button 
            onClick={() => shareStation(currentStation)}
            className="flex items-center gap-1.5 text-xs hover:text-yellow-400 transition-all"
          >
            <Share2 className="w-4 h-4" />
            <span>Share</span>
          </button>
        </div>

      </div>

      {/* ADDITIONAL STATIONS PICKER ROW (Screen 4 Bottom deck) */}
      <div className="w-full max-w-sm mt-6 mb-8">
        <h3 className="text-xs font-bold uppercase tracking-wider text-yellow-500/80 px-1 mb-3">
          {tr.channels[language]}
        </h3>

        <div className="space-y-2">
          {radioStations.map((station) => {
            const isTarget = currentStation.id === station.id;
            return (
              <button 
                key={station.id}
                onClick={() => {
                  setCurrentStation(station);
                  setIsPlaying(true);
                }}
                className={`w-full flex items-center justify-between p-3.5 rounded-2xl border transition-all text-left ${
                  isTarget 
                    ? "bg-slate-900 border-yellow-500/30 text-white shadow-lg" 
                    : "bg-slate-900/30 border-slate-800/60 text-slate-300 hover:bg-slate-900/50"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl overflow-hidden border border-slate-800">
                    <img 
                      src={station.logo} 
                      alt={station.name}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold">{station.name}</h4>
                    <p className="text-[10px] text-slate-400 font-mono mt-0.5">{station.frequency}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {isTarget && isPlaying ? (
                    <span className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse"></span>
                  ) : null}
                  <span className={`p-1.5 rounded-full ${isTarget ? "bg-yellow-500 text-slate-950" : "bg-slate-950 border border-slate-800 text-slate-400"}`}>
                    <Play className="w-3" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

    </div>
  );
}
