import React, { Suspense } from 'react';
import { useLocation, Link } from 'wouter';
import { useAuth } from '@/hooks/use-auth';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Users, Heart, Settings, Home, GraduationCap, MessageCircle, Sliders, CreditCard, Loader2, BookOpen, Bell } from 'lucide-react';

// Fallback loading component
const AdminContentFallback = () => (
  <div className="flex items-center justify-center p-8 min-h-[70vh]">
    <div className="text-center">
      <Loader2 className="h-10 w-10 animate-spin mx-auto mb-4 text-primary" />
      <p className="text-muted-foreground">Loading admin content...</p>
    </div>
  </div>
);

interface AdminLayoutProps {
  children: React.ReactNode;
}

// Admin layout content that wraps the children
const AdminLayoutContent = ({ children }: AdminLayoutProps) => {
  const [location] = useLocation();
  const { user } = useAuth();
  const { t } = useTranslation(['admin', 'common']);

  // Define sidebar navigation items
  const navItems = [
    {
      title: t('dashboard', 'Dashboard'),
      href: "/admin",
      icon: Home,
    },
    {
      title: t('members', 'Members'),
      href: "/admin/users",
      icon: Users,
    },
    {
      title: t('careerGuidance', 'Career Guidance'),
      href: "/admin/career-guidance",
      icon: GraduationCap,
    },
    {
      title: t('matrimonialTitle', 'Matrimonial Management'),
      href: "/admin/matrimonial",
      icon: Heart,
    },
    {
      title: t('notebookRegistrations', 'Notebook Registrations'),
      href: "/admin/notebook-registrations",
      icon: BookOpen,
    },
    {
      title: t('paymentVerification', 'Payment Verification'),
      href: "/admin/payment-verification",
      icon: CreditCard,
    },
    {
      title: t('whatsappBroadcast', 'WhatsApp Broadcast'),
      href: "/admin/whatsapp-broadcast",
      icon: MessageCircle,
    },
    {
      title: t('notificationRecipients', 'Notification Recipients'),
      href: "/admin/notification-recipients",
      icon: Bell,
    },
    {
      title: t('settings', 'Settings'),
      href: "/admin/settings",
      icon: Settings,
    },
    {
      title: t('systemSettings', 'System Settings'),
      href: "/admin/system-settings",
      icon: Sliders,
    },
  ];

  return (
    <div className="flex min-h-screen bg-muted/10">
      {/* Sidebar */}
      <div className="hidden md:flex md:w-64 md:flex-col">
        <div className="flex flex-col flex-grow overflow-y-auto border-r border-muted/30 bg-white p-4">
          <div className="mb-4 p-4 border-b">
            <h2 className="text-lg font-semibold">{t('admin', 'Admin Panel')}</h2>
            <p className="text-sm text-muted-foreground">
              {user?.username}
            </p>
          </div>
          <div className="space-y-1">
            {navItems.map((item) => (
              <Link key={item.href} href={item.href}>
                <Button
                  variant={location === item.href ? "secondary" : "ghost"}
                  className="w-full justify-start"
                >
                  <item.icon className="mr-2 h-4 w-4" />
                  {item.title}
                </Button>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Mobile navigation */}
      <div className="md:hidden w-full bg-white p-4 border-b">
        <div className="flex justify-between items-center">
          <h2 className="text-lg font-semibold">{t('admin', 'Admin Panel')}</h2>
          <Link href="/admin">
            <Button variant="outline" size="sm">
              <Home className="h-4 w-4" />
            </Button>
          </Link>
        </div>
        <div className="flex overflow-x-auto py-2 gap-2">
          {navItems.map((item) => (
            <Link key={item.href} href={item.href}>
              <Button
                variant={location === item.href ? "secondary" : "outline"}
                size="sm"
                className="flex-shrink-0"
              >
                <item.icon className="mr-1 h-4 w-4" />
                {item.title}
              </Button>
            </Link>
          ))}
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col">
        <main className="flex-1 bg-muted/10">
          <Suspense fallback={<AdminContentFallback />}>
            {children}
          </Suspense>
        </main>
      </div>
    </div>
  );
};

// Main exported component with error boundary
const AdminLayout = (props: AdminLayoutProps) => {
  return (
    <Suspense fallback={<AdminContentFallback />}>
      <AdminLayoutContent {...props} />
    </Suspense>
  );
};

export default AdminLayout;