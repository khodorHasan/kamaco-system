"use client";

import { useCallback, useMemo, useRef, useState, type ReactNode } from "react";
import { AppContext } from "./app-context";
import { NewCertificateModal } from "./new-certificate-modal";
import { Sidebar } from "./sidebar";
import { Toast } from "./toast";
import { Topbar } from "./topbar";
import type { PublicUser } from "@/lib/types";

interface AppShellProps {
  user: PublicUser;
  existingCertCount: number;
  children: ReactNode;
}

export function AppShell({ user, existingCertCount, children }: AppShellProps) {
  const [navOpen, setNavOpen] = useState(false);
  const [certOpen, setCertOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const showToast = useCallback((message: string) => {
    setToast(message);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3000);
  }, []);

  const openNewCertificate = useCallback(() => setCertOpen(true), []);
  const value = useMemo(() => ({ openNewCertificate, showToast }), [openNewCertificate, showToast]);

  return (
    <AppContext.Provider value={value}>
      <div className="app">
        <Sidebar user={user} open={navOpen} onNavigate={() => setNavOpen(false)} />
        <main className="main">
          <Topbar onToggleNav={() => setNavOpen((open) => !open)} />
          <div className="content">{children}</div>
        </main>
      </div>

      {certOpen && (
        <NewCertificateModal
          issuedBy={user.name}
          existingCertCount={existingCertCount}
          onClose={() => setCertOpen(false)}
          onSaved={() => {
            setCertOpen(false);
            showToast("✅ Certificate saved successfully");
          }}
        />
      )}

      <Toast message={toast} />
    </AppContext.Provider>
  );
}
