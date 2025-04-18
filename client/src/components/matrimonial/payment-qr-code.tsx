import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { apiRequest } from "@/lib/queryClient";
import { useTranslation } from "react-i18next";
import {
  Loader2,
  CheckCircle,
  PhoneCall,
  AlertCircle,
  ArrowRight,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { motion } from "framer-motion";

interface PaymentQRCodeProps {
  profileId: number | null;
  onPaymentComplete?: () => void;
}

export function PaymentQRCode({
  profileId,
  onPaymentComplete,
}: PaymentQRCodeProps) {
  const { t } = useTranslation();
  const { toast } = useToast();
  const { user } = useAuth();
  const [paymentData, setPaymentData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [paymentStatus, setPaymentStatus] = useState<
    "pending" | "paid" | "failed"
  >("pending");
  const [isInitiating, setIsInitiating] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState<string>("500"); // Default amount

  // Get payment amount from system settings
  useEffect(() => {
    const fetchPaymentAmount = async () => {
      try {
        const response = await fetch(
          "/api/system/settings/matrimonial_payment_amount",
        );
        const data = await response.json();

        if (data?.success && data?.setting?.value) {
          setPaymentAmount(data.setting.value);
        }
      } catch (error) {
        console.error("Error fetching payment amount:", error);
        // Keep using default payment amount if fetch fails
      }
    };

    fetchPaymentAmount();
  }, []);

  // QR code image URL - this would be a dynamic QR code in production
  const upiPaymentString = `upi://pay?pa=39510269849@sbi&pn=PRAJAPATI%20SAMAJ%20EDUCATION%20AND&am=${paymentAmount}.00&cu=INR&tn=Matrimonial%20Profile%20Activation%20${profileId || "unknown"}`;
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(upiPaymentString)}`;

  useEffect(() => {
    // Fetch payment status on component mount
    fetchPaymentStatus();
  }, [profileId]);

  const fetchPaymentStatus = async () => {
    try {
      setLoading(true);

      // Don't attempt to fetch if profileId is null
      if (!profileId) {
        setLoading(false);
        return;
      }

      const response = await fetch(`/api/payments/profile/${profileId}`, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      });
      const data = await response.json();
      setPaymentData(data);

      if (data?.profile?.paymentStatus) {
        setPaymentStatus(data.profile.paymentStatus);
      }

      if (data?.profile?.paymentStatus === "paid") {
        // Payment already completed
        toast({
          title: t("matrimonial.payment.alreadyPaid"),
          description: t("matrimonial.payment.activatedSuccess"),
          variant: "default",
        });

        if (onPaymentComplete) {
          onPaymentComplete();
        }
      }
    } catch (error) {
      console.error("Error fetching payment status:", error);
      toast({
        title: t("matrimonial.payment.fetchError"),
        description: t("matrimonial.payment.tryAgainLater"),
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const initiatePayment = async () => {
    try {
      setIsInitiating(true);

      // Don't attempt to initiate payment if profileId is null
      if (!profileId) {
        toast({
          title: t("matrimonial.payment.error"),
          description: t("matrimonial.payment.noProfileSelected"),
          variant: "destructive",
        });
        setIsInitiating(false);
        return;
      }

      const response = await fetch("/api/payments/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profileId,
          amount: parseInt(paymentAmount), // Use dynamic amount from system settings
          paymentMethod: "qr_code",
        }),
      });

      const data = await response.json();
      setPaymentData(data);
      toast({
        title: t("matrimonial.payment.initiated"),
        description: t("matrimonial.payment.scanQR"),
        variant: "default",
      });
    } catch (error) {
      console.error("Error initiating payment:", error);
      toast({
        title: t("matrimonial.payment.initiateError"),
        description: t("matrimonial.payment.contactSupport"),
        variant: "destructive",
      });
    } finally {
      setIsInitiating(false);
    }
  };

  const verifyPayment = async () => {
    try {
      setIsVerifying(true);

      // Don't attempt to verify if profileId is null
      if (!profileId) {
        toast({
          title: t("matrimonial.payment.error"),
          description: t("matrimonial.payment.noProfileSelected"),
          variant: "destructive",
        });
        setIsVerifying(false);
        return;
      }

      toast({
        title: t("matrimonial.payment.verifying"),
        description: t("matrimonial.payment.pleaseWait"),
        variant: "default",
      });

      // Remember the current payment status
      const currentStatus = paymentStatus;

      // Re-fetch the payment status to check if it's been updated
      await fetchPaymentStatus();

      // Check if status changed after verification
      if (paymentStatus === "paid" && currentStatus !== "paid") {
        toast({
          title: t("matrimonial.payment.paymentVerified", "Payment Verified!"),
          description: t(
            "matrimonial.payment.accountActivated",
            "Your payment has been verified and your account has been upgraded.",
          ),
          variant: "default",
        });

        // Redirect to payment complete page
        if (profileId) {
          window.location.href = `/matrimonial/payment-complete?id=${profileId}`;
          return; // Stop execution after redirect
        }
      } else if (paymentStatus !== "paid") {
        toast({
          title: t("matrimonial.payment.paymentPending", "Payment Pending"),
          description: t(
            "matrimonial.payment.paymentNotDetected",
            "We have not detected your payment yet. If you have made the payment, please try verifying again in a few minutes or contact support.",
          ),
          variant: "destructive",
        });
      }

      setIsVerifying(false);
    } catch (error) {
      console.error("Error verifying payment:", error);
      setIsVerifying(false);
      toast({
        title: t("matrimonial.payment.verifyError"),
        description: t("matrimonial.payment.contactAdmin"),
        variant: "destructive",
      });
    }
  };

  if (loading) {
    return (
      <div className="w-full flex justify-center items-center p-8">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="ml-2">{t("matrimonial.payment.loading")}</p>
      </div>
    );
  }

  // If payment is already completed
  if (paymentStatus === "paid") {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Alert className="bg-green-50 border-green-200 text-green-800 mb-6">
          <CheckCircle className="h-5 w-5" />
          <AlertTitle>{t("matrimonial.payment.completed")}</AlertTitle>
          <AlertDescription>
            {t("matrimonial.payment.accountActivated")}
          </AlertDescription>
        </Alert>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="w-full"
    >
      <div className="mb-4 bg-green-500 text-white p-5 rounded-lg flex items-center justify-between shadow-md">
        <div className="flex items-center gap-2">
          <CheckCircle className="h-6 w-6" />
          <span className="font-medium text-lg">
            {t(
              "matrimonial.payment.profileReady",
              "Your profile is ready for activation!",
            )}
          </span>
        </div>
        <div className="flex items-center gap-2 bg-white text-green-600 py-2 px-4 rounded-md font-medium">
          <span>
            {t("matrimonial.payment.makePayment", "Make payment now")}
          </span>
          <ArrowRight className="h-4 w-4" />
        </div>
      </div>

      <Card className="shadow-lg border-2 border-purple-100">
        <CardHeader className="bg-gradient-to-r from-purple-500 to-indigo-600 text-white p-6 rounded-t-lg">
          <CardTitle className="text-2xl font-bold flex items-center gap-2">
            {t("matrimonial.payment.title")}
            <Badge className="ml-2 bg-white text-purple-700">
              ₹{paymentAmount}
            </Badge>
          </CardTitle>
          <CardDescription className="text-purple-100 font-medium">
            {t("matrimonial.payment.subtitle")}
          </CardDescription>
          {profileId && (
            <div className="mt-4 bg-white/20 p-3 rounded-lg">
              <div className="text-center">
                <div className="font-bold text-white text-sm uppercase mb-1">Your Profile ID</div>
                <div className="text-4xl font-extrabold text-white tracking-wider shadow-sm">
                  {paymentData?.profile?.uniqueId || `ID-${profileId}`}
                </div>
              </div>
            </div>
          )}
        </CardHeader>

        <CardContent className="p-6">
          <div className="text-center mb-4">
            {paymentData?.transaction?.referenceNumber ? (
              <>
                <p className="font-medium text-gray-700">
                  {t("matrimonial.payment.referenceNumber")}:
                </p>
                <div className="bg-purple-50 py-2 px-4 rounded-md font-bold text-purple-700 tracking-wide text-lg border border-purple-200 mt-1">
                  {paymentData.transaction.referenceNumber}
                </div>
                <p className="text-sm text-gray-500 mt-2">
                  {t("matrimonial.payment.includeReference")}
                </p>
              </>
            ) : (
              <Button
                onClick={initiatePayment}
                disabled={isInitiating}
                className="bg-purple-600 hover:bg-purple-700 text-white font-medium py-2 px-4 rounded-md w-full"
              >
                {isInitiating ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {t("matrimonial.payment.initiating")}
                  </>
                ) : (
                  t("matrimonial.payment.initiate")
                )}
              </Button>
            )}

            {/* Always show this payment confirmation message */}
            {paymentData?.transaction?.referenceNumber && (
              <div className="mt-3 p-2 bg-amber-50 border border-amber-200 rounded-md text-amber-700">
                <p className="text-sm font-semibold">
                  {t(
                    "matrimonial.payment.paymentConfirmation",
                    'Made a payment? Click "Verify Payment" below after making the payment',
                  )}
                </p>
              </div>
            )}
          </div>

          <div className="flex justify-center my-4">
            <div className="bg-white p-2 border-4 border-purple-200 rounded-lg shadow-md">
              <img
                src={qrCodeUrl}
                alt={t("matrimonial.payment.qrCodeAlt", "Payment QR Code")}
                className="w-full max-w-[200px] h-auto"
              />
            </div>
          </div>

          <div className="text-center my-2 py-2 bg-green-50 rounded-lg">
            <p className="text-green-700 font-semibold">
              {t("matrimonial.payment.upiId", "UPI ID")}: 39510269849@sbi
            </p>
            <p className="text-sm text-green-600">
              {t(
                "matrimonial.payment.orgName",
                "PRAJAPATI SAMAJ EDUCATION AND",
              )}
            </p>
          </div>

          <div className="bg-purple-50 p-4 rounded-lg border border-purple-200 my-4">
            <h4 className="font-semibold text-purple-800 mb-2">
              {t(
                "matrimonial.payment.instructions",
                "How to Complete Your Registration",
              )}
            </h4>
            <ol className="text-sm text-gray-700 list-decimal pl-5 space-y-3">
              <li>
                {t(
                  "matrimonial.payment.step1",
                  "Open any UPI app (Google Pay, PhonePe, Paytm, or other UPI app)",
                )}
              </li>
              <li>
                {t(
                  "matrimonial.payment.step2",
                  "Scan the QR code above using your payment app",
                )}
              </li>
              <li>
                {t("matrimonial.payment.step3").replace("##amount##", `₹${paymentAmount}`)}
              </li>
              <li>
                {t(
                  "matrimonial.payment.step4",
                  "After completing the payment, please share your payment screenshot with the numbers provided below.",
                )}
                <div className="mt-2 pl-2 border-l-2 border-purple-300">
                  <p>
                    <span className="font-medium">Hitesh Bhai:</span>{" "}
                    <a
                      href="tel:9429427319"
                      className="text-blue-600 hover:underline"
                    >
                      9429427319
                    </a>
                  </p>
                  <p>
                    <span className="font-medium">Manish Bhai:</span>{" "}
                    <a
                      href="tel:9998946476"
                      className="text-blue-600 hover:underline"
                    >
                      9998946476
                    </a>
                  </p>
                  <p>
                    <span className="font-medium">Manu Bhai:</span>{" "}
                    <a
                      href="tel:9662054493"
                      className="text-blue-600 hover:underline"
                    >
                      9662054493
                    </a>
                  </p>
                </div>
              </li>
            </ol>
          </div>

          {/* Removed "Verify Payment" button as requested */}
        </CardContent>

        <CardFooter className="bg-gray-50 p-4 border-t flex justify-between items-center">
          <div className="flex items-center text-gray-600 text-sm">
            <AlertCircle className="h-4 w-4 mr-1" />
            {t("matrimonial.payment.issues")}
          </div>
          <div className="flex items-center">
            <PhoneCall className="h-4 w-4 mr-1 text-purple-600" />
            <span className="font-medium">
              {t("matrimonial.payment.supportPhone", "9429427319")}
            </span>
          </div>
        </CardFooter>
      </Card>
    </motion.div>
  );
}
