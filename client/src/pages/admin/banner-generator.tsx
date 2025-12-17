import { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Download, Upload, Image, RefreshCw, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function BannerGenerator() {
  const { toast } = useToast();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [donorName, setDonorName] = useState("");
  const [amount, setAmount] = useState("");
  const [location, setLocation] = useState("");
  const [donorPhoto, setDonorPhoto] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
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

    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, "#1e3a5f");
    gradient.addColorStop(0.3, "#2d5a87");
    gradient.addColorStop(0.6, "#4a8ab8");
    gradient.addColorStop(1, "#7db8d9");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = "rgba(255, 255, 255, 0.03)";
    for (let i = 0; i < 50; i++) {
      const x = Math.random() * width;
      const y = Math.random() * height;
      const size = Math.random() * 3 + 1;
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.font = "bold 42px 'Noto Sans Gujarati', sans-serif";
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.shadowColor = "rgba(0, 0, 0, 0.3)";
    ctx.shadowBlur = 4;
    ctx.shadowOffsetX = 2;
    ctx.shadowOffsetY = 2;
    ctx.fillText("પ્રજાપતિ સમાજ એજ્યુકેશન એન્ડ ચેરીટેબલ ટ્રસ્ટ, ભરૂચ", width / 2, 60);
    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;

    const ribbonGradient = ctx.createLinearGradient(150, 90, width - 150, 130);
    ribbonGradient.addColorStop(0, "#c9302c");
    ribbonGradient.addColorStop(0.5, "#d9534f");
    ribbonGradient.addColorStop(1, "#c9302c");
    ctx.fillStyle = ribbonGradient;
    
    ctx.beginPath();
    ctx.moveTo(150, 100);
    ctx.lineTo(width - 150, 100);
    ctx.lineTo(width - 130, 125);
    ctx.lineTo(width - 150, 150);
    ctx.lineTo(150, 150);
    ctx.lineTo(170, 125);
    ctx.closePath();
    ctx.fill();

    ctx.font = "bold 28px 'Noto Sans Gujarati', sans-serif";
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.fillText("દાનની નિષ્ઠા – સમાજ માટે સેવા", width / 2, 135);

    ctx.font = "bold 72px 'Noto Sans Gujarati', sans-serif";
    ctx.fillStyle = "#ffd700";
    ctx.shadowColor = "rgba(0, 0, 0, 0.4)";
    ctx.shadowBlur = 6;
    ctx.fillText("અભિનંદન", width / 2, 230);
    ctx.shadowBlur = 0;

    drawTrophy(ctx, 80, 180, 120);

    ctx.font = "bold 36px 'Noto Sans Gujarati', sans-serif";
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.fillText("દાન રકમ :", width / 2, 300);

    ctx.font = "bold 64px 'Noto Sans Gujarati', sans-serif";
    ctx.fillStyle = "#ffd700";
    ctx.shadowColor = "rgba(0, 0, 0, 0.3)";
    ctx.shadowBlur = 4;
    const displayAmount = amount ? `₹ ${formatIndianNumber(amount)}` : "₹ {{AMOUNT}}";
    ctx.fillText(displayAmount, width / 2, 370);
    ctx.shadowBlur = 0;

    if (donorPhoto) {
      try {
        const img = new window.Image();
        img.crossOrigin = "anonymous";
        await new Promise<void>((resolve, reject) => {
          img.onload = () => resolve();
          img.onerror = () => reject();
          img.src = donorPhoto;
        });

        const photoSize = 350;
        const photoX = (width - photoSize) / 2;
        const photoY = 420;

        ctx.save();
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

        ctx.strokeStyle = "#ffd700";
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(photoX + photoSize / 2, photoY + photoSize / 2, photoSize / 2 + 3, 0, Math.PI * 2);
        ctx.stroke();
      } catch (error) {
        console.error("Error loading donor photo:", error);
      }
    } else {
      ctx.fillStyle = "rgba(255, 255, 255, 0.1)";
      ctx.beginPath();
      ctx.arc(width / 2, 595, 175, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#ffd700";
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.font = "24px 'Noto Sans Gujarati', sans-serif";
      ctx.fillStyle = "rgba(255, 255, 255, 0.5)";
      ctx.fillText("દાતાનો ફોટો", width / 2, 600);
    }

    const bottomGradient = ctx.createLinearGradient(0, height - 220, 0, height);
    bottomGradient.addColorStop(0, "rgba(139, 69, 19, 0.9)");
    bottomGradient.addColorStop(0.5, "rgba(160, 82, 45, 0.95)");
    bottomGradient.addColorStop(1, "rgba(139, 69, 19, 1)");
    ctx.fillStyle = bottomGradient;
    ctx.fillRect(0, height - 220, width, 220);

    ctx.font = "bold 48px 'Noto Sans Gujarati', sans-serif";
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    const displayName = donorName || "{{DONOR_NAME}}";
    ctx.fillText(displayName, width / 2, height - 145);

    ctx.font = "28px 'Noto Sans Gujarati', sans-serif";
    ctx.fillStyle = "#ffd700";
    const displayLocation = location ? `— ${location} —` : "— {{LOCATION}} —";
    ctx.fillText(displayLocation, width / 2, height - 100);

    ctx.font = "24px 'Noto Sans Gujarati', sans-serif";
    ctx.fillStyle = "#ffffff";
    ctx.fillText("સમાજના વિકાસ માટે આપના મૂલ્યવાન દાન બદલ દિલથી આભાર", width / 2, height - 50);

    setIsGenerating(false);
  };

  const drawTrophy = (ctx: CanvasRenderingContext2D, x: number, y: number, size: number) => {
    const scale = size / 120;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    const trophyGradient = ctx.createLinearGradient(0, 0, 120, 120);
    trophyGradient.addColorStop(0, "#ffd700");
    trophyGradient.addColorStop(0.3, "#ffec8b");
    trophyGradient.addColorStop(0.5, "#ffd700");
    trophyGradient.addColorStop(0.7, "#daa520");
    trophyGradient.addColorStop(1, "#b8860b");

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

    ctx.fillStyle = "rgba(255, 255, 255, 0.4)";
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
  }, [donorName, amount, location, donorPhoto]);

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
                <Label>દાતાનો ફોટો</Label>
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
                      className="w-24 h-24 object-cover rounded-full border-2 border-amber-500"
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

          <Card>
            <CardHeader>
              <CardTitle>બેનર પ્રીવ્યૂ</CardTitle>
              <CardDescription>
                1080 x 1080 પિક્સેલ (WhatsApp, Instagram, Facebook માટે યોગ્ય)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="border rounded-lg overflow-hidden bg-gray-100">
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
