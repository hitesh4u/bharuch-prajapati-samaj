import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { activePaymentPeriod, paymentRequestPeriod, type PaymentPeriodFilter } from "@/lib/payment-request-period";
import { CreditCard, Eye, Check, Trash2, QrCode, Phone, User, Calendar, IndianRupee, FileText, MapPin, Download, Share2, FileSpreadsheet, Edit2, Save, X, FolderDown, Loader2 } from "lucide-react";
import * as XLSX from "xlsx";
import JSZip from "jszip";
import { downloadReceiptPDF, shareReceiptPDF, drawReceiptCanvas, type ReceiptData } from "@/lib/receipt-generator";
import logoUrl from "@/assets/logo.jpg";

interface PaymentRequest {
  id: number;
  name: string;
  mobileNo: string;
  location?: string;
  amount: number;
  purpose?: string;
  receiptNumber?: string;
  qrCodeGenerated: boolean;
  paymentStatus: string;
  adminNote?: string;
  createdAt: string;
  updatedAt: string;
}

const periodOptions: { value: PaymentPeriodFilter; label: string }[] = [
  { value: "2026", label: "2026 · અગાઉની વિનંતીઓ" },
  { value: "2027", label: "2027 · નવી વિનંતીઓ" },
  { value: "all", label: "બધા સમયગાળા" },
];
const indiaTime = { timeZone: "Asia/Kolkata" };

