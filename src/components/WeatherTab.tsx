import React, { useEffect, useState } from "react";
import { Language } from "../types";
import { Cloud, Sun, CloudRain, CloudLightning, Wind, Droplets, Eye, Thermometer, ShieldAlert } from "lucide-react";

interface WeatherTabProps {
  language: Language;
}

interface WeatherData {
  temp: number;
  status: string;
  textKd: string;
  textAr: string;
  wind: number;
  humidity: number;
  rain: number;
  uv: number;
  visibility: number;
  forecast: Array<{
    day: string;
    temp: number;
    condition: string;
  }>;
}

export default function WeatherTab({ language }: WeatherTabProps) {
  const [selectedCity, setSelectedCity] = useState("erbil");
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);

  // List of Kurdistan cities
  const cities = [
    { id: "erbil", kd: "هەولێر", en: "Erbil", ar: "أربيل" },
    { id: "duhok", kd: "دهۆک", en: "Duhok", ar: "دهوك" },
    { id: "sulaymaniyah", kd: "سلێمانی", en: "Sulaymaniyah", ar: "السليمانية" },
    { id: "kirkuk", kd: "کەرکوک", en: "Kirkuk", ar: "كركوك" },
    { id: "halabja", kd: "هەڵەبجە", en: "Halabja", ar: "حلبجة" }
  ];

  const fetchWeather = async (cityId: string) => {
    setLoading(true);
    try {
      const resp = await fetch(`/api/weather?city=${cityId}`);
      if (resp.ok) {
        const data = await resp.json();
        setWeather(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWeather(selectedCity);
  }, [selectedCity]);

  // Translate weather statuses
  const renderWeatherIcon = (status: string, size = 32) => {
    switch (status.toLowerCase()) {
      case "sunny":
        return <Sun className="text-yellow-400 animate-spin-slow" style={{ width: size, height: size }} />;
      case "partly cloudy":
        return <Cloud className="text-blue-300 animate-pulse" style={{ width: size, height: size }} />;
      case "cloudy":
        return <Cloud className="text-slate-400" style={{ width: size, height: size }} />;
      case "rainy":
      case "heavy rain":
        return <CloudRain className="text-blue-500 animate-bounce" style={{ width: size, height: size }} />;
      default:
        return <Sun className="text-yellow-400" style={{ width: size, height: size }} />;
    }
  };

  const tr = {
    title: { kd: "کەش و هەوا", en: "Kurdistan Weather", ar: "طقس كردستان" },
    windSpeed: { kd: "خێرایی با", en: "Wind Speed", ar: "سرعة الرياح" },
    humidity: { kd: "تەرمە (شێ)", en: "Humidity", ar: "الرطوبة" },
    rainChance: { kd: "یاران (باران)", en: "Rain status", ar: "احتمالية المطر" },
    uvRate: { kd: "مەترسی تیشک UV", en: "UV Index", ar: "مؤشر الأشعة" },
    visibilityLabel: { kd: "بینین", en: "Visibility", ar: "الرؤية البصرية" },
    forecast6: { kd: "پێشبینی زنجیرە ڕۆژ", en: "6-Day Forecast", ar: "توقعات 6 أيام" },
    exploreTitleKd: "بۆچوونی زیاتر",
    exploreTitleEn: "Explore Details",
    exploreTitleAr: "استكشف التفاصيل",
    cityPick: { kd: "پارێزگاکان", en: "Select Province", ar: "اختر المحافظة" }
  };

  return (
    <div className="w-full h-full bg-slate-950 flex flex-col p-5 text-slate-100 select-none overflow-y-auto">
      
      {/* Title heading */}
      <div className="w-full max-w-md mx-auto flex justify-between items-center text-center mt-2 mb-6">
        <h1 className="text-xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-yellow-500 to-amber-300 mx-auto">
          {tr.title[language]}
        </h1>
      </div>

      {/* CITIES CHIPS SELECTOR */}
      <div className="w-full max-w-md mx-auto mb-6">
        <span className="text-[10px] font-bold uppercase tracking-wider text-yellow-500/80 mb-2 block px-1">
          {tr.cityPick[language]}
        </span>
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none scroll-smooth">
          {cities.map((city) => (
            <button 
              key={city.id}
              onClick={() => setSelectedCity(city.id)}
              className={`px-4 py-2 rounded-2xl border text-xs whitespace-nowrap transition-all font-sans font-medium flex-shrink-0 ${
                selectedCity === city.id 
                  ? "bg-gradient-to-tr from-yellow-600 to-amber-400 text-slate-950 border-yellow-400 font-bold shadow-lg" 
                  : "bg-slate-900/40 border-slate-800 text-slate-400 hover:text-white"
              }`}
            >
              {language === "kd" ? city.kd : language === "en" ? city.en : city.ar}
            </button>
          ))}
        </div>
      </div>

      {loading || !weather ? (
        <div className="w-full flex-grow flex items-center justify-center">
          <div className="w-8 h-8 rounded-full border-4 border-yellow-500/20 border-t-yellow-500 animate-spin"></div>
        </div>
      ) : (
        <div className="w-full max-w-sm mx-auto space-y-5 animate-fade-in mb-8">
          
          {/* DIGITAL MAIN DASHBOARD */}
          <div className="bg-slate-900/35 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col items-center relative overflow-hidden backdrop-blur-md">
            
            {/* Soft decorative cloud glow background */}
            <div className="absolute top-0 right-0 w-24 h-24 bg-yellow-500/5 rounded-full blur-2xl"></div>

            <span className="text-[10px] uppercase tracking-widest text-slate-400 font-mono">
              {language === "kd" ? "ئێستا لە" : "CURRENT CONDITIONS"}
            </span>
            <h2 className="text-2xl font-black">
              {language === "kd" 
                ? cities.find((c) => c.id === selectedCity)?.kd 
                : language === "en" 
                ? cities.find((c) => c.id === selectedCity)?.en 
                : cities.find((c) => c.id === selectedCity)?.ar}
            </h2>

            {/* Large Weather Readings - Screen 3 in mockup */}
            <div className="flex items-center gap-5 my-5">
              <div className="text-7xl font-sans font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-white to-yellow-400">
                {weather.temp}°
              </div>
              <div className="flex flex-col items-start gap-1">
                {renderWeatherIcon(weather.status, 48)}
                <span className="text-xs text-yellow-500 font-bold capitalize">
                  {language === "kd" ? weather.textKd : language === "en" ? weather.status : weather.textAr}
                </span>
                <span className="text-[10px] font-mono text-slate-500">
                  H: {weather.temp + 2}° L: {weather.temp - 6}°
                </span>
              </div>
            </div>

            {/* Quick stats metrics grid */}
            <div className="grid grid-cols-3 gap-2 w-full mt-4 pt-4 border-t border-slate-800/40">
              <div className="bg-slate-950/40 p-3 rounded-2xl flex flex-col items-center text-center border border-slate-900">
                <Wind className="w-4 h-4 text-sky-400 mb-1 animate-pulse" />
                <span className="text-[9px] text-slate-400 block">{tr.windSpeed[language]}</span>
                <span className="text-[11px] font-bold font-mono mt-0.5">{weather.wind} km/h</span>
              </div>
              <div className="bg-slate-950/40 p-3 rounded-2xl flex flex-col items-center text-center border border-slate-900">
                <Droplets className="text-blue-400 w-4 h-4 mb-1" />
                <span className="text-[9px] text-slate-400 block">{tr.humidity[language]}</span>
                <span className="text-[11px] font-bold font-mono mt-0.5">%{weather.humidity}</span>
              </div>
              <div className="bg-slate-950/40 p-3 rounded-2xl flex flex-col items-center text-center border border-slate-900">
                <CloudRain className="text-blue-500 w-4 h-4 mb-1" />
                <span className="text-[9px] text-slate-400 block">{tr.rainChance[language]}</span>
                <span className="text-[11px] font-bold font-mono mt-0.5">%{weather.rain}</span>
              </div>
            </div>

            {/* Secondary UV rate visibilities */}
            <div className="grid grid-cols-2 gap-2 w-full mt-2">
              <div className="bg-slate-950/40 p-3 rounded-2xl flex items-center gap-3 border border-slate-900">
                <Thermometer className="w-5 h-5 text-amber-500" />
                <div>
                  <span className="text-[9px] text-slate-400 block leading-tight">{tr.uvRate[language]}</span>
                  <span className="text-xs font-bold font-mono text-amber-400">{weather.uv} (Medium)</span>
                </div>
              </div>
              <div className="bg-slate-950/40 p-3 rounded-2xl flex items-center gap-3 border border-slate-900">
                <Eye className="w-5 h-5 text-indigo-400" />
                <div>
                  <span className="text-[9px] text-slate-400 block leading-tight">{tr.visibilityLabel[language]}</span>
                  <span className="text-xs font-bold font-mono text-indigo-200">{weather.visibility} km</span>
                </div>
              </div>
            </div>

          </div>

          {/* 6-DAY FORECAST - Screen 3 in mockup middle segment */}
          <div className="bg-slate-900/35 border border-slate-800 rounded-3xl p-5 shadow-xl backdrop-blur-md">
            <h3 className="text-xs font-bold uppercase tracking-wider text-yellow-500/80 mb-4 px-1">
              {tr.forecast6[language]}
            </h3>

            <div className="space-y-3">
              {weather.forecast.map((fc, index) => (
                <div key={index} className="flex justify-between items-center bg-slate-950/30 p-2.5 rounded-xl border border-slate-900/50">
                  <span className="text-xs font-bold w-20 truncate">{fc.day}</span>
                  <div className="flex items-center gap-2">
                    {renderWeatherIcon(fc.condition, 16)}
                    <span className="text-[10px] text-slate-400 capitalize w-20 truncate">{fc.condition}</span>
                  </div>
                  <span className="text-xs font-bold font-mono text-yellow-400">{fc.temp}° / {fc.temp - 5}°</span>
                </div>
              ))}
            </div>
          </div>

          {/* BEAUTIFUL BOTTOM SCENIC MOUNTAINS POSTER - Screen 3 bottom graphic */}
          <div className="relative h-44 rounded-3xl overflow-hidden border border-slate-800/80 shadow-2xl">
            <img 
              src="https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=600&q=80" 
              alt="Mountain scenic" 
              className="w-full h-full object-cover opacity-60 hover:scale-105 transition-all duration-1000"
              referrerPolicy="no-referrer"
            />
            {/* Gold glassmorphic backdrop overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent"></div>
            <div className="absolute bottom-4 left-4 right-4">
              <span className="text-[9px] text-yellow-400 uppercase font-mono tracking-widest font-bold">Nature Tourism</span>
              <h4 className="text-sm font-black mt-0.5 text-white">
                {language === "kd" ? "سەردانی کوێستانەکانی کوردستان بکەن" : language === "en" ? "Explore Beautiful Kurdistan Mountains" : "قم بزيارة جبال كردستان الخلابة"}
              </h4>
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
