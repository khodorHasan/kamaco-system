/**
 * In-memory data store.
 *
 * This matches the prototype's behaviour: data lives in the server process and resets on restart.
 * Everything reads and writes through the functions below, so swapping in a real database
 * (Prisma, Drizzle, etc.) only requires changing this file.
 *
 * The state is stored on globalThis so it survives Next.js hot reloads in development.
 */
import { hashPassword, verifyPassword } from "./password";
import type {
  Certificate,
  CertificateDocumentData,
  PublicUser,
  UserRecord,
  CertSummary,
} from "./types";
import { cacheLife, cacheTag } from "next/cache";
import { sb } from "./supabase-admin";
import { getSerials } from "./certificate-utils";

const LIGHT =
  "id,cert_no,day,month,year,ship,flag,call_sign,imo,equip,order_ref,place,serials,issued_by,created_at";

export type CertRow = {
  id: string;
  cert_no: string;
  day: number;
  month: number;
  year: number;
  ship: string;
  flag: string;
  equip: string;
  order_ref: string;
  place: string;
  serials: string[];
  issued_by: string;
  created_at: string;
};

export async function listCertificates(): Promise<CertSummary[]> {
  "use cache: remote";
  cacheLife("days");
  cacheTag("certs");
  const { data, error } = await sb
    .from("certificates")
    .select(LIGHT)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []).map((r) => ({
    id: r.id,
    certNo: r.cert_no,
    day: r.day,
    month: r.month,
    year: r.year,
    ship: r.ship,
    flag: r.flag,
    callSign: r.call_sign,
    imo: r.imo,
    equip: r.equip,
    orderRef: r.order_ref,
    place: r.place,
    serials: r.serials ?? [],
    issuedBy: r.issued_by,
    createdAt: r.created_at,
  }));
}

// export async function listYears(): Promise<number[]> {
//   "use cache: remote";
//   cacheLife("days");
//   cacheTag("certs");
//   const { data, error } = await sb.rpc("cert_years");
//   if (error) throw error;
//   return data as number[];
// }

/** كامل (مع dynamic): للـ view/print/QR. الشهادة ما بتتغير، فكاش طويل. */
export async function getCertificate(id: string): Promise<Certificate | null> {
  "use cache: remote";
  cacheLife("max");
  cacheTag(`cert:${id}`);
  const { data } = await sb
    .from("certificates")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (!data) return null;
  return {
    id: data.id,
    certNo: data.cert_no,
    day: data.day,
    month: data.month,
    year: data.year,
    ship: data.ship,
    flag: data.flag,
    callSign: data.call_sign,
    imo: data.imo,
    orderRef: data.order_ref,
    place: data.place,
    equip: data.equip,
    showStamp: data.show_stamp,
    issuedBy: data.issued_by,
    dynamic: data.dynamic,
    createdAt: data.created_at,
  };
}

const toRow = (c: CertificateDocumentData) => ({
  id: c.id,
  cert_no: c.certNo,
  day: c.day,
  month: c.month,
  year: c.year,
  ship: c.ship,
  flag: c.flag,
  call_sign: c.callSign,
  imo: c.imo,
  order_ref: c.orderRef,
  place: c.place,
  equip: c.equip,
  serials: getSerials(c),
  show_stamp: c.showStamp,
  issued_by: c.issuedBy,
  dynamic: c.dynamic,
});

export async function addCertificate(c: CertificateDocumentData) {
  const { error } = await sb
    .from("certificates")
    .upsert(toRow(c), { onConflict: "id", ignoreDuplicates: true });
  if (error) throw error;
  return c.id;
}

export async function updateCertificate(c: CertificateDocumentData) {
  const { id, issued_by: _by, ...row } = toRow(c); // المُصدِر الأصلي بيضل
  const { error } = await sb.from("certificates").update(row).eq("id", id);
  if (error) throw error;
}

export async function deleteCertificate(id: string) {
  const { error } = await sb.from("certificates").delete().eq("id", id);
  if (error) throw error;
}

interface StoreShape {
  users: UserRecord[];
}

const globalForStore = globalThis as unknown as { __kamacoStore?: StoreShape };

function seed(): StoreShape {
  return {
    users: [
      {
        username: "admin",
        passwordHash: hashPassword("kamaco2026"),
        name: "Fadi Kamaraldine",
        role: "Manager",
        device: "Office PC — Tripoli",
      },
      {
        username: "hassan",
        passwordHash: hashPassword("hassan123"),
        name: "Hassan Khalil",
        role: "Inspector",
        device: "",
      },
      {
        username: "mohammad",
        passwordHash: hashPassword("mohammad2026"),
        name: "Mohammad Haddad",
        role: "Secretary",
        device: "",
      },
      {
        username: "sami",
        passwordHash: hashPassword("sami123"),
        name: "Sami Nassar",
        role: "Technician",
        device: "",
      },
      {
        username: "layla",
        passwordHash: hashPassword("layla2026"),
        name: "Layla Saad",
        role: "Inspector",
        device: "",
      },
    ],
  };
}

function db(): StoreShape {
  if (!globalForStore.__kamacoStore) {
    globalForStore.__kamacoStore = seed();
  }
  return globalForStore.__kamacoStore;
}

function toPublicUser({
  passwordHash: _omit,
  ...user
}: UserRecord): PublicUser {
  return user;
}

// ── Users ────────────────────────────────────────────────

export function listUsers(): PublicUser[] {
  return db().users.map(toPublicUser);
}

export function findPublicUser(username: string): PublicUser | undefined {
  const user = db().users.find((u) => u.username === username);
  return user ? toPublicUser(user) : undefined;
}

export function authenticate(
  username: string,
  password: string,
): PublicUser | null {
  const user = db().users.find((u) => u.username === username);
  if (!user || !verifyPassword(password, user.passwordHash)) return null;
  return toPublicUser(user);
}

/** Records the device on first login, as the prototype did. */
export function registerDeviceIfMissing(
  username: string,
  device: string,
): void {
  const user = db().users.find((u) => u.username === username);
  if (user && !user.device) user.device = device;
}
