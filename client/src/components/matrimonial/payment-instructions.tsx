import React from 'react';
import { Card } from '@/components/ui/card';
import { useTranslation } from 'react-i18next';
import { BadgeIndianRupee, ArrowRight, CheckCircle, Phone } from 'lucide-react';

export const PaymentInstructions = () => {
  const { t } = useTranslation();
  
  return (
    <Card className="p-4 sm:p-6 mt-6 border border-green-200 bg-green-50">
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="bg-green-500 rounded-full p-3">
            <BadgeIndianRupee className="h-6 w-6 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-green-700">
              {t("matrimonial.payment.title", "Complete Your Registration")}
            </h2>
            <p className="text-green-600">One final step to activate your profile</p>
          </div>
        </div>
        
        <div className="bg-green-600 text-white rounded-lg p-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle className="h-5 w-5" />
            <span className="font-medium">Your profile is ready for activation!</span>
          </div>
          <div className="flex items-center gap-2">
            <span>Make payment now</span>
            <ArrowRight className="h-4 w-4" />
          </div>
        </div>
        
        {/* QR Code and payment details */}
        <div className="mt-8">
          <div className="flex flex-col md:flex-row gap-6">
            {/* QR Code section */}
            <div className="md:w-1/2 flex justify-center">
              <div className="max-w-xs">
                <img 
                  src="/assets/payment-qr-code.png" 
                  alt="Payment QR Code" 
                  className="w-full rounded-lg shadow-md border border-gray-200"
                />
                <p className="text-center mt-3 font-medium text-green-700">
                  UPI ID: 39510269849@sbi
                </p>
                <p className="text-center text-sm text-gray-600">
                  PRAJAPATI SAMAJ EDUCATION AND
                </p>
              </div>
            </div>
            
            {/* Instructions section */}
            <div className="md:w-1/2">
              <h3 className="text-lg font-semibold text-green-700 mb-4">
                {t("matrimonial.payment.instructions", "How to Complete Your Registration")}
              </h3>
              
              <div className="space-y-4">
                <div className="bg-white p-4 rounded-lg border border-green-100">
                  <h4 className="font-semibold text-green-800">
                    {t("matrimonial.payment.steps", "Follow these steps:")}
                  </h4>
                  <ol className="list-decimal pl-5 mt-2 space-y-2 text-green-800">
                    <li>{t("matrimonial.payment.step1", "Scan the QR code using any UPI app (Google Pay, PhonePe, Paytm, etc.)")}</li>
                    <li>{t("matrimonial.payment.step2", "Make the payment")}</li>
                    <li>{t("matrimonial.payment.step3", "Take a screenshot of the payment confirmation")}</li>
                    <li>{t("matrimonial.payment.step4", "Send the screenshot to any contact person listed below")}</li>
                  </ol>
                </div>
                
                <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-100">
                  <h4 className="font-semibold text-yellow-800">
                    {t("matrimonial.payment.contacts", "Payment Confirmation Contacts:")}
                  </h4>
                  <ul className="mt-2 space-y-2">
                    <li className="flex items-start">
                      <span className="text-yellow-700 font-medium">Manish Bhai:</span>
                      <a href="tel:9998946476" className="ml-2 text-blue-600 hover:underline">9998946476</a>
                    </li>
                    <li className="flex items-start">
                      <span className="text-yellow-700 font-medium">Manu Bhai:</span>
                      <a href="tel:9662054493" className="ml-2 text-blue-600 hover:underline">9662054493</a>
                    </li>
                    <li className="flex items-start">
                      <span className="text-yellow-700 font-medium">Hitesh Bhai:</span>
                      <a href="tel:9429427319" className="ml-2 text-blue-600 hover:underline">9429427319</a>
                    </li>
                  </ul>
                </div>
                
                <div className="bg-red-50 p-4 rounded-lg border border-red-100">
                  <h4 className="font-semibold text-red-800">
                    {t("matrimonial.payment.technical", "Technical Support:")}
                  </h4>
                  <div className="mt-2">
                    <p className="text-red-700">
                      {t("matrimonial.payment.technicalText", "If you're facing any technical problems, please contact:")}
                    </p>
                    <p className="mt-1">
                      <span className="text-red-700 font-medium">Hitesh Bhai:</span>
                      <a href="tel:9429427319" className="ml-2 text-blue-600 hover:underline">9429427319</a>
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

export default PaymentInstructions;