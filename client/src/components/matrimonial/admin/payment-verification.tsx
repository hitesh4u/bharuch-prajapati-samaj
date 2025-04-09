import React, { useState, useEffect, useTransition } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { CheckIcon, XIcon, AlertCircle, CreditCard, DownloadIcon, ExternalLinkIcon, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useTranslation } from 'react-i18next';

interface MatrimonialProfile {
  id: number;
  name: string;
  uniqueId: string;
  email: string;
  contact: string;
  paymentStatus: string;
  paymentAmount: string | null;
  paymentReference: string | null;
  paymentDate: string | null;
  paymentProof: string | null;
  createdAt: string;
}

const PaymentVerification: React.FC = () => {
  const { t } = useTranslation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<string>('pending');
  const [isPending, startTransition] = useTransition();
  const [localProfiles, setLocalProfiles] = useState<MatrimonialProfile[]>([]);

  // Safe tab change handler that uses startTransition
  const handleTabChange = (value: string) => {
    startTransition(() => {
      setActiveTab(value);
    });
  };

  // Fetch profiles based on payment status
  const { data: profiles = [], isLoading, error } = useQuery({
    queryKey: ['/api/matrimonial/profiles/by-payment-status', activeTab],
    queryFn: async () => {
      try {
        // Validate the status value before making the API call
        const validStatuses = ['pending', 'verified', 'rejected'];
        const status = validStatuses.includes(activeTab) ? activeTab : 'pending';
        
        console.log(`Fetching profiles with payment status: ${status}`);
        const response = await fetch(`/api/matrimonial/profiles/by-payment-status?status=${status}`);
        const data = await response.json();
        
        if (!response.ok) {
          console.error(`API Error (${response.status}):`, data);
          throw new Error(data.error || 'Failed to fetch profiles');
        }
        
        // Update local state in a transition
        startTransition(() => {
          setLocalProfiles(data);
        });
        return data;
      } catch (err) {
        console.error("Error fetching payment profiles:", err);
        // Return empty array to avoid null/undefined errors in the UI
        return [];
      }
    },
    refetchOnWindowFocus: false,
    staleTime: 30000, // 30 seconds
    // Add a retry configuration to handle temporary issues
    retry: 1,
    retryDelay: 1000,
  });

  // Mutation for updating payment status
  const updatePaymentStatus = useMutation({
    mutationFn: async ({ id, status, adminComment }: { id: number; status: string; adminComment?: string }) => {
      const response = await fetch(`/api/matrimonial/profile/${id}/payment-status`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status, adminComment }),
      });
      
      if (!response.ok) {
        throw new Error('Failed to update payment status');
      }
      
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/matrimonial/profiles/by-payment-status'] });
      toast({
        title: t('paymentVerification.statusUpdated', 'Payment status updated'),
        description: t('paymentVerification.statusUpdatedSuccess', 'Profile payment status has been updated successfully'),
      });
    },
    onError: (error: any) => {
      toast({
        variant: 'destructive',
        title: t('paymentVerification.statusUpdateFailed', 'Failed to update payment status'),
        description: error.message || t('paymentVerification.tryAgain', 'Please try again later'),
      });
    },
  });

  // Handle verification
  const handleVerify = (id: number) => {
    updatePaymentStatus.mutate({ id, status: 'verified' });
  };

  // Handle rejection
  const handleReject = (id: number) => {
    const reason = prompt(t('paymentVerification.rejectReason', 'Enter reason for rejection (optional):'));
    updatePaymentStatus.mutate({ 
      id, 
      status: 'rejected',
      adminComment: reason || undefined 
    });
  };

  // Format date
  const formatDate = (dateString: string | null) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-IN', {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  };

  return (
    <div className="space-y-6">
      <Tabs defaultValue="pending" value={activeTab} onValueChange={handleTabChange} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="pending">
            {t('paymentVerification.pending', 'Pending')}
            {activeTab === 'pending' && profiles.length > 0 && (
              <Badge variant="destructive" className="ml-2">{profiles.length}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="verified">{t('paymentVerification.verified', 'Verified')}</TabsTrigger>
          <TabsTrigger value="rejected">{t('paymentVerification.rejected', 'Rejected')}</TabsTrigger>
        </TabsList>

        {['pending', 'verified', 'rejected'].map((status) => (
          <TabsContent key={status} value={status} className="mt-6">
            {isLoading ? (
              <div className="flex items-center justify-center p-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : error ? (
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center text-destructive gap-2">
                    <AlertCircle size={20} />
                    <p>{t('paymentVerification.loadError', 'Error loading payment data')}</p>
                  </div>
                </CardContent>
              </Card>
            ) : profiles.length === 0 ? (
              <Card>
                <CardContent className="pt-6">
                  <div className="flex flex-col items-center justify-center p-6 text-center">
                    <CreditCard size={48} className="text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium">
                      {t('paymentVerification.noProfiles', 'No profiles found')}
                    </h3>
                    <p className="text-muted-foreground">
                      {t('paymentVerification.noProfilesWithStatus', 'There are no profiles with {{status}} payment status', { status })}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {profiles.map((profile: MatrimonialProfile) => (
                  <Card key={profile.id} className="overflow-hidden">
                    <CardHeader className="pb-2">
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle className="text-lg">{profile.name}</CardTitle>
                          <CardDescription>{profile.uniqueId}</CardDescription>
                        </div>
                        <Badge 
                          variant={
                            profile.paymentStatus === 'verified' ? 'default' : 
                            profile.paymentStatus === 'rejected' ? 'destructive' : 
                            'outline'
                          }
                        >
                          {profile.paymentStatus}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="pb-2">
                      <div className="space-y-2 text-sm">
                        <div className="grid grid-cols-3 gap-1">
                          <span className="text-muted-foreground">{t('profile.email', 'Email')}:</span>
                          <span className="col-span-2 font-medium">{profile.email}</span>
                        </div>
                        <div className="grid grid-cols-3 gap-1">
                          <span className="text-muted-foreground">{t('profile.contact', 'Contact')}:</span>
                          <span className="col-span-2 font-medium">{profile.contact}</span>
                        </div>
                        <div className="grid grid-cols-3 gap-1">
                          <span className="text-muted-foreground">{t('profile.amount', 'Amount')}:</span>
                          <span className="col-span-2 font-medium">₹{profile.paymentAmount || 'N/A'}</span>
                        </div>
                        <div className="grid grid-cols-3 gap-1">
                          <span className="text-muted-foreground">{t('profile.reference', 'Reference')}:</span>
                          <span className="col-span-2 font-medium">{profile.paymentReference || 'N/A'}</span>
                        </div>
                        <div className="grid grid-cols-3 gap-1">
                          <span className="text-muted-foreground">{t('profile.date', 'Date')}:</span>
                          <span className="col-span-2 font-medium">{formatDate(profile.paymentDate) || 'N/A'}</span>
                        </div>
                        <div className="grid grid-cols-3 gap-1">
                          <span className="text-muted-foreground">{t('profile.created', 'Created')}:</span>
                          <span className="col-span-2 font-medium">{formatDate(profile.createdAt)}</span>
                        </div>
                        
                        {profile.paymentProof && (
                          <div className="mt-3">
                            <Button 
                              variant="outline" 
                              size="sm" 
                              className="w-full"
                              onClick={() => profile.paymentProof && window.open(profile.paymentProof, '_blank')}
                            >
                              <ExternalLinkIcon className="h-4 w-4 mr-2" />
                              {t('paymentVerification.viewProof', 'View Payment Proof')}
                            </Button>
                          </div>
                        )}
                      </div>
                    </CardContent>
                    
                    {status === 'pending' && (
                      <CardFooter className="flex gap-2 pt-2">
                        <Button 
                          variant="default" 
                          size="sm" 
                          className="flex-1"
                          onClick={() => handleVerify(profile.id)}
                          disabled={updatePaymentStatus.isPending}
                        >
                          <CheckIcon className="h-4 w-4 mr-1" />
                          {t('paymentVerification.verify', 'Verify')}
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="flex-1"
                          onClick={() => handleReject(profile.id)}
                          disabled={updatePaymentStatus.isPending}
                        >
                          <XIcon className="h-4 w-4 mr-1" />
                          {t('paymentVerification.reject', 'Reject')}
                        </Button>
                      </CardFooter>
                    )}
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
};

export default PaymentVerification;