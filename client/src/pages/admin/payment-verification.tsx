import React from 'react';
import AdminLayout from '@/components/admin/admin-layout';
import PaymentVerification from '@/components/matrimonial/admin/payment-verification';
import { useTranslation } from 'react-i18next';

export default function PaymentVerificationPage() {
  const { t } = useTranslation();

  return (
    <AdminLayout>
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-6">
          {t('admin.paymentVerification.title', 'Payment Verification')}
        </h1>
        <p className="text-gray-600 mb-8">
          {t(
            'admin.paymentVerification.description',
            'Verify matrimonial profile payments and manage payment statuses.'
          )}
        </p>
        
        <PaymentVerification />
      </div>
    </AdminLayout>
  );
}