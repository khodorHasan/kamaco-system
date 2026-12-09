"use client";

import { usePathname } from "next/navigation";
import { useAppContext } from "./app-context";

const PAGE_TITLES: Record<string, string> = {
  "/": "Dashboard",
  "/certificates": "Certificate Archive",
  "/shipments": "Shipments",
  "/new-certificate": "New Certificate",
  "/employees": "Employees",
};

function titleFor(pathname: string): string {
  if (PAGE_TITLES[pathname]) return PAGE_TITLES[pathname];
  if (pathname.startsWith("/certificates/")) return "Certificate Details";
  return "KAMACO";
}

interface TopbarProps {
  onToggleNav: () => void;
}

export function Topbar({ onToggleNav }: TopbarProps) {
  const pathname = usePathname();
  const { openNewCertificate } = useAppContext();

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="menu-btn"
          onClick={onToggleNav}
          aria-label="Toggle navigation"
        >
          ☰
        </button>
        {/* <div className="topbar-title">{titleFor(pathname)}</div> */}
      </div>
      <div className="header-actions">
        <button
          type="button"
          className="btn btn-primary"
          onClick={openNewCertificate}
        >
          ➕ New Certificate
        </button>
      </div>
    </header>
  );
}
