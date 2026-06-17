export type Language = "kd" | "en" | "ar";

export interface Coordinate {
  lat: number;
  lng: number;
}

export interface TourPlace {
  id: string;
  nameKd: string;
  nameEn: string;
  nameAr: string;
  lat: number;
  lng: number;
  cityKd: string;
  cityEn: string;
  cityAr: string;
  descriptionKd: string;
  descriptionEn: string;
  descriptionAr: string;
  historicalKd: string;
  historicalEn: string;
  historicalAr: string;
  image: string;
  type: "historical" | "nature" | "waterfall" | "resort";
}

export interface Checkpoint {
  id: string;
  nameKd: string;
  nameEn: string;
  nameAr: string;
  lat: number;
  lng: number;
  type: "security" | "customs" | "police" | "health";
  statusKd: string;
  statusEn: string;
  statusAr: string;
  lastUpdateKd: string;
  lastUpdateEn: string;
  lastUpdateAr: string;
}

export interface TrafficSign {
  id: string;
  code: string;
  category: "regulatory" | "warning" | "danger" | "information" | "cameras";
  titleKd: string;
  titleEn: string;
  titleAr: string;
  descKd: string;
  descEn: string;
  descAr: string;
  svgPath: string; // inline SVG rendering instructions or type key
}

export interface RadioStation {
  id: string;
  name: string;
  frequency: string;
  streamUrl: string;
  logo: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "model" | "system";
  content: string;
  timestamp: Date;
}

export interface VoiceHistoryItem {
  id: string;
  text: string;
  matchedTab: string;
  timestamp: Date;
  success: boolean;
}

