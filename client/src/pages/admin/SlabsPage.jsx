import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import api from "../../services/api";
import EmptyState from "../../components/common/EmptyState";
import Loader from "../../components/common/Loader";
import ConfirmModal from "../../components/common/ConfirmModal";

export default function SlabsPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editItem, setEditItem] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const { register, handleSubmit, reset, formState: { isSubmitting } } = useForm();

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/slabs");
      setRows(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const onSubmit = async (values) => {
    const payload = {
      minCars: Number(values.minCars),
      maxCars: values.maxCars === "" ? null : Number(values.maxCars),
      incentivePerCar: Number(values.incentivePerCar),
    };

    try {
      if (editItem) {
        await api.put(`/slabs/${editItem._id}`, payload);
        toast.success("Slab updated");
      } else {
        await api.post("/slabs", payload);
        toast.success("Slab created");
      }
      reset({ minCars: "", maxCars: "", incentivePerCar: "" });
      setEditItem(null);
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to save slab");
    }
  };

  const startEdit = (slab) => {
    setEditItem(slab);
    reset({ minCars: slab.minCars, maxCars: slab.maxCars ?? "", incentivePerCar: slab.incentivePerCar });
  };

  const remove = async () => {
    await api.delete(`/slabs/${deleteId}`);
    toast.success("Slab deleted");
    setDeleteId(null);
    load();
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold">Incentive Slab Management</h2>
        <p className="mt-1 text-sm text-slate-500">Max value can be empty only for the final open slab (e.g., 8+).</p>
        <form onSubmit={handleSubmit(onSubmit)} className="mt-4 grid gap-3 md:grid-cols-4">
          <input type="number" min="1" {...register("minCars", { required: true })} placeholder="Min Cars" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          <input type="number" min="1" {...register("maxCars")} placeholder="Max Cars (optional)" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          <input type="number" min="1" {...register("incentivePerCar", { required: true })} placeholder="Incentive Per Car" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          <button disabled={isSubmitting} className="rounded-lg bg-teal-600 px-4 py-2 text-sm font-medium text-white">{editItem ? "Update" : "Create"}</button>
        </form>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        {loading ? <Loader /> : rows.length === 0 ? <EmptyState title="No slabs configured" description="Add slab ranges to calculate incentives." /> : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-3 py-2">Range</th>
                  <th className="px-3 py-2">Incentive per Car</th>
                  <th className="px-3 py-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row._id} className="border-t">
                    <td className="px-3 py-2">{row.maxCars == null ? `${row.minCars}+` : `${row.minCars}-${row.maxCars}`}</td>
                    <td className="px-3 py-2">INR {row.incentivePerCar}</td>
                    <td className="px-3 py-2 space-x-2">
                      <button type="button" onClick={() => startEdit(row)} className="rounded bg-sky-100 px-3 py-1 text-xs text-sky-700">Edit</button>
                      <button type="button" onClick={() => setDeleteId(row._id)} className="rounded bg-rose-100 px-3 py-1 text-xs text-rose-700">Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmModal open={Boolean(deleteId)} title="Delete Slab" message="This slab will be removed permanently." onConfirm={remove} onCancel={() => setDeleteId(null)} />
    </div>
  );
}
