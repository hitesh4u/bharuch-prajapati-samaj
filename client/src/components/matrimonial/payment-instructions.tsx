import { ArrowRight, BadgeIndianRupee, CheckCircle } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Card } from "@/components/ui/card";
import { useState, useEffect } from "react";
import { PaymentQRCode } from "./payment-qr-code";
import { useAuth } from "@/hooks/use-auth";
import { apiRequest } from "@/lib/queryClient";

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
    <Card className="p-4 sm:p-6 mt-6">
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="bg-purple-500 rounded-full p-3">
            <BadgeIndianRupee className="h-6 w-6 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-purple-700">
              {t("matrimonial.payment.title", "Complete Your Registration")}
            </h2>
            <p className="text-purple-600">
              One final step to activate your profile
            </p>
          </div>
        </div>

        <div className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-lg p-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle className="h-5 w-5" />
            <span className="font-medium">
              Your profile is ready for activation!
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span>Complete payment to activate</span>
            <ArrowRight className="h-4 w-4" />
          </div>
        </div>

        {/* QR Code and payment details */}
        <div className="mt-8">
          <div className="flex flex-col md:flex-row gap-6">
            {/* QR Code section with our new component */}
            <div className="md:w-1/2">
              {createdProfile ? (
                <PaymentQRCode profileId={createdProfile} />
              ) : (
                <div className="p-4 border border-yellow-200 bg-yellow-50 rounded-lg text-yellow-800">
                  <p className="text-center">
                    Please complete your profile registration first before
                    proceeding to payment.
                  </p>
                </div>
              )}
            </div>

            {/* Instructions section */}
            <div className="md:w-1/2">
              <h3 className="text-lg font-semibold text-purple-700 mb-4">
                {t(
                  "matrimonial.payment.instructions",
                  "How to Complete Your Registration",
                )}
              </h3>

              <div className="space-y-4">
                <div className="bg-white p-4 rounded-lg border border-purple-100">
                  <h4 className="font-semibold text-purple-800">
                    {t(
                      "matrimonial.payment.benefits",
                      "Benefits of Activation:",
                    )}
                  </h4>
                  <ul className="list-disc pl-5 mt-2 space-y-2 text-gray-700">
                    <li>View unlimited matrimonial profiles</li>
                    <li>Get contacted by prospective matches</li>
                    <li>
                      Receive notifications when someone views your profile
                    </li>
                    <li>Get priority in search results</li>
                    <li>Access to exclusive matrimonial events</li>
                  </ul>
                </div>

                <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-100">
                  <h4 className="font-semibold text-yellow-800">
                    {t(
                      "matrimonial.payment.contacts",
                      "Payment Confirmation Contacts:",
                    )}
                  </h4>
                  <ul className="mt-2 space-y-2">
                    <li className="flex items-start">
                      <span className="text-yellow-700 font-medium">
                        Hitesh Bhai:
                      </span>
                      <a
                        href="tel:9429427319"
                        className="ml-2 text-blue-600 hover:underline"
                      >
                        9429427319
                      </a>
                    </li>
                    <li className="flex items-start">
                      <span className="text-yellow-700 font-medium">
                        Manish Bhai:
                      </span>
                      <a
                        href="tel:9998946476"
                        className="ml-2 text-blue-600 hover:underline"
                      >
                        9998946476
                      </a>
                    </li>
                    <li className="flex items-start">
                      <span className="text-yellow-700 font-medium">
                        Manu Bhai:
                      </span>
                      <a
                        href="tel:9662054493"
                        className="ml-2 text-blue-600 hover:underline"
                      >
                        9662054493
                      </a>
                    </li>
                  </ul>
                </div>

                <div className="bg-red-50 p-4 rounded-lg border border-red-100">
                  <h4 className="font-semibold text-red-800">
                    {t("matrimonial.payment.technical", "Technical Support:")}
                  </h4>
                  <div className="mt-2">
                    <p className="text-red-700">
                      {t(
                        "matrimonial.payment.technicalText",
                        "If you're facing any technical problems, please contact:",
                      )}
                    </p>
                    <p className="mt-1">
                      <span className="text-red-700 font-medium">
                        Hitesh Bhai:
                      </span>
                      <a
                        href="tel:9429427319"
                        className="ml-2 text-blue-600 hover:underline"
                      >
                        9429427319
                      </a>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
};
