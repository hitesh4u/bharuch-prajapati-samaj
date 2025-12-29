import { useState, useRef, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Download, Image, RefreshCw, Trash2, Palette, ZoomIn, ZoomOut, Move, Loader2, Scissors, User, Users } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ScrollArea } from "@/components/ui/scroll-area";

// Import background images
import blueWhiteBg from "@/assets/backgrounds/blue_white_cloud_gradient.png";
import mintGreenBg from "@/assets/backgrounds/mint_green_white_gradient.png";
import lavenderBg from "@/assets/backgrounds/lavender_white_elegant_gradient.png";
import creamGoldBg from "@/assets/backgrounds/cream_gold_traditional_gradient.png";
import peachWhiteBg from "@/assets/backgrounds/peach_white_warm_gradient.png";
import beigeSkyBlueBg from "@/assets/backgrounds/beige_sky_blue_gradient.png";
import saffronCreamBg from "@/assets/backgrounds/saffron_cream_indian_gradient.png";
import tealWhiteBg from "@/assets/backgrounds/teal_white_modern_gradient.png";
import greyWhiteBg from "@/assets/backgrounds/grey_white_clean_gradient.png";
import roseGoldBg from "@/assets/backgrounds/rose_gold_cream_luxury.png";

// New template backgrounds
import modernCleanBg from "@/assets/backgrounds/modern_clean_blue_white_background.png";
import glassmorphismBg from "@/assets/backgrounds/glassmorphism_purple_blue_gradient.png";
import traditionalIndianBg from "@/assets/backgrounds/traditional_indian_maroon_gold.png";
import luxuryDarkBg from "@/assets/backgrounds/luxury_dark_navy_gold_background.png";
import photoFocusBg from "@/assets/backgrounds/photo_focus_dark_gradient_overlay.png";
import splitModernBg from "@/assets/backgrounds/split_teal_mint_color_blocks.png";

type TemplateStyle = 
  | "blue-white" 
  | "mint-green" 
  | "lavender" 
  | "cream-gold" 
  | "peach-white"
  | "beige-sky-blue"
  | "saffron-cream"
  | "teal-white"
  | "grey-white"
  | "rose-gold"
  | "modern-clean"
  | "premium-glass"
  | "traditional-trust"
  | "luxury-dark"
  | "photo-focus"
  | "split-modern";

interface TemplateConfig {
  name: string;
  backgroundImage: string;
  textColor: string;
  accentColor: string;
  ribbonColors: string[];
  bottomColors: string[];
  previewGradient: string[];
  highlightColor: string;
  highlightStrokeColor: string;
}

