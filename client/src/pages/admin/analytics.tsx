import React, { useEffect, Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import AdminLayout from '@/components/admin/admin-layout';
import AnalyticsDemo from '@/components/analytics/AnalyticsDemo';
import { useAnalytics } from '@/hooks/use-analytics';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Save, BarChart, LineChart, PieChart } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

// Analytics content wrapped in lazy loading
const AnalyticsContent = () => {
  const { t } = useTranslation(['admin', 'common']);
  const { trackPageView } = useAnalytics();
  
  useEffect(() => {
    // Track page view when the component mounts
    trackPageView({
      pageTitle: t('analytics.title', 'Analytics Dashboard'),
      pagePath: '/admin/analytics'
    });
  }, [trackPageView, t]);

  // Google Analytics Measurement ID
  const [measurementId, setMeasurementId] = React.useState("G-Z8G3ZRNL0G");
  
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">
          {t('analytics.title', 'Analytics Dashboard')}
        </h1>
        <p className="text-muted-foreground">
          {t('analytics.description', 'View and manage analytics for your community platform')}
        </p>
      </div>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">
            <BarChart className="h-4 w-4 mr-2" />
            {t('analytics.overview', 'Overview')}
          </TabsTrigger>
          <TabsTrigger value="settings">
            <LineChart className="h-4 w-4 mr-2" />
            {t('analytics.settings', 'Settings')}
          </TabsTrigger>
          <TabsTrigger value="matrimonial">
            <PieChart className="h-4 w-4 mr-2" />
            {t('analytics.matrimonial', 'Matrimonial Analytics')}
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="overview" className="space-y-4">
          <AnalyticsDemo />
        </TabsContent>
        
        <TabsContent value="settings" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>{t('analytics.configuration', 'Configuration')}</CardTitle>
              <CardDescription>
                {t('analytics.configDescription', 'Configure your Google Analytics integration')}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="measurement-id">{t('analytics.measurementId', 'Google Analytics Measurement ID')}</Label>
                <Input 
                  id="measurement-id" 
                  placeholder="G-XXXXXXXXXX" 
                  value={measurementId}
                  onChange={(e) => setMeasurementId(e.target.value)}
                />
                <p className="text-sm text-muted-foreground">
                  {t('analytics.measurementIdHelp', 'Enter your Google Analytics 4 measurement ID (format: G-XXXXXXXXXX)')}
                </p>
              </div>
            </CardContent>
            <CardFooter>
              <Button>
                <Save className="mr-2 h-4 w-4" />
                {t('save', 'Save', { ns: 'common' })}
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>
        
        <TabsContent value="matrimonial" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>{t('analytics.matrimonialTitle', 'Matrimonial Analytics')}</CardTitle>
              <CardDescription>
                {t('analytics.matrimonialDescription', 'Analyze matrimonial profile metrics and user engagement')}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-xl">{t('analytics.profileViews', 'Profile Views')}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold">324</div>
                    <p className="text-xs text-muted-foreground">+32% {t('analytics.fromLastMonth', 'from last month')}</p>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-xl">{t('analytics.activeProfiles', 'Active Profiles')}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold">42</div>
                    <p className="text-xs text-muted-foreground">+8% {t('analytics.fromLastMonth', 'from last month')}</p>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-xl">{t('analytics.successRate', 'Success Rate')}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold">18%</div>
                    <p className="text-xs text-muted-foreground">+5% {t('analytics.fromLastMonth', 'from last month')}</p>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

// Loading skeleton for analytics
const AnalyticsLoadingSkeleton = () => {
  return (
    <div className="flex flex-col gap-6 p-6">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-10 w-1/3" />
        <Skeleton className="h-4 w-2/3" />
      </div>
      <div className="space-y-4">
        <Skeleton className="h-10 w-80" />
        <div className="grid gap-6 grid-cols-1 md:grid-cols-3">
          <Skeleton className="h-[300px] w-full" />
          <Skeleton className="h-[300px] w-full" />
          <Skeleton className="h-[300px] w-full" />
        </div>
      </div>
    </div>
  );
};

// Main export component with proper Suspense handling
export default function AnalyticsPage() {
  return (
    <AdminLayout>
      <div className="p-6">
        <Suspense fallback={<AnalyticsLoadingSkeleton />}>
          <AnalyticsContent />
        </Suspense>
      </div>
    </AdminLayout>
  );
}