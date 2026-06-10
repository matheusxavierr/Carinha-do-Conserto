"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import Brand from "./Brand";
import { useCart } from "./CartContext";

const institutionalUrl = process.env.NEXT_PUBLIC_INSTITUTIONAL_URL || "https://carinhadoconserto.com.br";
const links = [
  ["/", "Capinhas", false],
  [`${institutionalUrl}/servicos`, "Servicos", true],
  [`${institutionalUrl}/sobre`, "Sobre nos", true],
  [`${institutionalUrl}/contato`, "Contato", true],
];

export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { count } = useCart();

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
        <a className="nav-cta mobile-only" href={`${institutionalUrl}/contato`} onClick={() => setOpen(false)}>
          Fale conosco <span>↗</span>
        </a>
      </nav>
      <div className="header-actions">
        <Link className="cart-link" href="/carrinho">
          Carrinho <b>{count}</b>
        </Link>
        <a className="nav-cta desktop-only" href={`${institutionalUrl}/contato`}>
          Fale conosco <span>↗</span>
        </a>
      </div>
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
