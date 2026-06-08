"use client";

import { usePathname } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export default function SiteShell({ children }) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin");

  if (isAdmin) {
    return <main>{children}</main>;
  }

  return (
    <>
      <div className="announcement">
        <span>Delivery gratuito</span> em um raio de 8 km
        <i />
        Orçamento transparente antes do reparo
      </div>
      <Header />
      <main>{children}</main>
      <Footer />
    </>
  );
}
