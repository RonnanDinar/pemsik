import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./Pages/Auth/Login/Login";
import Register from "./Pages/Auth/Register/Register";
import AdminLayout from "./Pages/Admin/AdminLayout";
import Dashboard from "./Pages/Admin/Dashboard/Dashboard";
import Mahasiswa from "./Pages/Admin/Mahasiswa/Mahasiswa";
import MahasiswaDetail from "./Pages/Admin/MahasiswaDetail/MahasiswaDetail";
import Dosen from "./Pages/Admin/Dosen/Dosen";
import MataKuliah from "./Pages/Admin/MataKuliah/MataKuliah";
import PageNotFound from "./Pages/Error/PageNotFound";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />

        <Route path="/admin/dashboard" element={<AdminLayout><Dashboard /></AdminLayout>} />
        <Route path="/admin/mahasiswa" element={<AdminLayout><Mahasiswa /></AdminLayout>} />
        <Route path="/admin/mahasiswa/:id" element={<AdminLayout><MahasiswaDetail /></AdminLayout>} />
        <Route path="/admin/dosen" element={<AdminLayout><Dosen /></AdminLayout>} />
        <Route path="/admin/mata-kuliah" element={<AdminLayout><MataKuliah /></AdminLayout>} />

        <Route path="*" element={<PageNotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
