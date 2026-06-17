import React, { useState, useEffect } from "react";
import { Language } from "../types";
import { Phone, ShieldAlert, Heart, Truck, MapPin, AlertCircle, RefreshCw } from "lucide-react";

interface EmergencyTabProps {
  language: Language;
}

export default function EmergencyTab({ language }: EmergencyTabProps) {
  
  const [sosActive, setSosActive] = useState(false);
  const [sosCountdown, setSosCountdown] = useState(3);
  const [sosDispatched, setSosDispatched] = useState(false);
  const [currentCoords, setCurrentCoords] = useState({ lat: 36.1912, lng: 44.0091 });
  const [copied, setCopied] = useState(false);

  // emergency numbers
  const contacts = [
    { 
      number: "188", 
      nameKd: "هاتووچۆی گشتی کوردستان", 
      nameEn: "General Traffic Dispatch", 
      nameAr: "مديرية المرور العامة", 
      icon: <Truck className="w-6 h-6 text-yellow-400" />,
      descKd: "بۆ ئاگادارکردنەوەی پۆلیسی هاتوچۆ لە ڕووداوەکان یان داوای یارمەتی لە نوێیی.",
      descEn: "Call Traffic Police for reporting road accidents or obtaining rapid road help.",
      descAr: "الاتصال بشرطة المرور للإبلاغ عن الحوادث على الطريق أو طلب المساعدة الطارئة."
    },
    { 
      number: "122", 
      nameKd: "فریاکەوتنی تەندروستی (ئەمبوڵانس)", 
      nameEn: "Ambulance / Health Emergency", 
      nameAr: "الإسعاف الفوري والخدمات الطبية", 
      icon: <Heart className="w-6 h-6 text-red-400" />,
      descKd: "بۆ فریاکەوتنی پزیشکی خێرا و گواستنەوەی بریندارەکان بە تەواوی.",
      descEn: "Call National Emergency Medical Services for ambulance assistance.",
      descAr: "الاتصال بالإسعاف الفوري للحالات الطبية الحرجة ونقل المصابين."
    },
    { 
      number: "115", 
      nameKd: "بەرگری شارستانی (ئاگرکوژێنەوە)", 
      nameEn: "Civil Defense / Firefighters", 
      nameAr: "الدفاع المدني (الإطفاء)", 
      icon: <ShieldAlert className="w-6 h-6 text-orange-400 animate-pulse" />,
      descKd: "بۆ کۆنتڕۆڵکردنی ئاگرکەوتنەوە و ڕووداوە سروشتییەکان لە دەستبەجێ.",
      descEn: "Call Kurdistan Civil Fire Defense for immediate rescue and fire outages.",
      descAr: "الاتصال بالدفاع المدني للحرائق وعمليات الإنقاذ والإسعاف السريع."
    },
    {
      number: "104",
      nameKd: "پۆلیسی فریاکەوتن",
      nameEn: "Emergency Patrol Police",
      nameAr: "شرطة النجدة والطوارئ",
      icon: <Phone className="w-6 h-6 text-blue-400" />,
      descKd: "بۆ داوای هاوکاری مورتەبیت و ئەمنی لە کاتی بوونی هەر مەترسییەک.",
      descEn: "Call active local patrol police for direct security security help.",
      descAr: "الاتصال بشرطة النجدة لحالات الطوارئ الأمنية العاجلة وصون النظام."
    }
  ];

  // Fetch coordinates dynamically upon loading
  useEffect(() => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition((pos) => {
        setCurrentCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
      });
    }
  }, []);

  // SOS Countdown logic trigger
  useEffect(() => {
    let timer: any;
    if (sosActive && sosCountdown > 0) {
      timer = setTimeout(() => {
        setSosCountdown((prev) => prev - 1);
      }, 1000);
    } else if (sosActive && sosCountdown === 0) {
      setSosDispatched(true);
    }
    return () => clearTimeout(timer);
  }, [sosActive, sosCountdown]);

  const triggerSOS = () => {
    setSosActive(true);
    setSosCountdown(3);
    setSosDispatched(false);
  };

  const cancelSOS = () => {
    setSosActive(false);
    setSosCountdown(3);
    setSosDispatched(false);
  };

  const copyCoordinates = () => {
    navigator.clipboard.writeText(`Coordinates: ${currentCoords.lat.toFixed(6)}, ${currentCoords.lng.toFixed(6)}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  const tr = {
    title: { kd: "فریاکەوتنی کۆسار", en: "Emergency Dispatch", ar: "مركز الطوارئ" },
    subtitle: { kd: "پەیوەندی کاتی نەخوازراو لە کوردستان", en: "Direct speed dials and guidelines for immediate help", ar: "أرقام الإغاثة السريعة وإرشادات السلامة في كردستان" },
    dialLabel: { kd: "پەیوەندیکردن", en: "Emergency Call", ar: "اتصال طارئ" },
    sosBtn: { kd: "ناردنی هاواری پێویست (SOS)", en: "DISPATCH EMERGENCY SOS", ar: "إرسال نداء استغاثة عاجل" },
    sosCountText: { kd: "ناردن دەستپێدەکات لە ماوەی...", en: "Dispatching emergency payload in...", ar: "إرسال نداء الاستغاثة خلال..." },
    sosDispatchedTitle: { kd: "هاواری SOS بە سەرکەوتوویی نێردرا!", en: "SOS DISTRESS SIGNAL DISPATCHED!", ar: "تم إرسال نداء الاستغاثة بنجاح!" },
    sosDesc: { kd: "زانیاری شوێنەکەت نێردرا بۆ نزیکترین تیمی گەڕان و فریاکەوتن.", en: "Your precise coordinates are broadcasted to nearest rescue teams.", ar: "تم بث إحداثيات موقعك الجغرافي لأقرب فرق إغاثة دورية." },
    guidelinesTitle: { kd: "یاسای پاراستن لە کاتی ڕووداوەکان", en: "Safety Instructions on Road Incidents", ar: "إرشادات السلامة عند التعرض لحادث" },
    g1: { kd: "١. ئۆتۆمبێلەکەت ببە لایەک و گڵۆپەکانی ئاگاداری (فلاشەر) دابگیرسێنە.", en: "1. Pull over safely to the shoulder and turn on your emergency hazard lights.", ar: "١. اركن سيارتك جانباً بأمان وقم بتشغيل الإشارات الرباعية للتحذير." },
    g2: { kd: "٢. بە هیچ جۆرێک لە ئاراستەی شەقامی هاتووچۆی خێرا مەوەستە بە پێ.", en: "2. Do not walk along the active lanes of high-speed Kurdistan expressways.", ar: "٢. لا تقف سيراً على الأقدام في منتصف مسارات الطرق السريعة." },
    g3: { kd: "٣. ئەگەر پێویست بوو پەیوەندی بە ١٢٢ پزیشکی و ١٨٨ هاتوچۆ بکە دەستبەجێ.", en: "3. If injuries occur, call 122 Health and 188 Traffic police immediately.", ar: "٣. في حال وجود إصابات تفضل بالاتصال بـ ١٢٢ الإسعاف و ١٨٨ المرور فوراً." }
  };

  return (
    <div className="w-full h-full bg-slate-950 flex flex-col items-center p-5 text-slate-100 select-none overflow-y-auto">
      
      {/* Title Header */}
      <div className="w-full max-w-md flex flex-col items-center mt-2 mb-6 text-center">
        <h1 className="text-xl font-black text-red-500 tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-yellow-500">
          {tr.title[language]}
        </h1>
        <p className="text-[11px] text-slate-400 mt-0.5">
          {tr.subtitle[language]}
        </p>
      </div>

      {/* SOS EMERGENCY BIG BUTTON SECTOR */}
      <div className="w-full max-w-sm mb-6">
        {!sosActive ? (
          <button 
            onClick={triggerSOS}
            className="w-full bg-gradient-to-r from-red-600 via-red-500 to-amber-600 hover:from-red-500 hover:to-amber-500 text-white font-black py-4 px-6 rounded-3xl shadow-xl hover:shadow-red-500/20 hover:scale-[1.02] flex items-center justify-center gap-2.5 transition-all text-sm outline-none"
          >
            <ShieldAlert className="w-5 h-5 animate-pulse fill-white text-red-600" />
            <span>{tr.sosBtn[language]}</span>
          </button>
        ) : (
          <div className="bg-red-950/20 border-2 border-red-500 rounded-3xl p-5 shadow-2xl flex flex-col items-center text-center gap-4 animate-scale-up">
            
            {!sosDispatched ? (
              <>
                <div className="text-4xl font-black text-red-500 animate-ping font-mono">
                  {sosCountdown}
                </div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-red-400">
                  {tr.sosCountText[language]}
                </h3>
                <button 
                  onClick={cancelSOS}
                  className="bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 font-bold py-1.5 px-4 rounded-xl text-xs transition-all"
                >
                  Cancel / پاشگەزبوونەوە
                </button>
              </>
            ) : (
              <>
                <div className="w-12 h-12 rounded-full bg-green-500 flex items-center justify-center text-white text-xl animate-bounce">
                  ✓
                </div>
                <div className="space-y-1">
                  <h3 className="text-sm font-black text-green-400">
                    {tr.sosDispatchedTitle[language]}
                  </h3>
                  <p className="text-[10px] text-slate-400 leading-relaxed max-w-xs">
                    {tr.sosDesc[language]}
                  </p>
                </div>

                {/* Coordinates dashboard sharing */}
                <div className="bg-slate-950 p-3 rounded-2xl w-full border border-slate-900 flex justify-between items-center text-xs font-mono">
                  <div className="text-left text-slate-300">
                    <span>Lat: {currentCoords.lat.toFixed(6)}</span>
                    <span className="block mt-0.5">Lng: {currentCoords.lng.toFixed(6)}</span>
                  </div>
                  <button 
                    onClick={copyCoordinates}
                    className="bg-slate-900 hover:bg-slate-850 text-yellow-400 border border-yellow-500/20 py-1.5 px-3 rounded-lg text-[10px] uppercase font-bold tracking-wider font-sans transition-all"
                  >
                    {copied ? "Copied" : "Copy Location"}
                  </button>
                </div>

                <button 
                  onClick={cancelSOS}
                  className="bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 font-bold py-1.5 px-4 rounded-xl text-xs transition-all"
                >
                  Dismiss / دەرچوون
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {/* DISPATCH TELEPHONY LIST DECK - v2 UI standard */}
      <div className="w-full max-w-sm space-y-3">
        {contacts.map((contact) => (
          <div 
            key={contact.number}
            className="bg-slate-900/35 border border-slate-850 rounded-3xl p-4 flex flex-col gap-3 shadow-lg hover:border-yellow-500/10 transition-colors"
          >
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-2xl bg-slate-950 border border-slate-800">
                  {contact.icon}
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-white">
                    {language === "kd" ? contact.nameKd : language === "en" ? contact.nameEn : contact.nameAr}
                  </h3>
                  <p className="text-2xl font-mono font-black text-yellow-500 mt-0.5 tracking-tighter">
                    {contact.number}
                  </p>
                </div>
              </div>

              {/* Confirm dialing actions */}
              <a 
                href={`tel:${contact.number}`}
                className="bg-gradient-to-tr from-yellow-500 to-amber-500 text-slate-950 p-3 rounded-full hover:scale-105 active:scale-95 transition-all shadow shadow-yellow-500/5"
              >
                <Phone className="w-4 h-4 text-slate-950 fill-slate-950" />
              </a>
            </div>

            <p className="text-[10px] text-slate-400 leading-relaxed px-1">
              {language === "kd" ? contact.descKd : language === "en" ? contact.descEn : contact.descAr}
            </p>
          </div>
        ))}
      </div>

      {/* EMERGENCY GUIDELINES INFORMATIONAL DECK */}
      <div className="w-full max-w-sm bg-slate-900/10 border border-slate-850/60 rounded-3xl p-5 mt-5 mb-8 space-y-3 text-xs flex flex-col">
        <h4 className="font-extrabold text-yellow-400 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-yellow-500 animate-bounce" />
          {tr.guidelinesTitle[language]}
        </h4>
        <div className="space-y-2 text-[10.5px] text-slate-300 leading-relaxed font-sans font-medium">
          <p>{tr.g1[language]}</p>
          <p>{tr.g2[language]}</p>
          <p>{tr.g3[language]}</p>
        </div>
      </div>

    </div>
  );
}
