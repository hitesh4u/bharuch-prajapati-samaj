import React, { Suspense, lazy } from 'react';
import AdminLayout from '@/components/admin/admin-layout';
import { ShieldCheck, Loader2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

// Lazy load the payment verification component
const PaymentVerification = lazy(() => import('@/components/matrimonial/admin/payment-verification'));

// Loading fallback component
const PaymentVerificationFallback = () => {
  return (
    <div className="w-full py-8 flex flex-col items-center justify-center">
      <Loader2 className="h-8 w-8 animate-spin text-primary mb-4" />
      <p className="text-muted-foreground">Loading payment verification data...</p>
    </div>
  );
};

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
            <Suspense fallback={<PaymentVerificationFallback />}>
              <PaymentVerification />
            </Suspense>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
};

export default PaymentVerificationPage;