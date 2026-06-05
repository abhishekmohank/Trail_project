import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import api from "../../services/api";
import Loader from "../../components/common/Loader";
import EmptyState from "../../components/common/EmptyState";
import Pagination from "../../components/common/Pagination";
import ConfirmModal from "../../components/common/ConfirmModal";

export default function CarModelsPage() {
  const [rows, setRows] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [editItem, setEditItem] = useState(null);
  const [deleteId, setDeleteId] = useState(null);

  const { register, handleSubmit, reset, formState: { isSubmitting } } = useForm();

  const fetchRows = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/models", { params: { search, page, limit: 8 } });
      setRows(data.items);
      setPagination(data.pagination);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRows();
  }, [search, page]);

  const onSubmit = async (values) => {
    try {
      if (editItem) {
        await api.put(`/models/${editItem._id}`, values);
        toast.success("Model updated");
      } else {
        await api.post("/models", values);
        toast.success("Model created");
      }
      reset({ modelName: "", baseSuffix: "", variant: "" });
      setEditItem(null);
      fetchRows();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to save model");
    }
  };

  const startEdit = (item) => {
    setEditItem(item);
    reset({ modelName: item.modelName, baseSuffix: item.baseSuffix, variant: item.variant });
  };

  const confirmDelete = async () => {
    await api.delete(`/models/${deleteId}`);
    toast.success("Model deleted");
    setDeleteId(null);
    fetchRows();
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold">Car Model Management</h2>
        <form onSubmit={handleSubmit(onSubmit)} className="mt-4 grid gap-3 md:grid-cols-4">
          <input {...register("modelName", { required: true })} placeholder="Model Name" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          <input {...register("baseSuffix", { required: true })} placeholder="Base Suffix" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          <input {...register("variant", { required: true })} placeholder="Variant" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          <button disabled={isSubmitting} className="rounded-lg bg-teal-600 px-4 py-2 text-sm font-medium text-white">{editItem ? "Update" : "Create"}</button>
        </form>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search car models..." className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm md:max-w-sm" />
        </div>

        {loading ? <Loader /> : rows.length === 0 ? <EmptyState title="No car models" description="Create your first model to start sales entry." /> : (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-3 py-2">Model</th>
                    <th className="px-3 py-2">Base Suffix</th>
                    <th className="px-3 py-2">Variant</th>
                    <th className="px-3 py-2">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row._id} className="border-t">
                      <td className="px-3 py-2">{row.modelName}</td>
                      <td className="px-3 py-2">{row.baseSuffix}</td>
                      <td className="px-3 py-2">{row.variant}</td>
                      <td className="px-3 py-2 space-x-2">
                        <button type="button" onClick={() => startEdit(row)} className="rounded bg-sky-100 px-3 py-1 text-xs text-sky-700">Edit</button>
                        <button type="button" onClick={() => setDeleteId(row._id)} className="rounded bg-rose-100 px-3 py-1 text-xs text-rose-700">Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination pagination={pagination} onPageChange={setPage} />
          </>
        )}
      </div>

      <ConfirmModal open={Boolean(deleteId)} title="Delete Car Model" message="This action cannot be undone." onConfirm={confirmDelete} onCancel={() => setDeleteId(null)} />
    </div>
  );
}
