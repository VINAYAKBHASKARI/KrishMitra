import { useTranslation } from "react-i18next";
import { Languages, Globe } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { changeAppLanguage } from "@/i18n/config";
import { languages } from "@/i18n/languages";
import { toast } from "sonner";

export const LanguageSelector = () => {
  const { i18n, t } = useTranslation();

  const handleLanguageChange = async (langCode: string) => {
    try {
      await changeAppLanguage(langCode);
    } catch (error) {
      console.error("Could not change the application language:", error);
      toast.error(error instanceof Error ? error.message : t("common.error"));
    }
  };

  const activeLanguage = i18n.resolvedLanguage || i18n.language;
  const currentLanguage = languages.find((lang) => lang.code === activeLanguage.split("-")[0]) || languages[0];

  const indiaLangs = languages.filter(l => l.region === "India");
  const worldLangs = languages.filter(l => l.region === "World");

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="transition-smooth gap-2">
          <Globe className="h-4 w-4" />
          <span className="hidden sm:inline text-sm">{currentLanguage.flag} {currentLanguage.name}</span>
          <Languages className="h-4 w-4 sm:hidden" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        <ScrollArea className="h-80">
          <DropdownMenuLabel className="text-xs text-muted-foreground">🇮🇳 {t("language.indianLanguages")}</DropdownMenuLabel>
          {indiaLangs.map((lang) => (
            <DropdownMenuItem
              key={lang.code}
              onClick={() => handleLanguageChange(lang.code)}
              className={`cursor-pointer ${lang.code === activeLanguage.split("-")[0] ? "bg-primary/10 text-primary font-medium" : ""}`}
            >
              <span className="mr-2 text-lg">{lang.flag}</span>
              <span>{lang.name}</span>
              {lang.code === activeLanguage.split("-")[0] && <span className="ml-auto text-xs">✓</span>}
            </DropdownMenuItem>
          ))}
          <DropdownMenuSeparator />
          <DropdownMenuLabel className="text-xs text-muted-foreground">🌍 {t("language.worldLanguages")}</DropdownMenuLabel>
          {worldLangs.map((lang) => (
            <DropdownMenuItem
              key={lang.code}
              onClick={() => handleLanguageChange(lang.code)}
              className={`cursor-pointer ${lang.code === activeLanguage.split("-")[0] ? "bg-primary/10 text-primary font-medium" : ""}`}
            >
              <span className="mr-2 text-lg">{lang.flag}</span>
              <span>{lang.name}</span>
              {lang.code === activeLanguage.split("-")[0] && <span className="ml-auto text-xs">✓</span>}
            </DropdownMenuItem>
          ))}
        </ScrollArea>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
