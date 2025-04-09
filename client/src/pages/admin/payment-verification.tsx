import React from 'react';
import AdminLayout from '@/components/admin/admin-layout';
import PaymentVerification from '@/components/matrimonial/admin/payment-verification';
import { ShieldCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

const PaymentVerificationPage: React.FC = () => {
  const { t } = useTranslation();
  
  return (
    <AdminLayout>
      <div className="p-6">
        <Card className="w-full">
          <CardHeader className="pb-4">
            <div className="flex items-center">
              <ShieldCheck className="w-6 h-6 mr-2 text-primary" />
              <div>
                <CardTitle>{t('admin.paymentVerification.title', 'Payment Verification')}</CardTitle>
                <CardDescription>{t('admin.paymentVerification.description', 'Verify and manage matrimonial profile payments')}</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <PaymentVerification />
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
};

export default PaymentVerificationPage;