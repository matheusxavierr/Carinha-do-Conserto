import "./globals.css";
import SiteShell from "@/components/SiteShell";

export const metadata = {
  title: {
    default: "Carinha do Conserto",
    template: "%s | Carinha do Conserto",
  },
  description:
    "Assistencia tecnica especializada e personalizados em Santo Amaro da Imperatriz.",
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
