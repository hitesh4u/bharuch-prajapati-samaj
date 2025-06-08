import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import HttpBackend from "i18next-http-backend";

i18n
  .use(HttpBackend)
  .use(initReactI18next)
  .init({
    lng: "gu", // changed default language to Gujarati
    fallbackLng: "en",
    debug: true, // Enable debug mode to see what's happening
    interpolation: {
      escapeValue: false,
    },
    backend: {
      loadPath: "/locales/{{lng}}/{{ns}}.json",
      requestOptions: {
        cache: 'no-store' // Prevent caching issues
      }
    },
    ns: ["common", "matrimonial"],
    defaultNS: "common",
    react: {
      useSuspense: false // Disable suspense mode
    }
  });

export default i18n;