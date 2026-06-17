import React, { useState } from "react";
import { trafficSigns } from "../data";
import { Language, TrafficSign } from "../types";
import { Search, Compass, Shield, HelpCircle, Eye, AlertTriangle, Disc } from "lucide-react";

interface SignsTabProps {
  language: Language;
}

export default function SignsTab({ language }: SignsTabProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<"all" | "regulatory" | "warning" | "danger" | "information" | "cameras">("all");
  const [activeDetailSign, setActiveDetailSign] = useState<TrafficSign | null>(null);

  // Filter list
  const filteredSigns = trafficSigns.filter((sign) => {
    const matchesCategory = selectedCategory === "all" || sign.category === selectedCategory;
    const nameStr = (sign.titleKd + " " + sign.titleEn + " " + sign.titleAr + " " + sign.code).toLowerCase();
    const matchesSearch = nameStr.includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // Simple pure-css rendered representation of signs for beautiful visuals
  const renderSignSymbol = (sign: TrafficSign) => {
    const isRadar = sign.category === "cameras";
    const isStop = sign.id === "sign_stop";
    const isYield = sign.id === "sign_yield";
    const isNoEntry = sign.id === "sign_no_entry";

    // 1. Radar speed trap camera emblem
    if (isRadar) {
      return (
        <div className="w-16 h-16 bg-slate-900 rounded-full border-2 border-yellow-500 flex flex-col items-center justify-center shadow-lg relative">
          <div className="text-xl animate-pulse">📷</div>
          <span className="text-[7.5px] font-mono font-bold text-yellow-400 absolute bottom-1 uppercase leading-none">Radar</span>
        </div>
      );
    }

    // 2. Stop sign (Octagon)
    if (isStop) {
      return (
        <div className="w-16 h-16 bg-red-600 border border-white clip-octagon flex items-center justify-center shadow-lg transform rotate-[22.5deg]">
          <span className="text-white font-extrabold text-[11px] uppercase tracking-tighter transform -rotate-[22.5deg] font-sans">
            {language === "kd" ? "بوەستە" : language === "en" ? "STOP" : "قف"}
          </span>
        </div>
      );
    }

    // 3. No Entry (Red circle with white bar)
    if (isNoEntry) {
      return (
        <div className="w-16 h-16 bg-red-600 rounded-full border border-white flex items-center justify-center shadow-lg">
          <div className="w-12 h-3.5 bg-white rounded-sm"></div>
        </div>
      );
    }

    // 4. Yield sign (Inverted triangle)
    if (isYield) {
      return (
        <div className="w-16 h-16 flex items-center justify-center transform scale-y-[-1] mt-1">
          <div className="w-0 h-0 border-l-[28px] border-l-transparent border-r-[28px] border-r-transparent border-t-[48px] border-t-red-600 relative">
            <div className="absolute -top-[43px] -left-5 w-0 h-0 border-l-[20px] border-l-transparent border-r-[20px] border-r-transparent border-t-[34px] border-t-white"></div>
          </div>
        </div>
      );
    }

    // 5. Speed limits circular regulatory signs
    if (sign.category === "regulatory") {
      const speedText = sign.code.split("-")[1] || "30";
      return (
        <div className="w-16 h-16 bg-white rounded-full border-4 border-red-600 flex items-center justify-center shadow-lg">
          <span className="text-slate-950 font-black font-mono text-lg">{speedText}</span>
        </div>
      );
    }

    // 6. Danger signs / Warning signs (Yellow/Red rimmed Triangle)
    if (sign.category === "warning" || sign.category === "danger") {
      let icon = "⚠️";
      if (sign.id.includes("right")) icon = "➡️";
      if (sign.id.includes("left")) icon = "⬅️";
      if (sign.id.includes("rock")) icon = "⛰️";
      if (sign.id.includes("slip")) icon = "🚗";
      return (
        <div className="w-16 h-16 flex items-center justify-center relative mt-1">
          {/* Outer Triangle */}
          <div className="w-0 h-0 border-l-[28px] border-l-transparent border-r-[28px] border-r-transparent border-b-[48px] border-b-amber-500 relative">
            <div className="absolute top-[6px] -left-6 w-0 h-0 border-l-[24px] border-l-transparent border-r-[24px] border-r-transparent border-b-[40px] border-b-slate-900"></div>
          </div>
          <span className="absolute bottom-2 text-md">{icon}</span>
        </div>
      );
    }

    // 7. General blue information signs
    return (
      <div className="w-16 h-16 bg-blue-600 rounded-xl border border-white flex items-center justify-center shadow-lg">
        <span className="text-white text-lg">🚶</span>
      </div>
    );
  };

  const tr = {
    title: { kd: "هێماکانی هاتوچۆ", en: "Kurdish Road Signs", ar: "إشارات المرور" },
    subtitle: { kd: "ڕێبەری سەلامەتی شوفێران لە هەرێمی کوردستان", en: "Your visual driver handbook for Kurdistan highways", ar: "دليل قواعد السلامة المرورية في إقليم كردستان" },
    search: { kd: "بگەڕێ بۆ هێما...", en: "Search signs...", ar: "ابحث عن إشارة..." },
    details: { kd: "زانیاری ورد", en: "Sign Details", ar: "تفاصيل الإشارة" },
    catAll: { kd: "هەموو هێماکان", en: "All", ar: "الكل" },
    catRegulatory: { kd: "یاسایی", en: "Regulatory", ar: "التنظيمية" },
    catWarning: { kd: "ئاگاداری", en: "Warning", ar: "التحذيرية" },
    catDanger: { kd: "مەترسی", en: "Danger", ar: "منع وخطر" },
    catInfo: { kd: "زانیاری گشتی", en: "Information", ar: "الإرشادية" },
    catRadars: { kd: "کامێراکان", en: "Speed Radars", ar: "كاميرات المرور" },
    signCode: { kd: "کۆدی هێما", en: "Code", ar: "کود الإشارة" },
    categoryField: { kd: "پۆلێن", en: "Category", ar: "الفئة" },
    signDesc: { kd: "ڕوونکردنەوەی یاسا", en: "Legal Meaning", ar: "التفسير القانوني" }
  };

  return (
    <div className="w-full h-full bg-slate-950 flex flex-col p-5 text-slate-100 select-none overflow-y-auto">
      
      {/* Title block */}
      <div className="w-full max-w-md mx-auto flex flex-col items-center text-center mt-2 mb-6">
        <h1 className="text-xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-yellow-500 to-amber-300">
          {tr.title[language]}
        </h1>
        <p className="text-[11px] text-slate-400 mt-0.5 max-w-xs leading-relaxed">
          {tr.subtitle[language]}
        </p>
      </div>

      {/* SEARCH AND CATEGORY FILTERS BAR */}
      <div className="w-full max-w-md mx-auto space-y-3">
        {/* Search Input bar */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input 
            type="text"
            placeholder={tr.search[language]}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-900/50 border border-slate-850 py-3 pl-11 pr-4 rounded-2xl text-xs placeholder-slate-500 text-white focus:outline-none focus:border-yellow-500/50 focus:ring-1 focus:ring-yellow-500/20 font-sans"
          />
        </div>

        {/* Category horizontal scrolling filters */}
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
          <button 
            onClick={() => setSelectedCategory("all")}
            className={`px-3.5 py-2 rounded-xl text-[11px] whitespace-nowrap transition-all font-sans font-medium ${
              selectedCategory === "all" 
                ? "bg-yellow-500 text-slate-950 font-bold" 
                : "bg-slate-900/30 border border-slate-800 text-slate-400"
            }`}
          >
            {tr.catAll[language]}
          </button>
          <button 
            onClick={() => setSelectedCategory("regulatory")}
            className={`px-3.5 py-2 rounded-xl text-[11px] whitespace-nowrap transition-all font-sans font-medium ${
              selectedCategory === "regulatory" 
                ? "bg-yellow-500 text-slate-950 font-bold" 
                : "bg-slate-900/30 border border-slate-800 text-slate-400"
            }`}
          >
            🛑 {tr.catRegulatory[language]}
          </button>
          <button 
            onClick={() => setSelectedCategory("warning")}
            className={`px-3.5 py-2 rounded-xl text-[11px] whitespace-nowrap transition-all font-sans font-medium ${
              selectedCategory === "warning" 
                ? "bg-yellow-500 text-slate-950 font-bold" 
                : "bg-slate-900/30 border border-slate-800 text-slate-400"
            }`}
          >
            ⚠️ {tr.catWarning[language]}
          </button>
          <button 
            onClick={() => setSelectedCategory("danger")}
            className={`px-3.5 py-2 rounded-xl text-[11px] whitespace-nowrap transition-all font-sans font-medium ${
              selectedCategory === "danger" 
                ? "bg-yellow-500 text-slate-950 font-bold" 
                : "bg-slate-900/30 border border-slate-800 text-slate-400"
            }`}
          >
            🔥 {tr.catDanger[language]}
          </button>
          <button 
            onClick={() => setSelectedCategory("cameras")}
            className={`px-3.5 py-2 rounded-xl text-[11px] whitespace-nowrap transition-all font-sans font-medium ${
              selectedCategory === "cameras" 
                ? "bg-yellow-500 text-slate-950 font-bold" 
                : "bg-slate-900/30 border border-slate-800 text-slate-400"
            }`}
          >
            📷 {tr.catRadars[language]}
          </button>
        </div>
      </div>

      {/* SEARCH RESULTS GRID */}
      <div className="w-full max-w-md mx-auto grid grid-cols-2 gap-3 mt-4 mb-8">
        {filteredSigns.map((sign) => (
          <button 
            key={sign.id}
            onClick={() => setActiveDetailSign(sign)}
            className="bg-slate-900/30 border border-slate-800/80 rounded-2xl p-4 flex flex-col items-center text-center justify-between hover:border-yellow-500/30 hover:bg-slate-900/50 transition-all select-none group min-h-[160px]"
          >
            {/* Sign visual outline symbol */}
            <div className="flex-grow flex items-center justify-center py-2 h-20">
              {renderSignSymbol(sign)}
            </div>

            {/* Label texts */}
            <div className="mt-2 w-full">
              <span className="text-[8px] font-mono tracking-wider font-bold text-yellow-500/85 bg-yellow-500/10 px-1.5 py-0.5 rounded-md uppercase">
                {sign.code}
              </span>
              <h3 className="text-[11px] font-bold mt-1 text-slate-200 line-clamp-1 group-hover:text-yellow-400 transition-colors">
                {language === "kd" ? sign.titleKd : language === "en" ? sign.titleEn : sign.titleAr}
              </h3>
            </div>
          </button>
        ))}

        {filteredSigns.length === 0 && (
          <div className="col-span-2 text-center py-10 text-slate-500 text-xs">
            {language === "kd" ? "هیچ هێمایەک بەم ناوەوە نەدۆزرایەوە." : "No matching signs found."}
          </div>
        )}
      </div>

      {/* HIGHLIGHT FLOATING MODAL DETAIL SCREEN (When user clicks a sign) */}
      {activeDetailSign && (
        <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-sm z-[99999] flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-yellow-500/30 rounded-3xl w-full max-w-sm p-6 flex flex-col gap-4 shadow-3xl text-left relative animate-scale-up">
            
            {/* Back dismiss button */}
            <button 
              onClick={() => setActiveDetailSign(null)}
              className="absolute top-4 right-4 p-1 rounded-full bg-slate-950 text-slate-400 hover:text-white"
            >
              ✕
            </button>

            {/* Large center graphic */}
            <div className="w-full flex justify-center py-6 bg-slate-950 rounded-2xl border border-slate-800 relative overflow-hidden shadow-inner">
              <div className="absolute top-2 left-2 bg-yellow-500/10 text-yellow-400 text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-md border border-yellow-400/10 font-mono">
                {activeDetailSign.code}
              </div>
              {renderSignSymbol(activeDetailSign)}
            </div>

            {/* Name parameters */}
            <div className="space-y-3">
              <div>
                <span className="text-[9px] text-yellow-500 font-bold uppercase tracking-wider block">
                  {tr.details[language]}
                </span>
                <h2 className="text-base font-extrabold mt-0.5">
                  {language === "kd" ? activeDetailSign.titleKd : language === "en" ? activeDetailSign.titleEn : activeDetailSign.titleAr}
                </h2>
              </div>

              {/* Categorization identifiers */}
              <div className="grid grid-cols-2 gap-2 text-[10px] font-mono">
                <div className="bg-slate-950 p-2 rounded-xl border border-slate-850">
                  <span className="text-slate-500 block uppercase leading-none">{tr.signCode[language]}</span>
                  <span className="text-yellow-400 font-bold block mt-1">{activeDetailSign.code}</span>
                </div>
                <div className="bg-slate-950 p-2 rounded-xl border border-slate-850">
                  <span className="text-slate-500 block uppercase leading-none">{tr.categoryField[language]}</span>
                  <span className="text-slate-200 block mt-1 capitalize">{activeDetailSign.category}</span>
                </div>
              </div>

              {/* Rule meaning block */}
              <div className="bg-slate-950 p-3 rounded-2xl border border-slate-850">
                <span className="text-[9.5px] text-yellow-500 font-bold block mb-1">
                  📚 {tr.signDesc[language]}
                </span>
                <p className="text-[11.5px] text-slate-300 leading-relaxed font-medium">
                  {language === "kd" ? activeDetailSign.descKd : language === "en" ? activeDetailSign.descEn : activeDetailSign.descAr}
                </p>
              </div>
            </div>

            {/* Quick Action ok button */}
            <button 
              onClick={() => setActiveDetailSign(null)}
              className="w-full bg-gradient-to-r from-yellow-500 to-amber-500 text-slate-950 font-bold py-3 px-5 rounded-2xl shadow-xl hover:scale-[1.02] active:scale-95 transition-all outline-none text-xs text-center"
            >
              {language === "kd" ? "فامیم / دەرچوون" : language === "en" ? "Understood / Close" : "فهمت / إغلاق"}
            </button>

          </div>
        </div>
      )}

    </div>
  );
}
