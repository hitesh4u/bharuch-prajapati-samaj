import { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Download, Upload, Image, RefreshCw, Trash2, Palette } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

type TemplateStyle = "royal-blue" | "golden-sunset" | "elegant-purple" | "festive-orange";

interface TemplateConfig {
  name: string;
  gradient: string[];
  accentColor: string;
  ribbonColors: string[];
  textGlow: string;
  bottomColors: string[];
}

const templates: Record<TemplateStyle, TemplateConfig> = {
  "royal-blue": {
    name: "રોયલ બ્લૂ",
    gradient: ["#0a1628", "#1e3a5f", "#2d5a87", "#4a8ab8", "#7db8d9"],
    accentColor: "#ffd700",
    ribbonColors: ["#c9302c", "#e74c3c", "#c9302c"],
    textGlow: "rgba(255, 215, 0, 0.6)",
    bottomColors: ["rgba(139, 69, 19, 0.95)", "rgba(180, 100, 50, 1)", "rgba(139, 69, 19, 1)"],
  },
  "golden-sunset": {
    name: "ગોલ્ડન સનસેટ",
    gradient: ["#1a0a00", "#4a1a00", "#8b4513", "#cd853f", "#ffd700"],
    accentColor: "#ffffff",
    ribbonColors: ["#8b0000", "#b22222", "#8b0000"],
    textGlow: "rgba(255, 255, 255, 0.8)",
    bottomColors: ["rgba(0, 51, 102, 0.95)", "rgba(0, 76, 153, 1)", "rgba(0, 51, 102, 1)"],
  },
  "elegant-purple": {
    name: "એલિગન્ટ પર્પલ",
    gradient: ["#1a0a2e", "#2d1b4e", "#4a2c7a", "#6b3fa0", "#9b59b6"],
    accentColor: "#f1c40f",
    ribbonColors: ["#c0392b", "#e74c3c", "#c0392b"],
    textGlow: "rgba(241, 196, 15, 0.7)",
    bottomColors: ["rgba(44, 62, 80, 0.95)", "rgba(52, 73, 94, 1)", "rgba(44, 62, 80, 1)"],
  },
  "festive-orange": {
    name: "ફેસ્ટિવ ઓરેન્જ",
    gradient: ["#1a0500", "#4a1500", "#8b2500", "#d35400", "#e67e22"],
    accentColor: "#ecf0f1",
    ribbonColors: ["#16a085", "#1abc9c", "#16a085"],
    textGlow: "rgba(236, 240, 241, 0.8)",
    bottomColors: ["rgba(22, 160, 133, 0.95)", "rgba(26, 188, 156, 1)", "rgba(22, 160, 133, 1)"],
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
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateStyle>("royal-blue");
  const fileInputRef = useRef<HTMLInputElement>(null);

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
      const reader = new FileReader();
      reader.onload = (event) => {
        setDonorPhoto(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const clearPhoto = () => {
    setDonorPhoto(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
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

    ctx.fillStyle = "rgba(255, 255, 255, 0.02)";
    for (let i = 0; i < 80; i++) {
      const x = Math.random() * width;
      const y = Math.random() * height;
      const size = Math.random() * 4 + 1;
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let i = 0; i < 3; i++) {
      ctx.strokeStyle = `rgba(255, 255, 255, ${0.03 - i * 0.01})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(width / 2, height / 2, 300 + i * 100, 0, Math.PI * 2);
      ctx.stroke();
    }

    const shimmer = ctx.createLinearGradient(0, 0, width, 0);
    shimmer.addColorStop(0, "rgba(255, 255, 255, 0)");
    shimmer.addColorStop(0.5, "rgba(255, 255, 255, 0.05)");
    shimmer.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = shimmer;
    ctx.fillRect(0, 0, width, height);

    ctx.font = "bold 44px 'Noto Sans Gujarati', sans-serif";
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.shadowColor = "rgba(0, 0, 0, 0.5)";
    ctx.shadowBlur = 8;
    ctx.shadowOffsetX = 3;
    ctx.shadowOffsetY = 3;
    ctx.fillText("પ્રજાપતિ સમાજ એજ્યુકેશન એન્ડ ચેરીટેબલ ટ્રસ્ટ, ભરૂચ", width / 2, 55);
    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;

    const ribbonGradient = ctx.createLinearGradient(100, 80, width - 100, 140);
    template.ribbonColors.forEach((color, index) => {
      ribbonGradient.addColorStop(index / (template.ribbonColors.length - 1), color);
    });
    ctx.fillStyle = ribbonGradient;
    
    ctx.beginPath();
    ctx.moveTo(100, 90);
    ctx.lineTo(width - 100, 90);
    ctx.lineTo(width - 80, 115);
    ctx.lineTo(width - 100, 140);
    ctx.lineTo(100, 140);
    ctx.lineTo(120, 115);
    ctx.closePath();
    ctx.fill();

    ctx.shadowColor = "rgba(0, 0, 0, 0.3)";
    ctx.shadowBlur = 4;
    ctx.font = "bold 26px 'Noto Sans Gujarati', sans-serif";
    ctx.fillStyle = "#ffffff";
    ctx.fillText("દાનની નિષ્ઠા – સમાજ માટે સેવા", width / 2, 125);
    ctx.shadowBlur = 0;

    ctx.font = "bold 68px 'Noto Sans Gujarati', sans-serif";
    ctx.fillStyle = template.accentColor;
    ctx.shadowColor = template.textGlow;
    ctx.shadowBlur = 20;
    ctx.fillText("અભિનંદન", width / 2, 210);
    ctx.shadowBlur = 10;
    ctx.fillText("અભિનંદન", width / 2, 210);
    ctx.shadowBlur = 0;

    drawTrophy(ctx, 60, 140, 100, template.accentColor);

    ctx.font = "bold 32px 'Noto Sans Gujarati', sans-serif";
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.fillText("દાન રકમ :", width / 2, 275);

    ctx.font = "bold 60px 'Noto Sans Gujarati', sans-serif";
    ctx.fillStyle = template.accentColor;
    ctx.shadowColor = template.textGlow;
    ctx.shadowBlur = 15;
    const displayAmount = amount ? `₹ ${formatIndianNumber(amount)}` : "₹ {{AMOUNT}}";
    ctx.fillText(displayAmount, width / 2, 340);
    ctx.shadowBlur = 0;

    const photoSize = 520;
    const photoX = (width - photoSize) / 2;
    const photoY = 360;

    const photoGlow = ctx.createRadialGradient(
      width / 2, photoY + photoSize / 2, photoSize / 2 - 20,
      width / 2, photoY + photoSize / 2, photoSize / 2 + 40
    );
    photoGlow.addColorStop(0, "rgba(255, 215, 0, 0.3)");
    photoGlow.addColorStop(0.5, "rgba(255, 215, 0, 0.1)");
    photoGlow.addColorStop(1, "rgba(255, 215, 0, 0)");
    ctx.fillStyle = photoGlow;
    ctx.beginPath();
    ctx.arc(width / 2, photoY + photoSize / 2, photoSize / 2 + 40, 0, Math.PI * 2);
    ctx.fill();

    if (donorPhoto) {
      try {
        const img = new window.Image();
        img.crossOrigin = "anonymous";
        await new Promise<void>((resolve, reject) => {
          img.onload = () => resolve();
          img.onerror = () => reject();
          img.src = donorPhoto;
        });

        ctx.save();
        
        ctx.shadowColor = "rgba(0, 0, 0, 0.5)";
        ctx.shadowBlur = 25;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 10;

        ctx.beginPath();
        ctx.arc(photoX + photoSize / 2, photoY + photoSize / 2, photoSize / 2, 0, Math.PI * 2);
        ctx.closePath();
        ctx.clip();

        const scale = Math.max(photoSize / img.width, photoSize / img.height);
        const scaledWidth = img.width * scale;
        const scaledHeight = img.height * scale;
        const offsetX = photoX + (photoSize - scaledWidth) / 2;
        const offsetY = photoY + (photoSize - scaledHeight) / 2;

        ctx.drawImage(img, offsetX, offsetY, scaledWidth, scaledHeight);
        ctx.restore();

        for (let i = 3; i >= 0; i--) {
          const borderGradient = ctx.createLinearGradient(photoX, photoY, photoX + photoSize, photoY + photoSize);
          borderGradient.addColorStop(0, template.accentColor);
          borderGradient.addColorStop(0.25, "#ffffff");
          borderGradient.addColorStop(0.5, template.accentColor);
          borderGradient.addColorStop(0.75, "#ffffff");
          borderGradient.addColorStop(1, template.accentColor);
          
          ctx.strokeStyle = i === 0 ? borderGradient : `rgba(255, 215, 0, ${0.3 - i * 0.08})`;
          ctx.lineWidth = i === 0 ? 8 : 2;
          ctx.beginPath();
          ctx.arc(photoX + photoSize / 2, photoY + photoSize / 2, photoSize / 2 + 4 + i * 8, 0, Math.PI * 2);
          ctx.stroke();
        }
      } catch (error) {
        console.error("Error loading donor photo:", error);
      }
    } else {
      ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
      ctx.beginPath();
      ctx.arc(width / 2, photoY + photoSize / 2, photoSize / 2, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.strokeStyle = template.accentColor;
      ctx.lineWidth = 4;
      ctx.setLineDash([15, 10]);
      ctx.stroke();
      ctx.setLineDash([]);
      
      ctx.font = "28px 'Noto Sans Gujarati', sans-serif";
      ctx.fillStyle = "rgba(255, 255, 255, 0.6)";
      ctx.fillText("દાતાનો ફોટો અપલોડ કરો", width / 2, photoY + photoSize / 2 + 10);
    }

    const bottomGradient = ctx.createLinearGradient(0, height - 180, 0, height);
    template.bottomColors.forEach((color, index) => {
      bottomGradient.addColorStop(index / (template.bottomColors.length - 1), color);
    });
    ctx.fillStyle = bottomGradient;
    ctx.fillRect(0, height - 180, width, 180);

    ctx.strokeStyle = template.accentColor;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(50, height - 180);
    ctx.lineTo(width - 50, height - 180);
    ctx.stroke();

    ctx.font = "bold 48px 'Noto Sans Gujarati', sans-serif";
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.shadowColor = "rgba(0, 0, 0, 0.4)";
    ctx.shadowBlur = 6;
    const displayName = donorName || "{{DONOR_NAME}}";
    ctx.fillText(displayName, width / 2, height - 110);
    ctx.shadowBlur = 0;

    ctx.font = "28px 'Noto Sans Gujarati', sans-serif";
    ctx.fillStyle = template.accentColor;
    const displayLocation = location ? `— ${location} —` : "— {{LOCATION}} —";
    ctx.fillText(displayLocation, width / 2, height - 65);

    ctx.font = "22px 'Noto Sans Gujarati', sans-serif";
    ctx.fillStyle = "#ffffff";
    ctx.fillText("સમાજના વિકાસ માટે આપના મૂલ્યવાન દાન બદલ દિલથી આભાર", width / 2, height - 25);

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
  }, [donorName, amount, location, donorPhoto, selectedTemplate]);

  const clearAll = () => {
    setDonorName("");
    setAmount("");
    setLocation("");
    setDonorPhoto(null);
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
                  <Label>દાતાનો ફોટો (મોટો દેખાશે)</Label>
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
                  {donorPhoto && (
                    <div className="mt-2">
                      <img
                        src={donorPhoto}
                        alt="Donor preview"
                        className="w-28 h-28 object-cover rounded-full border-4 border-amber-500 shadow-lg"
                      />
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
