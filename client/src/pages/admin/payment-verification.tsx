import React from 'react';
import AdminLayout from '@/components/admin/admin-layout';
import PaymentVerification from '@/components/matrimonial/admin/payment-verification';
import { ShieldCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const PaymentVerificationPage: React.FC = () => {
  const { t } = useTranslation();
  
  return (
    <AdminLayout
      title={t('admin.paymentVerification.title', 'Payment Verification')}
      description={t('admin.paymentVerification.description', 'Verify and manage matrimonial profile payments')}
      icon={<ShieldCheck className="w-6 h-6 mr-2" />}
    >
      <PaymentVerification />
    </AdminLayout>
  );
};

export default PaymentVerificationPage;