import "./globals.css";
import SiteShell from "@/components/SiteShell";

export const metadata = {
  title: {
    default: "Personalizados | Carinha do Conserto",
    template: "%s | Loja Carinha do Conserto",
  },
  description:
    "Capinhas para diferentes modelos de celular, com estilos exclusivos e compra segura.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body>
        <SiteShell>{children}</SiteShell>
      </body>
    </html>
  );
}
