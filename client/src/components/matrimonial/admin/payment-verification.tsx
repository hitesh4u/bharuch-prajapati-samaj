import React, { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardFooter, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { 
  Table, 
  TableBody, 
  TableCaption, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Tabs, 
  TabsContent, 
  TabsList, 
  TabsTrigger 
} from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Loader2, CheckCircle, XCircle, Search } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useTranslation } from 'react-i18next';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

type ProfilePayment = {
  id: number;
  name: string;
  userId: number;
  paymentStatus: 'pending' | 'paid' | 'failed';
  paymentReference: string | null;
  paymentDate: string | null;
  paymentAmount: number | null;
  createdAt: string;
};

export default function PaymentVerification() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [profileIdToVerify, setProfileIdToVerify] = useState<number | null>(null);
  const [paymentReference, setPaymentReference] = useState('');

  // Fetch all profiles with pending payments
  const { data: pendingPayments, isLoading, refetch } = useQuery<ProfilePayment[]>({
    queryKey: ['/api/payments/pending'],
    queryFn: async () => {
      const res = await apiRequest('GET', '/api/payments/pending');
      if (!res.ok) {
        throw new Error('Failed to fetch pending payments');
      }
      return res.json();
    },
  });

  // Mutation for updating payment status
  const verifyPaymentMutation = useMutation({
    mutationFn: async ({ profileId, paymentReference }: { profileId: number; paymentReference: string }) => {
      const res = await apiRequest('POST', `/api/payments/manual-update/${profileId}`, {
        paymentStatus: 'paid',
        paymentReference,
        paymentAmount: 500, // This should be fetched from system settings
      });
      
      if (!res.ok) {
        throw new Error('Failed to verify payment');
      }
      
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: t('matrimonial.payment.verificationSuccess', 'Payment Verified'),
        description: t('matrimonial.payment.userRoleUpdated', 'User role has been upgraded to "matrimonial"'),
      });
      
      // Reset state and refetch data
      setProfileIdToVerify(null);
      setPaymentReference('');
      refetch();
      
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: ['/api/payments/pending'] });
      queryClient.invalidateQueries({ queryKey: ['/api/matrimonial/profiles/admin/all'] });
    },
    onError: (error) => {
      console.error('Payment verification error:', error);
      toast({
        title: t('matrimonial.payment.verificationError', 'Verification Failed'),
        description: error instanceof Error ? error.message : 'An unknown error occurred',
        variant: 'destructive',
      });
    },
  });

  // Filter profiles based on search query
  const filteredPayments = pendingPayments?.filter(payment => {
    if (!searchQuery) return true;
    
    // Convert to lowercase for case-insensitive search
    const query = searchQuery.toLowerCase();
    return (
      payment.name.toLowerCase().includes(query) ||
      payment.paymentReference?.toLowerCase().includes(query) || 
      payment.id.toString().includes(query)
    );
  });

  const handleVerifyPayment = (profileId: number) => {
    setProfileIdToVerify(profileId);
    setPaymentReference(''); // Reset reference number
  };

  const confirmVerification = () => {
    if (!profileIdToVerify) return;
    
    verifyPaymentMutation.mutate({
      profileId: profileIdToVerify,
      paymentReference: paymentReference || `MANUAL-${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
    });
  };

  if (isLoading) {
    return (
      <Card className="w-full">
        <CardContent className="pt-6">
          <div className="flex justify-center items-center h-40">
            <Loader2 className="h-8 w-8 animate-spin text-purple-600" />
            <span className="ml-2 text-lg text-purple-600">Loading payments...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Payment Verification</CardTitle>
        <CardDescription>
          Manually verify payments and upgrade users to matrimonial role
        </CardDescription>
      </CardHeader>
      
      <CardContent>
        <div className="flex items-center space-x-2 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search by name or payment reference..."
              className="pl-8"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Button
            variant="outline"
            onClick={() => refetch()}
            className="flex items-center gap-1"
          >
            <span>Refresh</span>
          </Button>
        </div>
        
        {filteredPayments && filteredPayments.length > 0 ? (
          <Table>
            <TableCaption>List of profiles with pending payments</TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Payment Ref</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredPayments.map((payment) => (
                <TableRow key={payment.id} className={payment.paymentStatus === 'pending' ? 'bg-amber-50' : ''}>
                  <TableCell>{payment.id}</TableCell>
                  <TableCell className="font-medium">{payment.name}</TableCell>
                  <TableCell>{payment.paymentReference || '-'}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        payment.paymentStatus === 'paid' ? 'default' :
                        payment.paymentStatus === 'pending' ? 'secondary' : 'destructive'
                      }
                    >
                      {payment.paymentStatus}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {payment.paymentDate 
                      ? new Date(payment.paymentDate).toLocaleDateString() 
                      : new Date(payment.createdAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="text-right">
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button 
                          variant="outline" 
                          size="sm"
                          className="text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"
                          onClick={() => handleVerifyPayment(payment.id)}
                        >
                          Verify Payment
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Verify Payment</DialogTitle>
                          <DialogDescription>
                            This will mark the payment as verified and upgrade the user to matrimonial role.
                          </DialogDescription>
                        </DialogHeader>
                        
                        <div className="grid gap-4 py-4">
                          <div className="grid gap-2">
                            <Label htmlFor="reference">Payment Reference (optional)</Label>
                            <Input
                              id="reference"
                              placeholder="Enter UPI/Bank reference number"
                              value={paymentReference}
                              onChange={(e) => setPaymentReference(e.target.value)}
                            />
                            <p className="text-sm text-muted-foreground">
                              If left blank, a reference will be auto-generated
                            </p>
                          </div>
                        </div>
                        
                        <DialogFooter>
                          <Button 
                            type="submit" 
                            disabled={verifyPaymentMutation.isPending}
                            onClick={confirmVerification}
                            className="bg-emerald-600 hover:bg-emerald-700"
                          >
                            {verifyPaymentMutation.isPending ? (
                              <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Verifying</>
                            ) : (
                              <>Confirm Verification</>
                            )}
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <div className="py-12 text-center bg-gray-50 rounded-md">
            <CheckCircle className="mx-auto h-12 w-12 text-green-300 mb-4" />
            <h3 className="text-lg font-medium text-gray-900">No Pending Payments</h3>
            <p className="text-gray-500 mt-2">
              There are no profiles with pending payments that require verification
            </p>
          </div>
        )}
      </CardContent>
      
      <CardFooter className="bg-blue-50 border-t border-blue-100">
        <div className="text-sm text-blue-700">
          <p>Once verified, users will automatically be upgraded to matrimonial role and will be able to access all matrimonial features.</p>
        </div>
      </CardFooter>
    </Card>
  );
}