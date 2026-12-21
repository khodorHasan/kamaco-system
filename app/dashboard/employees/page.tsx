import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { requireUser } from "@/lib/auth";
import { listActiveSessions } from "@/lib/session";
import { endAllSessions, endSession } from "@/app/actions/sessions";

export const metadata: Metadata = { title: "Employees — KAMACO" };

const EXPECTED_MAX = 3;
const ACTIVE_WINDOW_MS = 5 * 60_000;

const dateFmt = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Beirut",
});

function ago(iso: string, now: number): string {
  const mins = Math.max(0, Math.floor((now - Date.parse(iso)) / 60_000));
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} h ago`;
  return `${Math.floor(hours / 24)} d ago`;
}

async function EmployeesContent() {
  await connection();
  const [me, sessions] = await Promise.all([
    requireUser(),
    listActiveSessions(),
  ]);
  const now = Date.now();

  const tooMany = sessions.length > EXPECTED_MAX;

  return (
    <>
      <div className="section-header">
        <div>
          <h1>Employees</h1>
          <p>
            {sessions.length} open session{sessions.length === 1 ? "" : "s"}.
            Each sign-in creates one session.
          </p>
        </div>
        {sessions.length > 0 && (
          <form action={endAllSessions}>
            <button type="submit" className="btn btn-ghost text-red-600">
              End all sessions
            </button>
          </form>
        )}
      </div>

      {tooMany && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          More than {EXPECTED_MAX} sessions are open. If you do not recognise
          them, end the suspicious ones, or end all sessions and change the
          password.
        </div>
      )}

      {sessions.length === 0 ? (
        <p>No open sessions.</p>
      ) : (
        <div className="emp-grid">
          {sessions.map((s) => {
            const active = now - Date.parse(s.lastSeenAt) < ACTIVE_WINDOW_MS;
            const isMe = s.id === me.sessionId;
            return (
              <div className="emp-card" key={s.id}>
                <div className="emp-avatar" aria-hidden="true">
                  {s.name.charAt(0).toUpperCase()}
                </div>
                <div className="emp-name">
                  {s.name}
                  {isMe ? " (you)" : ""}
                </div>
                <div className="emp-role">{s.device || "Unknown device"}</div>
                <div className="emp-device">
                  IP {s.ip} · Signed in {dateFmt.format(new Date(s.createdAt))}
                </div>
                <div className="emp-presence">
                  <span
                    className={`emp-status${active ? " online" : ""}`}
                    aria-hidden="true"
                  />
                  {active
                    ? "Active now"
                    : `Idle · last seen ${ago(s.lastSeenAt, now)}`}
                </div>
                <form action={endSession}>
                  <input type="hidden" name="id" value={s.id} />
                  <button type="submit" className="btn btn-ghost">
                    {isMe ? "Sign out" : "End session"}
                  </button>
                </form>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
export default function EmployeesPage() {
  return (
    <Suspense fallback={<p style={{ padding: 28 }}>Loading…</p>}>
      <EmployeesContent />
    </Suspense>
  );
}
