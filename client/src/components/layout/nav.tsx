import { Link, useLocation } from "wouter";
import { useTranslation } from "react-i18next";
import LanguageSwitcher from "./language-switcher";
import { UserSettingsDropdown } from "./user-settings";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";

export default function Nav() {
  const [location] = useLocation();
  const { t } = useTranslation();
  const { user } = useAuth();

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

  const showMatrimonialLink = settings?.visible ?? false; // Default to false if setting not loaded

  return (
    <nav className="border-b">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <Link href="/">
            <span className="text-xl font-semibold cursor-pointer">
              {t("home.title")}
            </span>
          </Link>

          <div className="flex items-center gap-6">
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
            {/* Show matrimonial link based on system setting */}
            {showMatrimonialLink && (
              <Link href="/matrimonial">
                <span className={`cursor-pointer ${location === "/matrimonial" ? "text-red-600" : ""}`}>
                  {t("nav.matrimonial")}
                </span>
              </Link>
            )}
            {/* Show admin panel link for admin users */}
            {user?.role === 'admin' && (
              <Link href="/admin">
                <span className={`cursor-pointer ${location.startsWith("/admin") ? "text-red-600" : ""}`}>
                  Admin Panel
                </span>
              </Link>
            )}
            {/* Language switcher should be visible for all users */}
            <LanguageSwitcher />
            {/* Show either login button or user settings */}
            {user ? (
              <UserSettingsDropdown />
            ) : (
              <Link href="/auth">
                <Button variant="outline" size="sm">
                  Login
                </Button>
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}