const templates: Record<TemplateStyle, TemplateConfig> = {
  "blue-white": {
    name: "બ્લૂ + વ્હાઇટ",
    backgroundImage: blueWhiteBg,
    textColor: "#1e3a8a",
    accentColor: "#1e40af",
    ribbonColors: ["#1e40af", "#3b82f6", "#1e40af"],
    bottomColors: ["rgba(30, 58, 138, 0.9)", "rgba(37, 99, 235, 0.85)", "rgba(30, 58, 138, 0.95)"],
    previewGradient: ["#bfdbfe", "#60a5fa", "#3b82f6"],
    highlightColor: "#FFD700",
    highlightStrokeColor: "#1e3a8a",
  },
  "mint-green": {
    name: "મિન્ટ ગ્રીન",
    backgroundImage: mintGreenBg,
    textColor: "#065f46",
    accentColor: "#059669",
    ribbonColors: ["#059669", "#10b981", "#059669"],
    bottomColors: ["rgba(6, 95, 70, 0.9)", "rgba(16, 185, 129, 0.85)", "rgba(6, 95, 70, 0.95)"],
    previewGradient: ["#a7f3d0", "#6ee7b7", "#34d399"],
    highlightColor: "#FFD700",
    highlightStrokeColor: "#065f46",
  },
  "lavender": {
    name: "લેવેન્ડર",
    backgroundImage: lavenderBg,
    textColor: "#5b21b6",
    accentColor: "#7c3aed",
    ribbonColors: ["#7c3aed", "#a78bfa", "#7c3aed"],
    bottomColors: ["rgba(91, 33, 182, 0.9)", "rgba(124, 58, 237, 0.85)", "rgba(91, 33, 182, 0.95)"],
    previewGradient: ["#e9d5ff", "#c4b5fd", "#a78bfa"],
    highlightColor: "#FFD700",
    highlightStrokeColor: "#5b21b6",
  },
  "cream-gold": {
    name: "ક્રીમ + ગોલ્ડ",
    backgroundImage: creamGoldBg,
    textColor: "#78350f",
    accentColor: "#b45309",
    ribbonColors: ["#b45309", "#f59e0b", "#b45309"],
    bottomColors: ["rgba(120, 53, 15, 0.9)", "rgba(180, 83, 9, 0.85)", "rgba(120, 53, 15, 0.95)"],
    previewGradient: ["#fef3c7", "#fcd34d", "#f59e0b"],
    highlightColor: "#b45309",
    highlightStrokeColor: "#ffffff",
  },
  "peach-white": {
    name: "પીચ + વ્હાઇટ",
    backgroundImage: peachWhiteBg,
    textColor: "#9a3412",
    accentColor: "#ea580c",
    ribbonColors: ["#ea580c", "#fb923c", "#ea580c"],
    bottomColors: ["rgba(154, 52, 18, 0.9)", "rgba(234, 88, 12, 0.85)", "rgba(154, 52, 18, 0.95)"],
    previewGradient: ["#ffedd5", "#fdba74", "#fb923c"],
    highlightColor: "#9a3412",
    highlightStrokeColor: "#ffffff",
  },
  "beige-sky-blue": {
    name: "બેજ + સ્કાય બ્લૂ",
    backgroundImage: beigeSkyBlueBg,
    textColor: "#1e3a5f",
    accentColor: "#0369a1",
    ribbonColors: ["#0369a1", "#0ea5e9", "#0369a1"],
    bottomColors: ["rgba(30, 58, 95, 0.9)", "rgba(14, 165, 233, 0.85)", "rgba(30, 58, 95, 0.95)"],
    previewGradient: ["#e0e7ff", "#a5b4fc", "#818cf8"],
    highlightColor: "#FFD700",
    highlightStrokeColor: "#1e3a5f",
  },
  "saffron-cream": {
    name: "કેસરી + ક્રીમ",
    backgroundImage: saffronCreamBg,
    textColor: "#c2410c",
    accentColor: "#ea580c",
    ribbonColors: ["#c2410c", "#f97316", "#c2410c"],
    bottomColors: ["rgba(194, 65, 12, 0.9)", "rgba(249, 115, 22, 0.85)", "rgba(194, 65, 12, 0.95)"],
    previewGradient: ["#fed7aa", "#fdba74", "#f97316"],
    highlightColor: "#7c2d12",
    highlightStrokeColor: "#ffffff",
  },
  "teal-white": {
    name: "ટીલ + વ્હાઇટ",
    backgroundImage: tealWhiteBg,
    textColor: "#0f766e",
    accentColor: "#14b8a6",
    ribbonColors: ["#0f766e", "#14b8a6", "#0f766e"],
    bottomColors: ["rgba(15, 118, 110, 0.9)", "rgba(20, 184, 166, 0.85)", "rgba(15, 118, 110, 0.95)"],
    previewGradient: ["#ccfbf1", "#5eead4", "#14b8a6"],
    highlightColor: "#FFD700",
    highlightStrokeColor: "#0f766e",
  },
  "grey-white": {
    name: "ગ્રે + વ્હાઇટ",
    backgroundImage: greyWhiteBg,
    textColor: "#374151",
    accentColor: "#4b5563",
    ribbonColors: ["#374151", "#6b7280", "#374151"],
    bottomColors: ["rgba(55, 65, 81, 0.9)", "rgba(107, 114, 128, 0.85)", "rgba(55, 65, 81, 0.95)"],
    previewGradient: ["#e5e7eb", "#d1d5db", "#9ca3af"],
    highlightColor: "#1f2937",
    highlightStrokeColor: "#ffffff",
  },
  "rose-gold": {
    name: "રોઝ ગોલ્ડ",
    backgroundImage: roseGoldBg,
    textColor: "#831843",
    accentColor: "#be185d",
    ribbonColors: ["#be185d", "#ec4899", "#be185d"],
    bottomColors: ["rgba(131, 24, 67, 0.9)", "rgba(190, 24, 93, 0.85)", "rgba(131, 24, 67, 0.95)"],
    previewGradient: ["#fce7f3", "#fbcfe8", "#f9a8d4"],
    highlightColor: "#be185d",
    highlightStrokeColor: "#ffffff",
  },
  // New premium templates
  "modern-clean": {
    name: "Modern Clean",
    backgroundImage: modernCleanBg,
    textColor: "#1e3a8a",
    accentColor: "#2563eb",
    ribbonColors: ["#1e40af", "#3b82f6", "#1e40af"],
    bottomColors: ["rgba(30, 64, 175, 0.95)", "rgba(59, 130, 246, 0.9)", "rgba(30, 64, 175, 0.95)"],
    previewGradient: ["#dbeafe", "#93c5fd", "#3b82f6"],
    highlightColor: "#1e40af",
    highlightStrokeColor: "#ffffff",
  },
  "premium-glass": {
    name: "Premium Glass",
    backgroundImage: glassmorphismBg,
    textColor: "#ffffff",
    accentColor: "#fbbf24",
    ribbonColors: ["#6366f1", "#8b5cf6", "#6366f1"],
    bottomColors: ["rgba(99, 102, 241, 0.9)", "rgba(139, 92, 246, 0.85)", "rgba(99, 102, 241, 0.95)"],
    previewGradient: ["#a78bfa", "#8b5cf6", "#6366f1"],
    highlightColor: "#FFD700",
    highlightStrokeColor: "#ffffff",
  },
  "traditional-trust": {
    name: "Traditional Trust",
    backgroundImage: traditionalIndianBg,
    textColor: "#7c2d12",
    accentColor: "#d97706",
    ribbonColors: ["#92400e", "#d97706", "#92400e"],
    bottomColors: ["rgba(120, 53, 15, 0.95)", "rgba(180, 83, 9, 0.9)", "rgba(120, 53, 15, 0.95)"],
    previewGradient: ["#fef3c7", "#fcd34d", "#d97706"],
    highlightColor: "#FFD700",
    highlightStrokeColor: "#7c2d12",
  },
  "luxury-dark": {
    name: "Luxury Dark",
    backgroundImage: luxuryDarkBg,
    textColor: "#fbbf24",
    accentColor: "#fbbf24",
    ribbonColors: ["#1e3a5f", "#0f172a", "#1e3a5f"],
    bottomColors: ["rgba(15, 23, 42, 0.98)", "rgba(30, 41, 59, 0.95)", "rgba(15, 23, 42, 0.98)"],
    highlightColor: "#FFD700",
    highlightStrokeColor: "#ffffff",
    previewGradient: ["#1e3a8a", "#1e40af", "#0f172a"],
  },
  "photo-focus": {
    name: "Photo Focus",
    backgroundImage: photoFocusBg,
    textColor: "#ffffff",
    accentColor: "#3b82f6",
    ribbonColors: ["#1e40af", "#3b82f6", "#1e40af"],
    bottomColors: ["rgba(0, 0, 0, 0.85)", "rgba(30, 41, 59, 0.8)", "rgba(0, 0, 0, 0.9)"],
    previewGradient: ["#475569", "#334155", "#1e293b"],
    highlightColor: "#FFD700",
    highlightStrokeColor: "#ffffff",
  },
  "split-modern": {
    name: "Split Modern",
    backgroundImage: splitModernBg,
    textColor: "#0f172a",
    accentColor: "#0d9488",
    ribbonColors: ["#0f766e", "#14b8a6", "#0f766e"],
    bottomColors: ["rgba(15, 118, 110, 0.95)", "rgba(20, 184, 166, 0.9)", "rgba(15, 118, 110, 0.95)"],
    previewGradient: ["#99f6e4", "#5eead4", "#14b8a6"],
    highlightColor: "#0f766e",
    highlightStrokeColor: "#ffffff",
  },
};

