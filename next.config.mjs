import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Formularios de clientes viven en /f/* (sin idioma); /es/f/... y /en/f/... redirigen ahí.
  async redirects() {
    return [{ source: "/:lang(es|en)/f/:path*", destination: "/f/:path*", permanent: false }];
  },
};

export default withNextIntl(nextConfig);
