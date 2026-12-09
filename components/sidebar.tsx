// components/Sidebar.tsx
"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import type { IconType } from "react-icons";
import {
  LuLayoutDashboard,
  LuFileCheck,
  LuShip,
  LuFolder,
  LuShieldCheck,
  LuFilePlus,
  LuUsers,
  LuLogOut,
  LuCalendar,
  LuPackage,
} from "react-icons/lu";
import { PiFireExtinguisherLight } from "react-icons/pi";

import { logout } from "@/app/actions/auth";
import type { PublicUser } from "@/lib/types";

interface NavItem {
  href: string;
  label: string;
  icon: IconType;
}

interface NavSection {
  label: string;
  items: NavItem[];
}

const NAV_SECTIONS: NavSection[] = [
  {
    label: "Main",
    items: [
      { href: "/dashboard", label: "Dashboard", icon: LuLayoutDashboard },
      {
        href: "/dashboard/certificates",
        label: "Certificates",
        icon: LuFileCheck,
      },
      // { href: "/dashboard/shipments", label: "Shipments", icon: LuShip },
    ],
  },
  {
    label: "Browse",
    items: [
      { href: "/dashboard/years", label: "Years", icon: LuCalendar },
      { href: "/dashboard/vessels", label: "Vessels", icon: LuShip },
      {
        href: "/dashboard/equipments",
        label: "Equipments",
        icon: PiFireExtinguisherLight,
      },
    ],
  },
  {
    label: "Management",
    items: [
      {
        href: "/dashboard/new-certificate",
        label: "New Certificate",
        icon: LuFilePlus,
      },
      { href: "/dashboard/employees", label: "Employees", icon: LuUsers },
    ],
  },
];

function isActive(href: string, pathname: string): boolean {
  if (href === "/dashboard") return pathname === "/dashboard";
  return pathname === href || pathname.startsWith(`${href}/`);
}

interface SidebarProps {
  user: PublicUser;
  open: boolean;
  onNavigate: () => void;
}

export function Sidebar({ user, open, onNavigate }: SidebarProps) {
  const pathname = usePathname();

  return (
    <nav
      className={`sidebar${open ? " open" : ""}`}
      aria-label="Main navigation"
    >
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="flex flex-col items-start">
          <label className="font-bold text-xl">KAMACO</label>
          <label>S.A.R.L</label>
        </div>
      </div>

      {/* Nav sections */}
      <div className="nav [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
        {NAV_SECTIONS.map((section) => (
          <div key={section.label}>
            <div className="nav-label">{section.label}</div>
            {section.items.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href, pathname);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate}
                  className={`nav-item${active ? " active" : ""}`}
                >
                  <span className="icon" aria-hidden="true">
                    <Icon size={17} />
                  </span>
                  {item.label}
                </Link>
              );
            })}
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="sidebar-footer">
        <div className="user-pill">
          <div className="avatar">{user.name.charAt(0)}</div>
          <div>
            <div className="name">{user.name}</div>
          </div>
        </div>
        <form action={logout}>
          <button type="submit" className="btn btn-ghost">
            <LuLogOut size={15} />
            Sign Out
          </button>
        </form>
      </div>
    </nav>
  );
}
