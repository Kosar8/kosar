import React, { useEffect, useRef, useState } from "react";
import { tourPlaces, checkpoints, trafficSigns } from "../data";
import { Language, TourPlace, Checkpoint } from "../types";
import { 
  Compass, 
  MapPin, 
  Layers, 
  Eye, 
  Navigation, 
  Maximize2, 
  Volume2, 
  VolumeX, 
  AlertTriangle, 
  ChevronRight, 
  X, 
  Zap,
  Info
} from "lucide-react";

interface MapTabProps {
  language: Language;
  currentMapStyle: string;
  setCurrentMapStyle: (style: string) => void;
  savedZoom: number;
  setSavedZoom: (zoom: number) => void;
  savedCenter: [number, number];
  setSavedCenter: (center: [number, number]) => void;
  activeRadioStream: boolean; // if radio is currently playing
}

// Map styles tiles
const TILE_LAYERS = {
  satellite: "https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
  standard: "https://{s}.tile.openstreetmap.org/{z}/{y}/{x}.png",
  dark: "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{y}/{x}{r}.png"
};

const TILE_ATTRIBUTIONS = {
  satellite: "Tiles © Esri — Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community",
  standard: "© OpenStreetMap contributors",
  dark: "© OpenStreetMap contributors © CARTO"
};

