import { useEffect, useState } from "react";
import api from "../../services/api";
import Loader from "../../components/common/Loader";
import EmptyState from "../../components/common/EmptyState";
import Pagination from "../../components/common/Pagination";
import { MONTHS } from "../../utils/constants";
import { formatCurrency } from "../../utils/formatters";

export default function SalesHistoryPage() {
  const [rows, setRows] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/sales", { params: { page, limit: 10 } });
      setRows(data.items);
      setPagination(data.pagination);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [page]);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-lg font-semibold">Monthly Sales & Incentive History</h2>
      <div className="mt-4">
        {loading ? <Loader /> : rows.length === 0 ? <EmptyState title="No history found" /> : (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-3 py-2">Month</th>
                    <th className="px-3 py-2">Total Cars</th>
                    <th className="px-3 py-2">Slab</th>
                    <th className="px-3 py-2">Incentive Per Car</th>
                    <th className="px-3 py-2">Total Incentive</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row._id} className="border-t">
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
            <Pagination pagination={pagination} onPageChange={setPage} />
          </>
        )}
      </div>
    </div>
  );
}
