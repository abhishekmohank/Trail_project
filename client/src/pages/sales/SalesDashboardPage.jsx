import { useEffect, useState } from "react";
import api from "../../services/api";
import Loader from "../../components/common/Loader";
import StatCard from "../../components/common/StatCard";
import { formatCurrency } from "../../utils/formatters";

export default function SalesDashboardPage() {
  const [stats, setStats] = useState({ totalCars: 0, totalIncentive: 0, records: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get("/sales", { params: { page: 1, limit: 100 } });
        const calculated = data.items.reduce((acc, row) => {
          acc.totalCars += row.totalCars;
          acc.totalIncentive += row.totalIncentive;
          acc.records += 1;
          return acc;
        }, { totalCars: 0, totalIncentive: 0, records: 0 });
        setStats(calculated);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <Loader label="Loading dashboard..." />;

  return (
    <div className="grid gap-4 md:grid-cols-3">
      <StatCard title="Submitted Months" value={stats.records} />
      <StatCard title="Total Cars Sold" value={stats.totalCars} />
      <StatCard title="Total Incentive Earned" value={formatCurrency(stats.totalIncentive)} />
    </div>
  );
}
