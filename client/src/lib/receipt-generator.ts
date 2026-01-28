import { jsPDF } from "jspdf";
import logoUrl from "../assets/logo.jpg";

export interface ReceiptData {
  receiptNumber: string;
  date: string;
  donorName: string;
  address: string;
  mobileNumber: string;
  amount: string;
  donationType: string;
  checkDraftNumber?: string;
  bankName?: string;
}

const donationTypeLabels: Record<string, string> = {
  "seva-nidhi": "સેવા નિધી",
  "jaherat": "જાહેરાત",
  "member-fee": "સભ્ય ફી",
  "donation": "ડોનેશન",
  "scholarship": "સ્કોલરશીપ",
  "check": "ચેક",
  "draft": "ડ્રાફ્ટ",
};

export const numberToGujaratiWords = (num: number): string => {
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

export const formatDate = (dateStr: string): string => {
  const date = new Date(dateStr);
  const day = date.getDate().toString().padStart(2, '0');
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
};

const loadLogo = (): Promise<HTMLImageElement> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = logoUrl;
  });
};

export const drawReceiptCanvas = (canvas: HTMLCanvasElement, data: ReceiptData, logoImg?: HTMLImageElement): void => {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const width = 1050;
  const height = 550;
  canvas.width = width;
  canvas.height = height;

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);

  if (logoImg) {
    ctx.globalAlpha = 0.08;
    const logoSize = 300;
    ctx.drawImage(logoImg, (width - logoSize) / 2, (height - logoSize) / 2 + 50, logoSize, logoSize);
    ctx.globalAlpha = 1.0;
  }

  const gradient1 = ctx.createLinearGradient(0, 0, width, 110);
  gradient1.addColorStop(0, '#1e40af');
  gradient1.addColorStop(0.5, '#3b82f6');
  gradient1.addColorStop(1, '#1e40af');
  ctx.fillStyle = gradient1;
  ctx.fillRect(0, 0, width, 110);

  if (logoImg) {
    const logoSize = 70;
    ctx.save();
    ctx.beginPath();
    ctx.arc(50, 55, logoSize / 2, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(logoImg, 50 - logoSize / 2, 55 - logoSize / 2, logoSize, logoSize);
    ctx.restore();
    
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(50, 55, logoSize / 2, 0, Math.PI * 2);
    ctx.stroke();
  }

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
  ctx.font = '13px Arial, sans-serif';
  ctx.fillText('📧 bharuchprajapatisamaj@gmail.com     🌐 bharuchprajapatisamaj.com     📘 Bharuch District Prajapati Samaj', width / 2, 135);

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 150, width, 380);

  ctx.fillStyle = '#3b82f6';
  ctx.beginPath();
  ctx.roundRect(30, 165, 180, 40, 8);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px "Noto Sans Gujarati", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('પાવતી નંબર : E-' + (data.receiptNumber || '___'), 120, 192);

  ctx.fillStyle = '#3b82f6';
  ctx.font = 'bold 36px "Noto Sans Gujarati", sans-serif';
  ctx.fillText('નાણાં પાવતી', width / 2, 195);

  ctx.fillStyle = '#374151';
  ctx.font = '20px "Noto Sans Gujarati", sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('તારીખ : ' + (data.date ? formatDate(data.date) : '__/__/____'), width - 40, 190);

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
  ctx.fillText(data.donorName || '', 120, 248);

  ctx.fillStyle = '#374151';
  ctx.font = '22px "Noto Sans Gujarati", sans-serif';
  ctx.fillText('રેહેઠાણ', 40, 295);
  
  ctx.beginPath();
  ctx.moveTo(120, 297);
  ctx.lineTo(620, 297);
  ctx.stroke();
  
  ctx.fillStyle = '#000000';
  ctx.font = 'bold 22px "Noto Sans Gujarati", sans-serif';
  ctx.fillText(data.address || '', 130, 293);

  ctx.fillStyle = '#374151';
  ctx.font = '22px "Noto Sans Gujarati", sans-serif';
  ctx.fillText('મો. નં.', 650, 295);
  
  ctx.beginPath();
  ctx.moveTo(720, 297);
  ctx.lineTo(width - 40, 297);
  ctx.stroke();
  
  ctx.fillStyle = '#000000';
  ctx.font = 'bold 22px "Noto Sans Gujarati", sans-serif';
  ctx.fillText(data.mobileNumber || '', 730, 293);

  ctx.fillStyle = '#374151';
  ctx.font = '22px "Noto Sans Gujarati", sans-serif';
  ctx.fillText('આપના તરફથી અંકે રૂપિયા', 40, 340);
  
  ctx.beginPath();
  ctx.moveTo(260, 342);
  ctx.lineTo(width - 40, 342);
  ctx.stroke();

  if (data.amount) {
    ctx.fillStyle = '#000000';
    ctx.font = 'bold 22px "Noto Sans Gujarati", sans-serif';
    ctx.fillText('₹ ' + data.amount + '/- ', 270, 338);
  }

  const donationLabel = donationTypeLabels[data.donationType] || 'ડોનેશન';
  ctx.fillStyle = '#000000';
  ctx.font = 'bold 20px "Noto Sans Gujarati", sans-serif';
  const amountEndX = data.amount ? 270 + ctx.measureText('₹ ' + data.amount + '/- ').width + 10 : 280;
  ctx.fillText('(' + donationLabel + ')', amountEndX, 338);

  if (data.checkDraftNumber) {
    ctx.fillText('ચેક/ડ્રાફ્ટ નં. ' + data.checkDraftNumber, 650, 338);
  }

  ctx.fillStyle = '#374151';
  ctx.font = '20px "Noto Sans Gujarati", sans-serif';
  ctx.fillText('બેંકનું નામ', 40, 385);
  
  ctx.beginPath();
  ctx.moveTo(135, 387);
  ctx.lineTo(350, 387);
  ctx.stroke();
  
  if (data.bankName) {
    ctx.fillStyle = '#000000';
    ctx.font = 'bold 20px "Noto Sans Gujarati", sans-serif';
    ctx.fillText(data.bankName, 145, 383);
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
  ctx.fillText(formatDate(data.date), 405, 383);

  ctx.fillStyle = '#374151';
  ctx.font = '20px "Noto Sans Gujarati", sans-serif';
  ctx.fillText('એ મળેલ છે. હૃદયપૂર્વક આભાર.', 540, 385);

  ctx.fillStyle = '#e2e8f0';
  ctx.beginPath();
  ctx.roundRect(30, 420, 320, 115, 8);
  ctx.fill();
  
  ctx.fillStyle = '#374151';
  ctx.font = '14px "Noto Sans Gujarati", Arial, sans-serif';
  ctx.fillText('PAN Card No. : AAETP4332J', 45, 442);
  ctx.fillText('Account No. : 39510269849', 45, 462);
  ctx.fillText('IFSC Code : SBIN0015238', 45, 482);
  ctx.fillText('80G : AAETP4332J/E20211 (UP TO 31-03-2027)', 45, 504);
  ctx.fillText('12A : AAETP4332J/E20213 (UP TO 31-03-2027)', 45, 526);

  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#3b82f6';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(340, 430, 200, 75, 8);
  ctx.fill();
  ctx.stroke();
  
  ctx.fillStyle = '#3b82f6';
  ctx.font = 'bold 28px Arial, sans-serif';
  ctx.fillText('₹', 360, 475);
  
  ctx.fillStyle = '#000000';
  ctx.font = 'bold 36px "Noto Sans Gujarati", Arial, sans-serif';
  ctx.fillText((data.amount || '____') + '/-', 395, 480);

  ctx.fillStyle = '#64748b';
  ctx.font = '16px "Noto Sans Gujarati", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('નાણાં લેનારની સહી', 800, 455);
  
  ctx.font = '14px "Noto Sans Gujarati", sans-serif';
  ctx.fillText('પ્રજાપતિ સમાજ એજ્યુકેશન એન્ડ ચેરીટેબલ ટ્રસ્ટ, ભરૂચ.', 800, 495);

  if (data.amount) {
    const amountInWords = numberToGujaratiWords(parseInt(data.amount) || 0);
    ctx.fillStyle = '#64748b';
    ctx.font = '18px "Noto Sans Gujarati", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('રકમ અક્ષરમાં: ' + amountInWords, width / 2, 408);
  }

  ctx.strokeStyle = '#3b82f6';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, width - 4, height - 4);
};

