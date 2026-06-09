"use client";

import { usePathname } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export default function SiteShell({ children }) {
  const pathname = usePathname();

  if (pathname?.startsWith("/admin")) {
    return <main>{children}</main>;
  }

  return (
    <>
      <div className="announcement">
        <span>Personalizados exclusivos</span>
        <i />
        Arte enviada para aprovacao antes da producao
      </div>
      <Header />
      <main>{children}</main>
      <Footer />
    </>
  );
}
