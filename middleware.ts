import createMiddleware from "next-intl/middleware";
import { locales, defaultLocale } from "./i18n/config";

export default createMiddleware({
  locales,
  defaultLocale,
  localePrefix: "always",
});

export const config = {
  // /f/* = formularios de clientes, fuera del sitio bilingüe
  matcher: ["/((?!api|_next|_vercel|f/|.*\\..*).*)"],
};
