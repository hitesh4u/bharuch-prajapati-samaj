import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useTranslation } from "react-i18next";
import { Globe } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import { useEffect, useState } from "react";

export default function LanguageSwitcher() {
  const { t, i18n } = useTranslation();
  const isMobile = useIsMobile();
  const [currentLang, setCurrentLang] = useState(i18n.language);
  
  // Keep the current language state in sync with i18n
  useEffect(() => {
    setCurrentLang(i18n.language);
  }, [i18n.language]);

  const changeLanguage = (lng: string) => {
    i18n.changeLanguage(lng);
    setCurrentLang(lng); // Update state immediately for UI responsiveness
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button 
          variant="ghost" 
          size={isMobile ? "sm" : "icon"}
          className={isMobile ? "px-2 min-w-0 h-9" : ""}
        >
          <Globe className="h-4 w-4 mr-1" />
          <span className={`font-medium ${isMobile ? "text-xs" : "sr-only"}`}>
            {currentLang === "en" ? "EN" : "ગુ"}
          </span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-[110px]">
        <DropdownMenuItem 
          onClick={() => changeLanguage("en")}
          className={currentLang === "en" ? "bg-primary/10 font-medium" : ""}
        >
          English
        </DropdownMenuItem>
        <DropdownMenuItem 
          onClick={() => changeLanguage("gu")}
          className={currentLang === "gu" ? "bg-primary/10 font-medium" : ""}
        >
          ગુજરાતી
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
