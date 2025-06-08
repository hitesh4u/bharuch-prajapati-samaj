import { ArrowRight, BadgeIndianRupee, CheckCircle } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Card } from "@/components/ui/card";
import { useState, useEffect } from "react";
import { PaymentQRCode } from "./payment-qr-code";
import { useAuth } from "@/hooks/use-auth";

interface PaymentInstructionsProps {
  profileId?: number | null;
}

export const PaymentInstructions = ({
  profileId,
}: PaymentInstructionsProps) => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [createdProfile, setCreatedProfile] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // If profileId is provided, use it
    if (profileId) {
      setCreatedProfile(profileId);
      setLoading(false);
      return;
    }

    // Otherwise, try to fetch the user's profile
    const fetchUserProfile = async () => {
      try {
        if (!user?.id) {
          setLoading(false);
          return;
        }

        const response = await fetch(
          `/api/matrimonial/profiles/user/${user.id}`,
          {
            method: "GET",
            headers: { "Content-Type": "application/json" },
          },
        );
        const data = await response.json();
        if (data?.id) {
          setCreatedProfile(data.id);
        }
      } catch (error) {
        console.error("Error fetching user profile:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserProfile();
  }, [user, profileId]);

  if (loading) {
    return (
      <div className="p-4 text-center">Loading payment information...</div>
    );
  }

  return (
    <Card className="p-0 mt-6 overflow-hidden border-2 border-purple-200 shadow-lg">
      {/* Header with prominent call-to-action */}
      <div className="bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 text-white p-6">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white/20 rounded-full mb-4">
            <BadgeIndianRupee className="h-8 w-8 text-white" />
          </div>
          <h2 className="text-2xl font-bold mb-2">
            {t("matrimonial.payment.title", "Complete Your Payment")}
          </h2>
          <p className="text-purple-100 text-lg mb-4">
            Your profile is created! Pay ₹500 to activate and start receiving matches
          </p>
          <div className="inline-flex items-center gap-2 bg-white/20 rounded-full px-4 py-2">
            <CheckCircle className="h-5 w-5" />
            <span className="font-medium">Profile Created Successfully</span>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Payment Amount and Steps */}
        <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-xl p-6">
          <div className="text-center mb-6">
            <h3 className="text-2xl font-bold text-green-800 mb-2">Payment Amount</h3>
            <div className="text-4xl font-extrabold text-green-600">₹500</div>
            <p className="text-green-700 mt-2">One-time activation fee for lifetime access</p>
          </div>
        </div>

        {/* QR Code and Payment Steps */}
        <div className="grid md:grid-cols-2 gap-8">
          {/* QR Code section */}
          <div className="space-y-4">
            <h3 className="text-xl font-semibold text-gray-800 mb-4 text-center">
              Scan QR Code to Pay
            </h3>
            {createdProfile ? (
              <PaymentQRCode profileId={createdProfile} />
            ) : (
              <div className="p-4 border border-yellow-200 bg-yellow-50 rounded-lg text-yellow-800 text-center">
                <p>Please complete your profile registration first before proceeding to payment.</p>
              </div>
            )}
          </div>

          {/* Payment Steps */}
          <div className="space-y-6">
            <h3 className="text-xl font-semibold text-gray-800 mb-4">
              {t("matrimonial.payment.instructions", "How to Complete Payment")}
            </h3>
            
            <div className="space-y-4">
              <div className="flex items-start gap-3 p-4 bg-blue-50 rounded-lg border border-blue-200">
                <div className="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold text-sm">1</div>
                <div>
                  <h4 className="font-semibold text-blue-800">Open UPI App</h4>
                  <p className="text-blue-700 text-sm">Use Google Pay, PhonePe, Paytm, or any UPI app</p>
                </div>
              </div>
              
              <div className="flex items-start gap-3 p-4 bg-purple-50 rounded-lg border border-purple-200">
                <div className="flex-shrink-0 w-8 h-8 bg-purple-600 text-white rounded-full flex items-center justify-center font-bold text-sm">2</div>
                <div>
                  <h4 className="font-semibold text-purple-800">Scan QR Code</h4>
                  <p className="text-purple-700 text-sm">Point your camera at the QR code on the left</p>
                </div>
              </div>
              
              <div className="flex items-start gap-3 p-4 bg-green-50 rounded-lg border border-green-200">
                <div className="flex-shrink-0 w-8 h-8 bg-green-600 text-white rounded-full flex items-center justify-center font-bold text-sm">3</div>
                <div>
                  <h4 className="font-semibold text-green-800">Pay ₹500</h4>
                  <p className="text-green-700 text-sm">Complete the payment for profile activation</p>
                </div>
              </div>
              
              <div className="flex items-start gap-3 p-4 bg-orange-50 rounded-lg border border-orange-200">
                <div className="flex-shrink-0 w-8 h-8 bg-orange-600 text-white rounded-full flex items-center justify-center font-bold text-sm">4</div>
                <div>
                  <h4 className="font-semibold text-orange-800">Share Screenshot</h4>
                  <p className="text-orange-700 text-sm">Send payment screenshot with your Profile ID to confirm</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Benefits and Contact Information */}
        <div className="grid md:grid-cols-2 gap-6 mt-8">
          {/* Benefits */}
          <div className="bg-white p-6 rounded-xl border border-purple-100 shadow-sm">
            <h4 className="text-lg font-semibold text-purple-800 mb-4 flex items-center gap-2">
              <CheckCircle className="h-5 w-5" />
              Benefits After Activation
            </h4>
            <ul className="space-y-3 text-gray-700">
              <li className="flex items-start gap-2">
                <span className="text-green-500 font-bold">✓</span>
                <span>View unlimited matrimonial profiles</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-500 font-bold">✓</span>
                <span>Get contacted by prospective matches</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-500 font-bold">✓</span>
                <span>Receive profile view notifications</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-500 font-bold">✓</span>
                <span>Priority in search results</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-500 font-bold">✓</span>
                <span>Access to exclusive matrimonial events</span>
              </li>
            </ul>
          </div>

          {/* Contact Information */}
          <div className="bg-gradient-to-br from-yellow-50 to-orange-50 p-6 rounded-xl border border-yellow-200 shadow-sm">
            <h4 className="text-lg font-semibold text-orange-800 mb-4">
              Payment Confirmation Contacts
            </h4>
            <div className="space-y-4">
              <div className="flex items-center gap-3 p-3 bg-white rounded-lg border border-orange-200">
                <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
                  <span className="text-orange-600 font-bold text-sm">HB</span>
                </div>
                <div>
                  <p className="font-semibold text-orange-800">Hitesh Bhai</p>
                  <a href="tel:9429427319" className="text-blue-600 hover:underline font-medium">
                    📞 9429427319
                  </a>
                </div>
              </div>
              <div className="text-sm text-orange-700 bg-white/70 p-3 rounded-lg">
                <p className="font-medium mb-1">After payment:</p>
                <p>Send screenshot with your Profile ID #{createdProfile} to confirm payment</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
};