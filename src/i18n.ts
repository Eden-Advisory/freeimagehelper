import i18n from "i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import HttpBackend from "i18next-http-backend";
import { initReactI18next } from "react-i18next";
import { defaultLanguage, supportedLanguages } from "./locales";

void i18n
  .use(HttpBackend)
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    backend: {
      loadPath: "/locales/{{lng}}/{{ns}}.json",
    },
    defaultNS: "translation",
    detection: {
      caches: ["localStorage"],
      lookupLocalStorage: "freeImageHelperLng",
      lookupQuerystring: "lng",
      order: ["querystring", "localStorage", "navigator", "htmlTag"],
    },
    fallbackLng: defaultLanguage,
    interpolation: {
      escapeValue: false,
    },
    load: "languageOnly",
    ns: ["translation"],
    supportedLngs: supportedLanguages,
  });

export default i18n;
