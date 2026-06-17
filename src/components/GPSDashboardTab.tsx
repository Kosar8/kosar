import React, { useEffect, useState } from "react";
import { Language } from "../types";
import { Compass, Navigation, Map, ShieldAlert, Award, Satellite, Milestone, MapPin, RefreshCw, Flag } from "lucide-react";

interface GPSDashboardProps {
  language: Language;
}

export default function GPSDashboardTab({ language }: GPSDashboardProps) {
  const [speed, setSpeed] = useState(0);
  const [altitude, setAltitude] = useState(415); // meters (Erbil default)
  const [latitude, setLatitude] = useState(36.1912);
  const [longitude, setLongitude] = useState(44.0091);
  const [headingDegrees, setHeadingDegrees] = useState(12); // N-NE
  
  // Destination Presets in Kurdistan
  const PRESETS = [
    { 
      name: { kd: "شەقڵاوە 🏔️", en: "Shaqlawa (Mountain Route)", ar: "شقلاوة (طريق الجبل)" }, 
      lat: 36.4012, 
      lng: 44.3125 
    },
    { 
      name: { kd: "سلێمانی 🌳", en: "Sulaymaniyah (Slemanî)", ar: "السليمانية" }, 
      lat: 35.5617, 
      lng: 45.4182 
    },
    { 
      name: { kd: "دهۆک 🎡", en: "Duhok (Badinan Range)", ar: "دهوك" }, 
      lat: 36.8615, 
      lng: 42.9926 
    },
    { 
      name: { kd: "قەڵای هەولێر 🏰", en: "Erbil Citadel (Hewlêr)", ar: "قلعة أربيل" }, 
      lat: 36.1912, 
      lng: 44.0091 
    }
  ];

  // Helper formula to compute physical distance in Kilometers
  const getHaversineDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371; // Earth physical radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c; // Distance returning as km
  };

  // State values for Start, End and remaining journey
  const [startLat, setStartLat] = useState<number>(36.1912); // Citadel Erbil default
  const [startLng, setStartLng] = useState<number>(44.0091);
  const [endLat, setEndLat] = useState<number>(36.4012); // Shaqlawa default end
  const [endLng, setEndLng] = useState<number>(44.3125);
  const [destinationName, setDestinationName] = useState<string>("Shaqlawa Mountain");
  const [isDestinationSet, setIsDestinationSet] = useState<boolean>(true);
  const [hasArrived, setHasArrived] = useState<boolean>(false);

  const [speedLimit, setSpeedLimit] = useState(100);
  const [isSimulating, setIsSimulating] = useState(false);
  const [gpsStatus, setGpsStatus] = useState<"searching" | "active" | "offline">("searching");

  // Web Browser Geolocation Tracker
  useEffect(() => {
    let watchId: number;

    if ("geolocation" in navigator) {
      setGpsStatus("searching");
      watchId = navigator.geolocation.watchPosition(
        (position) => {
          setGpsStatus("active");
          setLatitude(position.coords.latitude);
          setLongitude(position.coords.longitude);
          
          if (position.coords.altitude !== null) {
            setAltitude(Math.round(position.coords.altitude));
          }
          
          // Speed conversion: m/s to km/h
          if (position.coords.speed !== null && !isSimulating) {
            setSpeed(Math.round(position.coords.speed * 3.6));
          }
          
          if (position.coords.heading !== null) {
            setHeadingDegrees(position.coords.heading);
          }
        },
        (error) => {
          console.warn("Geolocation watch failed:", error.message);
          setGpsStatus("offline");
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    } else {
      setGpsStatus("offline");
    }

    return () => {
      if (watchId) navigator.geolocation.clearWatch(watchId);
    };
  }, [isSimulating]);

  // Detect Arrival Event
  useEffect(() => {
    if (!isDestinationSet) return;
    const distanceToEnd = getHaversineDistance(latitude, longitude, endLat, endLng);
    if (distanceToEnd <= 0.09) {
      setHasArrived(true);
      setIsSimulating(false);
      setSpeed(0);
    } else {
      setHasArrived(false);
    }
  }, [latitude, longitude, endLat, endLng, isDestinationSet]);

  // Speed driving simulator engine for browser demo testing
  useEffect(() => {
    let timer: any;
    if (isSimulating) {
      setGpsStatus("active");
      let increment = true;
      timer = setInterval(() => {
        setSpeed((prev) => {
          if (prev >= speedLimit + 15) {
            increment = false;
          } else if (prev <= 12) {
            increment = true;
          }
          
          const step = increment ? Math.floor(Math.random() * 8) + 3 : -Math.floor(Math.random() * 8) - 3;
          return Math.max(0, Math.min(prev + step, 160));
        });

        // rotate compass dynamically
        setHeadingDegrees((prev) => (prev + 5) % 360);
        
        // drive towards destination or drift
        if (isDestinationSet) {
          const dist = getHaversineDistance(latitude, longitude, endLat, endLng);
          if (dist > 0.05) {
            const speedRef = speedLimit - 5;
            const stepKm = (speedRef / 3600) * 0.5; // 500ms movement
            const ratio = Math.min(0.2, stepKm / dist);
            setLatitude((prev) => prev + (endLat - prev) * ratio);
            setLongitude((prev) => prev + (endLng - prev) * ratio);
          }
        } else {
          setLatitude((prev) => prev + 0.0001);
          setLongitude((prev) => prev + 0.00015);
        }
      }, 500);
    } else {
      if (gpsStatus === "active" && "geolocation" in navigator) {
        // dynamic standard gps
      } else {
        setSpeed(0);
      }
    }

    return () => clearInterval(timer);
  }, [isSimulating, speedLimit, isDestinationSet, endLat, endLng, latitude, longitude]);

  // Convert degrees to heading letters (Kurdish, English, Arabic)
  const getHeadingLetter = (deg: number) => {
    const headings = [
      { letter: "N", k: "باکوور", a: "شمال" },
      { letter: "NE", k: "باکووری ڕۆژهەڵات", a: "شمال شرق" },
      { letter: "E", k: "ڕۆژهەڵات", a: "شرق" },
      { letter: "SE", k: "باشووری ڕۆژهەڵات", a: "جنوب شرق" },
      { letter: "S", k: "باشوور", a: "جنوب" },
      { letter: "SW", k: "باشووری ڕۆژئاوا", a: "جنوب غرب" },
      { letter: "W", k: "ڕۆژئاوا", a: "غرب" },
      { letter: "NW", k: "باکووری ڕۆژئاوا", a: "شمال غرب" }
    ];
    const index = Math.round(deg / 45) % 8;
    const direction = headings[index];
    if (language === "kd") return direction.k;
    if (language === "ar") return direction.a;
    return direction.letter;
  };

  const getETAString = (distInKm: number, currentSpeed: number) => {
    if (currentSpeed <= 5) return language === "kd" ? "وەستاوە" : language === "ar" ? "متوقف" : "Stationary";
    const hours = distInKm / currentSpeed;
    const minutesTotal = Math.round(hours * 60);
    const h = Math.floor(minutesTotal / 60);
    const m = minutesTotal % 60;
    if (h > 0) {
      if (language === "kd") return `${h}ک ${m}خ`;
      if (language === "ar") return `${h}س ${m}د`;
      return `${h}h ${m}m`;
    } else {
      if (language === "kd") return `${m}خ`;
      if (language === "ar") return `${m}د`;
      return `${m}m`;
    }
  };

  const isSpeedOver = speed > speedLimit;

  const tr = {
    title: { kd: "تەختەی جی پی ئێس", en: "GPS HUD Dashboard", ar: "لوحة تحكم الجي بي إس" },
    activeTitle: { kd: "سیگناڵ چالاکە", en: "SIGNAL ACTIVE", ar: "الإشارة قوية" },
    searchingTitle: { kd: "گەڕان بۆ مانگی دەستکرد", en: "SEARCHING SATELLITES", ar: "البحث عن الأقمار..." },
    offlineTitle: { kd: "ناوپشکی هاتوچۆ ئۆفلاین", en: "GPS COMPASS OFFLINE", ar: "البوصلة غير متصلة" },
    latitudeField: { kd: "پانی (Latitude)", en: "Latitude", ar: "خط العرض" },
    longitudeField: { kd: "درێژایی (Longitude)", en: "Longitude", ar: "خط الطول" },
    altitudeField: { kd: "بەرزی لە ئاستی دەریا", en: "Altitude Sea level", ar: "الارتفاع عن البحر" },
    headingField: { kd: "ئاراستە", en: "Compass Heading", ar: "الاتجاه المغناطيسي" },
    speedThreshold: { kd: "ڕێکخستنی زەنگی ئاگادارکردنەوەی خێرایی", en: "Speed Limit Warning Threshold", ar: "تعيين حد التنبيه للسرعة" },
    simDriving: { kd: "تاقیکردنەوەی خێرایی", en: "Simulate Driving Run", ar: "محاكاة حركة القيادة" },
    warningTitle: { kd: "ئاگاداربە! خێرایی زۆرە", en: "OVER SPEED WARNING!", ar: "تحذير: تجاوز السرعة!" },
    destination: { kd: "ئامانج / شوێنی مەبەست", en: "Destination", ar: "الوجهة" },
    startPoint: { kd: "خاڵی دەستپێک", en: "Start Point", ar: "نقطة البداية" },
    endPoint: { kd: "شوێنی مەبەست (سەنکەرۆن)", en: "Waypoint Target Coordinate", ar: "إحداثيات تحديد الوجهة" },
    presetsLabel: { kd: "دیاریکردنی پێشوەختەی شارەکان", en: "Select Route Destination Preset", ar: "اختر وجهة من المسارات الجاهزة" },
    routeProgress: { kd: "بەرەوپێشچوونی گەشت", en: "Travel Path Progress", ar: "مسار التقدم الفعلي" },
    distanceRemaining: { kd: "کۆتا دووری ماوە", en: "Dist. Remaining", ar: "المسافة المتبقية" },
    totalDistance: { kd: "کۆی گشتی ڕێگا", en: "Total Route Dist.", ar: "المسافة الكلية" },
    eta: { kd: "کاتی گەیشتن (خەمڵاندن)", en: "Est. Duration ETA", ar: "الوقت التقديري" },
    arrivedLabel: { kd: "پیرۆزە! گەشتیتە شوێنی مەبەست 🏁", en: "Destination Reached! 🏁", ar: "وصلت إلى وجهتك بسلامة الله! 🏁" },
    noSpeedEta: { kd: "وەستاوە", en: "Stationary", ar: "المركبة متوقفة" }
  };

  const totalDistance = getHaversineDistance(startLat, startLng, endLat, endLng);
  const remainingDistance = getHaversineDistance(latitude, longitude, endLat, endLng);
  const progressPercent = totalDistance > 0.01 
    ? Math.max(0, Math.min(100, ((totalDistance - remainingDistance) / totalDistance) * 100))
    : 100;

  return (
    <div className="w-full h-full bg-slate-950 flex flex-col items-center p-5 text-slate-100 select-none overflow-y-auto">
      
      {/* HUD Header with Status badges */}
      <div className="w-full max-w-md flex flex-col items-center mt-2 mb-6 text-center">
        <h1 className="text-xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-yellow-500 to-amber-300">
          {tr.title[language]}
        </h1>
        
        {/* GPS Satellite Status Bar Indicator */}
        <div className="flex items-center gap-1.5 mt-2 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-[10px] font-mono leading-none font-bold uppercase tracking-wider">
          <Satellite className={`w-3.5 h-3.5 ${
            gpsStatus === "active" ? "text-green-400 animate-spin-slow" : gpsStatus === "searching" ? "text-yellow-400 animate-pulse" : "text-red-400"
          }`} />
          <span className={
            gpsStatus === "active" ? "text-green-400" : gpsStatus === "searching" ? "text-yellow-400" : "text-red-400"
          }>
            {gpsStatus === "active" ? tr.activeTitle[language] : gpsStatus === "searching" ? tr.searchingTitle[language] : tr.offlineTitle[language]}
          </span>
        </div>
      </div>

      {/* BIG VIRTUAL SPEEDOMETER CIRCULAR CONTAINER - Screen 1 mockup */}
      <div className={`w-full max-w-xs aspect-square bg-slate-900/30 border rounded-full p-4 flex flex-col justify-center items-center shadow-2xl relative transition-all duration-300 ${
        isSpeedOver ? "border-red-500 shadow-red-500/10 bg-red-950/5 animate-pulse" : "border-yellow-500/20 shadow-yellow-500/5 hover:border-yellow-500/40"
      }`}>
        
        {/* Dial Scale backdrop markings */}
        <div className="absolute inset-2 border border-slate-800/40 rounded-full border-dashed"></div>

        {/* Speed limit warning text overlay */}
        {isSpeedOver && (
          <div className="absolute top-10 flex items-center justify-center gap-1 px-3 py-1 rounded-full bg-red-600 border border-white text-[9px] font-black tracking-wider text-white shadow-lg animate-bounce uppercase">
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>{tr.warningTitle[language]}</span>
          </div>
        )}

        {/* Inner speedometer ring details */}
        <div className="flex flex-col items-center text-center">
          <span className="text-[11px] font-mono tracking-widest text-slate-500 uppercase">SPEED</span>
          
          <span className={`text-8xl font-sans font-black tracking-tighter leading-none my-1 font-mono text-transparent bg-clip-text ${
            isSpeedOver ? "bg-gradient-to-tr from-red-500 to-amber-400" : "bg-gradient-to-tr from-white via-slate-100 to-yellow-400"
          }`}>
            {speed}
          </span>
          
          <span className="text-xs font-mono font-bold tracking-widest text-yellow-500/80">KM/H</span>
        </div>

        {/* Compass Heading degree ticker details */}
        <div className="absolute bottom-8 bg-slate-950/90 border border-slate-800 shadow px-4 py-1.5 rounded-2xl flex items-center gap-2 text-xs">
          <Navigation className="w-3.5 h-3.5 text-yellow-400 fill-yellow-500" style={{ transform: `rotate(${headingDegrees}deg)` }} />
          <span className="font-extrabold text-[11px]">{getHeadingLetter(headingDegrees)}</span>
          <span className="text-slate-400 font-mono text-[10px]">({headingDegrees}°)</span>
        </div>
      </div>

      {/* ROUTE PROGRESS & DESTINATION PROGRESS BAR PANEL */}
      <div 
        className="w-full max-w-sm bg-slate-900/40 border border-slate-800 rounded-3xl p-5 mt-5 space-y-4 shadow-xl backdrop-blur-md relative overflow-hidden text-left"
        id="route-progress-panel"
      >
        
        {/* Destination Reached Overlay */}
        {isDestinationSet && hasArrived && (
          <div className="absolute inset-0 bg-emerald-950/95 backdrop-blur-md z-20 flex flex-col items-center justify-center text-center p-4 animate-in fade-in zoom-in duration-300">
            <Award className="w-12 h-12 text-yellow-400 animate-bounce mb-2" />
            <span className="text-xs text-slate-400 font-bold uppercase tracking-widest font-mono">Arrived!</span>
            <h3 className="text-sm font-black text-white max-w-xs mt-1 leading-snug">
              {tr.arrivedLabel[language]}
            </h3>
            <p className="text-[11px] text-emerald-300 font-bold font-mono mt-1">
              📍 {destinationName}
            </p>
            <button
              onClick={() => {
                setHasArrived(false);
                setLatitude(startLat);
                setLongitude(startLng);
              }}
              className="mt-4 text-[10px] font-extrabold uppercase tracking-widest bg-emerald-500 hover:bg-emerald-400 text-slate-950 px-4 py-2 rounded-xl transition cursor-pointer font-sans"
              id="restart-road-trip"
            >
              {language === "kd" ? "دووبارە دەستپێ بکەرەوە" : language === "ar" ? "بدء الرحلة مجدداً" : "Restart Route"}
            </button>
          </div>
        )}

        {/* Header Title */}
        <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
          <div className="flex items-center gap-1.5 font-black text-xs text-yellow-500/90">
            <Milestone className="w-4 h-4 text-yellow-500" />
            <span className="font-sans uppercase tracking-wider">{tr.routeProgress[language]}</span>
          </div>
          {isDestinationSet && (
            <span className="text-[9px] text-yellow-400 font-extrabold bg-slate-950/90 py-0.5 px-2 rounded-md border border-slate-850 truncate max-w-[150px] font-mono shadow-sm">
              🎯 {destinationName}
            </span>
          )}
        </div>

        {/* Interactive progress bar */}
        {isDestinationSet && (
          <div className="space-y-3 pt-1">
            <div className="relative pt-1">
              <div className="flex mb-1 items-center justify-between text-[9px] font-mono text-slate-400 font-bold">
                <span className="truncate max-w-[130px] text-slate-500 bg-slate-950/40 px-1 py-0.5 rounded">
                  📍 {latitude.toFixed(4)}, {longitude.toFixed(4)}
                </span>
                <span className="text-yellow-400 text-[10px] font-black">{progressPercent.toFixed(1)}%</span>
                <span className="truncate max-w-[130px] font-black text-slate-300 bg-slate-950/40 px-1 py-0.5 rounded">
                  🏁 {endLat.toFixed(4)}, {endLng.toFixed(4)}
                </span>
              </div>
              
              {/* Outer bar */}
              <div className="overflow-hidden h-3 text-xs flex rounded-full bg-slate-950 border border-slate-850 p-[1.5px] shadow-inner">
                <div 
                  style={{ width: `${progressPercent}%` }} 
                  className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-gradient-to-r from-yellow-500 via-amber-400 to-yellow-300 rounded-full transition-all duration-300 relative h-full"
                >
                  {/* glowing tracker head indicator */}
                  {progressPercent > 2 && progressPercent < 98 && (
                    <span className="absolute right-0.5 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-white shadow-xl animate-ping" />
                  )}
                </div>
              </div>
            </div>

            {/* Travel metrics grid: Remaining, Total, ETA */}
            <div className="grid grid-cols-3 gap-2 pt-1 font-mono text-center">
              <div className="bg-slate-950/50 border border-slate-850/65 rounded-2xl p-2.5 shadow">
                <span className="text-[8px] text-slate-500 block uppercase font-bold tracking-wider leading-none">
                  {tr.distanceRemaining[language]}
                </span>
                <span className="text-xs font-black text-amber-400 block mt-1">
                  {remainingDistance.toFixed(1)} <span className="text-[7px] text-slate-400 font-normal">km</span>
                </span>
              </div>

              <div className="bg-slate-950/50 border border-slate-850/65 rounded-2xl p-2.5 shadow">
                <span className="text-[8px] text-slate-500 block uppercase font-bold tracking-wider leading-none">
                  {tr.totalDistance[language]}
                </span>
                <span className="text-xs font-bold text-slate-200 block mt-1">
                  {totalDistance.toFixed(1)} <span className="text-[7px] text-slate-400 font-normal">km</span>
                </span>
              </div>

              <div className="bg-slate-950/50 border border-slate-850/65 rounded-2xl p-2.5 shadow">
                <span className="text-[8px] text-slate-500 block uppercase font-bold tracking-wider leading-none">
                  {tr.eta[language]}
                </span>
                <span className="text-xs font-black text-emerald-400 block mt-1 truncate">
                  {getETAString(remainingDistance, speed)}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* PRESET ROUTES GRID */}
        <div className="space-y-2 pt-1 border-t border-slate-850/60 text-left">
          <span className="text-[9px] text-slate-400 font-extrabold uppercase tracking-wider block">
            {tr.presetsLabel[language]}
          </span>
          
          <div className="grid grid-cols-2 gap-1.5">
            {PRESETS.map((p, index) => {
              const isSelected = endLat === p.lat && endLng === p.lng;
              return (
                <button
                  key={index}
                  onClick={() => {
                    setEndLat(p.lat);
                    setEndLng(p.lng);
                    setDestinationName(p.name[language] || p.name.en);
                    setIsDestinationSet(true);
                    setHasArrived(false);
                    // anchor start coordinate to wherever the vehicle currently is
                    setStartLat(latitude);
                    setStartLng(longitude);
                  }}
                  className={`py-2 px-2.5 rounded-xl border text-[10px] font-bold text-left truncate transition-all duration-150 flex items-center gap-1.5 cursor-pointer ${
                    isSelected
                      ? "bg-yellow-500/15 border-yellow-500 text-yellow-400 shadow-lg shadow-yellow-500/[0.03]"
                      : "bg-slate-950/40 border-slate-850 text-slate-350 hover:border-slate-800 hover:bg-slate-900/40 text-slate-400 hover:text-white"
                  }`}
                  id={`preset-destination-${index}`}
                >
                  <MapPin className="w-3.5 h-3.5 text-yellow-500/80 flex-shrink-0" />
                  <span className="truncate text-left">{p.name[language] || p.name.en}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* INPUT FORM ACCORDION FOR EDITING COORDINATES */}
        <div className="bg-slate-950/40 border border-slate-850/70 rounded-2xl p-3.5 space-y-2.5 text-left">
          <div className="flex items-center justify-between text-[9px] font-extrabold text-slate-400 uppercase tracking-widest leading-none">
            <span>{tr.endPoint[language]}</span>
            <span className="text-yellow-500/80 font-mono tracking-wide">CUSTOM ROAD TRIP</span>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="space-y-1">
              <label className="text-[8.5px] text-slate-500 font-semibold uppercase tracking-wider font-mono">Latitude</label>
              <input 
                type="number"
                step="0.0001"
                value={endLat}
                onChange={(e) => {
                  setEndLat(parseFloat(e.target.value) || 0);
                  setIsDestinationSet(true);
                  setHasArrived(false);
                }}
                className="w-full bg-slate-950 border border-slate-850 rounded-lg py-1 px-2 text-[10px] font-mono text-white outline-none focus:border-yellow-500/80 transition"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[8.5px] text-slate-500 font-semibold uppercase tracking-wider font-mono">Longitude</label>
              <input 
                type="number"
                step="0.0001"
                value={endLng}
                onChange={(e) => {
                  setEndLng(parseFloat(e.target.value) || 0);
                  setIsDestinationSet(true);
                  setHasArrived(false);
                }}
                className="w-full bg-slate-950 border border-slate-850 rounded-lg py-1 px-2 text-[10px] font-mono text-white outline-none focus:border-yellow-500/80 transition"
              />
            </div>
          </div>

          {/* Action Row */}
          <div className="pt-2 border-t border-slate-850/45 flex items-center justify-between gap-2 text-left">
            <input 
              type="text"
              placeholder="Custom Destination Label..."
              value={destinationName}
              onChange={(e) => setDestinationName(e.target.value)}
              className="bg-transparent border-none outline-none text-[10px] text-slate-350 focus:text-white font-bold placeholder-slate-600 font-sans italic w-28"
            />
            
            <button
              onClick={() => {
                setStartLat(latitude);
                setStartLng(longitude);
              }}
              className="text-[8px] font-bold uppercase tracking-wider text-slate-400 hover:text-white flex items-center gap-1 bg-slate-950 hover:bg-slate-900 border border-slate-850/80 hover:border-slate-800 p-1.5 rounded-lg transition-all cursor-pointer"
              title="Anchors the starting line to your current coordinate"
              id="anchor-start-coordinate"
            >
              <RefreshCw className="w-2.5 h-2.5 text-yellow-500" />
              <span>Reset Start here</span>
            </button>
          </div>
        </div>

      </div>

      {/* METRICS PANELS & ALTITUDES CARD DECK */}
      <div className="w-full max-w-sm grid grid-cols-2 gap-3 mt-6">
        
        {/* Altitude card info */}
        <div className="bg-slate-900/45 border border-slate-850 p-4 rounded-2xl flex flex-col justify-between shadow-lg">
          <span className="text-[10px] text-slate-400 font-mono uppercase leading-tight">{tr.altitudeField[language]}</span>
          <span className="text-2xl font-black mt-1 text-white flex items-baseline gap-1">
            {altitude}
            <span className="text-xs text-yellow-500 uppercase font-mono tracking-widest">meters</span>
          </span>
        </div>

        {/* Compass Disc container */}
        <div className="bg-slate-900/45 border border-slate-850 p-4 rounded-2xl flex flex-col justify-between shadow-lg text-slate-300">
          <span className="text-[10px] text-slate-400 font-mono uppercase leading-tight">{tr.headingField[language]}</span>
          <span className="text-lg font-extrabold mt-1 text-yellow-500 truncate">
            {getHeadingLetter(headingDegrees)}
          </span>
        </div>

        {/* Latitude value panel */}
        <div className="bg-slate-900/45 border border-slate-850 p-4 rounded-2xl flex flex-col justify-between shadow-lg font-mono">
          <span className="text-[10px] text-slate-400 uppercase leading-none">{tr.latitudeField[language]}</span>
          <span className="text-md font-bold mt-2 text-slate-100">{latitude.toFixed(6)}</span>
        </div>

        {/* Longitude value panel */}
        <div className="bg-slate-900/45 border border-slate-850 p-4 rounded-2xl flex flex-col justify-between shadow-lg font-mono">
          <span className="text-[10px] text-slate-400 uppercase leading-none">{tr.longitudeField[language]}</span>
          <span className="text-md font-bold mt-2 text-slate-100">{longitude.toFixed(6)}</span>
        </div>
      </div>

      {/* SPEED ALERTS WARNING RANGE THRESHOLDS */}
      <div className="w-full max-w-sm bg-slate-900/40 border border-slate-800 rounded-3xl p-5 mt-4 space-y-4 shadow-xl backdrop-blur-md">
        <div className="flex justify-between items-center text-xs">
          <span className="font-bold text-yellow-500/90">{tr.speedThreshold[language]}</span>
          <span className="font-black font-mono text-white bg-slate-950 px-2 py-0.5 rounded-md border border-slate-800">
            {speedLimit} km/h
          </span>
        </div>

        <input 
          type="range"
          min="60"
          max="140"
          step="10"
          value={speedLimit}
          onChange={(e) => setSpeedLimit(parseInt(e.target.value))}
          className="w-full accent-yellow-500 h-1 bg-slate-800 rounded-lg cursor-pointer"
        />

        {/* Simulated Driving mode controls */}
        <button 
          onClick={() => setIsSimulating(!isSimulating)}
          className={`w-full py-3.5 px-6 rounded-2xl font-bold shadow-xl flex items-center justify-center gap-2 transition-all text-xs ${
            isSimulating 
              ? "bg-red-600 hover:bg-red-500 text-white" 
              : "bg-slate-950 border border-yellow-500/20 hover:border-yellow-500/40 text-yellow-400 hover:bg-slate-900/50"
          }`}
        >
          <div className={`w-2 h-2 rounded-full ${isSimulating ? "bg-white animate-ping" : "bg-yellow-500"}`}></div>
          <span>{isSimulating ? "Stop Simulation" : tr.simDriving[language]}</span>
        </button>
      </div>

      <div className="mb-8"></div>

    </div>
  );
}
