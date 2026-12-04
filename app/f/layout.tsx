import type { Metadata } from "next";
import { Nunito_Sans } from "next/font/google";

// Formularios de clientes: fuera del sitio bilingüe, sin cabecera de Grupo ZER y sin indexar.
const nunito = Nunito_Sans({
  subsets: ["latin"],
  weight: ["400", "600", "800", "900"],
  variable: "--font-nunito",
  display: "swap",
});

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function FormsLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={nunito.variable}>
      <body className="antialiased" style={{ fontFamily: "var(--font-nunito), Avenir, system-ui, sans-serif" }}>
        {children}
      </body>
    </html>
  );
}
