"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import Brand from "./Brand";

const storeUrl = process.env.NEXT_PUBLIC_STORE_URL || "https://loja.carinhadoconserto.com.br";
const links = [
  ["/", "Home"],
  ["/servicos", "Servicos"],
  [storeUrl, "Personalizados", true],
  ["/sobre", "Sobre nos"],
  ["/contato", "Contato"],
];

export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="site-header">
      <Brand />
      <nav className={`main-nav ${open ? "open" : ""}`} aria-label="Navegacao principal">
        {links.map(([href, label, external]) => external ? (
          <a href={href} key={href} onClick={() => setOpen(false)}>{label}</a>
        ) : (
          <Link
            className={pathname === href ? "active" : ""}
            href={href}
            key={href}
            onClick={() => setOpen(false)}
          >
            {label}
          </Link>
        ))}
        <Link className="nav-cta mobile-only" href="/contato" onClick={() => setOpen(false)}>
          Fale conosco <span>↗</span>
        </Link>
      </nav>
      <Link className="nav-cta desktop-only" href="/contato">
        Fale conosco <span>↗</span>
      </Link>
      <button
        className={`menu-button ${open ? "open" : ""}`}
        aria-label="Abrir menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <span />
        <span />
      </button>
    </header>
  );
}
