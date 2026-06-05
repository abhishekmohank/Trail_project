import { useEffect, useState } from "react";
import api from "../../services/api";
import Loader from "../../components/common/Loader";
import EmptyState from "../../components/common/EmptyState";
import Pagination from "../../components/common/Pagination";
import { MONTHS, YEARS } from "../../utils/constants";
import { formatCurrency } from "../../utils/formatters";

export default function ReportsPage() {
  const [rows, setRows] = useState([]);
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ employee: "", month: "", year: "", page: 1 });

  const load = async () => {
    setLoading(true);
    try {
      const [salesRes, usersRes] = await Promise.all([
        api.get("/sales", { params: { ...filters, limit: 10 } }),
        api.get("/users", { params: { page: 1, limit: 100 } }),
      ]);
      setRows(salesRes.data.items);
      setPagination(salesRes.data.pagination);
      setUsers(usersRes.data.items);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [filters]);

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold">Reports</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-4">
          <select value={filters.employee} onChange={(e) => setFilters((f) => ({ ...f, employee: e.target.value, page: 1 }))} className="rounded-lg border border-slate-300 px-3 py-2 text-sm">
            <option value="">All Employees</option>
            {users.map((u) => <option key={u._id} value={u._id}>{u.name}</option>)}
          </select>
          <select value={filters.month} onChange={(e) => setFilters((f) => ({ ...f, month: e.target.value, page: 1 }))} className="rounded-lg border border-slate-300 px-3 py-2 text-sm">
            <option value="">All Months</option>
            {MONTHS.map((m, idx) => <option key={m} value={idx + 1}>{m}</option>)}
          </select>
          <select value={filters.year} onChange={(e) => setFilters((f) => ({ ...f, year: e.target.value, page: 1 }))} className="rounded-lg border border-slate-300 px-3 py-2 text-sm">
            <option value="">All Years</option>
            {YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        {loading ? <Loader /> : rows.length === 0 ? <EmptyState title="No reports found" /> : (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-3 py-2">Employee</th>
                    <th className="px-3 py-2">Period</th>
                    <th className="px-3 py-2">Total Cars</th>
                    <th className="px-3 py-2">Slab</th>
                    <th className="px-3 py-2">Incentive/Car</th>
                    <th className="px-3 py-2">Total Incentive</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row._id} className="border-t">
                      <td className="px-3 py-2">{row.salesOfficer?.name || "N/A"}</td>
                      <td className="px-3 py-2">{MONTHS[row.month - 1]} {row.year}</td>
                      <td className="px-3 py-2">{row.totalCars}</td>
                      <td className="px-3 py-2">{row.slabUsed}</td>
                      <td className="px-3 py-2">{formatCurrency(row.incentivePerCar)}</td>
                      <td className="px-3 py-2">{formatCurrency(row.totalIncentive)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination pagination={pagination} onPageChange={(next) => setFilters((f) => ({ ...f, page: next }))} />
          </>
        )}
      </div>
    </div>
  );
}
