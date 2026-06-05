import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import api from "../../services/api";
import Loader from "../../components/common/Loader";
import EmptyState from "../../components/common/EmptyState";
import { MONTHS, YEARS } from "../../utils/constants";
import { calculateLiveIncentive } from "../../utils/incentive";
import { formatCurrency } from "../../utils/formatters";

export default function SalesEntryPage() {
  const [models, setModels] = useState([]);
  const [slabs, setSlabs] = useState([]);
  const [quantities, setQuantities] = useState({});
  const [loading, setLoading] = useState(true);

  const { register, handleSubmit, watch } = useForm({
    defaultValues: { month: new Date().getMonth() + 1, year: new Date().getFullYear() },
  });

  const month = watch("month");
  const year = watch("year");

  useEffect(() => {
    const load = async () => {
      try {
        const [modelsRes, slabsRes] = await Promise.all([api.get("/models", { params: { page: 1, limit: 1000 } }), api.get("/slabs")]);
        setModels(modelsRes.data.items);
        setSlabs(slabsRes.data);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const items = useMemo(() => models.map((m) => ({ carModel: m._id, quantity: Number(quantities[m._id] || 0) })), [models, quantities]);
  const live = useMemo(() => calculateLiveIncentive(items, slabs), [items, slabs]);

  const onSubmit = async () => {
    const payload = {
      month: Number(month),
      year: Number(year),
      salesItems: items,
    };

    try {
      await api.post("/sales", payload);
      toast.success("Monthly sales submitted successfully");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to submit sales");
    }
  };

  if (loading) return <Loader />;
  if (models.length === 0) return <EmptyState title="No car models configured" description="Ask admin to add car models first." />;

  return (
    <div className="space-y-5">
      <form onSubmit={handleSubmit(onSubmit)} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold">Monthly Sales Entry</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          <select {...register("month")} className="rounded-lg border border-slate-300 px-3 py-2 text-sm">
            {MONTHS.map((m, idx) => <option key={m} value={idx + 1}>{m}</option>)}
          </select>
          <select {...register("year")} className="rounded-lg border border-slate-300 px-3 py-2 text-sm">
            {YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>

        <div className="mt-5 overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-left text-slate-600">
              <tr>
                <th className="px-3 py-2">Car Model</th>
                <th className="px-3 py-2">Quantity</th>
              </tr>
            </thead>
            <tbody>
              {models.map((model) => (
                <tr key={model._id} className="border-t">
                  <td className="px-3 py-2">{model.modelName} - {model.variant}</td>
                  <td className="px-3 py-2">
                    <input
                      type="number"
                      min="0"
                      value={quantities[model._id] || 0}
                      onChange={(e) => setQuantities((prev) => ({ ...prev, [model._id]: e.target.value }))}
                      className="w-28 rounded-lg border border-slate-300 px-3 py-1"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <button className="mt-5 rounded-lg bg-teal-600 px-4 py-2 text-sm font-medium text-white">Save Monthly Entry</button>
      </form>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><p className="text-xs text-slate-500">Total Cars Sold</p><p className="mt-1 text-xl font-bold">{live.totalCars}</p></div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><p className="text-xs text-slate-500">Applicable Slab</p><p className="mt-1 text-xl font-bold">{live.slabUsed}</p></div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><p className="text-xs text-slate-500">Incentive Per Car</p><p className="mt-1 text-xl font-bold">{formatCurrency(live.incentivePerCar)}</p></div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><p className="text-xs text-slate-500">Total Incentive</p><p className="mt-1 text-xl font-bold">{formatCurrency(live.totalIncentive)}</p></div>
      </div>
    </div>
  );
}