export const generateReceiptPDF = async (data: ReceiptData): Promise<Blob> => {
  let logoImg: HTMLImageElement | undefined;
  try {
    logoImg = await loadLogo();
  } catch (e) {
    console.warn('Logo failed to load:', e);
  }
  
  const canvas = document.createElement('canvas');
  drawReceiptCanvas(canvas, data, logoImg);
  
  const imgData = canvas.toDataURL('image/png', 1.0);
  
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: [210, 106]
  });

  doc.addImage(imgData, 'PNG', 0, 0, 210, 106);
  
  return doc.output('blob');
};

export const downloadReceiptPDF = async (data: ReceiptData): Promise<void> => {
  let logoImg: HTMLImageElement | undefined;
  try {
    logoImg = await loadLogo();
  } catch (e) {
    console.warn('Logo failed to load:', e);
  }
  
  const canvas = document.createElement('canvas');
  drawReceiptCanvas(canvas, data, logoImg);
  
  const imgData = canvas.toDataURL('image/png', 1.0);
  
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: [210, 106]
  });

  doc.addImage(imgData, 'PNG', 0, 0, 210, 106);
  
  const fileName = `receipt_${data.receiptNumber}_${data.donorName.replace(/\s+/g, '_')}.pdf`;
  doc.save(fileName);
};

export const downloadReceiptImage = async (data: ReceiptData): Promise<void> => {
  let logoImg: HTMLImageElement | undefined;
  try {
    logoImg = await loadLogo();
  } catch (e) {
    console.warn('Logo failed to load:', e);
  }
  
  const canvas = document.createElement('canvas');
  drawReceiptCanvas(canvas, data, logoImg);
  
  const link = document.createElement('a');
  link.download = `receipt_${data.receiptNumber}_${data.donorName.replace(/\s+/g, '_')}.png`;
  link.href = canvas.toDataURL('image/png', 1.0);
  link.click();
};

export const shareReceiptPDF = async (data: ReceiptData): Promise<boolean> => {
  try {
    const blob = await generateReceiptPDF(data);
    const file = new File([blob], `receipt_${data.receiptNumber}.pdf`, { type: 'application/pdf' });
    
    if (navigator.share && navigator.canShare({ files: [file] })) {
      await navigator.share({
        files: [file],
        title: `પાવતી નંબર ${data.receiptNumber}`,
        text: `${data.donorName} - ₹${data.amount}`,
      });
      return true;
    }
    return false;
  } catch (error) {
    console.error('Share failed:', error);
    return false;
  }
};
