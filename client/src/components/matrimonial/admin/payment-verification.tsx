import React, { useState, useEffect, useTransition } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CheckIcon, XIcon, AlertCircle, CreditCard, ExternalLinkIcon, Loader2, ChevronLeft, ChevronRight } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useTranslation } from 'react-i18next';

// Define the profile type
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

/**
 * Payment Verification Component
 * This component handles the admin payment verification functionality
 */
const PaymentVerification: React.FC = () => {
  const { t } = useTranslation();
  const { toast } = useToast();
  
  // State
  const [activeTab, setActiveTab] = useState<string>('pending');
  const [isPending, startTransition] = useTransition();
  const [profiles, setProfiles] = useState<MatrimonialProfile[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<Error | null>(null);
  const [isUpdating, setIsUpdating] = useState<boolean>(false);
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [totalRecords, setTotalRecords] = useState<number>(0);
  const [hasNext, setHasNext] = useState<boolean>(false);
  const [hasPrevious, setHasPrevious] = useState<boolean>(false);
  const recordsPerPage = 5;
  
  // Fetch profiles when active tab or page changes
  useEffect(() => {
    let isMounted = true;
    
    const fetchProfiles = async () => {
      if (!isMounted) return;
      
      setIsLoading(true);
      setError(null);
      
      try {
        // Validate the status value before making the API call
        const validStatuses = ['pending', 'verified', 'rejected'];
        const status = validStatuses.includes(activeTab) ? activeTab : 'pending';
        
        console.log(`Fetching profiles with payment status: ${status}, page: ${currentPage}`);
        const response = await fetch(`/api/matrimonial/profiles/by-payment-status?status=${status}&page=${currentPage}&limit=${recordsPerPage}`);
        
        if (!response.ok) {
          const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
          console.error(`API Error (${response.status}):`, errorData);
          if (!isMounted) return;
          throw new Error(errorData.error || `Failed to fetch profiles (Status ${response.status})`);
        }
        
        const data = await response.json();
        console.log(`Fetched ${data?.profiles?.length || 0} profiles with status ${status}, total: ${data?.total || 0}`);
        
        if (!isMounted) return;
        
        // Use startTransition to avoid blocking the UI during state update
        startTransition(() => {
          setProfiles(Array.isArray(data.profiles) ? data.profiles : []);
          setTotalRecords(data.total || 0);
          setTotalPages(data.totalPages || 1);
          setHasNext(data.hasNext || false);
          setHasPrevious(data.hasPrevious || false);
        });
      } catch (err) {
        console.error("Error fetching payment profiles:", err);
        if (!isMounted) return;
        setError(err instanceof Error ? err : new Error('Failed to load payment profiles'));
        setProfiles([]);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };
    
    fetchProfiles();
    
    return () => {
      isMounted = false;
    };
  }, [activeTab, currentPage]);

  // Safe tab change handler that uses startTransition
  const handleTabChange = (value: string) => {
    startTransition(() => {
      setActiveTab(value);
      setCurrentPage(1); // Reset to first page when changing tabs
    });
  };
  
  // Pagination handlers
  const handleNextPage = () => {
    if (hasNext) {
      setCurrentPage(prev => prev + 1);
    }
  };
  
  const handlePreviousPage = () => {
    if (hasPrevious) {
      setCurrentPage(prev => prev - 1);
    }
  };
  
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  // Update payment status
  const updatePaymentStatus = async (id: number, status: string, adminComment?: string) => {
    setIsUpdating(true);
    
    try {
      console.log(`Updating payment status for profile ${id} to ${status}`);
      
      const response = await fetch(`/api/matrimonial/profile/${id}/payment-status`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status, adminComment }),
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
        console.error(`Update error (${response.status}):`, errorData);
        throw new Error(errorData.error || 'Failed to update payment status');
      }
      
      // Refetch the profiles with the current status and page
      const updatedResponse = await fetch(`/api/matrimonial/profiles/by-payment-status?status=${activeTab}&page=${currentPage}&limit=${recordsPerPage}`);
      if (updatedResponse.ok) {
        const updatedData = await updatedResponse.json();
        startTransition(() => {
          setProfiles(Array.isArray(updatedData.profiles) ? updatedData.profiles : []);
          setTotalRecords(updatedData.total || 0);
          setTotalPages(updatedData.totalPages || 1);
          setHasNext(updatedData.hasNext || false);
          setHasPrevious(updatedData.hasPrevious || false);
        });
      }
      
      toast({
        title: t('paymentVerification.statusUpdated', 'Payment status updated'),
        description: t('paymentVerification.statusUpdatedSuccess', 'Profile payment status has been updated successfully'),
      });
    } catch (error) {
      console.error("Error updating payment status:", error);
      toast({
        variant: 'destructive',
        title: t('paymentVerification.statusUpdateFailed', 'Failed to update payment status'),
        description: error instanceof Error ? error.message : t('paymentVerification.tryAgain', 'Please try again later'),
      });
    } finally {
      setIsUpdating(false);
    }
  };

  // Handle verification
  const handleVerify = (id: number) => {
    updatePaymentStatus(id, 'verified');
  };

  // Handle rejection
  const handleReject = (id: number) => {
    const reason = prompt(t('paymentVerification.rejectReason', 'Enter reason for rejection (optional):'));
    updatePaymentStatus(id, 'rejected', reason || undefined);
  };

  // Format date
  const formatDate = (dateString: string | null) => {
    if (!dateString) return '';
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return 'Invalid date';
      
      return new Intl.DateTimeFormat('en-IN', {
        year: 'numeric',
        month: 'short',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      }).format(date);
    } catch (error) {
      console.error("Date formatting error:", error);
      return 'Date error';
    }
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
                <div className="flex flex-col items-center">
                  <Loader2 className="h-8 w-8 animate-spin mb-2 text-primary" />
                  <p className="text-sm text-muted-foreground">Loading profiles...</p>
                </div>
              </div>
            ) : error ? (
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center text-destructive gap-2">
                    <AlertCircle size={20} />
                    <p>{t('paymentVerification.loadError', 'Error loading payment data')}: {error.message}</p>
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
              <div className="space-y-6">
                {/* Pagination info */}
                <div className="flex justify-between items-center">
                  <div className="text-sm text-muted-foreground">
                    Showing {profiles.length} of {totalRecords} profiles
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Page {currentPage} of {totalPages}
                  </div>
                </div>
                
                {/* Profiles grid */}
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
                            disabled={isUpdating}
                          >
                            <CheckIcon className="h-4 w-4 mr-1" />
                            {t('paymentVerification.verify', 'Verify')}
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="flex-1"
                            onClick={() => handleReject(profile.id)}
                            disabled={isUpdating}
                          >
                            <XIcon className="h-4 w-4 mr-1" />
                            {t('paymentVerification.reject', 'Reject')}
                          </Button>
                        </CardFooter>
                      )}
                    </Card>
                  ))}
                </div>
                
                {/* Pagination controls */}
                {totalPages > 1 && (
                  <div className="flex justify-center items-center space-x-2 mt-6">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handlePreviousPage}
                      disabled={!hasPrevious}
                      className="flex items-center gap-2"
                    >
                      <ChevronLeft className="h-4 w-4" />
                      Previous
                    </Button>
                    
                    {/* Page numbers */}
                    <div className="flex space-x-1">
                      {[...Array(totalPages)].map((_, index) => {
                        const pageNumber = index + 1;
                        return (
                          <Button
                            key={pageNumber}
                            variant={currentPage === pageNumber ? "default" : "outline"}
                            size="sm"
                            onClick={() => handlePageChange(pageNumber)}
                            className="min-w-[32px]"
                          >
                            {pageNumber}
                          </Button>
                        );
                      })}
                    </div>
                    
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleNextPage}
                      disabled={!hasNext}
                      className="flex items-center gap-2"
                    >
                      Next
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </div>
            )}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
};

export default PaymentVerification;