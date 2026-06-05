import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <h1 className="text-3xl font-bold text-slate-900">404</h1>
        <p className="mt-2 text-slate-600">The page you are looking for does not exist.</p>
        <Link to="/login" className="mt-5 inline-block rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-slate-900">
          Go to Login
        </Link>
      </div>
    </div>
  );
}
