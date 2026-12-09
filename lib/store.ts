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
} from "./types";

interface StoreShape {
  certificates: Certificate[];
  users: UserRecord[];
}

const globalForStore = globalThis as unknown as { __kamacoStore?: StoreShape };

function seed(): StoreShape {
  return {
    certificates: [
      {
        id: "c1",
        day: 13,
        month: 11,
        year: 2025,
        certNo: "2971/2025",
        orderRef: "OR.162/26",
        place: "BEIRUT-LEBANON",
        ship: "SEA ROSE 1",
        flag: "ST KITTS & NEVIS",
        callSign: "V4RA6",
        imo: "7711866",
        equip: "PFE",
        showStamp: true,
        dynamic: {
          kind: "ITEMS_TABLE",
          rows: [
            {
              qty: 1,
              hydro: "03/2025",
              type: "D.P",
              pressure: "(N2)",
              capacity: "50 KG",
              fireClass: "A,B,C",
              codes: "1,2",
            },
            {
              qty: 20,
              hydro: "...",
              type: "D.P",
              pressure: "(N2)",
              capacity: "06 KGS",
              fireClass: "A,B,C",
              codes: "6",
            },
            {
              qty: 2,
              hydro: "...",
              type: "F",
              pressure: "(N2)",
              capacity: "9 LTR",
              fireClass: "A,B",
              codes: "6",
            },
            {
              qty: 14,
              hydro: "...",
              type: "CO2",
              pressure: "...",
              capacity: "05 KGS",
              fireClass: "B,C",
              codes: "6",
            },
          ],
        },
        issuedBy: "Ahmad Karami",
        createdAt: "2025-11-13T09:00:00.000Z",
      },
      {
        id: "c2",
        day: 5,
        month: 10,
        year: 2026,
        certNo: "2810/2026",
        orderRef: "OR.144/26",
        place: "BEIRUT-LEBANON",
        ship: "NORDIC STAR",
        flag: "PANAMA",
        callSign: "HP1234",
        imo: "9123456",
        equip: "EEBD",
        showStamp: true,
        dynamic: {
          kind: "SETS_CHECKLIST",
          sets: [
            {
              setNo: "01",
              make: "",
              type: "EEBD",
              serial: "SN-0045",
              capacity: "6 LTR",
            },
          ],
          checklist: {},
        },
        issuedBy: "Ahmad Karami",
        createdAt: "2026-10-05T09:00:00.000Z",
      },
      {
        id: "c3",
        day: 20,
        month: 9,
        year: 2026,
        certNo: "2750/2026",
        orderRef: "OR.138/26",
        place: "EL MINA-LEBANON",
        ship: "MEDITERRANEAN",
        flag: "GREECE",
        callSign: "SV4321",
        imo: "8765432",
        equip: "F.HOSE",
        showStamp: true,
        dynamic: {
          kind: "ITEMS_TABLE",
          rows: [{ qty: 12, size: `2"`, nozzles: 12, pressure: "8" }],
        },
        issuedBy: "Mohammad Haddad",
        createdAt: "2026-09-20T09:00:00.000Z",
      },
      {
        id: "c4",
        day: 3,
        month: 11,
        year: 2026,
        certNo: "2900/2026",
        orderRef: "OR.158/26",
        place: "BEIRUT-LEBANON",
        ship: "ARABIAN DREAM",
        flag: "SAUDI ARABIA",
        callSign: "HZ998",
        imo: "7654321",
        equip: "BA CO2 SYSTEM",
        showStamp: true,
        dynamic: {
          kind: "CO2",
          specs: {
            manufacturer: "KIDDE",
            mainCylCount: "26",
            mainCylCap: "45 KGS",
            pilotCylCount: "2",
            pilotCylCap: "03 KGS",
            distLines: "01 LINE",
            oldestTestDate: "04/2022-12/2022",
            protectedSpace: "ENGINE ROOM",
            hoseFittedDate: "12/2022",
          },
          checklist: {},
        },
        issuedBy: "Fadi Kamaraldine",
        createdAt: "2026-11-03T09:00:00.000Z",
      },
    ],
    // Demo accounts from the prototype. Replace with a real user table before production.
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

// ── Certificates ─────────────────────────────────────────

export function listCertificates(): Certificate[] {
  return [...db().certificates];
}

export function getCertificate(id: string): Certificate | undefined {
  return db().certificates.find((c) => c.id === id);
}

export function addCertificate(input: CertificateDocumentData): Certificate {
  // If the id already exists (e.g. double submit), don't create a duplicate.
  const existing = db().certificates.find((c) => c.id === input.id);
  if (existing) return existing;

  const cert: Certificate = {
    ...input,
    createdAt: new Date().toISOString(),
  };
  // Newest first, as in the prototype.
  db().certificates.unshift(cert);
  return cert;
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
