import React from "react";
import { useTranslation } from "react-i18next";
import { MapPin } from "lucide-react";

export default function BharuchDistrictMap() {
  const { t } = useTranslation();
  
  return (
    <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-lg border border-amber-200 shadow-sm p-4 relative overflow-hidden">
      <div className="flex justify-between items-start mb-2">
        <h3 className="text-lg font-medium text-amber-800">
          {t("members.map.title", "Bharuch District")}
        </h3>
        <span className="bg-amber-100 text-amber-800 text-xs px-2 py-1 rounded">
          {t("members.map.regionTag", "Gujarat Region")}
        </span>
      </div>
      
      <p className="text-sm text-amber-700 mb-4">
        {t("members.map.description", "Our community is primarily located across Bharuch district")}
      </p>
      
      <div className="relative h-[220px] overflow-hidden">
        {/* Map Outline - Simplified SVG representation of Bharuch District */}
        <svg 
          viewBox="0 0 500 400" 
          className="absolute inset-0 w-full h-full"
          style={{ filter: "drop-shadow(0px 2px 3px rgba(0, 0, 0, 0.2))" }}
        >
          <defs>
            <linearGradient id="mapGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fed7aa" />
              <stop offset="100%" stopColor="#f97316" />
            </linearGradient>
          </defs>
          <path 
            d="M120,50 C180,30 240,20 300,40 C360,60 420,100 450,150 C480,200 470,250 440,300 C410,350 360,380 300,390 C240,400 180,390 120,360 C60,330 30,280 20,220 C10,160 30,100 80,60 C90,55 100,52 120,50 Z" 
            fill="url(#mapGradient)"
            stroke="#f59e0b"
            strokeWidth="3"
            opacity="0.9"
          />
          
          {/* River Representation */}
          <path 
            d="M300,40 C280,120 260,200 270,280 C280,360 310,380 350,390" 
            fill="none"
            stroke="#38bdf8"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray="1 12"
            opacity="0.7"
          />
          
          {/* Main Cities/Points */}
          <circle cx="260" cy="180" r="12" fill="#f97316" stroke="#ffffff" strokeWidth="2" />
          <text x="260" y="215" textAnchor="middle" fill="#78350f" fontWeight="bold" fontSize="14">Bharuch</text>
          
          <circle cx="180" cy="120" r="8" fill="#f97316" stroke="#ffffff" strokeWidth="2" />
          <text x="180" y="145" textAnchor="middle" fill="#78350f" fontSize="12">Ankleshwar</text>
          
          <circle cx="350" cy="220" r="8" fill="#f97316" stroke="#ffffff" strokeWidth="2" />
          <text x="350" y="245" textAnchor="middle" fill="#78350f" fontSize="12">Jambusar</text>
          
          <circle cx="150" cy="230" r="6" fill="#f97316" stroke="#ffffff" strokeWidth="2" />
          <text x="150" y="250" textAnchor="middle" fill="#78350f" fontSize="10">Jhagadia</text>
          
          <circle cx="330" cy="120" r="6" fill="#f97316" stroke="#ffffff" strokeWidth="2" />
          <text x="330" y="140" textAnchor="middle" fill="#78350f" fontSize="10">Vagra</text>
        </svg>
        
        {/* Map Legend */}
        <div className="absolute bottom-2 left-2 bg-white/80 p-2 rounded shadow-sm text-xs text-amber-900 border border-amber-200">
          <div className="flex items-center mb-1">
            <div className="w-3 h-3 rounded-full bg-orange-500 mr-1"></div>
            <span>{t("members.map.cities", "Cities")}</span>
          </div>
          <div className="flex items-center">
            <div className="w-4 h-1 bg-blue-400 mr-1"></div>
            <span>{t("members.map.river", "Narmada River")}</span>
          </div>
        </div>
      </div>
      
      <div className="mt-3 text-xs text-amber-600 flex justify-between items-center">
        <div className="flex items-center">
          <MapPin className="h-3 w-3 mr-1" /> 
          <span>{t("members.map.note", "Map is representational")}</span>
        </div>
        <span className="bg-amber-100 px-2 py-0.5 rounded text-amber-800">
          {t("members.map.areaLabel", "Area: 6,527 km²")}
        </span>
      </div>
    </div>
  );
}