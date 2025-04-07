import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import HttpBackend from "i18next-http-backend";

// Import the JSON files directly
import enTranslation from '../../public/locales/en/common.json';
import guTranslation from '../../public/locales/gu/common.json';

const resources = {
  en: {
    common: enTranslation
  },
  gu: {
    common: guTranslation
  }
};

i18n
  .use(initReactI18next)
  .init({
    lng: "gu", // default language
    fallbackLng: "en",
    resources: resources, // Use imported resources directly
    interpolation: {
      escapeValue: false,
    },
    ns: ["common"],
    defaultNS: "common",
    debug: true, // Enable debugging
    returnEmptyString: false, // Avoid empty strings
    saveMissing: true, // Log missing keys
  });

// Log loaded resources for debugging
console.log("i18n initialized with resources:", Object.keys(resources));

export default i18n;