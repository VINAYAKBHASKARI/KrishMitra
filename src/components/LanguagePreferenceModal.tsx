import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { languages } from "@/i18n/languages";
import { ScrollArea } from "@/components/ui/scroll-area";
import { changeAppLanguage } from "@/i18n/config";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface LanguagePreferenceModalProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export const LanguagePreferenceModal = ({
  open = false,
  onOpenChange,
}: LanguagePreferenceModalProps) => {
  const { i18n, t } = useTranslation();

  const activeLanguage = (i18n.resolvedLanguage || i18n.language).split("-")[0];
  const handleLanguageSelect = async (langCode: string) => {
    try {
      await changeAppLanguage(langCode);
      localStorage.setItem("languagePreferenceSet", "true");
      onOpenChange?.(false);
      toast.success(t("language.saved"));
    } catch (error) {
      console.error("Could not save the language preference:", error);
      toast.error(error instanceof Error ? error.message : t("common.error"));
    }
  };

  const indiaLangs = languages.filter((l) => l.region === "India");
  const worldLangs = languages.filter((l) => l.region === "World");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[680px] max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="text-2xl text-center">{t("language.choose")}</DialogTitle>
          <DialogDescription className="text-center">
            {t("language.description")}
          </DialogDescription>
        </DialogHeader>
        <ScrollArea className="max-h-[60vh] pr-2">
          <div className="space-y-4 mt-2">
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 px-1">
                {t("language.indianLanguages")}
              </p>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {indiaLangs.map((lang) => (
                  <Button
                    key={lang.code}
                    variant={lang.code === activeLanguage ? "default" : "outline"}
                    className="h-auto py-3 flex flex-col items-center gap-1 text-xs"
                    onClick={() => handleLanguageSelect(lang.code)}
                  >
                    <span className="text-2xl">{lang.flag}</span>
                    <span className="font-medium">{lang.name}</span>
                  </Button>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 px-1">
                {t("language.worldLanguages")}
              </p>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {worldLangs.map((lang) => (
                  <Button
                    key={lang.code}
                    variant={lang.code === activeLanguage ? "default" : "outline"}
                    className="h-auto py-3 flex flex-col items-center gap-1 text-xs"
                    onClick={() => handleLanguageSelect(lang.code)}
                  >
                    <span className="text-2xl">{lang.flag}</span>
                    <span className="font-medium">{lang.name}</span>
                  </Button>
                ))}
              </div>
            </div>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};
