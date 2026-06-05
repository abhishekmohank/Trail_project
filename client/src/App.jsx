import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import DashboardLayout from "./layouts/DashboardLayout";
import LoginPage from "./pages/LoginPage";
import AdminDashboardPage from "./pages/admin/AdminDashboardPage";
import CarModelsPage from "./pages/admin/CarModelsPage";
import SlabsPage from "./pages/admin/SlabsPage";
import SalesOfficersPage from "./pages/admin/SalesOfficersPage";
import ReportsPage from "./pages/admin/ReportsPage";
import SalesDashboardPage from "./pages/sales/SalesDashboardPage";
import SalesEntryPage from "./pages/sales/SalesEntryPage";
import SalesHistoryPage from "./pages/sales/SalesHistoryPage";
import NotFoundPage from "./pages/NotFoundPage";

function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
        <Route element={<DashboardLayout />}>
          <Route path="/admin" element={<AdminDashboardPage />} />
          <Route path="/admin/models" element={<CarModelsPage />} />
          <Route path="/admin/slabs" element={<SlabsPage />} />
          <Route path="/admin/officers" element={<SalesOfficersPage />} />
          <Route path="/admin/reports" element={<ReportsPage />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute allowedRoles={["sales_officer"]} />}>
        <Route element={<DashboardLayout />}>
          <Route path="/sales" element={<SalesDashboardPage />} />
          <Route path="/sales/entry" element={<SalesEntryPage />} />
          <Route path="/sales/history" element={<SalesHistoryPage />} />
        </Route>
      </Route>

      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default App;
