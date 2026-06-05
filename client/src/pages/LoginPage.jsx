import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();
  const { login } = useAuth();
  const navigate = useNavigate();

  const onSubmit = async (values) => {
    try {
      const user = await login(values);
      toast.success("Welcome back");
      navigate(user.role === "admin" ? "/admin" : "/sales");
    } catch (error) {
      toast.error(error.response?.data?.message || "Login failed");
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(245,158,11,0.35),transparent_35%),radial-gradient(circle_at_80%_70%,rgba(14,116,144,0.35),transparent_35%)]" />
      <div className="relative mx-auto flex min-h-screen max-w-6xl items-center justify-center px-4">
        <form onSubmit={handleSubmit(onSubmit)} className="w-full max-w-md rounded-2xl border border-white/20 bg-white/10 p-7 text-white backdrop-blur">
          <h1 className="text-2xl font-bold">Smart Incentive Calculator</h1>
          <p className="mt-1 text-sm text-slate-200">Toyota dealership incentive management</p>

          <div className="mt-6 space-y-4">
            <div>
              <label className="mb-1 block text-sm">Email</label>
              <input
                {...register("email", { required: "Email is required" })}
                className="w-full rounded-lg border border-white/30 bg-white/10 px-3 py-2 text-sm outline-none focus:border-amber-300"
                placeholder="admin@dealership.com"
              />
              {errors.email && <p className="mt-1 text-xs text-rose-300">{errors.email.message}</p>}
            </div>

            <div>
              <label className="mb-1 block text-sm">Password</label>
              <input
                type="password"
                {...register("password", { required: "Password is required" })}
                className="w-full rounded-lg border border-white/30 bg-white/10 px-3 py-2 text-sm outline-none focus:border-amber-300"
                placeholder="Enter password"
              />
              {errors.password && <p className="mt-1 text-xs text-rose-300">{errors.password.message}</p>}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-amber-400 disabled:opacity-60"
            >
              {isSubmitting ? "Signing in..." : "Login"}
            </button>
          </div>

          <p className="mt-4 text-xs text-slate-300">Default admin: admin@dealership.com / Admin@123</p>
        </form>
      </div>
    </div>
  );
}
