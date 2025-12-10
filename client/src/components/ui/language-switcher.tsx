import { Button } from "@/components/ui/button";
import { useState } from "react";

export default function LanguageSwitcher() {
  const [currentLanguage, setCurrentLanguage] = useState("VI");

  const toggleLanguage = () => {
    setCurrentLanguage(currentLanguage === "VI" ? "EN" : "VI");
  };

  return (
    <div className="flex items-center space-x-2">
      <Button
        variant={currentLanguage === "VI" ? "default" : "ghost"}
        size="sm"
        onClick={() => setCurrentLanguage("VI")}
        className="px-3 py-1 text-sm rounded-md"
        data-testid="button-language-vi"
      >
        VI
      </Button>
      <Button
        variant={currentLanguage === "EN" ? "default" : "ghost"}
        size="sm"
        onClick={() => setCurrentLanguage("EN")}
        className="px-3 py-1 text-sm rounded-md"
        data-testid="button-language-en"
      >
        EN
      </Button>
    </div>
  );
}
