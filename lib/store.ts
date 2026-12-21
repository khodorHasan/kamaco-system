import type {
  Certificate,
  CertificateDocumentData,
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

export type VerifyCert = {
  id: string;
  certNo: string;
  day: number;
  month: number;
  year: number;
  ship: string;
  flag: string;
  callSign: string;
  imo: string;
  orderRef: string;
  place: string;
  equip: string;
  serials: string[];
};

/** Public verification: uncached on purpose, so deletions show immediately. */
export async function getCertificateForVerification(
  id: string,
): Promise<VerifyCert | null> {
  const { data, error } = await sb
    .from("certificates")
    .select(
      "id,cert_no,day,month,year,ship,flag,call_sign,imo,order_ref,place,equip,serials",
    )
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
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
    serials: data.serials ?? [],
  };
}
