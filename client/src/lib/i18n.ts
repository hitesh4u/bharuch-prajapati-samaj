import i18n from "i18next";
import { initReactI18next } from "react-i18next";

// Import the JSON files directly
import enTranslation from '../../public/locales/en/common.json';
import guTranslation from '../../public/locales/gu/common.json';

// Define all resources up front
const resources = {
  en: {
    common: enTranslation
  },
  gu: {
    common: guTranslation
  }
};

// Initialize i18next once with all configurations
i18n
  .use(initReactI18next)
  .init({
    lng: localStorage.getItem('language') || "en", // Get from localStorage or default to English
    fallbackLng: "en", 
    resources: resources, // Use imported resources directly
    interpolation: {
      escapeValue: false,
    },
    ns: ["common"],
    defaultNS: "common",
    debug: false, // Disable debugging in production
    returnEmptyString: false, // Avoid empty strings
    saveMissing: true, // Log missing keys
    react: {
      useSuspense: false // Prevents warnings when rendering components that use translations
    }
  });

// Store the selected language in localStorage when it changes
i18n.on('languageChanged', (lng) => {
  localStorage.setItem('language', lng);
  console.log("Language changed to:", lng);
});

// Log loaded resources for debugging
console.log("i18n initialized with resources:", Object.keys(resources));

export default i18n;