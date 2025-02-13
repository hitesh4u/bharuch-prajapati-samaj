import { Link, useLocation } from "wouter";
import { useTranslation } from "react-i18next";
import LanguageSwitcher from "./language-switcher";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { User, LogOut } from "lucide-react";

export default function Nav() {
  const [location] = useLocation();
  const { t } = useTranslation();
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
  };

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
            <Link href="/matrimonial">
              <span className={`cursor-pointer ${location === "/matrimonial" ? "text-red-600" : ""}`}>
                {t("nav.matrimonial")}
              </span>
            </Link>
            <LanguageSwitcher />

            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="gap-2">
                    <User className="h-4 w-4" />
                    {user.username}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <Link href="/profile">
                    <DropdownMenuItem className="cursor-pointer">
                      Profile Settings
                    </DropdownMenuItem>
                  </Link>
                  <DropdownMenuItem className="cursor-pointer" onClick={handleLogout}>
                    <LogOut className="h-4 w-4 mr-2" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Link href="/auth">
                <Button variant="default" className="bg-red-600 hover:bg-red-700">
                  {t("auth.loginButton", "Sign In")}
                </Button>
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}