export default function MapTab({
  language,
  currentMapStyle,
  setCurrentMapStyle,
  savedZoom,
  setSavedZoom,
  savedCenter,
  setSavedCenter,
  activeRadioStream
}: MapTabProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const tileLayerRef = useRef<any>(null);
  const markersGroupRef = useRef<any>(null);

  const [mapLoaded, setMapLoaded] = useState(false);
  const [filterType, setFilterType] = useState<"all" | "tourist" | "checkpoints">("all");
  const [selectedPlace, setSelectedPlace] = useState<TourPlace | null>(null);
  const [selectedCheckpoint, setSelectedCheckpoint] = useState<Checkpoint | null>(null);
  
  // 3D HUD Navigation Simulator State
  const [isNavigating, setIsNavigating] = useState(false);
  const [navSpeed, setNavSpeed] = useState(0);
  const [navZoneSpeedLimit, setNavZoneSpeedLimit] = useState(120);
  const [navDistance, setNavDistance] = useState(15.2); // km
  const [navTimeLeft, setNavTimeLeft] = useState(15); // mins
  const [navEta, setNavEta] = useState("10:15");
  const [navMute, setNavMute] = useState(false);
  const [navSpeakerText, setNavSpeakerText] = useState("");
  const [navCameraWarning, setNavCameraWarning] = useState(false);
  const [navDirection, setNavDirection] = useState("straight"); // straight, right, left
  const [navNextTurnDist, setNavNextTurnDist] = useState(350); // meters

  // Kurdish localized audios mock synthetic feedback
  const playNavSpeech = (textKd: string, textEn: string) => {
    if (navMute) return;
    setNavSpeakerText(language === "kd" ? textKd : textEn);
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const speechText = language === "kd" 
        ? textKd + " . دەکاتە سیستەمی کۆسار" 
        : textEn + " . Kosar Navigation active";
      const utterance = new SpeechSynthesisUtterance(speechText);
      utterance.lang = language === "kd" ? "ku-IQ" : "en-US";
      // Fallback to Ar/En voices if Kurdish Unicode is unsupported natively on client browser
      if (language === "kd") utterance.lang = "tr-TR"; // Similar high-phonetics fallback
      utterance.rate = 0.95;
      window.speechSynthesis.speak(utterance);
    }
  };

  // Helper translations for map UI controls
  const tr = {
    searchPlaceholder: { kd: "گەڕان بۆ شوێنەکان یان بازگەکان...", en: "Search places or checkpoints...", ar: "ابحث عن الأماكن أو النقاط..." },
    mapSatellite: { kd: "سەتەلایت", en: "Satellite", ar: "الأقمار الصناعية" },
    mapStandard: { kd: "ستاندارد", en: "Standard", ar: "خرائط عادية" },
    mapDark: { kd: "تاریک", en: "Dark View", ar: "الوضع الداكن" },
    filterAll: { kd: "هەمووی", en: "All", ar: "الكل" },
    filterTour: { kd: "گەشتیاری", en: "Tourist", ar: "سياحي" },
    filterCP: { kd: "بازگەکان", en: "Checkpoints", ar: "السيطرات" },
    startNav: { kd: "دەستپێکردنی بێنینگیشان", en: "Start 3D GPS Navigation", ar: "بدء ملاحة سريعة" },
    navHeadingLeft: { kd: "٣٥٠م پێچ بکەرەوە بۆ لای ڕاست", en: "350m Turn Right ahead", ar: "٣٥٠م انعطف يميناً" },
    navHeadingStraight: { kd: "بەردەوام بە لەسەر شەقامی ١٢٠ مەتری", en: "Continue on 120m Highway", ar: "استمر في شارع ١٢٠ متري" },
    navArrival: { kd: "گەییشتن", en: "Arrival", ar: "الوصول" },
    navTimeLeft: { kd: "کاتی گەشت", en: "Time Left", ar: "الزمن المتبقي" },
    navDistance: { kd: "دووری ماوە", en: "Distance", ar: "المسافة" },
    exitNav: { kd: "دەرچوون لە ڕێگا", en: "Exit Navigation", ar: "خروج من الملاحة" },
    tourLabel: { kd: "شوێنی گەشتیاری", en: "Tourist Landmark", ar: "معلم سياحيّ" },
    checkpointLabel: { kd: "زانیاری بازگە", en: "Live Checkpoint", ar: "سيطرة أمنية" },
    cityLabel: { kd: "شار / پارێزگا", en: "Province", ar: "المحافظة" },
    detailsLabel: { kd: "کورتەی ناساندن", en: "Overview", ar: "نظرة عامة" },
    historyLabel: { kd: "پاشخانی مێژوویی", en: "Historical Background", ar: "نبذة تاريخية" },
    statusField: { kd: "دۆخی چالاکی", en: "Activity Status", ar: "حالة النشاط" },
    lastUpdateField: { kd: "کۆتا نوێکردنەوە", en: "Last updated", ar: "آخر تحديث" },
    simulated3d: { kd: "٣D پێشبین", en: "3D View", ar: "منظور ثلاثي" },
    simulated2d: { kd: "٢D ئاسایی", en: "2D View", ar: "منظور ثنائي" },
    tilesLoading: { kd: "بارکردنی نەخشە...", en: "Loading map layers...", ar: "جاري تحميل الخريطة..." },
    tileErrorTitle: { kd: "کێشە لە وەرگرتنی وێنەکاندا هەیە", en: "Satellite Load Issue", ar: "مشكلة في تحميل الصور" },
    tileErrorFallback: { kd: "بەکارهێنانی سێرڤەری یەدەگی سەتەلایت بۆ ڕاستکردنەوە", en: "Using backup satellite server...", ar: "باستخدام خادم احتياطي..." },
    tileReloadBtn: { kd: "دووبارە باربکەرەوە یان بگۆڕە", en: "Retry / Backup Server", ar: "إعادة المحاولة" },
    glAlert: { kd: "نەخشەی ڕێگەپێدراوی سەلامەت چالاکە", en: "Optimized GPU render safe-mode active", ar: "تم تنشيط وضع العرض الآمن للأداء" }
  };

  // 3D Perspective map view toggle
  const [is3dTilted, setIs3dTilted] = useState(false);

  // Advanced tile loading, GL context, error states & backup handling
  const [isTileLoading, setIsTileLoading] = useState(false);
  const [tileErrorCount, setTileErrorCount] = useState(0);
  const [usingBackupTiles, setUsingBackupTiles] = useState(false);
  const [canvasContextError, setCanvasContextError] = useState(false);

  // Check for canvas & WebGL Context issues in Sandboxed iFrames
  useEffect(() => {
    try {
      const canvas = document.createElement("canvas");
      const gl = canvas.getContext("webgl") || canvas.getContext("experimental-webgl");
      const ctx2d = canvas.getContext("2d");
      if (!ctx2d || !gl) {
        console.warn("WebGL / Canvas Hardware acceleration context restricted in current environment. Using SVG rendering engine safe fallback.");
        setCanvasContextError(true);
      }
    } catch (e) {
      console.warn("WebGL compatibility checking errored, falling back safely to standard graphics context.", e instanceof Error ? e.message : String(e));
      setCanvasContextError(true);
    }
  }, []);

  // Reset tile loading states upon changing map mode styles
  useEffect(() => {
    setTileErrorCount(0);
    setUsingBackupTiles(false);
  }, [currentMapStyle]);

  // Initialize Map dynamically from CDN Leaflet
  useEffect(() => {
    // 1. Ensure Leaflet CSS and JS are loaded dynamically
    const loadLeaflet = async () => {
      if ((window as any).L) {
        setMapLoaded(true);
        return;
      }

      // Add stylesheet
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
      document.head.appendChild(link);

      // Add script
      const script = document.createElement("script");
      script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
      script.async = true;
      script.onload = () => {
        setMapLoaded(true);
      };
      document.body.appendChild(script);
    };

    loadLeaflet();
  }, []);

  // ResizeObserver to dynamically update map container bounds & trigger robust invalidateSize
  useEffect(() => {
    if (!mapLoaded || !mapContainerRef.current || !mapInstanceRef.current) return;
    
    let debounceTimer: any = null;
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        if (width > 0 && height > 0) {
          clearTimeout(debounceTimer);
          debounceTimer = setTimeout(() => {
            if (mapInstanceRef.current) {
              mapInstanceRef.current.invalidateSize({ animate: false });
            }
          }, 100); // 100ms debounce
        }
      }
    });

    resizeObserver.observe(mapContainerRef.current);
    
    return () => {
      resizeObserver.disconnect();
      if (debounceTimer) clearTimeout(debounceTimer);
    };
  }, [mapLoaded]);

  // Sync Leaflet styles and markers upon library load or view settings change
  useEffect(() => {
    if (!mapLoaded || !mapContainerRef.current) return;
    const L = (window as any).L;
    if (!L) return;

    // Create map if it doesn't exist
    if (!mapInstanceRef.current) {
      // Setup optimized canvas/SVG rendering engine based on WebGL & context checks
      const renderer = canvasContextError ? L.svg() : L.canvas();

      mapInstanceRef.current = L.map(mapContainerRef.current, {
        zoomControl: false,
        attributionControl: false,
        preferCanvas: !canvasContextError,
        renderer: renderer
      }).setView(savedCenter, savedZoom);

      // Save map state upon panning/zooming
      mapInstanceRef.current.on("moveend", () => {
        if (!mapInstanceRef.current) return;
        const center = mapInstanceRef.current.getCenter();
        const zoom = mapInstanceRef.current.getZoom();
        setSavedCenter([center.lat, center.lng]);
        setSavedZoom(zoom);
      });
    }

    const map = mapInstanceRef.current;

    // Load static tiles according to currentMapStyle
    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }
    
    const isSatellite = currentMapStyle === "satellite";
    // Setup backup tile server when primary satellite (services.arcgisonline) is blocked or dark
    const primaryUrl = isSatellite && usingBackupTiles
      ? "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
      : TILE_LAYERS[currentMapStyle as keyof typeof TILE_LAYERS];

    const layerOptions: any = {
      maxZoom: 18,
      attribution: TILE_ATTRIBUTIONS[currentMapStyle as keyof typeof TILE_LAYERS]
    };

    if (isSatellite) {
      // Esri World Imagery sometimes has missing zoom 17/18 tiles in mountains of Kurdistan.
      // Setting maxNativeZoom to 16 allows Leaflet to smoothly upscale zoom 16 tiles when zoomed in, preventing black tiles.
      layerOptions.maxNativeZoom = 16;
      layerOptions.crossOrigin = "anonymous";
    }

    const tLayer = L.tileLayer(primaryUrl, layerOptions);

    tLayer.on("loading", () => {
      setIsTileLoading(true);
    });

    tLayer.on("load", () => {
      setIsTileLoading(false);
    });

    tLayer.on("tileerror", (error: any) => {
      console.warn("Leaflet Tile Error occurred on tile coordinates:", error?.coords ? `z:${error.coords.z}, x:${error.coords.x}, y:${error.coords.y}` : "unknown");
      setTileErrorCount((prev) => {
        const next = prev + 1;
        // Automatically switch to backup satellite server if more than 3 tiles fail
        if (next >= 4 && isSatellite && !usingBackupTiles) {
          console.warn("Primary satellite server failed to load. Switching to Esri physical backup server...");
          setUsingBackupTiles(true);
        }
        return next;
      });
    });

    tileLayerRef.current = tLayer;
    tileLayerRef.current.addTo(map);

    // Rebuild Markers
    if (markersGroupRef.current) {
      map.removeLayer(markersGroupRef.current);
    }

    markersGroupRef.current = L.layerGroup().addTo(map);
    const markersGroup = markersGroupRef.current;

    // Add Tourist Places Markers
    if (filterType === "all" || filterType === "tourist") {
      tourPlaces.forEach((place) => {
        // Create custom gold K-themed tourist marker
        const goldIcon = L.divIcon({
          className: "custom-tourist-marker",
          html: `
            <div class="relative flex items-center justify-center w-10 h-10 hover:scale-115 transition-all">
              <div class="absolute inset-0 bg-yellow-500/20 rounded-full animate-ping duration-3000"></div>
              <div class="w-8 h-8 rounded-full bg-gradient-to-tr from-yellow-600 to-amber-400 border-2 border-slate-900 flex items-center justify-center shadow-lg text-slate-950 font-bold text-xs ring-2 ring-yellow-400">
                K
              </div>
              <div class="absolute -bottom-2 bg-slate-950 text-[10px] text-yellow-400 border border-yellow-500/30 px-1 rounded-sm shadow whitespace-nowrap font-sans font-medium">
                ${language === "kd" ? place.nameKd : language === "en" ? place.nameEn : place.nameAr}
              </div>
            </div>
          `,
          iconSize: [40, 40],
          iconAnchor: [20, 20]
        });

        const marker = L.marker([place.lat, place.lng], { icon: goldIcon }).addTo(markersGroup);
        marker.on("click", () => {
          setSelectedCheckpoint(null);
          setSelectedPlace(place);
          setSavedCenter([place.lat, place.lng]);
          map.setView([place.lat, place.lng], 12);
        });
      });
    }

    // Add Checkpoints Markers
    if (filterType === "all" || filterType === "checkpoints") {
      checkpoints.forEach((cp) => {
        // Create custom Security Checkpoint badge marker
        const cpIcon = L.divIcon({
          className: "custom-cp-marker",
          html: `
            <div class="relative flex items-center justify-center w-8 h-8 hover:scale-115 transition-all">
              <div class="w-7 h-7 rounded bg-red-600 border border-white flex items-center justify-center shadow-lg text-white font-bold text-xs">
                🚨
              </div>
              <div class="absolute -bottom-3 bg-red-950 text-[9px] text-red-200 border border-red-500/40 px-1 rounded-sm shadow whitespace-nowrap">
                ${language === "kd" ? cp.nameKd : language === "en" ? cp.nameEn : cp.nameAr}
              </div>
            </div>
          `,
          iconSize: [32, 32],
          iconAnchor: [16, 16]
        });

        const marker = L.marker([cp.lat, cp.lng], { icon: cpIcon }).addTo(markersGroup);
        marker.on("click", () => {
          setSelectedPlace(null);
          setSelectedCheckpoint(cp);
          setSavedCenter([cp.lat, cp.lng]);
          map.setView([cp.lat, cp.lng], 13);
        });
      });
    }

  }, [mapLoaded, currentMapStyle, filterType, language]);

  // Handle Leaflet re-calculation on 3D tilt style changes to avoid black frame artifacts
  useEffect(() => {
    if (mapInstanceRef.current) {
      // Invalidate size immediately
      mapInstanceRef.current.invalidateSize();
      
      // Also trigger multiple times over the transition timeline for highly fluid tile rendering
      const intervals = [100, 300, 500, 700];
      intervals.forEach((delay) => {
        setTimeout(() => {
          if (mapInstanceRef.current) {
            mapInstanceRef.current.invalidateSize();
          }
        }, delay);
      });
    }
  }, [is3dTilted, currentMapStyle]);

  // Handle map click zoom/pan functions
  const handleZoomIn = () => {
    if (mapInstanceRef.current) mapInstanceRef.current.zoomIn();
  };
  const handleZoomOut = () => {
    if (mapInstanceRef.current) mapInstanceRef.current.zoomOut();
  };
  const handleRecenter = () => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.setView([36.1912, 44.0091], 9);
    }
  };

  // 3D Navigation Simulation Engine
  useEffect(() => {
    let timer: any;
    if (isNavigating) {
      // Play initial welcome audio in Kurdish
      playNavSpeech(
        "بەخێرهاتیت بۆ ڕێڕەوی سێ ڕەهەندی کۆسار. خێرایی ڕێگە پێدراو سەد و بیست کیلۆمەترە.",
        "Welcome to Kosar 3D Navigation system. Speed limit is 120 km/h."
      );

      let ticks = 0;
      timer = setInterval(() => {
        ticks += 1;
        
        // Simulating speed curves
        setNavSpeed((prev) => {
          if (ticks < 8) return Math.min(prev + 15, 114); // accelerating
          if (ticks >= 14 && ticks <= 18) {
            // Speed Camera Zone triggered!
            setNavCameraWarning(true);
            return Math.max(prev - 8, 88); // braking for radar camera
          }
          if (ticks === 19) {
            setNavCameraWarning(false);
          }
          if (ticks === 25) {
            // Direction shift
            setNavDirection("right");
            setNavNextTurnDist(120);
          }
          if (ticks === 30) {
            setNavDirection("straight");
            setNavNextTurnDist(850);
          }
          return Math.max(92 + Math.floor(Math.sin(ticks / 2) * 8), 60);
        });

        // Simulating checkpoint warnings in Kurdish audio
        if (ticks === 14) {
          playNavSpeech(
            "ئاگاداربە! کامێرای چاودێری تیژڕەو لەبەردەمە. کەمکردنەوەی خێرایی بۆ سەد کیلۆمەتر.",
            "Warning: Speed camera radar detected ahead. Reduce limit to 100."
          );
        }

        if (ticks === 25) {
          playNavSpeech(
            "دە مەتری تر پێچ بکەرەوە بۆ لای ڕاست بەرەو شەقامی سەد مەتری.",
            "In 10 meters turn right toward 100 meters ring road."
          );
        }

        // Simulating distance / time countdowns
        setNavDistance((prev) => Math.max(+(prev - 0.05).toFixed(2), 0.1));
        setNavTimeLeft((prev) => Math.max(prev - 1, 1));
        setNavNextTurnDist((prev) => (prev > 20 ? prev - 12 : 350));

      }, 1000);
    } else {
      setNavSpeed(0);
      setNavCameraWarning(false);
      setNavDirection("straight");
      setNavNextTurnDist(350);
    }

    return () => clearInterval(timer);
  }, [isNavigating]);

  return (
    <div className="relative w-full h-full bg-slate-950 flex flex-col overflow-hidden select-none">
      
      {/* MAP MAIN HUB - standard layout view */}
      <div 
        className={`relative w-full flex-grow transition-all duration-700 ${
          is3dTilted ? "perspective-container" : ""
        }`} 
        style={{
          perspective: is3dTilted ? "1500px" : "none",
          transformStyle: "preserve-3d"
        }}
      >
        {/* Leaflet instance element */}
        <div 
          ref={mapContainerRef} 
          id="kosar-leaflet" 
          className="w-full h-full transition-transform duration-700"
          style={{
            transform: is3dTilted ? "rotateX(42deg) rotateZ(-3deg) scale(1.08)" : "none",
            transformOrigin: "center bottom",
            borderRadius: is3dTilted ? "1.5rem" : "0",
            overflow: "hidden",
            boxShadow: is3dTilted ? "0 25px 50px -12px rgba(0, 0, 0, 0.75)" : "none"
          }}
        />

        {/* Loading Overlay State for Tile Layers */}
        {isTileLoading && (
          <div className="absolute top-16 left-1/2 -translate-x-1/2 z-[1000] bg-slate-900/90 backdrop-blur-md border border-yellow-500/30 px-4 py-2 rounded-full flex items-center gap-2 shadow-xl animate-pulse pointer-events-none">
            <span className="w-2 h-2 rounded-full bg-yellow-400 animate-ping"></span>
            <span className="text-xs text-yellow-100 font-medium font-sans">
              {tr.tilesLoading[language]}
            </span>
          </div>
        )}

        {/* Tile Loading Error HUD & Safe Recovery Control */}
        {tileErrorCount > 3 && (
          <div className="absolute top-20 left-4 right-4 z-[1000] max-w-sm mx-auto bg-slate-950/95 backdrop-blur-md border border-red-500/40 p-4 rounded-xl shadow-2xl flex flex-col items-center text-center gap-3">
            <div className="flex items-center gap-2 text-red-400">
              <AlertTriangle className="w-5 h-5 animate-pulse" />
              <h4 className="text-sm font-semibold text-red-200">
                {tr.tileErrorTitle[language]}
              </h4>
            </div>
            
            <p className="text-xs text-slate-300 font-medium leading-relaxed">
              {usingBackupTiles 
                ? tr.tileErrorFallback[language]
                : "Unable to retrieve raw high-resolution satellite slices directly on client browser."}
            </p>

            <button
              onClick={() => {
                setTileErrorCount(0);
                setUsingBackupTiles(prev => !prev);
                if (mapInstanceRef.current) {
                  // Re-invalidate and refresh
                  mapInstanceRef.current.invalidateSize({ animate: false });
                }
              }}
              className="text-xs font-semibold bg-amber-500 hover:bg-amber-600 active:scale-95 text-slate-950 px-4 py-2 rounded-lg transition-all shadow-md focus:outline-none"
            >
              {tr.tileReloadBtn[language]}
            </button>
          </div>
        )}

        {/* Safe-render GPU Active Info */}
        {canvasContextError && (
          <div className="absolute bottom-4 left-4 z-[990] pointer-events-none bg-slate-950/80 backdrop-blur-sm border border-slate-800 px-3 py-1 rounded-md text-[10px] text-slate-400 flex items-center gap-1">
            <Info className="w-3.5 h-3.5 text-amber-500/70 animate-pulse" />
            <span>{tr.glAlert[language]}</span>
          </div>
        )}

        {/* 3D MAP CONTROLS GIRD (Always active unless fully navigating) */}
        {!isNavigating && (
          <>
            {/* Search and Top Bar overlay */}
            <div className="absolute top-4 left-4 right-4 z-[999] flex items-center justify-between gap-2 max-w-lg mx-auto pointer-events-auto">
              {/* Filter controls row */}
              <div className="flex bg-slate-950/90 backdrop-blur-md rounded-full border border-yellow-500/20 p-1 shadow-2xl overflow-hidden text-xs">
                <button 
                  onClick={() => setFilterType("all")}
                  className={`px-3 py-1.5 rounded-full font-sans transition-all font-medium ${
                    filterType === "all" 
                      ? "bg-gradient-to-tr from-amber-600 to-yellow-400 text-slate-950 font-semibold" 
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  {tr.filterAll[language]}
                </button>
                <button 
                  onClick={() => setFilterType("tourist")}
                  className={`px-3 py-1.5 rounded-full font-sans transition-all font-medium flex items-center gap-1 ${
                    filterType === "tourist" 
                      ? "bg-gradient-to-tr from-amber-600 to-yellow-400 text-slate-950 font-semibold" 
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  <MapPin className="w-3 h-3" />
                  {tr.filterTour[language]}
                </button>
                <button 
                  onClick={() => setFilterType("checkpoints")}
                  className={`px-3 py-1.5 rounded-full font-sans transition-all font-medium flex items-center gap-1 ${
                    filterType === "checkpoints" 
                      ? "bg-gradient-to-tr from-amber-600 to-yellow-400 text-slate-950 font-semibold" 
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  🚨 {tr.filterCP[language]}
                </button>
              </div>

              {/* Tilted PERSPECTIVE Toggle */}
              <button 
                onClick={() => setIs3dTilted(!is3dTilted)}
                className={`p-2.5 rounded-full backdrop-blur-md border shadow-2xl transition-all ${
                  is3dTilted 
                    ? "bg-yellow-500 text-slate-950 border-yellow-400 font-semibold" 
                    : "bg-slate-950/90 text-slate-400 border-yellow-500/20"
                }`}
                title={is3dTilted ? tr.simulated2d[language] : tr.simulated3d[language]}
              >
                <Layers className="w-4 h-4 animate-pulse" />
              </button>
            </div>

            {/* Float HUD - styles switch, zooms */}
            <div className="absolute top-24 right-4 z-[999] flex flex-col gap-2 pointer-events-auto">
              {/* Dynamic Map Style Switcher Row (SATELLITE, STANDARD, DARK) */}
              <div className="flex flex-col bg-slate-950/95 border border-yellow-500/20 rounded-2xl p-1 gap-1 shadow-2xl">
                <button 
                  onClick={() => setCurrentMapStyle("satellite")}
                  className={`w-11 h-11 rounded-xl flex flex-col items-center justify-center text-[9px] transition-all ${
                    currentMapStyle === "satellite" 
                      ? "bg-yellow-500 text-slate-950 font-bold" 
                      : "text-slate-400 hover:bg-slate-900"
                  }`}
                  title={tr.mapSatellite[language]}
                >
                  🛰️
                  <span className="scale-[0.8] leading-none mt-0.5">SAT</span>
                </button>
                <button 
                  onClick={() => setCurrentMapStyle("standard")}
                  className={`w-11 h-11 rounded-xl flex flex-col items-center justify-center text-[9px] transition-all ${
                    currentMapStyle === "standard" 
                      ? "bg-yellow-500 text-slate-950 font-bold" 
                      : "text-slate-400 hover:bg-slate-900"
                  }`}
                  title={tr.mapStandard[language]}
                >
                  🗺️
                  <span className="scale-[0.8] leading-none mt-0.5">STD</span>
                </button>
                <button 
                  onClick={() => setCurrentMapStyle("dark")}
                  className={`w-11 h-11 rounded-xl flex flex-col items-center justify-center text-[9px] transition-all ${
                    currentMapStyle === "dark" 
                      ? "bg-yellow-500 text-slate-950 font-bold" 
                      : "text-slate-400 hover:bg-slate-900"
                  }`}
                  title={tr.mapDark[language]}
                >
                  🌙
                  <span className="scale-[0.8] leading-none mt-0.5">DRK</span>
                </button>
              </div>

              {/* Elevation Zoom buttons */}
              <div className="flex flex-col bg-slate-950/95 border border-yellow-500/20 rounded-2xl p-1 shadow-2xl text-slate-300 font-bold text-center">
                <button onClick={handleZoomIn} className="w-10 h-10 hover:bg-slate-900 rounded-lg flex items-center justify-center text-lg">+</button>
                <button onClick={handleZoomOut} className="w-10 h-10 hover:bg-slate-900 rounded-lg flex items-center justify-center text-lg">-</button>
              </div>

              {/* Recenter button compass style */}
              <button 
                onClick={handleRecenter}
                className="w-11 h-11 rounded-full bg-slate-950/95 border border-yellow-500/20 flex items-center justify-center text-slate-300 hover:scale-110 active:scale-95 transition-all shadow-2xl"
              >
                <Compass className="w-5 h-5 text-yellow-400 rotate-12" />
              </button>
            </div>
          </>
        )}

        {/* BOTTOM SHEETS FOR MARKER CARD DETAILS OR START CAMPAIGN ACTION */}
        {!isNavigating && (
          <div className="absolute bottom-6 left-4 right-4 z-[999] max-w-md mx-auto pointer-events-auto flex flex-col gap-3">
            
            {/* 1. Tourist landmark card detailed display */}
            {selectedPlace && (
              <div className="bg-slate-950/95 rounded-2xl border border-yellow-500/30 p-4 shadow-2xl flex flex-col gap-3 animate-slide-up text-slate-100 backdrop-blur-md">
                <div className="flex justify-between items-start gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">🏔️</span>
                    <div>
                      <h4 className="text-sm font-semibold text-yellow-500">{tr.tourLabel[language]}</h4>
                      <h2 className="text-base font-bold">
                        {language === "kd" ? selectedPlace.nameKd : language === "en" ? selectedPlace.nameEn : selectedPlace.nameAr}
                      </h2>
                    </div>
                  </div>
                  <button 
                    onClick={() => setSelectedPlace(null)}
                    className="p-1 text-slate-400 hover:text-white hover:bg-slate-900 rounded-lg"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="relative w-full h-28 rounded-xl overflow-hidden border border-slate-800">
                  <img 
                    src={selectedPlace.image} 
                    alt={selectedPlace.nameEn}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute top-2 left-2 bg-slate-950/90 text-yellow-400 text-[10px] uppercase font-bold px-2 py-0.5 rounded-full border border-yellow-400/20">
                    {selectedPlace.type}
                  </div>
                </div>

                <div className="text-xs space-y-2">
                  <p className="text-slate-300">
                    <span className="font-bold text-yellow-500/80 mr-1">📍 {tr.cityLabel[language]}:</span>
                    {language === "kd" ? selectedPlace.cityKd : language === "en" ? selectedPlace.cityEn : selectedPlace.cityAr}
                  </p>
                  <div>
                    <h5 className="font-bold text-yellow-500/80 mb-0.5">ℹ️ {tr.detailsLabel[language]}:</h5>
                    <p className="text-slate-300 leading-relaxed text-[11px]">
                      {language === "kd" ? selectedPlace.descriptionKd : language === "en" ? selectedPlace.descriptionEn : selectedPlace.descriptionAr}
                    </p>
                  </div>
                  <div className="bg-yellow-500/5 p-2 rounded-lg border border-yellow-500/10">
                    <h5 className="font-bold text-yellow-500/80 text-[11px] flex items-center gap-1 mb-0.5">
                      <Zap className="w-3 h-3 text-yellow-400" />
                      {tr.historyLabel[language]}
                    </h5>
                    <p className="text-slate-400 text-[10.5px] leading-relaxed italic">
                      {language === "kd" ? selectedPlace.historicalKd : language === "en" ? selectedPlace.historicalEn : selectedPlace.historicalAr}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* 2. Security checkpoint info card */}
            {selectedCheckpoint && (
              <div className="bg-slate-950/95 rounded-2xl border border-red-500/30 p-4 shadow-2xl flex flex-col gap-3 animate-slide-up text-slate-100 backdrop-blur-md">
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">🚨</span>
                    <div>
                      <h4 className="text-xs font-semibold text-red-500">{tr.checkpointLabel[language]}</h4>
                      <h2 className="text-md font-bold text-red-100">
                        {language === "kd" ? selectedCheckpoint.nameKd : language === "en" ? selectedCheckpoint.nameEn : selectedCheckpoint.nameAr}
                      </h2>
                    </div>
                  </div>
                  <button 
                    onClick={() => setSelectedCheckpoint(null)}
                    className="p-1 text-slate-400 hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="bg-red-500/5 p-3 rounded-xl border border-red-500/10 space-y-2 text-xs">
                  <div>
                    <span className="text-slate-400 font-medium block text-[10px] uppercase tracking-wider">{tr.statusField[language]}</span>
                    <span className="text-white font-bold text-[12px]">
                      {language === "kd" ? selectedCheckpoint.statusKd : language === "en" ? selectedCheckpoint.statusEn : selectedCheckpoint.statusAr}
                    </span>
                  </div>
                  <div className="flex justify-between items-center pt-2 border-t border-slate-900 text-[11px] text-slate-400">
                    <span>{tr.lastUpdateField[language]}</span>
                    <span className="text-red-400 font-semibold">
                      {language === "kd" ? selectedCheckpoint.lastUpdateKd : language === "en" ? selectedCheckpoint.lastUpdateEn : language === "ar" ? selectedCheckpoint.lastUpdateAr : ""}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* MAIN CTA BUTTON: TRIGRER 3D PERSPECTIVE FLUID GPS ADVENTURE HUD */}
            <button 
              onClick={() => setIsNavigating(true)}
              className="w-full bg-gradient-to-r from-yellow-500 via-amber-500 to-yellow-600 hover:from-yellow-400 hover:to-amber-500 text-slate-950 font-bold py-3.5 px-6 rounded-2xl shadow-xl hover:shadow-yellow-500/10 hover:scale-[1.02] flex items-center justify-center gap-2 transition-all"
            >
              <Navigation className="w-5 h-5 animate-bounce fill-slate-950" />
              <span>{tr.startNav[language]}</span>
            </button>
          </div>
        )}
      </div>

      {/* DETAILED 3D NAVIGATION ROAD HUD (Mock device overlay) */}
      {isNavigating && (
        <div className="absolute inset-0 bg-slate-950/95 z-[9999] flex flex-col items-center justify-between p-4 animate-fade-in text-slate-100">
          
          {/* TOP INSTRUMENTS BAR */}
          <div className="w-full max-w-md bg-slate-900/90 border border-slate-800 rounded-3xl p-4 flex justify-between items-center shadow-2xl backdrop-blur-md">
            <div className="flex items-center gap-3">
              {/* Turn direction arrows indicator */}
              <div className="w-12 h-12 rounded-2xl bg-slate-950 flex items-center justify-center border border-yellow-500/30 text-yellow-400 shadow-inner">
                {navDirection === "straight" && <Navigation className="w-6 h-6 rotate-deg" />}
                {navDirection === "right" && <Navigation className="w-6 h-6 rotate-90" />}
                {navDirection === "left" && <Navigation className="w-6 h-6 -rotate-90" />}
              </div>
              <div>
                <h3 className="text-xl font-bold font-mono text-yellow-400">{navNextTurnDist} m</h3>
                <p className="text-[11px] text-slate-400">
                  {navDirection === "straight" ? tr.navHeadingStraight[language] : tr.navHeadingLeft[language]}
                </p>
              </div>
            </div>

            {/* Strict Regulatory Speed Limit badge */}
            <div className="flex items-center gap-2">
              <div className="w-11 h-11 rounded-full bg-white border-4 border-red-600 flex items-center justify-center font-extrabold text-slate-900 text-sm shadow-lg ring-2 ring-red-500/20">
                100
              </div>
            </div>
          </div>

          {/* MIDDLE ROAD 3D SIMULATOR VIEW (Pure canvas CSS gradient movement) */}
          <div className="relative w-full flex-grow max-w-md flex flex-col justify-center items-center overflow-hidden">
            
            {/* Speed HUD Overlay Dial */}
            <div className="absolute top-6 left-1/2 -translate-x-1/2 flex flex-col items-center z-20">
              <div className="text-[52px] font-black font-mono tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-white to-yellow-400 leading-none">
                {navSpeed}
              </div>
              <div className="text-[10px] font-mono uppercase tracking-widest text-yellow-500/70">
                km/h
              </div>
            </div>

            {/* Radar Camera warning overlay alerts */}
            {navCameraWarning && (
              <div className="absolute top-24 left-4 right-4 z-40 bg-red-950/95 border-2 border-red-500 p-3 rounded-2xl flex items-center gap-3 shadow-lg animate-bounce duration-1000">
                <div className="text-2xl animate-pulse">📷</div>
                <div className="flex-grow">
                  <h4 className="text-xs font-bold text-red-400 uppercase tracking-wide">
                    {language === "kd" ? "ئاڵۆزی کامێرای چاودێری" : "Speed Camera Active"}
                  </h4>
                  <p className="text-[10px] text-red-200">
                    {language === "kd" 
                      ? "کامێرای پۆینت تو پۆینت لەبەردەمە - خێرا کەمکەرەوە بۆ ١٠٠ کلم" 
                      : "Average Speed Trap Camera detected. Braking required."}
                  </p>
                </div>
              </div>
            )}

            {/* Immersive 3D road vanishing point illustration */}
            <div className="w-full h-80 relative flex items-center justify-center">
              {/* Sky back */}
              <div className="absolute top-0 inset-x-0 h-1/2 bg-gradient-to-b from-slate-950 via-slate-900 to-slate-800 opacity-60"></div>
              
              {/* Mountain Silhouettes */}
              <div className="absolute top-[25%] inset-x-0 h-[25%] flex justify-between items-end opacity-20 px-4">
                <div className="w-24 h-16 bg-slate-600 clip-mountain"></div>
                <div className="w-32 h-20 bg-slate-700 clip-mountain"></div>
                <div className="w-28 h-12 bg-slate-600 clip-mountain"></div>
              </div>

              {/* Skyline horizon horizon-separator */}
              <div className="absolute top-1/2 inset-x-0 h-0.5 bg-yellow-500/20"></div>

              {/* Perspectived road */}
              <div className="absolute bottom-0 w-80 h-40 bg-slate-800 road-3d border-x-4 border-yellow-500/30">
                {/* Moving road center stripe */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-4 h-full flex flex-col justify-around overflow-hidden">
                  <div className="w-full h-10 bg-yellow-400 animate-road-stripe opacity-90"></div>
                  <div className="w-full h-10 bg-yellow-400 animate-road-stripe delay-200 opacity-95"></div>
                  <div className="w-full h-10 bg-yellow-400 animate-road-stripe delay-500 opacity-100"></div>
                </div>
              </div>

              {/* Navigation Car Arrow pointers HUD */}
              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center">
                <div className="relative w-16 h-16 pointer-events-none">
                  <div className="absolute inset-0 bg-yellow-500/30 blur-md rounded-full animate-ping"></div>
                  {/* Car / GPS direction visual marker */}
                  <div className="w-16 h-16 bg-gradient-to-t from-yellow-600 to-yellow-400 clip-nav-arrow shadow-2xl flex items-center justify-center">
                    <Navigation className="w-8 h-8 text-slate-950 rotate-0 fill-slate-950" />
                  </div>
                </div>
              </div>
            </div>

            {/* Live speaker box info strip */}
            {navSpeakerText && (
              <div className="bg-slate-900/90 border border-yellow-500/20 px-4 py-2 rounded-2xl flex items-center gap-2.5 max-w-sm text-slate-200">
                <Volume2 className="w-4 h-4 text-yellow-400 flex-shrink-0 animate-pulse" />
                <span className="text-[11px] leading-tight font-sans font-medium">{navSpeakerText}</span>
              </div>
            )}
          </div>

          {/* BOTTOM NAVIGATION HUD STATUS CARD */}
          <div className="w-full max-w-md bg-slate-900/90 border border-slate-800 rounded-3xl p-4 space-y-4 shadow-2xl backdrop-blur-md">
            <div className="grid grid-cols-3 gap-2 text-center text-slate-300">
              <div className="bg-slate-950/60 p-2.5 rounded-2xl border border-slate-800">
                <span className="text-[10px] text-slate-400 block uppercase tracking-wider">{tr.navDistance[language]}</span>
                <span className="text-base font-black font-mono text-white">{navDistance} km</span>
              </div>
              <div className="bg-slate-950/60 p-2.5 rounded-2xl border border-slate-800">
                <span className="text-[10px] text-slate-400 block uppercase tracking-wider">{tr.navTimeLeft[language]}</span>
                <span className="text-base font-black font-mono text-yellow-400">{navTimeLeft} min</span>
              </div>
              <div className="bg-slate-950/60 p-2.5 rounded-2xl border border-slate-800">
                <span className="text-[10px] text-slate-400 block uppercase tracking-wider">{tr.navArrival[language]}</span>
                <span className="text-base font-black font-mono text-white">{navEta}</span>
              </div>
            </div>

            {/* Control buttons strip */}
            <div className="flex gap-2">
              <button 
                onClick={() => setNavMute(!navMute)}
                className={`p-3 rounded-2xl border transition-all ${
                  navMute 
                    ? "bg-red-950 border-red-900 text-red-400" 
                    : "bg-slate-950 border-slate-800 text-slate-400 hover:text-white"
                }`}
                title="Mute voice notifications"
              >
                {navMute ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
              </button>

              <button 
                onClick={() => setIsNavigating(false)}
                className="flex-grow bg-slate-950 border border-red-500/20 hover:bg-red-500/10 text-red-500 font-bold py-3 px-6 rounded-2xl flex items-center justify-center gap-2 transition-all shadow-lg text-sm"
              >
                <X className="w-4 h-4" />
                <span>{tr.exitNav[language]}</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
