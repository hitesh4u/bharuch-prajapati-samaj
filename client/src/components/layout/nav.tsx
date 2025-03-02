import { Link, useLocation } from "wouter";
import { useTranslation } from "react-i18next";
import LanguageSwitcher from "./language-switcher";
import { UserSettingsDropdown } from "./user-settings";
import { useAuth } from "@/hooks/use-auth";

export default function Nav() {
  const [location] = useLocation();
  const { t } = useTranslation();
  const { user } = useAuth();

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
            {/* Only show matrimonial link for admin users */}
            {user?.role === 'admin' && (
              <Link href="/matrimonial">
                <span className={`cursor-pointer ${location === "/matrimonial" ? "text-red-600" : ""}`}>
                  {t("nav.matrimonial")}
                </span>
              </Link>
            )}
            {user?.role === 'admin' && (
              <Link href="/admin">
                <span className={`cursor-pointer ${location.startsWith("/admin") ? "text-red-600" : ""}`}>
                  Admin Panel
                </span>
              </Link>
            )}
            <LanguageSwitcher />
            <UserSettingsDropdown />
          </div>
        </div>
      </div>
    </nav>
  );
}