"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard, Users, Star, MessageSquare, Flame,
  ShoppingBag, CreditCard, Bell, LogOut, Sparkles
} from "lucide-react";
import { clearToken } from "@/lib/api";

const NAV = [
  {
    section: "Overview",
    links: [
      { href: "/dashboard", label: "Dashboard",    icon: LayoutDashboard },
    ],
  },
  {
    section: "People",
    links: [
      { href: "/users",       label: "Users",        icon: Users },
      { href: "/astrologers", label: "Astrologers",  icon: Star },
    ],
  },
  {
    section: "Activity",
    links: [
      { href: "/sessions", label: "Consultations", icon: MessageSquare },
      { href: "/hawan",    label: "Hawan Bookings", icon: Flame },
    ],
  },
  {
    section: "Commerce",
    links: [
      { href: "/shop",    label: "Astro Shop",  icon: ShoppingBag },
      { href: "/payouts", label: "Payouts",     icon: CreditCard },
    ],
  },
  {
    section: "Tools",
    links: [
      { href: "/broadcast", label: "Broadcast", icon: Bell },
    ],
  },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  function handleLogout() {
    clearToken();
    router.push("/login");
  }

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">
          <Sparkles size={18} color="white" />
        </div>
        <div>
          <div className="sidebar-logo-text">VaaniPath</div>
          <div className="sidebar-logo-sub">Admin Panel</div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav">
        {NAV.map((group) => (
          <div key={group.section}>
            <div className="sidebar-section-label">{group.section}</div>
            {group.links.map(({ href, label, icon: Icon }) => {
              const active = pathname === href || pathname.startsWith(href + "/");
              return (
                <Link
                  key={href}
                  href={href}
                  className={`sidebar-link${active ? " active" : ""}`}
                >
                  <Icon size={16} className="sidebar-link-icon" />
                  {label}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="sidebar-footer">
        <div className="sidebar-user">
          <div className="sidebar-avatar">A</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)" }}>Admin</div>
            <div style={{ fontSize: 11, color: "var(--text-muted)" }}>Super Admin</div>
          </div>
          <button
            onClick={handleLogout}
            style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)", padding: 4 }}
            title="Logout"
          >
            <LogOut size={15} />
          </button>
        </div>
      </div>
    </aside>
  );
}
