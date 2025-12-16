import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { z } from "zod";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { CreditCard, QrCode, CheckCircle, ArrowRight } from "lucide-react";

const paymentFormSchema = z.object({
  name: z.string().min(2, "નામ ઓછામાં ઓછા 2 અક્ષરો હોવા જોઈએ").max(100),
  mobileNo: z.string()
    .min(10, "મોબાઇલ નંબર ઓછામાં ઓછા 10 અંકો હોવા જોઈએ")
    .max(15, "મોબાઇલ નંબર 15 અંકોથી વધુ ન હોવો જોઈએ")
    .regex(/^[0-9+\-\s]+$/, "અમાન્ય મોબાઇલ નંબર ફોર્મેટ"),
  location: z.string().max(200).optional(),
  amount: z.number().min(1, "રકમ ઓછામાં ઓછી ₹1 હોવી જોઈએ").max(100000, "રકમ ₹1,00,000 થી વધુ ન હોવી જોઈએ"),
  purpose: z.string().max(500).optional(),
});

type PaymentFormData = z.infer<typeof paymentFormSchema>;

interface PaymentResponse {
  id: number;
  name: string;
  mobileNo: string;
  location?: string;
  amount: number;
  purpose?: string;
  qrCodeGenerated: boolean;
  paymentStatus: string;
  createdAt: string;
}

export default function PaymentCollection() {
  const { toast } = useToast();
  const [paymentRecord, setPaymentRecord] = useState<PaymentResponse | null>(null);

  const form = useForm<PaymentFormData>({
    resolver: zodResolver(paymentFormSchema),
    defaultValues: {
      name: "",
      mobileNo: "",
      location: "",
      amount: 0,
      purpose: "",
    },
  });

  const createPaymentMutation = useMutation({
    mutationFn: async (data: PaymentFormData) => {
      const response = await apiRequest("POST", "/api/payment-requests", data);
      return response.json();
    },
    onSuccess: (data: PaymentResponse) => {
      setPaymentRecord(data);
      toast({
        title: "સફળતા",
        description: "દાન રેકોર્ડ બનાવવામાં આવ્યું. QR કોડ સ્કેન કરો.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "ભૂલ",
        description: error.message || "દાન રેકોર્ડ બનાવવામાં નિષ્ફળ",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: PaymentFormData) => {
    createPaymentMutation.mutate(data);
  };

  const resetForm = () => {
    setPaymentRecord(null);
    form.reset();
  };

  // Generate UPI payment string and QR code URL
  const generateQRCode = (record: PaymentResponse) => {
    const upiString = `upi://pay?pa=39510269849@sbi&pn=PRAJAPATI%20SAMAJ%20EDUCATION%20AND&am=${record.amount}.00&cu=INR&tn=Payment%20ID%20${record.id}%20-%20${encodeURIComponent(record.name)}`;
    return `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(upiString)}`;
  };

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-6">
      <div className="flex items-center gap-3">
        <CreditCard className="h-8 w-8 text-primary" />
        <div>
          <h1 className="text-3xl font-bold">દાન આપો</h1>
          <p className="text-gray-600">QR કોડ દ્વારા દાન કરો</p>
        </div>
      </div>

      {!paymentRecord ? (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <QrCode className="h-5 w-5" />
              દાન વિગતો ભરો
            </CardTitle>
            <CardDescription>
              તમારી માહિતી અને રકમ ભરો, QR કોડ જનરેટ થશે
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>નામ *</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="તમારું પૂરું નામ" 
                          {...field} 
                          data-testid="input-name"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="mobileNo"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>મોબાઇલ નંબર *</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="10 અંકનો મોબાઇલ નંબર" 
                          {...field} 
                          data-testid="input-mobile"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="location"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>સ્થળ (વૈકલ્પિક)</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="ગામ/શહેરનું નામ" 
                          {...field} 
                          data-testid="input-location"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="amount"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>રકમ (₹) *</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          placeholder="રકમ ભરો" 
                          {...field}
                          onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                          data-testid="input-amount"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="purpose"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>હેતુ (વૈકલ્પિક)</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="દાનનો હેતુ" 
                          {...field} 
                          data-testid="input-purpose"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button 
                  type="submit" 
                  className="w-full"
                  disabled={createPaymentMutation.isPending}
                  data-testid="button-generate-qr"
                >
                  {createPaymentMutation.isPending ? (
                    "QR કોડ જનરેટ થઈ રહ્યો છે..."
                  ) : (
                    <>
                      QR કોડ જનરેટ કરો
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </>
                  )}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      ) : (
        <Card className="border-green-200 bg-green-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-green-700">
              <CheckCircle className="h-5 w-5" />
              QR કોડ તૈયાર છે
            </CardTitle>
            <CardDescription>
              નીચેનો QR કોડ સ્કેન કરીને ચુકવણી કરો
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="bg-white p-6 rounded-lg shadow-sm text-center">
              <img
                src={generateQRCode(paymentRecord)}
                alt="Payment QR Code"
                className="mx-auto mb-4 border rounded"
                data-testid="img-qr-code"
              />
              <div className="text-3xl font-bold text-green-600 mb-2">
                ₹{paymentRecord.amount.toLocaleString('en-IN')}
              </div>
              <p className="text-gray-600">દાન ID: {paymentRecord.id}</p>
            </div>

            <div className="bg-white p-4 rounded-lg space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">નામ:</span>
                <span className="font-semibold">{paymentRecord.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">મોબાઇલ:</span>
                <span className="font-semibold">{paymentRecord.mobileNo}</span>
              </div>
              {paymentRecord.location && (
                <div className="flex justify-between">
                  <span className="text-gray-600">સ્થળ:</span>
                  <span className="font-semibold">{paymentRecord.location}</span>
                </div>
              )}
              {paymentRecord.purpose && (
                <div className="flex justify-between">
                  <span className="text-gray-600">હેતુ:</span>
                  <span className="font-semibold">{paymentRecord.purpose}</span>
                </div>
              )}
            </div>

            <div className="bg-blue-50 p-4 rounded-lg text-sm text-blue-800">
              <p className="font-semibold mb-2">દાન કેવી રીતે કરવું:</p>
              <ol className="list-decimal list-inside space-y-1">
                <li>કોઈપણ UPI એપ્લિકેશન ખોલો (Google Pay, PhonePe, Paytm)</li>
                <li>ઉપરનો QR કોડ સ્કેન કરો</li>
                <li>રકમ ચકાસો અને દાન પૂર્ણ કરો</li>
              </ol>
            </div>

            <Button 
              onClick={resetForm} 
              variant="outline" 
              className="w-full"
              data-testid="button-new-payment"
            >
              નવું દાન કરો
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
