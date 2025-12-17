import { useAuth } from "@/hooks/use-auth";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Users, Heart, Settings, ChevronRight, GraduationCap, MessageCircle, CreditCard, BookOpen, Database, IndianRupee, Image } from "lucide-react";

export default function AdminDashboard() {
  const { user } = useAuth();

  const menuItems = [
    {
      title: "User Management",
      description: "Manage user accounts, approvals, and permissions",
      icon: Users,
      href: "/admin/users",
    },
    {
      title: "Career Guidance",
      description: "View and manage career guidance registrations",
      icon: GraduationCap,
      href: "/admin/career-guidance",
    },
    {
      title: "Matrimonial Management",
      description: "Manage matrimonial profiles, approvals, and settings",
      icon: Heart,
      href: "/admin/matrimonial",
    },
    {
      title: "Notebook Registrations",
      description: "Manage and track dozen notebook registrations",
      icon: BookOpen,
      href: "/admin/notebook-registrations",
    },
    {
      title: "Payment Verification",
      description: "Verify and manage matrimonial payments",
      icon: CreditCard,
      href: "/admin/payment-verification",
    },
    {
      title: "WhatsApp Broadcast",
      description: "Send and manage broadcast messages to members",
      icon: MessageCircle,
      href: "/admin/whatsapp-broadcast",
    },
    {
      title: "Database Backup",
      description: "Create, manage, and download database backups",
      icon: Database,
      href: "/admin/backup",
    },
    {
      title: "દાન વિનંતીઓ",
      description: "View and manage donation payment requests",
      icon: IndianRupee,
      href: "/admin/payment-requests",
    },
    {
      title: "બેનર જનરેટર",
      description: "Create donation appreciation banners for donors",
      icon: Image,
      href: "/admin/banner-generator",
    },
    {
      title: "Settings",
      description: "Configure system settings and preferences",
      icon: Settings,
      href: "/admin/settings",
    },
  ];

  return (
    <div className="container py-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold">Admin Dashboard</h1>
            <p className="text-muted-foreground mt-1">
              Welcome back, {user?.username}
            </p>
          </div>
        </div>

        <div className="grid gap-4">
          {menuItems.map((item) => (
            <Link key={item.href} href={item.href}>
              <Card className="p-6 transition-all hover:shadow-md cursor-pointer">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <item.icon className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h2 className="font-semibold">{item.title}</h2>
                      <p className="text-sm text-muted-foreground">
                        {item.description}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="h-5 w-5 text-muted-foreground" />
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}