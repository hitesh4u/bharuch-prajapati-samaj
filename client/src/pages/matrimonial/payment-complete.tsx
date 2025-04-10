import React, { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useTranslation } from 'react-i18next';
import { Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { useQuery } from '@tanstack/react-query';

const PaymentCompletePage = () => {
  const { t } = useTranslation();
  const [, navigate] = useLocation();
  const { user, refetchUser } = useAuth();
  const [profileId, setProfileId] = useState<number | null>(null);
  
  // Get the profile ID from the URL parameters
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');
    if (id) {
      setProfileId(parseInt(id));
    }
  }, []);

  // Fetch the user's matrimonial profile
  const { data: userProfiles, isLoading: isLoadingProfiles } = useQuery({
    queryKey: ['/api/matrimonial/profiles/user'],
    enabled: !!user?.id,
  });

  // Refetch user data to check if role changed
  useEffect(() => {
    const checkRoleChange = async () => {
      // Refetch user to check if role changed to matrimonial
      await refetchUser();
    };

    // Check role every 5 seconds for up to 1 minute
    const interval = setInterval(checkRoleChange, 5000);
    checkRoleChange(); // Check immediately too
    
    // Clear interval after 60 seconds
    const timeout = setTimeout(() => {
      clearInterval(interval);
    }, 60000);
    
    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, [refetchUser]);

  // Navigate to matrimonial profile after role is updated
  useEffect(() => {
    if (user?.role === 'matrimonial' && userProfiles?.length > 0) {
      // User has matrimonial role and a profile, navigate to their profile
      const profileId = userProfiles[0].id;
      navigate(`/matrimonial/profile/${profileId}`);
    }
  }, [user?.role, userProfiles, navigate]);

  const handleViewMatrimonial = () => {
    if (profileId) {
      navigate(`/matrimonial/profile/${profileId}`);
    } else {
      navigate('/matrimonial');
    }
  };

  const handleViewDashboard = () => {
    navigate('/dashboard');
  };

  return (
    <div className="container max-w-md py-12">
      <Card>
        <CardHeader>
          <CardTitle>{t('payment.complete.title', 'Payment Status')}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-4">
          {isLoadingProfiles || !user ? (
            <>
              <Loader2 className="h-16 w-16 animate-spin text-primary" />
              <p>{t('payment.complete.checking', 'Checking payment status...')}</p>
            </>
          ) : user.role === 'matrimonial' ? (
            <>
              <CheckCircle className="h-16 w-16 text-green-500" />
              <p className="text-center font-medium text-lg">
                {t('payment.complete.success', 'Payment verified successfully!')}
              </p>
              <p className="text-muted-foreground text-sm text-center">
                {t('payment.complete.roleUpdated', 'Your role has been updated to Matrimonial. You now have access to all matrimonial features.')}
              </p>
              <div className="flex gap-3 mt-2">
                <Button 
                  variant="outline"
                  onClick={handleViewDashboard}
                >
                  {t('payment.complete.viewDashboard', 'Go to Dashboard')}
                </Button>
                <Button onClick={handleViewMatrimonial}>
                  {t('payment.complete.viewProfile', 'View My Profile')}
                </Button>
              </div>
            </>
          ) : (
            <>
              <AlertCircle className="h-16 w-16 text-amber-500" />
              <p className="text-center font-medium text-lg">
                {t('payment.complete.pending', 'Payment Verification Pending')}
              </p>
              <p className="text-muted-foreground text-sm text-center mb-4">
                {t('payment.complete.pendingDetails', 'Your payment is being verified. This may take some time. Once verified, you will gain full access to matrimonial features.')}
              </p>
              <div className="flex gap-3">
                <Button 
                  variant="outline"
                  onClick={handleViewDashboard}
                >
                  {t('payment.complete.viewDashboard', 'Go to Dashboard')}
                </Button>
                <Button onClick={handleViewMatrimonial}>
                  {t('payment.complete.viewMatrimonial', 'Go to Matrimonial')}
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default PaymentCompletePage;