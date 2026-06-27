import { Navigate } from "react-router-dom";
import { useAuthStateContext } from "@/Utils/Contexts/AuthContext";
import { toastError } from "@/Utils/Helpers/ToastHelpers";

const pageFallbacks = [
  { permission: "dashboard.page", path: "/admin/dashboard" },
  { permission: "mahasiswa.page", path: "/admin/mahasiswa" },
  { permission: "dosen.page", path: "/admin/dosen" },
  { permission: "mataKuliah.page", path: "/admin/mata-kuliah" },
  { permission: "user.page", path: "/admin/user" },
];

const ProtectedRoute = ({ children, permission }) => {
  const { user, hasPermission } = useAuthStateContext();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (permission && !hasPermission(permission)) {
    const fallback = pageFallbacks.find((item) => hasPermission(item.permission));
    toastError("Anda tidak memiliki izin untuk membuka halaman ini");
    return <Navigate to={fallback?.path || "/login"} replace />;
  }

  return children;
};

export default ProtectedRoute;
