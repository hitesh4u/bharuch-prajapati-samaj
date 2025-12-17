import { useState, useRef, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Download, Image, RefreshCw, Trash2, Palette, ZoomIn, ZoomOut, Move, Loader2, Scissors } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ScrollArea } from "@/components/ui/scroll-area";

type TemplateStyle = 
  | "blue-light-blue" 
  | "navy-gold" 
  | "teal-mint" 
  | "purple-lavender" 
  | "maroon-peach"
  | "dark-green-light"
  | "grey-blue"
  | "cream-gold"
  | "orange-yellow"
  | "blue-white";

interface TemplateConfig {
  name: string;
  gradient: string[];
  accentColor: string;
  ribbonColors: string[];
  textGlow: string;
  bottomColors: string[];
}

const templates: Record<TemplateStyle, TemplateConfig> = {
  "blue-light-blue": {
    name: "બ્લૂ → લાઇટ બ્લૂ",
    gradient: ["#1a3a5c", "#2563eb", "#3b82f6", "#60a5fa", "#bfdbfe"],
    accentColor: "#ffd700",
    ribbonColors: ["#c9302c", "#e74c3c", "#c9302c"],
    textGlow: "rgba(255, 215, 0, 0.6)",
    bottomColors: ["rgba(30, 58, 95, 0.95)", "rgba(37, 99, 235, 0.9)", "rgba(30, 58, 95, 1)"],
  },
  "navy-gold": {
    name: "નેવી → ગોલ્ડ",
    gradient: ["#0a1929", "#1e3a5f", "#2d4a6f", "#1e3a5f", "#0a1929"],
    accentColor: "#ffd700",
    ribbonColors: ["#b8860b", "#daa520", "#b8860b"],
    textGlow: "rgba(255, 215, 0, 0.8)",
    bottomColors: ["rgba(184, 134, 11, 0.95)", "rgba(218, 165, 32, 1)", "rgba(184, 134, 11, 1)"],
  },
  "teal-mint": {
    name: "ટીલ → મિન્ટ",
    gradient: ["#0d4f4f", "#0f766e", "#14b8a6", "#5eead4", "#ccfbf1"],
    accentColor: "#ffffff",
    ribbonColors: ["#0891b2", "#06b6d4", "#0891b2"],
    textGlow: "rgba(255, 255, 255, 0.8)",
    bottomColors: ["rgba(15, 118, 110, 0.95)", "rgba(20, 184, 166, 0.9)", "rgba(15, 118, 110, 1)"],
  },
  "purple-lavender": {
    name: "પર્પલ → લેવેન્ડર",
    gradient: ["#2e1065", "#581c87", "#7c3aed", "#a78bfa", "#e9d5ff"],
    accentColor: "#fbbf24",
    ribbonColors: ["#be185d", "#ec4899", "#be185d"],
    textGlow: "rgba(251, 191, 36, 0.7)",
    bottomColors: ["rgba(88, 28, 135, 0.95)", "rgba(124, 58, 237, 0.9)", "rgba(88, 28, 135, 1)"],
  },
  "maroon-peach": {
    name: "મરૂન → પીચ",
    gradient: ["#450a0a", "#7f1d1d", "#b91c1c", "#f87171", "#fecaca"],
    accentColor: "#fef3c7",
    ribbonColors: ["#92400e", "#d97706", "#92400e"],
    textGlow: "rgba(254, 243, 199, 0.8)",
    bottomColors: ["rgba(146, 64, 14, 0.95)", "rgba(217, 119, 6, 0.9)", "rgba(146, 64, 14, 1)"],
  },
  "dark-green-light": {
    name: "ડાર્ક ગ્રીન → લાઇટ",
    gradient: ["#052e16", "#14532d", "#16a34a", "#4ade80", "#dcfce7"],
    accentColor: "#fef08a",
    ribbonColors: ["#166534", "#22c55e", "#166534"],
    textGlow: "rgba(254, 240, 138, 0.7)",
    bottomColors: ["rgba(22, 101, 52, 0.95)", "rgba(34, 197, 94, 0.9)", "rgba(22, 101, 52, 1)"],
  },
  "grey-blue": {
    name: "ગ્રે → બ્લૂ",
    gradient: ["#1f2937", "#374151", "#4b5563", "#64748b", "#94a3b8"],
    accentColor: "#38bdf8",
    ribbonColors: ["#1e40af", "#3b82f6", "#1e40af"],
    textGlow: "rgba(56, 189, 248, 0.7)",
    bottomColors: ["rgba(30, 64, 175, 0.95)", "rgba(59, 130, 246, 0.9)", "rgba(30, 64, 175, 1)"],
  },
  "cream-gold": {
    name: "ક્રીમ → ગોલ્ડ",
    gradient: ["#78350f", "#92400e", "#b45309", "#d97706", "#fef3c7"],
    accentColor: "#ffffff",
    ribbonColors: ["#b45309", "#f59e0b", "#b45309"],
    textGlow: "rgba(255, 255, 255, 0.8)",
    bottomColors: ["rgba(120, 53, 15, 0.95)", "rgba(180, 83, 9, 0.9)", "rgba(120, 53, 15, 1)"],
  },
  "orange-yellow": {
    name: "ઓરેન્જ → યલો",
    gradient: ["#7c2d12", "#c2410c", "#ea580c", "#fb923c", "#fef3c7"],
    accentColor: "#ffffff",
    ribbonColors: ["#dc2626", "#f87171", "#dc2626"],
    textGlow: "rgba(255, 255, 255, 0.8)",
    bottomColors: ["rgba(194, 65, 12, 0.95)", "rgba(234, 88, 12, 0.9)", "rgba(194, 65, 12, 1)"],
  },
  "blue-white": {
    name: "બ્લૂ → વ્હાઇટ",
    gradient: ["#1e3a8a", "#2563eb", "#60a5fa", "#bfdbfe", "#f0f9ff"],
    accentColor: "#1e3a8a",
    ribbonColors: ["#1e40af", "#3b82f6", "#1e40af"],
    textGlow: "rgba(30, 58, 138, 0.7)",
    bottomColors: ["rgba(30, 58, 138, 0.95)", "rgba(37, 99, 235, 0.9)", "rgba(30, 58, 138, 1)"],
  },
};

