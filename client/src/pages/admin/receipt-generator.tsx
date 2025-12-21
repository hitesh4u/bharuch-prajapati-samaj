import { useState, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Download, FileText, Loader2, Image } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { jsPDF } from "jspdf";

const numberToGujaratiWords = (num: number): string => {
  const gujaratiNumbers: Record<number, string> = {
    0: 'શૂન્ય', 1: 'એક', 2: 'બે', 3: 'ત્રણ', 4: 'ચાર', 5: 'પાંચ', 
    6: 'છ', 7: 'સાત', 8: 'આઠ', 9: 'નવ', 10: 'દસ',
    11: 'અગિયાર', 12: 'બાર', 13: 'તેર', 14: 'ચૌદ', 15: 'પંદર',
    16: 'સોળ', 17: 'સત્તર', 18: 'અઢાર', 19: 'ઓગણીસ', 20: 'વીસ',
    21: 'એકવીસ', 22: 'બાવીસ', 23: 'તેવીસ', 24: 'ચોવીસ', 25: 'પચ્ચીસ',
    26: 'છવ્વીસ', 27: 'સત્તાવીસ', 28: 'અઠ્ઠાવીસ', 29: 'ઓગણત્રીસ', 30: 'ત્રીસ',
    31: 'એકત્રીસ', 32: 'બત્રીસ', 33: 'તેત્રીસ', 34: 'ચોત્રીસ', 35: 'પાંત્રીસ',
    36: 'છત્રીસ', 37: 'સાડત્રીસ', 38: 'આડત્રીસ', 39: 'ઓગણચાલીસ', 40: 'ચાલીસ',
    41: 'એકતાલીસ', 42: 'બેતાલીસ', 43: 'તેતાલીસ', 44: 'ચુંમાલીસ', 45: 'પિસ્તાલીસ',
    46: 'છેતાલીસ', 47: 'સુડતાલીસ', 48: 'અડતાલીસ', 49: 'ઓગણપચાસ', 50: 'પચાસ',
    51: 'એકાવન', 52: 'બાવન', 53: 'ત્રેપન', 54: 'ચોપન', 55: 'પંચાવન',
    56: 'છપ્પન', 57: 'સત્તાવન', 58: 'અઠ્ઠાવન', 59: 'ઓગણસાઠ', 60: 'સાઠ',
    61: 'એકસઠ', 62: 'બાસઠ', 63: 'ત્રેસઠ', 64: 'ચોસઠ', 65: 'પાંસઠ',
    66: 'છાસઠ', 67: 'સડસઠ', 68: 'અડસઠ', 69: 'અગણોસિત્તેર', 70: 'સિત્તેર',
    71: 'એકોતેર', 72: 'બોતેર', 73: 'તોતેર', 74: 'ચુમોતેર', 75: 'પંચોતેર',
    76: 'છોતેર', 77: 'સિત્યોતેર', 78: 'ઇઠ્યોતેર', 79: 'ઓગણાએંસી', 80: 'એંસી',
    81: 'એક્યાસી', 82: 'બ્યાસી', 83: 'ત્યાસી', 84: 'ચોર્યાસી', 85: 'પંચાસી',
    86: 'છ્યાસી', 87: 'સત્યાસી', 88: 'અઠ્ઠયાસી', 89: 'નેવ્યાસી', 90: 'નેવું',
    91: 'એકાણું', 92: 'બાણું', 93: 'ત્રાણું', 94: 'ચોરાણું', 95: 'પંચાણું',
    96: 'છન્નું', 97: 'સત્તાણું', 98: 'અઠ્ઠાણું', 99: 'નવ્વાણું', 100: 'સો'
  };

  if (num === 0) return 'શૂન્ય રૂપિયા';
  if (num < 0) return 'માઇનસ ' + numberToGujaratiWords(-num);
  
  let words = '';
  
  if (num >= 10000000) {
    words += numberToGujaratiWords(Math.floor(num / 10000000)).replace(' રૂપિયા', '') + ' કરોડ ';
    num %= 10000000;
  }
  
  if (num >= 100000) {
    words += numberToGujaratiWords(Math.floor(num / 100000)).replace(' રૂપિયા', '') + ' લાખ ';
    num %= 100000;
  }
  
  if (num >= 1000) {
    words += numberToGujaratiWords(Math.floor(num / 1000)).replace(' રૂપિયા', '') + ' હજાર ';
    num %= 1000;
  }
  
  if (num >= 100) {
    const hundreds = Math.floor(num / 100);
    if (hundreds === 1) {
      words += 'એક સો ';
    } else {
      words += gujaratiNumbers[hundreds] + ' સો ';
    }
    num %= 100;
  }
  
  if (num > 0 && num <= 100) {
    words += gujaratiNumbers[num];
  }
  
  return words.trim() + ' રૂપિયા';
};