export default function PaymentRequestsAdmin() {
  const { toast } = useToast();
  const [periodFilter, setPeriodFilter] = useState<PaymentPeriodFilter>(activePaymentPeriod);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedRequest, setSelectedRequest] = useState<PaymentRequest | null>(null);
  const [viewingQR, setViewingQR] = useState<PaymentRequest | null>(null);
  const [adminNote, setAdminNote] = useState("");
  const [downloadingId, setDownloadingId] = useState<number | null>(null);
  const [editingReceiptId, setEditingReceiptId] = useState<number | null>(null);
  const [receiptNumberInput, setReceiptNumberInput] = useState<string>("");
  const [downloadingAll, setDownloadingAll] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState({ current: 0, total: 0 });

  const updateReceiptNumberMutation = useMutation({
    mutationFn: async ({ id, receiptNumber }: { id: number; receiptNumber: string }) => {
      const response = await apiRequest("PATCH", `/api/payment-requests/${id}/receipt-number`, {
        receiptNumber,
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/payment-requests"] });
      setEditingReceiptId(null);
      setReceiptNumberInput("");
      toast({
        title: "સફળતા",
        description: "પાવતી નંબર અપડેટ થયો",
      });
    },
    onError: () => {
      toast({
        title: "ભૂલ",
        description: "પાવતી નંબર અપડેટ કરવામાં નિષ્ફળ",
        variant: "destructive",
      });
    },
  });

  const handleDownloadReceipt = async (request: PaymentRequest) => {
    if (!request.receiptNumber) {
      toast({
        title: "ભૂલ",
        description: "પહેલાં પાવતી નંબર સેટ કરો",
        variant: "destructive",
      });
      return;
    }
    setDownloadingId(request.id);
    try {
      const receiptData: ReceiptData = {
        receiptNumber: request.receiptNumber,
        date: request.createdAt,
        donorName: request.name,
        address: request.location || '',
        mobileNumber: request.mobileNo,
        amount: request.amount.toString(),
        donationType: 'donation',
      };
      downloadReceiptPDF(receiptData);
      toast({
        title: "PDF ડાઉનલોડ થઈ",
        description: `${request.name} ની પાવતી ડાઉનલોડ થઈ`,
      });
    } catch (error) {
      toast({
        title: "ભૂલ",
        description: "PDF ડાઉનલોડ કરવામાં સમસ્યા આવી",
        variant: "destructive",
      });
    } finally {
      setDownloadingId(null);
    }
  };

  const handleShareReceipt = async (request: PaymentRequest) => {
    if (!request.receiptNumber) {
      toast({
        title: "ભૂલ",
        description: "પહેલાં પાવતી નંબર સેટ કરો",
        variant: "destructive",
      });
      return;
    }
    setDownloadingId(request.id);
    try {
      const receiptData: ReceiptData = {
        receiptNumber: request.receiptNumber,
        date: request.createdAt,
        donorName: request.name,
        address: request.location || '',
        mobileNumber: request.mobileNo,
        amount: request.amount.toString(),
        donationType: 'donation',
      };
      const shared = await shareReceiptPDF(receiptData);
      if (!shared) {
        downloadReceiptPDF(receiptData);
        toast({
          title: "PDF ડાઉનલોડ થઈ",
          description: "શેર કરવા માટે ડાઉનલોડ થયેલ ફાઈલ WhatsApp માં મોકલો",
        });
      }
    } catch (error) {
      toast({
        title: "ભૂલ",
        description: "શેર કરવામાં સમસ્યા આવી",
        variant: "destructive",
      });
    } finally {
      setDownloadingId(null);
    }
  };

  const { data, isLoading, isError, refetch } = useQuery<PaymentRequest[]>({
    queryKey: ["/api/payment-requests"],
    gcTime: 0,
  });
  const requests = data?.filter((request) =>
    (periodFilter === "all" || paymentRequestPeriod(request.createdAt) === periodFilter) &&
    (statusFilter === "all" || request.paymentStatus === statusFilter)
  );

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status, note }: { id: number; status: string; note?: string }) => {
      const response = await apiRequest("PATCH", `/api/payment-requests/${id}/status`, {
        paymentStatus: status,
        adminNote: note,
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/payment-requests"] });
      setSelectedRequest(null);
      setAdminNote("");
      toast({
        title: "સફળતા",
        description: "સ્થિતિ અપડેટ થઈ",
      });
    },
    onError: () => {
      toast({
        title: "ભૂલ",
        description: "સ્થિતિ અપડેટ કરવામાં નિષ્ફળ",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await apiRequest("DELETE", `/api/payment-requests/${id}`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/payment-requests"] });
      toast({
        title: "સફળતા",
        description: "રેકોર્ડ કાઢી નાખ્યો",
      });
    },
    onError: () => {
      toast({
        title: "ભૂલ",
        description: "રેકોર્ડ કાઢી નાખવામાં નિષ્ફળ",
        variant: "destructive",
      });
    },
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return <Badge className="bg-green-500">પૂર્ણ</Badge>;
      case "pending":
        return <Badge className="bg-yellow-500">બાકી</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const exportToExcel = () => {
    if (!requests || requests.length === 0) {
      toast({
        title: "કોઈ ડેટા નથી",
        description: "Export કરવા માટે કોઈ રેકોર્ડ નથી",
        variant: "destructive",
      });
      return;
    }

    const exportData = requests.map((r, index) => ({
      "ક્રમ": index + 1,
      "ID": r.id,
      "પાવતી નં.": r.receiptNumber ? `E-${r.receiptNumber}` : "-",
      "નામ": r.name,
      "મોબાઈલ નં.": r.mobileNo,
      "સ્થળ": r.location || "-",
      "રકમ (₹)": r.amount,
      "હેતુ": r.purpose || "-",
      "સ્થિતિ": r.paymentStatus === "completed" ? "પૂર્ણ" : "બાકી",
      "એડમિન નોટ": r.adminNote || "-",
      "તારીખ": r.createdAt ? new Date(r.createdAt).toLocaleDateString('gu-IN', indiaTime) : "-",
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "દાન વિનંતીઓ");
    
    const colWidths = [
      { wch: 5 },   // ક્રમ
      { wch: 6 },   // ID
      { wch: 12 },  // પાવતી નં.
      { wch: 25 },  // નામ
      { wch: 15 },  // મોબાઈલ
      { wch: 20 },  // સ્થળ
      { wch: 12 },  // રકમ
      { wch: 30 },  // હેતુ
      { wch: 10 },  // સ્થિતિ
      { wch: 30 },  // એડમિન નોટ
      { wch: 15 },  // તારીખ
    ];
    worksheet["!cols"] = colWidths;

    const fileName = `દાન_વિનંતીઓ_${periodFilter}_${new Date().toISOString().split('T')[0]}.xlsx`;
    XLSX.writeFile(workbook, fileName);

    toast({
      title: "Excel ડાઉનલોડ થયું",
      description: `${requests.length} રેકોર્ડ export થયા`,
    });
  };

  const generateQRCode = (record: PaymentRequest) => {
    const upiString = `upi://pay?pa=39510269849@sbi&pn=PRAJAPATI%20SAMAJ%20EDUCATION%20AND&am=${record.amount}.00&cu=INR&tn=Payment%20ID%20${record.id}%20-%20${encodeURIComponent(record.name)}`;
    return `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(upiString)}`;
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

  const downloadAllReceipts = async () => {
    if (!requests || requests.length === 0) {
      toast({
        title: "કોઈ ડેટા નથી",
        description: "ડાઉનલોડ કરવા માટે કોઈ રેકોર્ડ નથી",
        variant: "destructive",
      });
      return;
    }

    const requestsWithReceipt = requests.filter(r => r.receiptNumber);
    if (requestsWithReceipt.length === 0) {
      toast({
        title: "કોઈ પાવતી નથી",
        description: "પાવતી નંબર વાળા રેકોર્ડ નથી",
        variant: "destructive",
      });
      return;
    }

    setDownloadingAll(true);
    setDownloadProgress({ current: 0, total: requestsWithReceipt.length });

    try {
      const zip = new JSZip();
      let logoImg: HTMLImageElement | undefined;
      
      try {
        logoImg = await loadLogo();
      } catch (e) {
        console.warn('Logo failed to load:', e);
      }

      for (let i = 0; i < requestsWithReceipt.length; i++) {
        const request = requestsWithReceipt[i];
        setDownloadProgress({ current: i + 1, total: requestsWithReceipt.length });

        const receiptData: ReceiptData = {
          receiptNumber: request.receiptNumber!,
          date: request.createdAt,
          donorName: request.name,
          address: request.location || '',
          mobileNumber: request.mobileNo,
          amount: request.amount.toString(),
          donationType: 'donation',
        };

        const canvas = document.createElement('canvas');
        drawReceiptCanvas(canvas, receiptData, logoImg);

        const blob = await new Promise<Blob>((resolve) => {
          canvas.toBlob((b) => resolve(b!), 'image/png', 1.0);
        });

        const fileName = `E-${request.receiptNumber}_${request.mobileNo}_${request.name.replace(/\s+/g, '_')}.png`;
        zip.file(fileName, blob);
      }

      const zipBlob = await zip.generateAsync({ type: 'blob' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(zipBlob);
      link.download = `પાવતીઓ_${periodFilter}_${new Date().toISOString().split('T')[0]}.zip`;
      link.click();

      toast({
        title: "સફળતા",
        description: `${requestsWithReceipt.length} પાવતીઓ ZIP માં ડાઉનલોડ થઈ`,
      });
    } catch (error) {
      console.error('Error generating receipts:', error);
      toast({
        title: "ભૂલ",
        description: "પાવતીઓ જનરેટ કરવામાં સમસ્યા આવી",
        variant: "destructive",
      });
    } finally {
      setDownloadingAll(false);
      setDownloadProgress({ current: 0, total: 0 });
    }
  };

  const totalAmount = requests?.reduce((sum, r) => sum + r.amount, 0) || 0;
  const completedAmount = requests?.filter(r => r.paymentStatus === "completed").reduce((sum, r) => sum + r.amount, 0) || 0;
  const pendingCount = requests?.filter(r => r.paymentStatus === "pending").length || 0;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <CreditCard className="h-8 w-8 text-primary" />
          <div>
            <h1 className="text-3xl font-bold">દાન વિનંતીઓ</h1>
            <p className="text-gray-600">QR કોડ દાનનું સંચાલન</p>
          </div>
        </div>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Calendar className="h-5 w-5 text-primary" aria-hidden="true" />
            દાનનો સમયગાળો
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            2026: 24 નવેમ્બર 2026 સુધી · 2027: 25 નવેમ્બર 2026, 00:00 થી (ભારતીય સમય).
          </p>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2" role="group" aria-label="દાનનો સમયગાળો">
          {periodOptions.map(({ value, label }) => (
            <Button key={value} type="button" size="sm" variant={periodFilter === value ? "default" : "outline"}
              aria-pressed={periodFilter === value} onClick={() => setPeriodFilter(value)}>
              {label}
            </Button>
          ))}
        </CardContent>
      </Card>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-4">
            <div className="text-2xl font-bold">{requests?.length || 0}</div>
            <p className="text-gray-600 text-sm">કુલ વિનંતીઓ</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="text-2xl font-bold text-yellow-600">{pendingCount}</div>
            <p className="text-gray-600 text-sm">બાકી</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="text-2xl font-bold text-green-600">₹{completedAmount.toLocaleString('en-IN')}</div>
            <p className="text-gray-600 text-sm">પૂર્ણ થયેલ રકમ</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="text-2xl font-bold text-blue-600">₹{totalAmount.toLocaleString('en-IN')}</div>
            <p className="text-gray-600 text-sm">કુલ રકમ</p>
          </CardContent>
        </Card>
      </div>

      {/* Filter and Export */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-48" aria-label="ચુકવણીની સ્થિતિ" data-testid="select-status-filter">
            <SelectValue placeholder="સ્થિતિ ફિલ્ટર" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">બધા</SelectItem>
            <SelectItem value="pending">બાકી</SelectItem>
            <SelectItem value="completed">પૂર્ણ</SelectItem>
          </SelectContent>
        </Select>
        <div className="flex flex-wrap gap-2">
          <Button 
            onClick={downloadAllReceipts} 
            variant="outline" 
            className="gap-2"
            disabled={downloadingAll || isError || !requests?.some((request) => request.receiptNumber)}
          >
            {downloadingAll ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                {downloadProgress.current}/{downloadProgress.total} પાવતીઓ...
              </>
            ) : (
              <>
                <FolderDown className="h-4 w-4" />
                પસંદ કરેલી પાવતીઓ ડાઉનલોડ કરો
              </>
            )}
          </Button>
          <Button onClick={exportToExcel} variant="outline" className="gap-2" disabled={isError || !requests?.length}>
            <FileSpreadsheet className="h-4 w-4" />
            Excel માં Export કરો
          </Button>
        </div>
      </div>

      {/* Requests List */}
      {isLoading ? (
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2">લોડ થઈ રહ્યું છે...</p>
        </div>
      ) : isError ? (
        <Card>
          <CardContent className="space-y-3 py-8 text-center">
            <p role="alert">દાન વિનંતીઓ લોડ થઈ શકી નથી.</p>
            <Button onClick={() => refetch()}>ફરી પ્રયત્ન કરો</Button>
          </CardContent>
        </Card>
      ) : !requests || requests.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-gray-500">
            પસંદ કરેલા ફિલ્ટર માટે કોઈ ચુકવણી વિનંતીઓ નથી.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {requests.map((request) => (
            <Card key={request.id} className="hover:shadow-md transition-shadow" data-testid={`card-payment-${request.id}`}>
              <CardContent className="pt-4">
                <div className="flex flex-col md:flex-row justify-between gap-4">
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-4 flex-wrap">
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4 text-gray-400" />
                        <span className="font-semibold">{request.name}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Phone className="h-4 w-4 text-gray-400" />
                        <span>{request.mobileNo}</span>
                      </div>
                      {request.location && (
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-gray-400" />
                          <span>{request.location}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-2">
                        <IndianRupee className="h-4 w-4 text-gray-400" />
                        <span className="font-bold text-lg text-green-600">₹{request.amount.toLocaleString('en-IN')}</span>
                      </div>
                      {getStatusBadge(request.paymentStatus)}
                    </div>
                    {request.purpose && (
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <FileText className="h-4 w-4" />
                        <span>{request.purpose}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <Calendar className="h-4 w-4" />
                      <span>{request.createdAt
                        ? new Date(request.createdAt).toLocaleString('gu-IN', indiaTime)
                        : "તારીખ ઉપલબ્ધ નથી"}</span>
                    </div>
                    {request.adminNote && (
                      <div className="text-sm text-blue-600 bg-blue-50 p-2 rounded">
                        નોંધ: {request.adminNote}
                      </div>
                    )}
                    <div className="flex items-center gap-2 mt-2">
                      <FileText className="h-4 w-4 text-purple-500" />
                      <span className="text-sm font-medium">પાવતી નંબર:</span>
                      {editingReceiptId === request.id ? (
                        <div className="flex items-center gap-2">
                          <Input
                            value={receiptNumberInput}
                            onChange={(e) => setReceiptNumberInput(e.target.value)}
                            placeholder="દા.ત. 115"
                            className="w-24 h-8"
                          />
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-8 w-8 p-0"
                            onClick={() => {
                              if (receiptNumberInput.trim()) {
                                updateReceiptNumberMutation.mutate({ 
                                  id: request.id, 
                                  receiptNumber: receiptNumberInput.trim() 
                                });
                              }
                            }}
                            disabled={updateReceiptNumberMutation.isPending}
                          >
                            <Save className="h-4 w-4 text-green-600" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-8 w-8 p-0"
                            onClick={() => {
                              setEditingReceiptId(null);
                              setReceiptNumberInput("");
                            }}
                          >
                            <X className="h-4 w-4 text-red-600" />
                          </Button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          {request.receiptNumber ? (
                            <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-300">
                              E-{request.receiptNumber}
                            </Badge>
                          ) : (
                            <span className="text-gray-400 text-sm">સેટ નથી</span>
                          )}
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-6 w-6 p-0"
                            onClick={() => {
                              setEditingReceiptId(request.id);
                              setReceiptNumberInput(request.receiptNumber || "");
                            }}
                          >
                            <Edit2 className="h-3 w-3 text-gray-500" />
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setViewingQR(request)}
                      data-testid={`button-view-qr-${request.id}`}
                    >
                      <QrCode className="h-4 w-4 mr-1" />
                      QR જુઓ
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDownloadReceipt(request)}
                      disabled={downloadingId === request.id}
                      data-testid={`button-download-receipt-${request.id}`}
                    >
                      <Download className="h-4 w-4 mr-1" />
                      {downloadingId === request.id ? "..." : "પાવતી"}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleShareReceipt(request)}
                      disabled={downloadingId === request.id}
                      className="bg-green-50 hover:bg-green-100 text-green-700 border-green-300"
                      data-testid={`button-share-receipt-${request.id}`}
                    >
                      <Share2 className="h-4 w-4 mr-1" />
                      શેર
                    </Button>
                    {request.paymentStatus === "pending" && (
                      <Button
                        size="sm"
                        onClick={() => {
                          setSelectedRequest(request);
                          setAdminNote("");
                        }}
                        data-testid={`button-mark-complete-${request.id}`}
                      >
                        <Check className="h-4 w-4 mr-1" />
                        પૂર્ણ કરો
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => {
                        if (confirm(`શું તમે ${request.name}નો રેકોર્ડ કાઢી નાખવા માંગો છો?`)) {
                          deleteMutation.mutate(request.id);
                        }
                      }}
                      data-testid={`button-delete-${request.id}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* QR Code View Dialog */}
      <Dialog open={!!viewingQR} onOpenChange={() => setViewingQR(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>QR કોડ - {viewingQR?.name}</DialogTitle>
          </DialogHeader>
          {viewingQR && (
            <div className="text-center space-y-4">
              <img
                src={generateQRCode(viewingQR)}
                alt="Payment QR Code"
                className="mx-auto border rounded"
              />
              <div className="text-2xl font-bold text-green-600">
                ₹{viewingQR.amount.toLocaleString('en-IN')}
              </div>
              <div className="text-sm text-gray-600">
                ID: {viewingQR.id} | મોબાઇલ: {viewingQR.mobileNo}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Mark Complete Dialog */}
      <Dialog open={!!selectedRequest} onOpenChange={() => setSelectedRequest(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>ચુકવણી પૂર્ણ કરો</DialogTitle>
          </DialogHeader>
          {selectedRequest && (
            <div className="space-y-4">
              <div className="bg-gray-50 p-4 rounded space-y-2">
                <div className="flex justify-between">
                  <span>નામ:</span>
                  <span className="font-semibold">{selectedRequest.name}</span>
                </div>
                <div className="flex justify-between">
                  <span>રકમ:</span>
                  <span className="font-bold text-green-600">₹{selectedRequest.amount.toLocaleString('en-IN')}</span>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium">એડમિન નોંધ (વૈકલ્પિક)</label>
                <Textarea
                  value={adminNote}
                  onChange={(e) => setAdminNote(e.target.value)}
                  placeholder="ટ્રાન્ઝેક્શન ID અથવા અન્ય નોંધ"
                  className="mt-1"
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedRequest(null)}>
              રદ કરો
            </Button>
            <Button
              onClick={() => {
                if (selectedRequest) {
                  updateStatusMutation.mutate({
                    id: selectedRequest.id,
                    status: "completed",
                    note: adminNote,
                  });
                }
              }}
              disabled={updateStatusMutation.isPending}
            >
              {updateStatusMutation.isPending ? "અપડેટ થઈ રહ્યું છે..." : "પૂર્ણ તરીકે માર્ક કરો"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