export default function BannerGenerator() {
  const { toast } = useToast();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [donorName, setDonorName] = useState("");
  const [amount, setAmount] = useState("");
  const [location, setLocation] = useState("");
  const [donorPhoto, setDonorPhoto] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateStyle>("blue-light-blue");
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Image positioning and zoom state
  const [imageOffset, setImageOffset] = useState({ x: 0, y: 0 });
  const [imageZoom, setImageZoom] = useState(100);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const previewContainerRef = useRef<HTMLDivElement>(null);
  
  // Background removal state
  const [originalPhoto, setOriginalPhoto] = useState<string | null>(null);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [isRemovingBackground, setIsRemovingBackground] = useState(false);
  const [removeBackground, setRemoveBackground] = useState(false);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: "ફાઇલ ખૂબ મોટી છે",
          description: "કૃપા કરીને 5MB કરતા નાની ફાઇલ પસંદ કરો",
          variant: "destructive",
        });
        return;
      }
      setUploadedFile(file);
      const reader = new FileReader();
      reader.onload = (event) => {
        const photoData = event.target?.result as string;
        setDonorPhoto(photoData);
        setOriginalPhoto(photoData);
        setRemoveBackground(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveBackground = async () => {
    if (!originalPhoto || !uploadedFile) return;
    
    setIsRemovingBackground(true);
    try {
      const formData = new FormData();
      formData.append("image", uploadedFile);
      
      const response = await fetch("/api/remove-background", {
        method: "POST",
        body: formData,
        credentials: "include",
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || error.error || "Background removal failed");
      }
      
      const data = await response.json();
      setDonorPhoto(data.image);
      setRemoveBackground(true);
      toast({
        title: "બેકગ્રાઉન્ડ દૂર થયું",
        description: "ફોટોનું બેકગ્રાઉન્ડ સફળતાપૂર્વક દૂર થયું છે",
      });
    } catch (error: any) {
      console.error("Background removal error:", error);
      toast({
        title: "બેકગ્રાઉન્ડ દૂર કરવામાં નિષ્ફળ",
        description: error.message || "કૃપા કરીને ફરી પ્રયાસ કરો",
        variant: "destructive",
      });
    } finally {
      setIsRemovingBackground(false);
    }
  };

  const restoreOriginalPhoto = () => {
    if (originalPhoto) {
      setDonorPhoto(originalPhoto);
      setRemoveBackground(false);
    }
  };

  const clearPhoto = () => {
    setDonorPhoto(null);
    setOriginalPhoto(null);
    setUploadedFile(null);
    setRemoveBackground(false);
    setImageOffset({ x: 0, y: 0 });
    setImageZoom(100);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Drag handlers for image positioning
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (!donorPhoto) return;
    setIsDragging(true);
    setDragStart({ x: e.clientX - imageOffset.x, y: e.clientY - imageOffset.y });
  }, [donorPhoto, imageOffset]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isDragging) return;
    setImageOffset({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y
    });
  }, [isDragging, dragStart]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleZoomChange = (value: number[]) => {
    setImageZoom(value[0]);
  };

  const resetImagePosition = () => {
    setImageOffset({ x: 0, y: 0 });
    setImageZoom(100);
  };

  const drawBanner = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    setIsGenerating(true);

    const width = 1080;
    const height = 1080;
    canvas.width = width;
    canvas.height = height;

    const template = templates[selectedTemplate];

    const gradient = ctx.createLinearGradient(0, 0, width, height);
    template.gradient.forEach((color, index) => {
      gradient.addColorStop(index / (template.gradient.length - 1), color);
    });
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = "rgba(255, 255, 255, 0.03)";
    for (let i = 0; i < 100; i++) {
      const x = Math.random() * width;
      const y = Math.random() * height;
      const size = Math.random() * 3 + 1;
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let i = 0; i < 3; i++) {
      ctx.strokeStyle = `rgba(255, 255, 255, ${0.02 - i * 0.005})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(width * 0.7, height * 0.5, 300 + i * 80, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (donorPhoto) {
      try {
        const img = new window.Image();
        img.crossOrigin = "anonymous";
        await new Promise<void>((resolve, reject) => {
          img.onload = () => resolve();
          img.onerror = () => reject();
          img.src = donorPhoto;
        });

        const photoAreaWidth = width * 0.7;
        const photoAreaHeight = height - 180;
        const photoAreaX = width - photoAreaWidth;
        const photoAreaY = 120;

        const imgAspect = img.width / img.height;
        const areaAspect = photoAreaWidth / photoAreaHeight;
        
        let baseWidth, baseHeight, baseX, baseY;
        
        if (imgAspect > areaAspect) {
          baseHeight = photoAreaHeight;
          baseWidth = baseHeight * imgAspect;
          baseX = photoAreaX + (photoAreaWidth - baseWidth) / 2;
          baseY = photoAreaY;
        } else {
          baseWidth = photoAreaWidth;
          baseHeight = baseWidth / imgAspect;
          baseX = photoAreaX;
          baseY = photoAreaY + (photoAreaHeight - baseHeight) / 2;
        }

        // Apply zoom and offset
        const zoomFactor = imageZoom / 100;
        const drawWidth = baseWidth * zoomFactor;
        const drawHeight = baseHeight * zoomFactor;
        const centerX = photoAreaX + photoAreaWidth / 2;
        const centerY = photoAreaY + photoAreaHeight / 2;
        const drawX = centerX - (drawWidth / 2) + (imageOffset.x * 2);
        const drawY = centerY - (drawHeight / 2) + (imageOffset.y * 2);

        ctx.save();
        ctx.beginPath();
        ctx.rect(photoAreaX, photoAreaY, photoAreaWidth, photoAreaHeight);
        ctx.clip();
        ctx.drawImage(img, drawX, drawY, drawWidth, drawHeight);
        ctx.restore();

        const fadeWidth = 250;
        const fadeGradient = ctx.createLinearGradient(photoAreaX, 0, photoAreaX + fadeWidth, 0);
        fadeGradient.addColorStop(0, template.gradient[2]);
        fadeGradient.addColorStop(0.4, template.gradient[2] + "cc");
        fadeGradient.addColorStop(0.7, template.gradient[3] + "66");
        fadeGradient.addColorStop(1, "transparent");
        ctx.fillStyle = fadeGradient;
        ctx.fillRect(photoAreaX, photoAreaY, fadeWidth, photoAreaHeight);

        const topFade = ctx.createLinearGradient(0, photoAreaY, 0, photoAreaY + 80);
        topFade.addColorStop(0, template.gradient[1]);
        topFade.addColorStop(1, "transparent");
        ctx.fillStyle = topFade;
        ctx.fillRect(photoAreaX, photoAreaY, photoAreaWidth, 80);

      } catch (error) {
        console.error("Error loading donor photo:", error);
      }
    } else {
      ctx.fillStyle = "rgba(255, 255, 255, 0.05)";
      ctx.fillRect(width * 0.35, 130, width * 0.6, height - 320);
      
      ctx.font = "28px 'Noto Sans Gujarati', sans-serif";
      ctx.fillStyle = "rgba(255, 255, 255, 0.3)";
      ctx.textAlign = "center";
      ctx.fillText("દાતાનો ફોટો અહીં દેખાશે", width * 0.65, height / 2);
    }

    ctx.font = "bold 40px 'Noto Sans Gujarati', sans-serif";
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.shadowColor = "rgba(0, 0, 0, 0.5)";
    ctx.shadowBlur = 8;
    ctx.shadowOffsetX = 2;
    ctx.shadowOffsetY = 2;
    ctx.fillText("પ્રજાપતિ સમાજ એજ્યુકેશન એન્ડ ચેરીટેબલ ટ્રસ્ટ, ભરૂચ", width / 2, 50);
    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;

    const ribbonGradient = ctx.createLinearGradient(100, 70, width - 100, 110);
    template.ribbonColors.forEach((color, index) => {
      ribbonGradient.addColorStop(index / (template.ribbonColors.length - 1), color);
    });
    ctx.fillStyle = ribbonGradient;
    
    ctx.beginPath();
    ctx.moveTo(100, 75);
    ctx.lineTo(width - 100, 75);
    ctx.lineTo(width - 80, 95);
    ctx.lineTo(width - 100, 115);
    ctx.lineTo(100, 115);
    ctx.lineTo(120, 95);
    ctx.closePath();
    ctx.fill();

    ctx.font = "bold 22px 'Noto Sans Gujarati', sans-serif";
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.fillText("દાનની નિષ્ઠા – સમાજ માટે સેવા", width / 2, 102);

    ctx.textAlign = "left";
    
    ctx.font = "bold 64px 'Noto Sans Gujarati', sans-serif";
    ctx.fillStyle = template.accentColor;
    ctx.shadowColor = template.textGlow;
    ctx.shadowBlur = 15;
    ctx.fillText("અભિનંદન", 60, 200);
    ctx.shadowBlur = 0;

    drawTrophy(ctx, 60, 230, 100, template.accentColor);

    ctx.font = "bold 32px 'Noto Sans Gujarati', sans-serif";
    ctx.fillStyle = "#ffffff";
    ctx.fillText("દાન રકમ :", 60, 370);

    ctx.font = "bold 72px 'Noto Sans Gujarati', sans-serif";
    ctx.fillStyle = template.accentColor;
    ctx.shadowColor = template.textGlow;
    ctx.shadowBlur = 15;
    const displayAmount = amount ? `₹ ${formatIndianNumber(amount)}` : "₹ {{AMOUNT}}";
    ctx.fillText(displayAmount, 60, 450);
    ctx.shadowBlur = 0;

    const bottomGradient = ctx.createLinearGradient(0, height - 160, 0, height);
    template.bottomColors.forEach((color, index) => {
      bottomGradient.addColorStop(index / (template.bottomColors.length - 1), color);
    });
    ctx.fillStyle = bottomGradient;
    ctx.fillRect(0, height - 160, width, 160);

    ctx.strokeStyle = template.accentColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, height - 160);
    ctx.lineTo(width, height - 160);
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.font = "bold 48px 'Noto Sans Gujarati', sans-serif";
    ctx.fillStyle = "#ffffff";
    ctx.shadowColor = "rgba(0, 0, 0, 0.4)";
    ctx.shadowBlur = 6;
    const displayName = donorName || "{{DONOR_NAME}}";
    ctx.fillText(displayName, width / 2, height - 95);
    ctx.shadowBlur = 0;

    ctx.font = "28px 'Noto Sans Gujarati', sans-serif";
    ctx.fillStyle = template.accentColor;
    const displayLocation = location ? `— ${location} —` : "— {{LOCATION}} —";
    ctx.fillText(displayLocation, width / 2, height - 50);

    ctx.font = "20px 'Noto Sans Gujarati', sans-serif";
    ctx.fillStyle = "#ffffff";
    ctx.fillText("સમાજના વિકાસ માટે આપના મૂલ્યવાન દાન બદલ દિલથી આભાર", width / 2, height - 15);

    setIsGenerating(false);
  };

  const drawTrophy = (ctx: CanvasRenderingContext2D, x: number, y: number, size: number, accentColor: string) => {
    const scale = size / 120;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    const trophyGradient = ctx.createLinearGradient(0, 0, 120, 120);
    trophyGradient.addColorStop(0, "#ffd700");
    trophyGradient.addColorStop(0.2, "#fff8dc");
    trophyGradient.addColorStop(0.4, "#ffd700");
    trophyGradient.addColorStop(0.6, "#ffec8b");
    trophyGradient.addColorStop(0.8, "#daa520");
    trophyGradient.addColorStop(1, "#b8860b");

    ctx.shadowColor = "rgba(255, 215, 0, 0.5)";
    ctx.shadowBlur = 15;

    ctx.fillStyle = trophyGradient;
    ctx.beginPath();
    ctx.moveTo(30, 10);
    ctx.lineTo(90, 10);
    ctx.quadraticCurveTo(95, 10, 95, 15);
    ctx.lineTo(90, 50);
    ctx.quadraticCurveTo(60, 80, 60, 80);
    ctx.quadraticCurveTo(60, 80, 30, 50);
    ctx.lineTo(25, 15);
    ctx.quadraticCurveTo(25, 10, 30, 10);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(25, 20);
    ctx.quadraticCurveTo(5, 25, 10, 45);
    ctx.quadraticCurveTo(15, 55, 30, 50);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(95, 20);
    ctx.quadraticCurveTo(115, 25, 110, 45);
    ctx.quadraticCurveTo(105, 55, 90, 50);
    ctx.fill();

    ctx.fillRect(55, 75, 10, 20);

    ctx.beginPath();
    ctx.moveTo(40, 95);
    ctx.lineTo(80, 95);
    ctx.lineTo(85, 110);
    ctx.lineTo(35, 110);
    ctx.closePath();
    ctx.fill();

    ctx.shadowBlur = 0;

    ctx.fillStyle = "rgba(255, 255, 255, 0.5)";
    ctx.beginPath();
    ctx.moveTo(35, 15);
    ctx.quadraticCurveTo(40, 40, 45, 45);
    ctx.lineTo(40, 45);
    ctx.quadraticCurveTo(35, 35, 32, 15);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#c9302c";
    ctx.beginPath();
    ctx.moveTo(20, 70);
    ctx.lineTo(45, 75);
    ctx.lineTo(40, 85);
    ctx.lineTo(15, 80);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(100, 70);
    ctx.lineTo(75, 75);
    ctx.lineTo(80, 85);
    ctx.lineTo(105, 80);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  };

  const formatIndianNumber = (num: string) => {
    const number = parseInt(num.replace(/,/g, ""));
    if (isNaN(number)) return num;
    return number.toLocaleString("en-IN");
  };

  const downloadBanner = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const link = document.createElement("a");
    const fileName = donorName 
      ? `donation-banner-${donorName.replace(/\s+/g, "-")}.png`
      : "donation-banner.png";
    link.download = fileName;
    link.href = canvas.toDataURL("image/png");
    link.click();

    toast({
      title: "બેનર ડાઉનલોડ થયું",
      description: "બેનર સફળતાપૂર્વક ડાઉનલોડ થયું છે",
    });
  };

  useEffect(() => {
    drawBanner();
  }, [donorName, amount, location, donorPhoto, selectedTemplate, imageOffset, imageZoom]);

  const clearAll = () => {
    setDonorName("");
    setAmount("");
    setLocation("");
    setDonorPhoto(null);
    setOriginalPhoto(null);
    setUploadedFile(null);
    setRemoveBackground(false);
    setImageOffset({ x: 0, y: 0 });
    setImageZoom(100);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
            દાન પ્રશંસા બેનર જનરેટર
          </h1>
          <p className="text-gray-600 mt-2">
            દાતાની માહિતી ભરો અને WhatsApp, વેબસાઇટ અને સ્ટેજ માટે બેનર બનાવો
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Palette className="h-5 w-5" />
                  ટેમ્પલેટ પસંદ કરો
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[280px] pr-4">
                  <RadioGroup
                    value={selectedTemplate}
                    onValueChange={(value) => setSelectedTemplate(value as TemplateStyle)}
                    className="grid grid-cols-2 gap-3"
                  >
                    {Object.entries(templates).map(([key, config]) => (
                    <div key={key} className="relative">
                      <RadioGroupItem
                        value={key}
                        id={key}
                        className="peer sr-only"
                      />
                      <Label
                        htmlFor={key}
                        className="flex flex-col items-center justify-center p-3 border-2 rounded-lg cursor-pointer transition-all peer-checked:border-primary peer-checked:bg-primary/5 hover:bg-gray-50"
                        style={{
                          background: selectedTemplate === key 
                            ? `linear-gradient(135deg, ${config.gradient[0]}20, ${config.gradient[2]}20)` 
                            : undefined
                        }}
                      >
                        <div 
                          className="w-full h-12 rounded-md mb-2"
                          style={{
                            background: `linear-gradient(135deg, ${config.gradient.join(", ")})`
                          }}
                        />
                        <span className="text-sm font-medium">{config.name}</span>
                      </Label>
                    </div>
                  ))}
                  </RadioGroup>
                </ScrollArea>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Image className="h-5 w-5" />
                  દાતાની માહિતી
                </CardTitle>
                <CardDescription>
                  નીચે દાતાની વિગતો ભરો
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="donorName">દાતાનું નામ</Label>
                  <Input
                    id="donorName"
                    placeholder="દાતાનું પૂરું નામ"
                    value={donorName}
                    onChange={(e) => setDonorName(e.target.value)}
                    data-testid="input-donor-name"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="amount">દાન રકમ (₹)</Label>
                  <Input
                    id="amount"
                    type="text"
                    placeholder="દાનની રકમ"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value.replace(/[^0-9]/g, ""))}
                    data-testid="input-amount"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="location">સ્થળ</Label>
                  <Input
                    id="location"
                    placeholder="ગામ/શહેરનું નામ"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    data-testid="input-location"
                  />
                </div>

                <div className="space-y-2">
                  <Label>દાતાનો ફોટો (મોટો દેખાશે - બેકગ્રાઉન્ડ સાથે ભળી જશે)</Label>
                  <div className="flex gap-2">
                    <Input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="flex-1"
                      data-testid="input-photo"
                    />
                    {donorPhoto && (
                      <Button
                        variant="destructive"
                        size="icon"
                        onClick={clearPhoto}
                        data-testid="button-clear-photo"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                  
                  {/* Background Removal Controls */}
                  {donorPhoto && (
                    <div className="flex gap-2 mt-3">
                      {!removeBackground ? (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={handleRemoveBackground}
                          disabled={isRemovingBackground}
                          className="flex-1"
                          data-testid="button-remove-bg"
                        >
                          {isRemovingBackground ? (
                            <>
                              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                              બેકગ્રાઉન્ડ દૂર કરી રહ્યા છે...
                            </>
                          ) : (
                            <>
                              <Scissors className="h-4 w-4 mr-2" />
                              બેકગ્રાઉન્ડ દૂર કરો
                            </>
                          )}
                        </Button>
                      ) : (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={restoreOriginalPhoto}
                          className="flex-1"
                          data-testid="button-restore-bg"
                        >
                          <RefreshCw className="h-4 w-4 mr-2" />
                          ઓરિજિનલ ફોટો પાછો મૂકો
                        </Button>
                      )}
                    </div>
                  )}
                  
                  {donorPhoto && (
                    <div className="mt-4 p-4 bg-gray-100 rounded-lg border space-y-4">
                      <div className="flex items-center justify-between">
                        <Label className="text-sm font-medium flex items-center gap-2">
                          <Move className="h-4 w-4" />
                          ફોટો પોઝિશન સેટ કરો
                        </Label>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={resetImagePosition}
                          data-testid="button-reset-position"
                        >
                          રિસેટ
                        </Button>
                      </div>
                      
                      {/* Draggable preview area */}
                      <div 
                        ref={previewContainerRef}
                        className="relative w-full h-48 bg-gray-800 rounded-lg overflow-hidden cursor-move border-2 border-dashed border-gray-400"
                        onMouseDown={handleMouseDown}
                        onMouseMove={handleMouseMove}
                        onMouseUp={handleMouseUp}
                        onMouseLeave={handleMouseUp}
                        data-testid="photo-drag-area"
                      >
                        <div 
                          className="absolute inset-0 flex items-center justify-center"
                          style={{
                            transform: `translate(${imageOffset.x}px, ${imageOffset.y}px) scale(${imageZoom / 100})`,
                            transition: isDragging ? 'none' : 'transform 0.1s ease-out'
                          }}
                        >
                          <img
                            src={donorPhoto}
                            alt="Donor preview"
                            className="max-w-none"
                            style={{ 
                              width: 'auto',
                              height: '180px',
                              pointerEvents: 'none'
                            }}
                            draggable={false}
                          />
                        </div>
                        <div className="absolute bottom-2 left-2 right-2 text-center text-white text-xs bg-black/50 rounded px-2 py-1">
                          ફોટો ખેંચો અને છોડો / Drag to adjust
                        </div>
                      </div>

                      {/* Zoom controls */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <Label className="text-sm flex items-center gap-2">
                            <ZoomIn className="h-4 w-4" />
                            ઝૂમ: {imageZoom}%
                          </Label>
                          <div className="flex gap-1">
                            <Button
                              variant="outline"
                              size="icon"
                              className="h-7 w-7"
                              onClick={() => setImageZoom(Math.max(50, imageZoom - 10))}
                              disabled={imageZoom <= 50}
                              data-testid="button-zoom-out"
                            >
                              <ZoomOut className="h-3 w-3" />
                            </Button>
                            <Button
                              variant="outline"
                              size="icon"
                              className="h-7 w-7"
                              onClick={() => setImageZoom(Math.min(200, imageZoom + 10))}
                              disabled={imageZoom >= 200}
                              data-testid="button-zoom-in"
                            >
                              <ZoomIn className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                        <Slider
                          value={[imageZoom]}
                          onValueChange={handleZoomChange}
                          min={50}
                          max={200}
                          step={5}
                          className="w-full"
                          data-testid="slider-zoom"
                        />
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex gap-2 pt-4">
                  <Button
                    onClick={drawBanner}
                    variant="outline"
                    className="flex-1"
                    disabled={isGenerating}
                    data-testid="button-refresh"
                  >
                    <RefreshCw className={`h-4 w-4 mr-2 ${isGenerating ? "animate-spin" : ""}`} />
                    રિફ્રેશ
                  </Button>
                  <Button
                    onClick={downloadBanner}
                    className="flex-1 bg-green-600 hover:bg-green-700"
                    data-testid="button-download"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    ડાઉનલોડ
                  </Button>
                </div>

                <Button
                  onClick={clearAll}
                  variant="ghost"
                  className="w-full text-red-600 hover:text-red-700 hover:bg-red-50"
                  data-testid="button-clear-all"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  બધું ક્લિયર કરો
                </Button>
              </CardContent>
            </Card>
          </div>

          <Card className="lg:sticky lg:top-4 h-fit">
            <CardHeader>
              <CardTitle>બેનર પ્રીવ્યૂ</CardTitle>
              <CardDescription>
                1080 x 1080 પિક્સેલ (WhatsApp, Instagram, Facebook માટે યોગ્ય)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="border rounded-lg overflow-hidden bg-gray-100 shadow-xl">
                <canvas
                  ref={canvasRef}
                  className="w-full h-auto"
                  style={{ maxWidth: "100%", display: "block" }}
                  data-testid="canvas-banner"
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
