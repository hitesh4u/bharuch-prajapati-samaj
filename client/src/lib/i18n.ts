import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import HttpBackend from "i18next-http-backend";

i18n
  .use(HttpBackend)
  .use(initReactI18next)
  .init({
    lng: "gu", // changed default language to Gujarati
    fallbackLng: "en",
    interpolation: {
      escapeValue: false,
    },
    backend: {
      loadPath: "/locales/{{lng}}/{{ns}}.json",
    },
    ns: ["common"],
    defaultNS: "common",
    debug: true, // Enable debugging
    returnEmptyString: false, // Avoid empty strings
    saveMissing: true, // Log missing keys
  });

// Force reload resources initially to ensure they're loaded properly
setTimeout(() => {
  i18n.reloadResources();
  console.log("Current language:", i18n.language);
  console.log("Initialized languages:", i18n.languages);
}, 1000);

export default i18n;