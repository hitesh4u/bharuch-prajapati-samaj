import { Link, useLocation } from "wouter";
import { useTranslation } from "react-i18next";
import LanguageSwitcher from "./language-switcher";
import { UserSettingsDropdown } from "./user-settings";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { useIsMobile } from "@/hooks/use-mobile";
import { Menu } from "lucide-react";
import { useState, useEffect } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { NotificationCenter } from "@/components/notifications/notification-center";

export default function Nav() {
  const [location] = useLocation();
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const isMobile = useIsMobile();
  const [isOpen, setIsOpen] = useState(false);

  // Close mobile menu when navigating
  useEffect(() => {
    setIsOpen(false);
  }, [location]);

  // Query system settings for matrimonial link visibility
  const { data: settings } = useQuery({
    queryKey: ["/api/settings/matrimonial-visibility"],
    queryFn: async () => {
      const res = await fetch("/api/settings/matrimonial-visibility");
      return res.json();
    },
    gcTime: 0,
    retry: false,
  });

  // Check if user has matrimonial role
  const { isAdmin, isMatrimonialUser } = useAuth();
  
  // Show matrimonial link if system setting is enabled for all authenticated users
  // The page itself will handle restricting access to specific tabs based on role
  const showMatrimonialLink = (settings?.visible ?? false) && !!user;

  // No max width restriction for title text - will show full text

  const NavLinks = () => (
    <>
      <Link href="/">
        <span className={`cursor-pointer ${location === "/" ? "text-red-600" : ""}`}>
          {t("nav.home")}
        </span>
      </Link>
      <Link href="/donors">
        <span className={`cursor-pointer ${location === "/donors" ? "text-red-600" : ""}`}>
          {t("nav.donors")}
        </span>
      </Link>
      <Link href="/career-guidance">
        <span className={`cursor-pointer ${location === "/career-guidance" ? "text-red-600" : ""}`}>
          {t("careerGuidance.title")}
        </span>
      </Link>
      {user && (
        <Link href="/members">
          <span className={`cursor-pointer ${location === "/members" ? "text-red-600" : ""}`}>
            {t("nav.members")}
          </span>
        </Link>
      )}
      <Link href="/notebook-registration" style={{ display: 'none' }}>
        <span className={`cursor-pointer ${location === "/notebook-registration" ? "text-red-600" : ""}`}>
          {t("notebook.nav")}
        </span>
      </Link>
      {showMatrimonialLink && (
        <Link href="/matrimonial">
          <span className={`cursor-pointer ${location === "/matrimonial" ? "text-red-600" : ""}`}>
            {t("nav.matrimonial")}
          </span>
        </Link>
      )}
      {user && (
        <Link href="/family-tree" style={{ display: 'none' }}>
          <span className={`cursor-pointer ${location === "/family-tree" ? "text-red-600" : ""}`}>
            કુટુંબ વૃક્ષ
          </span>
        </Link>
      )}
      {user && (
        <Link href="/cricket-tournament" style={{ display: 'none' }}>
          <span className={`cursor-pointer ${location === "/cricket-tournament" ? "text-red-600" : ""}`}>
            ક્રિકેટ ટુર્નામેન્ટ
          </span>
        </Link>
      )}
      {user && (
        <Link href="/student-registration" style={{ display: 'none' }}>
          <span className={`cursor-pointer ${location === "/student-registration" ? "text-red-600" : ""}`}>
            વિદ્યાર્થી નોંધણી
          </span>
        </Link>
      )}
      <Link href="/board-student-registration" style={{ display: 'none' }}>
        <span className={`cursor-pointer ${location === "/board-student-registration" ? "text-red-600" : ""}`}>
          બોર્ડ પરીક્ષા નોંધણી
        </span>
      </Link>
      <Link href="/payment-collection">
        <span className={`cursor-pointer ${location === "/payment-collection" ? "text-red-600" : ""}`}>
          દાન આપો
        </span>
      </Link>
      {isAdmin() && (
        <Link href="/admin">
          <span className={`cursor-pointer ${location.startsWith("/admin") && !location.startsWith("/admin/cricket") ? "text-red-600" : ""}`}>
            Admin Panel
          </span>
        </Link>
      )}
      {(user?.role === "admin" || user?.role === "cricketadmin") && (
        <Link href="/admin/cricket">
          <span className={`cursor-pointer ${location === "/admin/cricket" ? "text-red-600" : ""}`}>
            ક્રિકેટ વહીવટ
          </span>
        </Link>
      )}
      {isAdmin() && (
        <Link href="/admin/students">
          <span className={`cursor-pointer ${location === "/admin/students" ? "text-red-600" : ""}`}>
            છાત્ર વહીવટ
          </span>
        </Link>
      )}
      {isAdmin() && (
        <Link href="/admin/board-students">
          <span className={`cursor-pointer ${location === "/admin/board-students" ? "text-red-600" : ""}`}>
            બોર્ડ વિદ્યાર્થી
          </span>
        </Link>
      )}
    </>
  );

  const MobileNavLinks = () => (
    <div className="flex flex-col space-y-3">
      <Link href="/">
        <Button 
          variant="ghost" 
          size="sm" 
          className={`justify-start w-full px-2 ${location === "/" ? "text-red-600 font-medium" : ""}`}
        >
          {t("nav.home")}
        </Button>
      </Link>
      <Link href="/donors">
        <Button 
          variant="ghost" 
          size="sm" 
          className={`justify-start w-full px-2 ${location === "/donors" ? "text-red-600 font-medium" : ""}`}
        >
          {t("nav.donors")}
        </Button>
      </Link>
      <Link href="/career-guidance">
        <Button 
          variant="ghost" 
          size="sm" 
          className={`justify-start w-full px-2 ${location === "/career-guidance" ? "text-red-600 font-medium" : ""}`}
        >
          {t("careerGuidance.title")}
        </Button>
      </Link>
      {user && (
        <Link href="/members">
          <Button 
            variant="ghost" 
            size="sm" 
            className={`justify-start w-full px-2 ${location === "/members" ? "text-red-600 font-medium" : ""}`}
          >
            {t("nav.members")}
          </Button>
        </Link>
      )}
      <Link href="/notebook-registration" style={{ display: 'none' }}>
        <Button 
          variant="ghost" 
          size="sm" 
          className={`justify-start w-full px-2 ${location === "/notebook-registration" ? "text-red-600 font-medium" : ""}`}
        >
          {t("notebook.nav")}
        </Button>
      </Link>
      {showMatrimonialLink && (
        <Link href="/matrimonial">
          <Button 
            variant="ghost" 
            size="sm" 
            className={`justify-start w-full px-2 ${location === "/matrimonial" ? "text-red-600 font-medium" : ""}`}
          >
            {t("nav.matrimonial")}
          </Button>
        </Link>
      )}
      {user && (
        <Link href="/family-tree" style={{ display: 'none' }}>
          <Button 
            variant="ghost" 
            size="sm" 
            className={`justify-start w-full px-2 ${location === "/family-tree" ? "text-red-600 font-medium" : ""}`}
          >
            કુટુંબ વૃક્ષ
          </Button>
        </Link>
      )}
      {user && (
        <Link href="/cricket-tournament" style={{ display: 'none' }}>
          <Button 
            variant="ghost" 
            size="sm" 
            className={`justify-start w-full px-2 ${location === "/cricket-tournament" ? "text-red-600 font-medium" : ""}`}
          >
            ક્રિકેટ ટુર્નામેન્ટ
          </Button>
        </Link>
      )}
      {user && (
        <Link href="/student-registration" style={{ display: 'none' }}>
          <Button 
            variant="ghost" 
            size="sm" 
            className={`justify-start w-full px-2 ${location === "/student-registration" ? "text-red-600 font-medium" : ""}`}
          >
            વિદ્યાર્થી નોંધણી
          </Button>
        </Link>
      )}
      <Link href="/board-student-registration" style={{ display: 'none' }}>
        <Button 
          variant="ghost" 
          size="sm" 
          className={`justify-start w-full px-2 ${location === "/board-student-registration" ? "text-red-600 font-medium" : ""}`}
        >
          બોર્ડ પરીક્ષા નોંધણી
        </Button>
      </Link>
      <Link href="/payment-collection">
        <Button 
          variant="ghost" 
          size="sm" 
          className={`justify-start w-full px-2 ${location === "/payment-collection" ? "text-red-600 font-medium" : ""}`}
        >
          દાન આપો
        </Button>
      </Link>
      {isAdmin() && (
        <Link href="/admin">
          <Button 
            variant="ghost" 
            size="sm" 
            className={`justify-start w-full px-2 ${location.startsWith("/admin") && !location.startsWith("/admin/cricket") ? "text-red-600 font-medium" : ""}`}
          >
            Admin Panel
          </Button>
        </Link>
      )}
      {(user?.role === "admin" || user?.role === "cricketadmin") && (
        <Link href="/admin/cricket">
          <Button 
            variant="ghost" 
            size="sm" 
            className={`justify-start w-full px-2 ${location === "/admin/cricket" ? "text-red-600 font-medium" : ""}`}
          >
            ક્રિકેટ વહીવટ
          </Button>
        </Link>
      )}
      {isAdmin() && (
        <Link href="/admin/students">
          <Button 
            variant="ghost" 
            size="sm" 
            className={`justify-start w-full px-2 ${location === "/admin/students" ? "text-red-600 font-medium" : ""}`}
          >
            છાત્ર વહીવટ
          </Button>
        </Link>
      )}
      {isAdmin() && (
        <Link href="/admin/board-students">
          <Button 
            variant="ghost" 
            size="sm" 
            className={`justify-start w-full px-2 ${location === "/admin/board-students" ? "text-red-600 font-medium" : ""}`}
          >
            બોર્ડ વિદ્યાર્થી
          </Button>
        </Link>
      )}
    </div>
  );

  return (
    <nav className="border-b sticky top-0 bg-background z-50">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <Link href="/">
            <div className="flex items-center gap-1.5 cursor-pointer">
              <img 
                src="/images/prajapati-samaj-icon.png" 
                alt="Prajapati Samaj Logo"
                className="h-8 w-8 flex-shrink-0"
              />
              <div className="text-left">
                <div className={`text-sm font-semibold leading-tight ${isMobile ? "max-w-[160px] sm:max-w-none" : ""}`}>
                  {t("home.title")}
                </div>
                <div className={`text-xs text-gray-500 leading-tight ${isMobile ? "max-w-[160px] sm:max-w-none" : ""}`}>
                  {t("home.regNumber")}
                </div>
              </div>
            </div>
          </Link>

          {isMobile ? (
            <div className="flex items-center gap-2">
              <LanguageSwitcher />
              {user && <NotificationCenter />}
              
              <Sheet open={isOpen} onOpenChange={setIsOpen}>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="sm" className="p-1 h-8 w-8 ml-1">
                    <Menu className="h-5 w-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="w-[80%]">
                  <SheetHeader className="text-left pb-4">
                    <SheetTitle>{t("nav.menu")}</SheetTitle>
                  </SheetHeader>
                  <div className="flex flex-col gap-4 py-4">
                    <MobileNavLinks />
                    {user ? (
                      <UserSettingsDropdown />
                    ) : (
                      <Link href="/auth">
                        <Button 
                          variant="default" 
                          size="sm" 
                          className="w-full"
                        >
                          {t("auth.login")}
                        </Button>
                      </Link>
                    )}
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          ) : (
            <div className="flex items-center gap-6">
              <NavLinks />
              <LanguageSwitcher />
              {user && <NotificationCenter />}
              {user ? (
                <UserSettingsDropdown />
              ) : (
                <Link href="/auth">
                  <Button 
                    variant="default" 
                    size="sm"
                  >
                    {t("auth.login")}
                  </Button>
                </Link>
              )}
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}