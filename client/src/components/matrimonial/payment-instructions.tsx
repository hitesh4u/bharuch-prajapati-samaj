import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { useTranslation } from 'react-i18next';
import { Phone, CreditCard, ArrowRight, CheckCircle, BadgeIndianRupee } from 'lucide-react';
import { motion } from 'framer-motion';

export const PaymentInstructions = () => {
  const { t } = useTranslation();
  const [isPaymentBannerVisible, setIsPaymentBannerVisible] = useState(true);
  
  // Pulsing animation for the payment banner
  useEffect(() => {
    const interval = setInterval(() => {
      setIsPaymentBannerVisible(false);
      setTimeout(() => setIsPaymentBannerVisible(true), 500);
    }, 10000);
    
    return () => clearInterval(interval);
  }, []);
  
  return (
    <Card className="p-6 mt-6 relative overflow-hidden">
      {/* Animated highlight border */}
      <div className="absolute inset-0 border-4 border-green-500 rounded-xl opacity-40 animate-pulse z-0"></div>
      
      <div className="space-y-6 relative z-10">
        {/* Header section with upgraded styling */}
        <motion.div 
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="bg-gradient-to-r from-green-50 to-emerald-50 p-4 sm:p-6 rounded-xl border border-green-200 shadow-lg overflow-hidden relative"
        >
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-green-500 to-emerald-600"></div>
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="p-2.5 sm:p-3 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 text-white shadow-md">
              <BadgeIndianRupee className="h-5 w-5 sm:h-6 sm:w-6" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-green-600 to-emerald-700">
                {t("matrimonial.payment.title", "Complete Your Registration")}
              </h2>
              <p className="text-sm text-green-700 mt-1">One final step to activate your profile</p>
            </div>
          </div>
          
          {/* Payment banner - animated */}
          {isPaymentBannerVisible && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mt-4 bg-gradient-to-r from-green-600 to-emerald-700 p-3 rounded-lg shadow-md text-white flex items-center justify-between"
            >
              <div className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-white" />
                <span className="font-medium">Your profile is ready for activation!</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="text-sm">Make payment now</span>
                <ArrowRight className="h-4 w-4" />
              </div>
            </motion.div>
          )}
        </motion.div>
        
        {/* Payment instructions with enhanced styling */}
        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="bg-white p-4 sm:p-6 rounded-xl border border-green-200 shadow-lg"
        >
          <div className="flex flex-col md:flex-row gap-6">
            {/* QR Code section */}
            <div className="md:w-1/2 flex justify-center">
              <div className="max-w-xs">
                <img 
                  src="/assets/payment-qr-code.png" 
                  alt="Payment QR Code" 
                  className="w-full rounded-lg shadow-md"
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
              <h3 className="text-lg font-semibold bg-clip-text text-transparent bg-gradient-to-r from-green-600 to-emerald-700 mb-4">
                {t("matrimonial.payment.instructions", "How to Complete Your Registration")}
              </h3>
              
              <div className="space-y-4">
                <div className="bg-green-50 p-4 rounded-lg border border-green-100">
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
        </motion.div>
      </div>
    </Card>
  );
};

export default PaymentInstructions;