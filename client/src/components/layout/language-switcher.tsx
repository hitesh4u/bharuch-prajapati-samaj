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
  const { i18n, t } = useTranslation();
  const isMobile = useIsMobile();
  const [currentLang, setCurrentLang] = useState(i18n.language);
  
  // Keep the current language state in sync with i18n
  useEffect(() => {
    setCurrentLang(i18n.language);
  }, [i18n.language]);

  const changeLanguage = (lng: string) => {
    i18n.changeLanguage(lng).then(() => {
      setCurrentLang(lng); // Update state after language resources are loaded
      console.log("Language changed to:", lng);
      // Instead of reloading the page, we'll rely on React's state management
      // to update the UI with the new language
    });
  };

  // Language display in the button - use fixed-width to avoid layout shifts
  const languageDisplay = currentLang === "en" ? (
    <span className="font-medium w-6 inline-block text-center">EN</span>
  ) : (
    <span className="font-medium w-6 inline-block text-center">ગુ</span>
  );

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button 
          variant="ghost" 
          size={isMobile ? "sm" : "icon"}
          className={isMobile ? "p-1 min-w-0 h-8" : ""}
        >
          <Globe className="h-4 w-4 flex-shrink-0" />
          {isMobile && (
            <span className="text-xs ml-1">
              {languageDisplay}
            </span>
          )}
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
