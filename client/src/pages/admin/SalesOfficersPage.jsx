import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import api from "../../services/api";
import Loader from "../../components/common/Loader";
import EmptyState from "../../components/common/EmptyState";
import Pagination from "../../components/common/Pagination";
import ConfirmModal from "../../components/common/ConfirmModal";

export default function SalesOfficersPage() {
  const [rows, setRows] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [editItem, setEditItem] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [resetId, setResetId] = useState(null);

  const form = useForm({ defaultValues: { role: "sales_officer" } });
  const resetForm = useForm();

  const fetchRows = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/users", { params: { search, page, limit: 8 } });
      setRows(data.items);
      setPagination(data.pagination);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchRows(); }, [search, page]);

  const onSubmit = async (values) => {
    try {
      if (editItem) {
        await api.put(`/users/${editItem._id}`, values);
        toast.success("Officer updated");
      } else {
        await api.post("/users", values);
        toast.success("Officer added");
      }
      form.reset({ name: "", email: "", employeeId: "", password: "", role: "sales_officer" });
      setEditItem(null);
      fetchRows();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to save user");
    }
  };

  const startEdit = (item) => {
    setEditItem(item);
    form.reset({ name: item.name, email: item.email, employeeId: item.employeeId, role: item.role });
  };

  const remove = async () => {
    await api.delete(`/users/${deleteId}`);
    toast.success("User deleted");
    setDeleteId(null);
    fetchRows();
  };

  const onResetPassword = async (values) => {
    await api.post(`/users/${resetId}/reset-password`, values);
    toast.success("Password reset successfully");
    setResetId(null);
    resetForm.reset();
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold">Sales Officer Management</h2>
        <form onSubmit={form.handleSubmit(onSubmit)} className="mt-4 grid gap-3 md:grid-cols-3">
          <input {...form.register("name", { required: true })} placeholder="Name" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          <input {...form.register("email", { required: true })} placeholder="Email" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          <input {...form.register("employeeId", { required: true })} placeholder="Employee ID" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          {!editItem && <input type="password" {...form.register("password", { required: true, minLength: 6 })} placeholder="Password" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />}
          <select {...form.register("role", { required: true })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm">
            <option value="sales_officer">Sales Officer</option>
            <option value="admin">Admin</option>
          </select>
          <button className="rounded-lg bg-teal-600 px-4 py-2 text-sm font-medium text-white">{editItem ? "Update" : "Add"}</button>
        </form>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4">
          <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search officers..." className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm md:max-w-sm" />
        </div>

        {loading ? <Loader /> : rows.length === 0 ? <EmptyState title="No officers" /> : (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-3 py-2">Name</th>
                    <th className="px-3 py-2">Email</th>
                    <th className="px-3 py-2">Employee ID</th>
                    <th className="px-3 py-2">Role</th>
                    <th className="px-3 py-2">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row._id} className="border-t">
                      <td className="px-3 py-2">{row.name}</td>
                      <td className="px-3 py-2">{row.email}</td>
                      <td className="px-3 py-2">{row.employeeId}</td>
                      <td className="px-3 py-2">{row.role}</td>
                      <td className="space-x-2 px-3 py-2">
                        <button type="button" onClick={() => startEdit(row)} className="rounded bg-sky-100 px-3 py-1 text-xs text-sky-700">Edit</button>
                        <button type="button" onClick={() => setResetId(row._id)} className="rounded bg-amber-100 px-3 py-1 text-xs text-amber-700">Reset Password</button>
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

      <ConfirmModal open={Boolean(deleteId)} title="Delete User" message="This account will be deleted permanently." onConfirm={remove} onCancel={() => setDeleteId(null)} />

      {resetId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <form onSubmit={resetForm.handleSubmit(onResetPassword)} className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-semibold">Reset Password</h3>
            <input type="password" {...resetForm.register("password", { required: true, minLength: 6 })} placeholder="New password" className="mt-4 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <div className="mt-5 flex justify-end gap-3">
              <button type="button" onClick={() => setResetId(null)} className="rounded-lg border px-4 py-2 text-sm">Cancel</button>
              <button className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-medium text-slate-900">Update</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
