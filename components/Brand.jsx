import Link from "next/link";

export default function Brand({ footer = false }) {
  return (
    <Link className={`brand ${footer ? "brand-footer" : ""}`} href="/">
      <span className="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 64 64">
          <path d="M14 19 25 22 30 12 37 20 50 14 45 27H18Z" fill="currentColor" />
          <path
            d="M20 30h9l5 8-5 9h-9l-5-9 5-8Zm15 0h9l5 8-5 9h-9l-5-9 5-8Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            d="M8 34h7M49 34h7M8 43h7M49 43h7"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
      </span>
      <span className="brand-copy">
        CARINHA DO
        <strong>CONSERTO</strong>
      </span>
    </Link>
  );
}
