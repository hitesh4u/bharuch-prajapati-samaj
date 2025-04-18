import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Loader2 } from "lucide-react";
import { type MatrimonialProfile } from "@shared/schema";

interface QRCodeProps {
  pendingProfile: MatrimonialProfile | undefined;
}

export function DynamicQRCode({ pendingProfile }: QRCodeProps) {
  const { t } = useTranslation(['matrimonial', 'common']);
  const [paymentAmount, setPaymentAmount] = useState<string>("500"); // Default amount
  const [loading, setLoading] = useState(true);

  // Get payment amount from system settings
  useEffect(() => {
    const fetchPaymentAmount = async () => {
      try {
        setLoading(true);
        const response = await fetch(
          "/api/system/settings/matrimonial_payment_amount"
        );
        const data = await response.json();

        if (data?.success && data?.setting?.value) {
          setPaymentAmount(data.setting.value);
        }
      } catch (error) {
        console.error("Error fetching payment amount:", error);
        // Keep using default payment amount if fetch fails
      } finally {
        setLoading(false);
      }
    };

    fetchPaymentAmount();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center p-4">
        <Loader2 className="animate-spin h-6 w-6 text-primary" />
      </div>
    );
  }

  // Generate UPI payment string
  const profileId = pendingProfile?.uniqueId || "unknown";
  const upiPaymentString = `upi://pay?pa=39510269849@sbi&pn=PRAJAPATI%20SAMAJ%20EDUCATION%20AND&am=${paymentAmount}.00&cu=INR&tn=Matrimonial%20Profile%20${profileId}`;
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(upiPaymentString)}`;

  return (
    <div>
      <div className="bg-white p-3 border-4 border-purple-200 rounded-lg shadow-md inline-block">
        <img
          src={qrCodeUrl}
          alt={t('matrimonial:paymentQRCode', 'Payment QR Code')}
          className="w-full max-w-[200px] h-auto"
        />
      </div>
      <div className="mt-3 text-center">
        <p className="text-green-700 font-semibold">{t('matrimonial:upiID', 'UPI ID')}: 39510269849@sbi</p>
        <p className="text-sm text-green-600">{t('matrimonial:paymentAccount', 'PRAJAPATI SAMAJ EDUCATION AND')}</p>
        <p className="mt-2 bg-purple-100 text-purple-800 px-3 py-1 rounded-md inline-block font-medium">
          {t('common:amount', 'Amount')}: ₹{paymentAmount}
        </p>
      </div>
    </div>
  );
}