import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import AdminLayout from '@/components/admin/admin-layout';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Save, Settings2 } from 'lucide-react';

interface SystemSetting {
  key: string;
  value: string;
  description: string;
  updatedAt: string;
  updatedBy: number;
}

export default function SystemSettingsPage() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [settings, setSettings] = useState<SystemSetting[]>([]);
  const [savingKey, setSavingKey] = useState<string | null>(null);

  useEffect(() => {
    const loadSettings = async () => {
      try {
        setLoading(true);
        const response = await fetch('/api/system/settings');
        const data = await response.json();
        
        if (data.success && Array.isArray(data.settings)) {
          setSettings(data.settings);
        } else {
          setSettings([]);
        }
      } catch (error) {
        console.error('Error fetching system settings:', error);
        toast({
          title: t('admin.systemSettings.errorFetching', 'Error Fetching Settings'),
          description: t('admin.systemSettings.fetchingError', 'There was a problem loading the system settings.'),
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
    };
    
    loadSettings();
  }, [t, toast]);

  const updateSetting = async (key: string, value: string) => {
    try {
      setSavingKey(key);
      const response = await fetch(`/api/system/settings/${key}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ value }),
      });
      
      const data = await response.json();
      
      if (data.success && data.setting) {
        // Update the local settings state
        setSettings(prevSettings => 
          prevSettings.map(s => s.key === key ? data.setting : s)
        );
        
        toast({
          title: t('admin.systemSettings.saved', 'Setting Saved'),
          description: t('admin.systemSettings.settingSaved', `The setting "${key}" has been updated.`),
          variant: 'default',
        });
        
        return true;
      } else {
        throw new Error(data.error || 'Failed to update setting');
      }
    } catch (error) {
      console.error(`Error updating setting ${key}:`, error);
      toast({
        title: t('admin.systemSettings.error', 'Error'),
        description: t('admin.systemSettings.updateError', `Failed to update "${key}". Please try again.`),
        variant: 'destructive',
      });
      return false;
    } finally {
      setSavingKey(null);
    }
  };

  const getSettingValue = (key: string, defaultValue: string = '') => {
    const setting = settings.find(s => s.key === key);
    return setting ? setting.value : defaultValue;
  };

  // Payment Settings Form
  const PaymentSettingsSchema = z.object({
    matrimonial_payment_amount: z.string()
      .refine(val => !isNaN(Number(val)), {
        message: "Payment amount must be a valid number"
      })
      .refine(val => Number(val) > 0, {
        message: "Payment amount must be greater than 0"
      })
  });

  const paymentForm = useForm<z.infer<typeof PaymentSettingsSchema>>({
    resolver: zodResolver(PaymentSettingsSchema),
    defaultValues: {
      matrimonial_payment_amount: '500' // Default value
    }
  });

  // General Settings Form
  const GeneralSettingsSchema = z.object({
    profile_view_limit: z.string()
      .refine(val => !isNaN(Number(val)), {
        message: "View limit must be a valid number"
      })
      .refine(val => Number(val) >= 0, {
        message: "View limit must be greater than or equal to 0"
      }),
    matrimonial_link_visible: z.boolean()
  });

  const generalForm = useForm<z.infer<typeof GeneralSettingsSchema>>({
    resolver: zodResolver(GeneralSettingsSchema),
    defaultValues: {
      profile_view_limit: '3', // Default value
      matrimonial_link_visible: true // Default value
    }
  });

  // Update form values when settings are loaded
  useEffect(() => {
    if (settings.length > 0) {
      // Payment form
      const paymentAmount = getSettingValue('matrimonial_payment_amount', '500');
      paymentForm.setValue('matrimonial_payment_amount', paymentAmount);
      
      // General form
      const viewLimit = getSettingValue('profile_view_limit', '3');
      generalForm.setValue('profile_view_limit', viewLimit);
      
      const matrimonialVisible = getSettingValue('matrimonial_link_visible', 'true') === 'true';
      generalForm.setValue('matrimonial_link_visible', matrimonialVisible);
    }
  }, [settings]);

  const handlePaymentSettingsSubmit = async (values: z.infer<typeof PaymentSettingsSchema>) => {
    const success = await updateSetting('matrimonial_payment_amount', values.matrimonial_payment_amount);
    if (success) {
      paymentForm.reset(values);
    }
  };

  const handleGeneralSettingsSubmit = async (values: z.infer<typeof GeneralSettingsSchema>) => {
    const viewLimitSuccess = await updateSetting('profile_view_limit', values.profile_view_limit);
    const visibilitySuccess = await updateSetting('matrimonial_link_visible', values.matrimonial_link_visible.toString());
    
    if (viewLimitSuccess && visibilitySuccess) {
      generalForm.reset(values);
    }
  };

  return (
    <AdminLayout>
      <div className="container p-4 lg:p-6 space-y-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{t('admin.systemSettings.title', 'System Settings')}</h1>
            <p className="text-muted-foreground mt-1">
              {t('admin.systemSettings.subtitle', 'Manage system-wide configuration settings')}
            </p>
          </div>
          <Settings2 className="h-10 w-10 text-primary" />
        </div>
        
        {loading ? (
          <div className="flex justify-center items-center p-8">
            <Loader2 className="mr-2 h-8 w-8 animate-spin" />
            <p>{t('admin.systemSettings.loading', 'Loading settings...')}</p>
          </div>
        ) : (
          <Tabs defaultValue="general" className="space-y-6">
            <TabsList className="mb-4">
              <TabsTrigger value="general">{t('admin.systemSettings.general', 'General')}</TabsTrigger>
              <TabsTrigger value="payment">{t('admin.systemSettings.payment', 'Payment')}</TabsTrigger>
            </TabsList>
            
            {/* General Settings */}
            <TabsContent value="general" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>{t('admin.systemSettings.generalSettings', 'General Settings')}</CardTitle>
                  <CardDescription>
                    {t('admin.systemSettings.generalSettingsDescription', 'Configure system-wide general settings')}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Form {...generalForm}>
                    <form onSubmit={generalForm.handleSubmit(handleGeneralSettingsSubmit)} className="space-y-6">
                      <FormField
                        control={generalForm.control}
                        name="profile_view_limit"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>{t('admin.systemSettings.profileViewLimit', 'Profile View Limit')}</FormLabel>
                            <FormControl>
                              <Input {...field} type="number" min="0" />
                            </FormControl>
                            <FormDescription>
                              {t('admin.systemSettings.profileViewLimitDescription', 'Maximum number of matrimonial profiles a user can view per day')}
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={generalForm.control}
                        name="matrimonial_link_visible"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                            <div className="space-y-0.5">
                              <FormLabel className="text-base">
                                {t('admin.systemSettings.matrimonialLinkVisible', 'Show Matrimonial Link')}
                              </FormLabel>
                              <FormDescription>
                                {t('admin.systemSettings.matrimonialLinkVisibleDescription', 'Whether to show the matrimonial link in the navigation')}
                              </FormDescription>
                            </div>
                            <FormControl>
                              <Switch
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      
                      <Button 
                        type="submit" 
                        className="w-full"
                        disabled={savingKey === 'profile_view_limit' || savingKey === 'matrimonial_link_visible'}
                      >
                        {(savingKey === 'profile_view_limit' || savingKey === 'matrimonial_link_visible') ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            {t('admin.systemSettings.saving', 'Saving...')}
                          </>
                        ) : (
                          <>
                            <Save className="mr-2 h-4 w-4" />
                            {t('admin.systemSettings.saveSettings', 'Save Settings')}
                          </>
                        )}
                      </Button>
                    </form>
                  </Form>
                </CardContent>
              </Card>
            </TabsContent>
            
            {/* Payment Settings */}
            <TabsContent value="payment" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>{t('admin.systemSettings.paymentSettings', 'Payment Settings')}</CardTitle>
                  <CardDescription>
                    {t('admin.systemSettings.paymentSettingsDescription', 'Configure payment related settings')}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Form {...paymentForm}>
                    <form onSubmit={paymentForm.handleSubmit(handlePaymentSettingsSubmit)} className="space-y-6">
                      <FormField
                        control={paymentForm.control}
                        name="matrimonial_payment_amount"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>{t('admin.systemSettings.matrimonialPaymentAmount', 'Matrimonial Payment Amount')}</FormLabel>
                            <div className="relative">
                              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">₹</span>
                              <FormControl>
                                <Input {...field} type="number" min="1" className="pl-8" />
                              </FormControl>
                            </div>
                            <FormDescription>
                              {t('admin.systemSettings.matrimonialPaymentAmountDescription', 'Amount to charge for matrimonial profile access')}
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <Button 
                        type="submit" 
                        className="w-full"
                        disabled={savingKey === 'matrimonial_payment_amount'}
                      >
                        {savingKey === 'matrimonial_payment_amount' ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            {t('admin.systemSettings.saving', 'Saving...')}
                          </>
                        ) : (
                          <>
                            <Save className="mr-2 h-4 w-4" />
                            {t('admin.systemSettings.saveSettings', 'Save Settings')}
                          </>
                        )}
                      </Button>
                    </form>
                  </Form>
                </CardContent>
                <CardFooter className="bg-amber-50 border-t border-amber-100">
                  <div className="text-amber-700 text-sm">
                    <p className="font-medium">{t('admin.systemSettings.paymentSettingsWarning', 'Warning')}</p>
                    <p className="mt-1">{t('admin.systemSettings.paymentSettingsWarningDescription', 'Changing payment amounts will affect new payments only. Existing payments will not be affected.')}</p>
                  </div>
                </CardFooter>
              </Card>
            </TabsContent>
          </Tabs>
        )}
      </div>
    </AdminLayout>
  );
}