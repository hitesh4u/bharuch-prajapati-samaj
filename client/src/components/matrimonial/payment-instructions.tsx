import React from 'react';
import { Card } from '@/components/ui/card';
import { useTranslation } from 'react-i18next';
import { BadgeIndianRupee, ArrowRight, CheckCircle } from 'lucide-react';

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
      </div>
    </Card>
  );
};

export default PaymentInstructions;