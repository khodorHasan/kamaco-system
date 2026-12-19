"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
);

export function RealtimeSync() {
  const router = useRouter();
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    const ch = supabase
      .channel("certs")
      .on("broadcast", { event: "changed" }, () => {
        clearTimeout(t);
        t = setTimeout(() => router.refresh(), 400); // يجمّع الأحداث المتتالية
      })
      .subscribe();
    return () => {
      clearTimeout(t);
      supabase.removeChannel(ch);
    };
  }, [router]);
  return null;
}
