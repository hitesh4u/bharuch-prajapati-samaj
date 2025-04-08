import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useTranslation } from "react-i18next";
import { BarChart, AreaChart, PieChart } from 'recharts';
import {
  XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, Bar, Area, Pie, Cell
} from 'recharts';
import { Button } from "@/components/ui/button";
import { ExternalLink } from "lucide-react";

interface AnalyticsDemoProps {
  gaUrl?: string;
}

export default function AnalyticsDemo({ gaUrl = "https://analytics.google.com" }: AnalyticsDemoProps) {
  const { t } = useTranslation('admin');

  // Sample data for demonstration purposes
  const pageViewData = [
    { name: t('jan', 'Jan'), views: 240 },
    { name: t('feb', 'Feb'), views: 300 },
    { name: t('mar', 'Mar'), views: 280 },
    { name: t('apr', 'Apr'), views: 320 },
    { name: t('may', 'May'), views: 450 },
    { name: t('jun', 'Jun'), views: 380 },
  ];

  const userSessionData = [
    { name: t('jan', 'Jan'), users: 120 },
    { name: t('feb', 'Feb'), users: 160 },
    { name: t('mar', 'Mar'), users: 180 },
    { name: t('apr', 'Apr'), users: 190 },
    { name: t('may', 'May'), users: 230 },
    { name: t('jun', 'Jun'), users: 210 },
  ];

  const conversionData = [
    { name: t('completed', 'Completed'), value: 65 },
    { name: t('pending', 'Pending'), value: 25 },
    { name: t('abandoned', 'Abandoned'), value: 10 },
  ];

  const colors = ['#4F46E5', '#10B981', '#F59E0B', '#EF4444'];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle>{t('analytics.pageViews', 'Page Views')}</CardTitle>
            <CardDescription>{t('analytics.pageViewsDescription', 'Total page views tracked in Google Analytics')}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[200px] mt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={pageViewData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="views" fill="#4F46E5" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle>{t('analytics.userSessions', 'User Sessions')}</CardTitle>
            <CardDescription>{t('analytics.userSessionsDescription', 'Active user sessions')}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[200px] mt-2">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={userSessionData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Area type="monotone" dataKey="users" fill="#10B981" stroke="#10B981" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle>{t('analytics.conversionRate', 'Conversion Rate')}</CardTitle>
            <CardDescription>{t('analytics.conversionRateDescription', 'Matrimonial profile completion rate')}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[200px] mt-2 flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={conversionData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {conversionData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex justify-center mt-6">
        <Button variant="outline" size="lg" className="flex items-center gap-2" onClick={() => window.open(gaUrl, '_blank')}>
          <ExternalLink className="h-4 w-4" />
          <span>{t('analytics.viewAnalyticsConsole', 'View in Google Analytics Console')}</span>
        </Button>
      </div>
    </div>
  );
}