import { LuMonitor } from "react-icons/lu";
import type { Metadata } from "next";
import { getCurrentUser } from "@/lib/auth";
import { listUsers } from "@/lib/store";

export const metadata: Metadata = { title: "Employees — KAMACO" };

export default async function EmployeesPage() {
  const [users, me] = await Promise.all([listUsers(), getCurrentUser()]);

  return (
    <>
      <div className="section-header">
        <div>
          <h1>Employees</h1>
          <p>
            Active users — view only. Devices are registered on first login.
          </p>
        </div>
      </div>

      <div className="emp-grid">
        {users.map((u) => {
          const online = u.username === me?.username;
          return (
            <div className="emp-card" key={u.username}>
              <div className="emp-avatar" aria-hidden="true">
                {u.name.charAt(0)}
              </div>
              <div className="emp-name">{u.name}</div>
              <div className="emp-role">{u.role}</div>
              <div className="emp-device">
                <LuMonitor aria-hidden="true" />{" "}
                {u.device || "No device registered"}
              </div>
              <div className="emp-presence">
                <span
                  className={`emp-status${online ? " online" : ""}`}
                  aria-hidden="true"
                />
                {online ? "Online" : "Offline"}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