type PhotoType = "single" | "family";

export default function BannerGenerator() {
  const { toast } = useToast();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [donorName, setDonorName] = useState("");
  const [amount, setAmount] = useState("");
  const [location, setLocation] = useState("");
  const [donorPhoto, setDonorPhoto] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateStyle>("blue-white");
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Photo type selection
  const [photoType, setPhotoType] = useState<PhotoType>("single");
  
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

    // Load and draw background image
    try {
      const bgImg = new window.Image();
      bgImg.crossOrigin = "anonymous";
      await new Promise<void>((resolve, reject) => {
        bgImg.onload = () => resolve();
        bgImg.onerror = () => reject();
        bgImg.src = template.backgroundImage;
      });
      ctx.drawImage(bgImg, 0, 0, width, height);
    } catch (error) {
      ctx.fillStyle = template.previewGradient[0];
      ctx.fillRect(0, 0, width, height);
    }

    // Draw based on photo type
    if (photoType === "family") {
      await drawFamilyLayout(ctx, width, height, template);
    } else {
      await drawSingleLayout(ctx, width, height, template);
    }

    setIsGenerating(false);
  };

  // FAMILY PHOTO LAYOUT: Full width photo with bottom donation block
  const drawFamilyLayout = async (ctx: CanvasRenderingContext2D, width: number, height: number, template: TemplateConfig) => {
    const displayAmount = amount ? `₹ ${formatIndianNumber(amount)}` : "₹ {{AMOUNT}}";
    const displayName = donorName || "{{DONOR_NAME}}";
    const displayLocation = location ? `— ${location} —` : "— {{LOCATION}} —";

    // Draw photo in large center/right area (full width minus small left margin)
    if (donorPhoto) {
      try {
        const img = new window.Image();
        img.crossOrigin = "anonymous";
        await new Promise<void>((resolve, reject) => {
          img.onload = () => resolve();
          img.onerror = () => reject();
          img.src = donorPhoto;
        });

        // Photo area: full width, from top header to bottom section
        const photoAreaX = 0;
        const photoAreaY = 120;
        const photoAreaWidth = width;
        const photoAreaHeight = height - 350; // Leave space for bottom donation block

        const imgAspect = img.width / img.height;
        const areaAspect = photoAreaWidth / photoAreaHeight;
        
        let baseWidth, baseHeight;
        if (imgAspect > areaAspect) {
          baseHeight = photoAreaHeight;
          baseWidth = baseHeight * imgAspect;
        } else {
          baseWidth = photoAreaWidth;
          baseHeight = baseWidth / imgAspect;
        }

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

        // Add soft shadow/vignette at bottom of photo for text readability
        const bottomFade = ctx.createLinearGradient(0, photoAreaY + photoAreaHeight - 100, 0, photoAreaY + photoAreaHeight);
        bottomFade.addColorStop(0, "transparent");
        bottomFade.addColorStop(1, "rgba(0, 0, 0, 0.6)");
        ctx.fillStyle = bottomFade;
        ctx.fillRect(0, photoAreaY + photoAreaHeight - 100, width, 100);

      } catch (error) {
        console.error("Error loading donor photo:", error);
      }
    } else {
      ctx.fillStyle = "rgba(255, 255, 255, 0.05)";
      ctx.fillRect(50, 130, width - 100, height - 480);
      ctx.font = "28px 'Noto Sans Gujarati', sans-serif";
      ctx.fillStyle = "rgba(255, 255, 255, 0.3)";
      ctx.textAlign = "center";
      ctx.fillText("ફેમિલી ફોટો અહીં દેખાશે", width / 2, height / 2 - 100);
    }

    // Draw gold diagonal light lines overlay AFTER photo for luxury nonprofit style
    ctx.save();
    ctx.globalAlpha = 0.15;
    ctx.strokeStyle = "#FFD700";
    ctx.lineWidth = 2;
    for (let i = -width; i < width * 2; i += 60) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + height, height);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.restore();

    // Top header: Trust name
    ctx.font = "bold 36px 'Noto Sans Gujarati', sans-serif";
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.shadowColor = "rgba(0, 0, 0, 0.7)";
    ctx.shadowBlur = 10;
    ctx.shadowOffsetX = 2;
    ctx.shadowOffsetY = 2;
    ctx.fillText("પ્રજાપતિ સમાજ એજ્યુકેશન એન્ડ ચેરીટેબલ ટ્રસ્ટ, ભરૂચ", width / 2, 50);
    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;

    // Tagline ribbon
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

    ctx.font = "bold 20px 'Noto Sans Gujarati', sans-serif";
    ctx.fillStyle = "#ffffff";
    ctx.fillText("દાનની નિષ્ઠા – સમાજ માટે સેવા", width / 2, 100);

    // BOTTOM DONATION BLOCK
    const bottomBlockY = height - 350;
    const bottomBlockHeight = 350;

    // Bottom gradient overlay
    const bottomGradient = ctx.createLinearGradient(0, bottomBlockY, 0, height);
    template.bottomColors.forEach((color, index) => {
      bottomGradient.addColorStop(index / (template.bottomColors.length - 1), color);
    });
    ctx.fillStyle = bottomGradient;
    ctx.fillRect(0, bottomBlockY, width, bottomBlockHeight);

    // Accent line
    ctx.strokeStyle = template.accentColor;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, bottomBlockY);
    ctx.lineTo(width, bottomBlockY);
    ctx.stroke();

    // Trophy icon (centered)
    drawTrophy(ctx, width / 2 - 50, bottomBlockY + 20, 80, template.highlightColor);

    // "અભિનંદન" heading centered
    ctx.textAlign = "center";
    ctx.font = "bold 52px 'Noto Sans Gujarati', sans-serif";
    ctx.strokeStyle = template.highlightStrokeColor;
    ctx.lineWidth = 3;
    ctx.strokeText("અભિનંદન", width / 2, bottomBlockY + 140);
    ctx.fillStyle = template.highlightColor;
    ctx.shadowColor = "rgba(0, 0, 0, 0.5)";
    ctx.shadowBlur = 6;
    ctx.fillText("અભિનંદન", width / 2, bottomBlockY + 140);
    ctx.shadowBlur = 0;

    // Donor name
    ctx.font = "bold 44px 'Noto Sans Gujarati', sans-serif";
    ctx.fillStyle = "#ffffff";
    ctx.shadowColor = "rgba(0, 0, 0, 0.4)";
    ctx.shadowBlur = 5;
    ctx.fillText(displayName, width / 2, bottomBlockY + 200);
    ctx.shadowBlur = 0;

    // Donation amount in gold (always gold for visibility)
    ctx.font = "bold 56px 'Noto Sans Gujarati', sans-serif";
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 3;
    ctx.strokeText(displayAmount, width / 2, bottomBlockY + 265);
    ctx.fillStyle = "#FFD700";
    ctx.shadowColor = "rgba(0, 0, 0, 0.5)";
    ctx.shadowBlur = 6;
    ctx.fillText(displayAmount, width / 2, bottomBlockY + 265);
    ctx.shadowBlur = 0;

    // Location
    ctx.font = "24px 'Noto Sans Gujarati', sans-serif";
    ctx.fillStyle = "#FFD700";
    ctx.fillText(displayLocation, width / 2, bottomBlockY + 310);

    // Footer text
    ctx.font = "18px 'Noto Sans Gujarati', sans-serif";
    ctx.fillStyle = "#ffffff";
    ctx.fillText("સમાજના વિકાસ માટે આપના મૂલ્યવાન દાન બદલ દિલથી આભાર", width / 2, height - 15);
  };

  // SINGLE PERSON LAYOUT: Photo on right, donation block on left
  const drawSingleLayout = async (ctx: CanvasRenderingContext2D, width: number, height: number, template: TemplateConfig) => {
    const displayAmount = amount ? `₹ ${formatIndianNumber(amount)}` : "₹ {{AMOUNT}}";
    const displayName = donorName || "{{DONOR_NAME}}";
    const displayLocation = location ? `— ${location} —` : "— {{LOCATION}} —";

    // Draw photo on right side with shadow
    if (donorPhoto) {
      try {
        const img = new window.Image();
        img.crossOrigin = "anonymous";
        await new Promise<void>((resolve, reject) => {
          img.onload = () => resolve();
          img.onerror = () => reject();
          img.src = donorPhoto;
        });

        // Photo area: right side, vertically centered
        const photoAreaWidth = width * 0.55;
        const photoAreaHeight = height - 280;
        const photoAreaX = width - photoAreaWidth - 30;
        const photoAreaY = 150;

        const imgAspect = img.width / img.height;
        const areaAspect = photoAreaWidth / photoAreaHeight;
        
        let baseWidth, baseHeight;
        if (imgAspect > areaAspect) {
          baseHeight = photoAreaHeight;
          baseWidth = baseHeight * imgAspect;
        } else {
          baseWidth = photoAreaWidth;
          baseHeight = baseWidth / imgAspect;
        }

        const zoomFactor = imageZoom / 100;
        const drawWidth = baseWidth * zoomFactor;
        const drawHeight = baseHeight * zoomFactor;
        const centerX = photoAreaX + photoAreaWidth / 2;
        const centerY = photoAreaY + photoAreaHeight / 2;
        const drawX = centerX - (drawWidth / 2) + (imageOffset.x * 2);
        const drawY = centerY - (drawHeight / 2) + (imageOffset.y * 2);

        // Add soft shadow behind photo
        ctx.shadowColor = "rgba(0, 0, 0, 0.4)";
        ctx.shadowBlur = 25;
        ctx.shadowOffsetX = -10;
        ctx.shadowOffsetY = 10;
        ctx.fillStyle = "rgba(255,255,255,0.1)";
        ctx.fillRect(photoAreaX, photoAreaY, photoAreaWidth, photoAreaHeight);
        ctx.shadowBlur = 0;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 0;

        ctx.save();
        ctx.beginPath();
        ctx.rect(photoAreaX, photoAreaY, photoAreaWidth, photoAreaHeight);
        ctx.clip();
        ctx.drawImage(img, drawX, drawY, drawWidth, drawHeight);
        ctx.restore();

        // Left fade gradient for smooth transition
        const fadeWidth = 180;
        const fadeGradient = ctx.createLinearGradient(photoAreaX, 0, photoAreaX + fadeWidth, 0);
        fadeGradient.addColorStop(0, template.previewGradient[1]);
        fadeGradient.addColorStop(0.5, template.previewGradient[1] + "aa");
        fadeGradient.addColorStop(1, "transparent");
        ctx.fillStyle = fadeGradient;
        ctx.fillRect(photoAreaX, photoAreaY, fadeWidth, photoAreaHeight);

      } catch (error) {
        console.error("Error loading donor photo:", error);
      }
    } else {
      const photoAreaX = width * 0.42;
      ctx.fillStyle = "rgba(255, 255, 255, 0.05)";
      ctx.fillRect(photoAreaX, 150, width * 0.55, height - 280);
      ctx.font = "28px 'Noto Sans Gujarati', sans-serif";
      ctx.fillStyle = "rgba(255, 255, 255, 0.3)";
      ctx.textAlign = "center";
      ctx.fillText("દાતાનો ફોટો અહીં દેખાશે", photoAreaX + (width * 0.55) / 2, height / 2);
    }

    // Top header: Trust name
    ctx.font = "bold 36px 'Noto Sans Gujarati', sans-serif";
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.shadowColor = "rgba(0, 0, 0, 0.6)";
    ctx.shadowBlur = 8;
    ctx.shadowOffsetX = 2;
    ctx.shadowOffsetY = 2;
    ctx.fillText("પ્રજાપતિ સમાજ એજ્યુકેશન એન્ડ ચેરીટેબલ ટ્રસ્ટ, ભરૂચ", width / 2, 50);
    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;

    // Tagline ribbon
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

    ctx.font = "bold 20px 'Noto Sans Gujarati', sans-serif";
    ctx.fillStyle = "#ffffff";
    ctx.fillText("દાનની નિષ્ઠા – સમાજ માટે સેવા", width / 2, 100);

    // LEFT SIDE DONATION BLOCK
    ctx.textAlign = "left";
    const leftBlockX = 50;

    // Trophy icon
    drawTrophy(ctx, leftBlockX, 170, 90, template.highlightColor);

    // "અભિનંદન" heading
    ctx.font = "bold 58px 'Noto Sans Gujarati', sans-serif";
    ctx.strokeStyle = template.highlightStrokeColor;
    ctx.lineWidth = 4;
    ctx.strokeText("અભિનંદન", leftBlockX, 330);
    ctx.fillStyle = template.highlightColor;
    ctx.shadowColor = "rgba(0, 0, 0, 0.5)";
    ctx.shadowBlur = 8;
    ctx.fillText("અભિનંદન", leftBlockX, 330);
    ctx.shadowBlur = 0;

    // "દાન રકમ:" label
    ctx.font = "bold 28px 'Noto Sans Gujarati', sans-serif";
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = template.highlightStrokeColor === "#ffffff" ? "rgba(0, 0, 0, 0.5)" : template.highlightStrokeColor;
    ctx.lineWidth = 2;
    ctx.strokeText("દાન રકમ :", leftBlockX, 400);
    ctx.fillText("દાન રકમ :", leftBlockX, 400);

    // Donation amount in gold (always gold for visibility)
    ctx.font = "bold 64px 'Noto Sans Gujarati', sans-serif";
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 4;
    ctx.strokeText(displayAmount, leftBlockX, 480);
    ctx.fillStyle = "#FFD700";
    ctx.shadowColor = "rgba(0, 0, 0, 0.5)";
    ctx.shadowBlur = 8;
    ctx.fillText(displayAmount, leftBlockX, 480);
    ctx.shadowBlur = 0;

    // BOTTOM SECTION: Name and location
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

    // Donor name centered
    ctx.textAlign = "center";
    ctx.font = "bold 48px 'Noto Sans Gujarati', sans-serif";
    ctx.fillStyle = "#ffffff";
    ctx.shadowColor = "rgba(0, 0, 0, 0.4)";
    ctx.shadowBlur = 6;
    ctx.fillText(displayName, width / 2, height - 95);
    ctx.shadowBlur = 0;

    // Location in gold
    ctx.font = "26px 'Noto Sans Gujarati', sans-serif";
    ctx.fillStyle = "#FFD700";
    ctx.fillText(displayLocation, width / 2, height - 50);

    // Footer text
    ctx.font = "18px 'Noto Sans Gujarati', sans-serif";
    ctx.fillStyle = "#ffffff";
    ctx.fillText("સમાજના વિકાસ માટે આપના મૂલ્યવાન દાન બદલ દિલથી આભાર", width / 2, height - 15);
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
  }, [donorName, amount, location, donorPhoto, selectedTemplate, imageOffset, imageZoom, photoType]);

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
                  <Users className="h-5 w-5" />
                  ફોટો પ્રકાર
                </CardTitle>
                <CardDescription>
                  એક વ્યક્તિ કે ફેમિલી ફોટો?
                </CardDescription>
              </CardHeader>
              <CardContent>
                <RadioGroup
                  value={photoType}
                  onValueChange={(value) => setPhotoType(value as PhotoType)}
                  className="grid grid-cols-2 gap-4"
                >
                  <div className="relative">
                    <RadioGroupItem value="single" id="single" className="peer sr-only" />
                    <Label
                      htmlFor="single"
                      className="flex flex-col items-center justify-center p-4 border-2 rounded-lg cursor-pointer transition-all peer-checked:border-primary peer-checked:bg-primary/5 hover:bg-gray-50"
                    >
                      <User className="h-8 w-8 mb-2 text-primary" />
                      <span className="font-medium">એક વ્યક્તિ</span>
                      <span className="text-xs text-gray-500 text-center mt-1">ફોટો જમણી બાજુ, માહિતી ડાબી બાજુ</span>
                    </Label>
                  </div>
                  <div className="relative">
                    <RadioGroupItem value="family" id="family" className="peer sr-only" />
                    <Label
                      htmlFor="family"
                      className="flex flex-col items-center justify-center p-4 border-2 rounded-lg cursor-pointer transition-all peer-checked:border-primary peer-checked:bg-primary/5 hover:bg-gray-50"
                    >
                      <Users className="h-8 w-8 mb-2 text-primary" />
                      <span className="font-medium">ફેમિલી ફોટો</span>
                      <span className="text-xs text-gray-500 text-center mt-1">ફુલ ફોટો, માહિતી નીચે</span>
                    </Label>
                  </div>
                </RadioGroup>
              </CardContent>
            </Card>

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
                            ? `linear-gradient(135deg, ${config.previewGradient[0]}20, ${config.previewGradient[2]}20)` 
                            : undefined
                        }}
                      >
                        <div 
                          className="w-full h-12 rounded-md mb-2"
                          style={{
                            background: `linear-gradient(135deg, ${config.previewGradient.join(", ")})`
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