export default function ReceiptGenerator() {
  const { toast } = useToast();
  const [isGenerating, setIsGenerating] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  const [formData, setFormData] = useState({
    receiptNumber: "",
    date: new Date().toISOString().split('T')[0],
    donorName: "",
    address: "",
    mobileNumber: "",
    amount: "",
    donationType: "donation",
    checkDraftNumber: "",
    bankName: "",
  });

  const donationTypes = [
    { value: "seva-nidhi", label: "સેવા નિધી" },
    { value: "jaherat", label: "જાહેરાત" },
    { value: "member-fee", label: "સભ્ય ફી" },
    { value: "donation", label: "ડોનેશન" },
    { value: "scholarship", label: "સ્કોલરશીપ" },
    { value: "check", label: "ચેક" },
    { value: "draft", label: "ડ્રાફ્ટ" },
  ];

  const formatDate = (dateStr: string): string => {
    const date = new Date(dateStr);
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  const drawReceipt = (canvas: HTMLCanvasElement) => {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = 1050;
    const height = 500;
    canvas.width = width;
    canvas.height = height;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);

    const gradient1 = ctx.createLinearGradient(0, 0, width, 110);
    gradient1.addColorStop(0, '#1e40af');
    gradient1.addColorStop(0.5, '#3b82f6');
    gradient1.addColorStop(1, '#1e40af');
    ctx.fillStyle = gradient1;
    ctx.fillRect(0, 0, width, 110);

    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.font = '18px "Noto Sans Gujarati", sans-serif';
    ctx.fillText('॥ શ્રી ગણેશાય નમઃ ॥', width / 2, 30);

    ctx.font = 'bold 32px "Noto Sans Gujarati", sans-serif';
    ctx.fillText('પ્રજાપતિ સમાજ એજ્યુકેશન એન્ડ ચેરીટેબલ ટ્રસ્ટ, ભરૂચ', width / 2, 65);

    ctx.font = '16px "Noto Sans Gujarati", sans-serif';
    ctx.fillText('કાર્યાલય સરનામું : એ-૫૧, શ્રીનાથ બંગલો, જુના તવરા, ભરૂચ-૩૯૨૦૧૧, ગુજરાત', width / 2, 90);

    ctx.fillStyle = '#2563eb';
    ctx.fillRect(0, 110, width, 40);
    ctx.fillStyle = '#ffffff';
    ctx.font = '14px Arial, sans-serif';
    ctx.fillText('📧 bharuchprajapatisamaj@gmail.com                    📘 Bharuch District Prajapati Samaj', width / 2, 135);

    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 150, width, 350);

    ctx.fillStyle = '#3b82f6';
    ctx.beginPath();
    ctx.roundRect(30, 165, 180, 40, 8);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px "Noto Sans Gujarati", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('પાવતી નંબર : ' + (formData.receiptNumber || '___'), 120, 192);

    ctx.fillStyle = '#3b82f6';
    ctx.font = 'bold 36px "Noto Sans Gujarati", sans-serif';
    ctx.fillText('નાણાં પાવતી', width / 2, 195);

    ctx.fillStyle = '#374151';
    ctx.font = '20px "Noto Sans Gujarati", sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('તારીખ : ' + (formData.date ? formatDate(formData.date) : '__/__/____'), width - 40, 190);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#374151';
    ctx.font = '22px "Noto Sans Gujarati", sans-serif';
    ctx.fillText('રહીશ્રી', 40, 250);
    
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(110, 252);
    ctx.lineTo(width - 40, 252);
    ctx.stroke();
    
    ctx.fillStyle = '#000000';
    ctx.font = 'bold 22px "Noto Sans Gujarati", sans-serif';
    ctx.fillText(formData.donorName || '', 120, 248);

    ctx.fillStyle = '#374151';
    ctx.font = '22px "Noto Sans Gujarati", sans-serif';
    ctx.fillText('રેહેઠાણ', 40, 295);
    
    ctx.beginPath();
    ctx.moveTo(120, 297);
    ctx.lineTo(620, 297);
    ctx.stroke();
    
    ctx.fillStyle = '#000000';
    ctx.font = 'bold 22px "Noto Sans Gujarati", sans-serif';
    ctx.fillText(formData.address || '', 130, 293);

    ctx.fillStyle = '#374151';
    ctx.font = '22px "Noto Sans Gujarati", sans-serif';
    ctx.fillText('મો. નં.', 650, 295);
    
    ctx.beginPath();
    ctx.moveTo(720, 297);
    ctx.lineTo(width - 40, 297);
    ctx.stroke();
    
    ctx.fillStyle = '#000000';
    ctx.font = 'bold 22px "Noto Sans Gujarati", sans-serif';
    ctx.fillText(formData.mobileNumber || '', 730, 293);

    ctx.fillStyle = '#374151';
    ctx.font = '22px "Noto Sans Gujarati", sans-serif';
    ctx.fillText('આપના તરફથી અંકે રૂપિયા', 40, 340);
    
    ctx.beginPath();
    ctx.moveTo(260, 342);
    ctx.lineTo(width - 40, 342);
    ctx.stroke();

    if (formData.amount) {
      ctx.fillStyle = '#000000';
      ctx.font = 'bold 22px "Noto Sans Gujarati", sans-serif';
      ctx.fillText('₹ ' + formData.amount + '/- ', 270, 338);
    }

    const selectedType = donationTypes.find(t => t.value === formData.donationType);
    const donationLabel = selectedType ? selectedType.label : 'ડોનેશન';
    ctx.fillStyle = '#000000';
    ctx.font = 'bold 20px "Noto Sans Gujarati", sans-serif';
    const amountEndX = formData.amount ? 270 + ctx.measureText('₹ ' + formData.amount + '/- ').width + 10 : 280;
    ctx.fillText('(' + donationLabel + ')', amountEndX, 338);

    if (formData.checkDraftNumber) {
      ctx.fillText('ચેક/ડ્રાફ્ટ નં. ' + formData.checkDraftNumber, 650, 338);
    }

    ctx.fillStyle = '#374151';
    ctx.font = '20px "Noto Sans Gujarati", sans-serif';
    ctx.fillText('બેંકનું નામ', 40, 385);
    
    ctx.beginPath();
    ctx.moveTo(135, 387);
    ctx.lineTo(350, 387);
    ctx.stroke();
    
    if (formData.bankName) {
      ctx.fillStyle = '#000000';
      ctx.font = 'bold 20px "Noto Sans Gujarati", sans-serif';
      ctx.fillText(formData.bankName, 145, 383);
    }

    ctx.fillStyle = '#374151';
    ctx.font = '20px "Noto Sans Gujarati", sans-serif';
    ctx.fillText('તા.', 370, 385);
    
    ctx.beginPath();
    ctx.moveTo(395, 387);
    ctx.lineTo(520, 387);
    ctx.stroke();
    
    ctx.fillStyle = '#000000';
    ctx.font = 'bold 20px "Noto Sans Gujarati", sans-serif';
    ctx.fillText(formatDate(formData.date), 405, 383);

    ctx.fillStyle = '#374151';
    ctx.font = '20px "Noto Sans Gujarati", sans-serif';
    ctx.fillText('એ મળેલ છે. હૃદયપૂર્વક આભાર.', 540, 385);

    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.roundRect(30, 410, 250, 75, 8);
    ctx.fill();
    
    ctx.fillStyle = '#374151';
    ctx.font = '16px "Noto Sans Gujarati", Arial, sans-serif';
    ctx.fillText('PAN Card No. : AAETP4332J', 45, 435);
    ctx.fillText('Account No. : 39510269849', 45, 458);
    ctx.fillText('IFSC Code : SBIN0015238', 45, 481);

    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(340, 410, 200, 75, 8);
    ctx.fill();
    ctx.stroke();
    
    ctx.fillStyle = '#3b82f6';
    ctx.font = 'bold 28px Arial, sans-serif';
    ctx.fillText('₹', 360, 458);
    
    ctx.fillStyle = '#000000';
    ctx.font = 'bold 36px "Noto Sans Gujarati", Arial, sans-serif';
    ctx.fillText((formData.amount || '____') + '/-', 395, 460);

    ctx.fillStyle = '#64748b';
    ctx.font = '16px "Noto Sans Gujarati", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('નાણાં લેનારની સહી', 800, 435);
    
    ctx.font = '14px "Noto Sans Gujarati", sans-serif';
    ctx.fillText('પ્રજાપતિ સમાજ એજ્યુકેશન એન્ડ ચેરીટેબલ ટ્રસ્ટ, ભરૂચ.', 800, 475);

    if (formData.amount) {
      const amountInWords = numberToGujaratiWords(parseInt(formData.amount) || 0);
      ctx.fillStyle = '#64748b';
      ctx.font = '18px "Noto Sans Gujarati", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('રકમ અક્ષરમાં: ' + amountInWords, width / 2, 395);
    }

    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, width - 4, height - 4);
  };

  const generatePDF = async () => {
    if (!formData.receiptNumber || !formData.donorName || !formData.amount) {
      toast({
        title: "માહિતી ખૂટે છે",
        description: "કૃપા કરીને પાવતી નંબર, નામ અને રકમ ભરો",
        variant: "destructive"
      });
      return;
    }

    setIsGenerating(true);

    try {
      const canvas = document.createElement('canvas');
      drawReceipt(canvas);
      
      const imgData = canvas.toDataURL('image/png', 1.0);
      
      const doc = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: [210, 100]
      });

      doc.addImage(imgData, 'PNG', 0, 0, 210, 100);

      doc.save(`receipt_${formData.receiptNumber}_${formData.donorName.replace(/\s+/g, '_')}.pdf`);

      toast({
        title: "PDF બન્યું!",
        description: `પાવતી નંબર ${formData.receiptNumber} ની PDF ફાઈલ ડાઉનલોડ થઈ`,
      });
    } catch (error) {
      console.error("PDF generation error:", error);
      toast({
        title: "ભૂલ થઈ",
        description: "PDF બનાવવામાં સમસ્યા આવી. ફરી પ્રયત્ન કરો.",
        variant: "destructive"
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const downloadImage = () => {
    if (!formData.receiptNumber || !formData.donorName || !formData.amount) {
      toast({
        title: "માહિતી ખૂટે છે",
        description: "કૃપા કરીને પાવતી નંબર, નામ અને રકમ ભરો",
        variant: "destructive"
      });
      return;
    }

    const canvas = document.createElement('canvas');
    drawReceipt(canvas);
    
    const link = document.createElement('a');
    link.download = `receipt_${formData.receiptNumber}_${formData.donorName.replace(/\s+/g, '_')}.png`;
    link.href = canvas.toDataURL('image/png', 1.0);
    link.click();

    toast({
      title: "ઈમેજ ડાઉનલોડ થઈ!",
      description: `પાવતી નંબર ${formData.receiptNumber} ની ઈમેજ ડાઉનલોડ થઈ`,
    });
  };

  return (
    <div className="container mx-auto py-8 px-4">
      <Card className="max-w-4xl mx-auto">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl flex items-center justify-center gap-2">
            <FileText className="h-6 w-6 text-primary" />
            દાન પાવતી જનરેટર
          </CardTitle>
          <CardDescription>
            દાતાની માહિતી ભરો અને PDF/ઈમેજ પાવતી બનાવો
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="receiptNumber">પાવતી નંબર *</Label>
              <Input
                id="receiptNumber"
                type="text"
                placeholder="દા.ત. 351"
                value={formData.receiptNumber}
                onChange={(e) => setFormData(prev => ({ ...prev, receiptNumber: e.target.value }))}
                data-testid="input-receipt-number"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="date">તારીખ *</Label>
              <Input
                id="date"
                type="date"
                value={formData.date}
                onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
                data-testid="input-date"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="donorName">દાતાનું નામ (રહીશ્રી) *</Label>
            <Input
              id="donorName"
              type="text"
              placeholder="દાતાનું પૂરું નામ"
              value={formData.donorName}
              onChange={(e) => setFormData(prev => ({ ...prev, donorName: e.target.value }))}
              data-testid="input-donor-name"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="address">સરનામું (રેહેઠાણ)</Label>
              <Input
                id="address"
                type="text"
                placeholder="ગામ/શહેર, જિલ્લો"
                value={formData.address}
                onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
                data-testid="input-address"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="mobileNumber">મોબાઈલ નંબર</Label>
              <Input
                id="mobileNumber"
                type="tel"
                placeholder="મો. નં."
                value={formData.mobileNumber}
                onChange={(e) => setFormData(prev => ({ ...prev, mobileNumber: e.target.value }))}
                data-testid="input-mobile"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="amount">રકમ (₹) *</Label>
              <Input
                id="amount"
                type="number"
                placeholder="રકમ દાખલ કરો"
                value={formData.amount}
                onChange={(e) => setFormData(prev => ({ ...prev, amount: e.target.value }))}
                data-testid="input-amount"
              />
              {formData.amount && (
                <p className="text-sm text-muted-foreground">
                  અક્ષરમાં: {numberToGujaratiWords(parseInt(formData.amount) || 0)}
                </p>
              )}
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="donationType">દાનનો પ્રકાર</Label>
              <Select 
                value={formData.donationType} 
                onValueChange={(value) => setFormData(prev => ({ ...prev, donationType: value }))}
              >
                <SelectTrigger data-testid="select-donation-type">
                  <SelectValue placeholder="પ્રકાર પસંદ કરો" />
                </SelectTrigger>
                <SelectContent>
                  {donationTypes.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {(formData.donationType === "check" || formData.donationType === "draft") && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="checkDraftNumber">ચેક/ડ્રાફ્ટ નંબર</Label>
                <Input
                  id="checkDraftNumber"
                  type="text"
                  placeholder="ચેક/ડ્રાફ્ટ નંબર"
                  value={formData.checkDraftNumber}
                  onChange={(e) => setFormData(prev => ({ ...prev, checkDraftNumber: e.target.value }))}
                  data-testid="input-check-draft-number"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="bankName">બેંકનું નામ</Label>
                <Input
                  id="bankName"
                  type="text"
                  placeholder="બેંકનું નામ"
                  value={formData.bankName}
                  onChange={(e) => setFormData(prev => ({ ...prev, bankName: e.target.value }))}
                  data-testid="input-bank-name"
                />
              </div>
            </div>
          )}

          <div className="bg-slate-50 rounded-lg p-4 space-y-2">
            <h3 className="font-semibold text-slate-700">બેંક વિગતો (પાવતીમાં છાપવામાં આવશે)</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div>
                <span className="text-slate-500">PAN Card No.:</span>
                <span className="ml-2 font-medium">AAETP4332J</span>
              </div>
              <div>
                <span className="text-slate-500">Account No.:</span>
                <span className="ml-2 font-medium">39510269849</span>
              </div>
              <div>
                <span className="text-slate-500">IFSC Code:</span>
                <span className="ml-2 font-medium">SBIN0015238</span>
              </div>
            </div>
          </div>

          <div className="flex justify-center gap-4 pt-4">
            <Button 
              size="lg" 
              onClick={generatePDF}
              disabled={isGenerating}
              className="gap-2"
              data-testid="button-generate-pdf"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  PDF બની રહી છે...
                </>
              ) : (
                <>
                  <Download className="h-5 w-5" />
                  PDF ડાઉનલોડ કરો
                </>
              )}
            </Button>
            
            <Button 
              size="lg" 
              variant="outline"
              onClick={downloadImage}
              className="gap-2"
              data-testid="button-download-image"
            >
              <Image className="h-5 w-5" />
              ઈમેજ ડાઉનલોડ કરો
            </Button>
          </div>

          <div className="border rounded-lg p-4 mt-6">
            <h3 className="font-semibold mb-4 text-center text-slate-700">પાવતી પ્રીવ્યૂ</h3>
            <div className="bg-white border-2 border-blue-200 rounded-lg overflow-hidden" style={{ aspectRatio: '210/100' }}>
              <div className="bg-gradient-to-r from-blue-700 via-blue-500 to-blue-700 text-white text-center py-2">
                <p className="text-xs">॥ શ્રી ગણેશાય નમઃ ॥</p>
                <p className="text-sm font-bold">પ્રજાપતિ સમાજ એજ્યુકેશન એન્ડ ચેરીટેબલ ટ્રસ્ટ, ભરૂચ</p>
                <p className="text-xs">કાર્યાલય સરનામું : એ-૫૧, શ્રીનાથ બંગલો, જુના તવરા, ભરૂચ-૩૯૨૦૧૧</p>
              </div>
              <div className="bg-blue-600 text-white text-xs text-center py-1">
                📧 bharuchprajapatisamaj@gmail.com | 📘 Bharuch District Prajapati Samaj
              </div>
              <div className="p-3 bg-slate-50">
                <div className="flex justify-between items-center mb-3">
                  <span className="bg-blue-500 text-white px-3 py-1 rounded text-sm">
                    પાવતી નંબર : {formData.receiptNumber || "___"}
                  </span>
                  <span className="text-blue-600 font-bold text-lg">નાણાં પાવતી</span>
                  <span className="text-sm text-slate-600">
                    તારીખ : {formData.date ? formatDate(formData.date) : "__/__/____"}
                  </span>
                </div>
                <div className="space-y-2 text-sm">
                  <p>
                    <span className="text-slate-600">રહીશ્રી</span>
                    <span className="ml-2 border-b border-slate-300 inline-block min-w-[200px]">
                      {formData.donorName || "_________________"}
                    </span>
                  </p>
                  <p className="flex justify-between">
                    <span>
                      <span className="text-slate-600">રેહેઠાણ</span>
                      <span className="ml-2 border-b border-slate-300 inline-block min-w-[150px]">
                        {formData.address || "_________________"}
                      </span>
                    </span>
                    <span>
                      <span className="text-slate-600">મો. નં.</span>
                      <span className="ml-2 border-b border-slate-300 inline-block min-w-[80px]">
                        {formData.mobileNumber || "__________"}
                      </span>
                    </span>
                  </p>
                </div>
                <div className="flex justify-between items-end mt-3">
                  <div className="text-xs text-slate-500">
                    <p>PAN: AAETP4332J</p>
                    <p>A/c: 39510269849</p>
                    <p>IFSC: SBIN0015238</p>
                  </div>
                  <div className="border-2 border-blue-500 rounded px-4 py-2 bg-white">
                    <span className="text-blue-500 text-lg mr-1">₹</span>
                    <span className="text-xl font-bold">{formData.amount || "____"}/-</span>
                  </div>
                  <div className="text-xs text-center text-slate-500">
                    <p>નાણાં લેનારની સહી</p>
                    <p className="mt-2 text-[10px]">પ્રજાપતિ સમાજ ટ્રસ્ટ</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
