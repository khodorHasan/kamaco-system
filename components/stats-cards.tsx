import type { DashboardStats } from "@/lib/stats";
import { EQUIPMENT_TYPES } from "@/lib/constants";

export function StatsCards({ stats }: { stats: DashboardStats }) {
  return (
    <div className="stats-row">
      <div className="stat-card red">
        <div className="label">Total Certificates</div>
        <div className="value">{stats.total}</div>
        <div className="meta">All time</div>
      </div>
      <div className="stat-card navy">
        <div className="label">Shipments</div>
        <div className="value">{stats.vessels}</div>
        <div className="meta">Unique vessels</div>
      </div>
      <div className="stat-card amber">
        <div className="label">This Month</div>
        <div className="value">{stats.thisMonth}</div>
        <div className="meta">{stats.monthLabel}</div>
      </div>
      <div className="stat-card green">
        <div className="label">Equipment Types</div>
        <div className="value">{EQUIPMENT_TYPES.length}</div>
        <div className="meta">Fixed categories</div>
      </div>
    </div>
  );
}
