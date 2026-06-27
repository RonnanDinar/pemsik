import React from "react";
import ReactDOM from "react-dom/client";
import { Navigate, createBrowserRouter, RouterProvider } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import "./App.css";

import AuthLayout from "@/Pages/Auth/AuthLayout";
import AdminLayout from "@/Pages/Admin/AdminLayout";
import ProtectedRoute from "@/Pages/Admin/Components/ProtectedRoute";
import { AuthProvider } from "@/Utils/Contexts/AuthContext";

import Login from "@/Pages/Auth/Login/Login";
import Register from "@/Pages/Auth/Register/Register";
import Dashboard from "@/Pages/Admin/Dashboard/Dashboard";
import Mahasiswa from "@/Pages/Admin/Mahasiswa/Mahasiswa";
import MahasiswaDetail from "@/Pages/Admin/MahasiswaDetail/MahasiswaDetail";
import Dosen from "@/Pages/Admin/Dosen/Dosen";
import MataKuliah from "@/Pages/Admin/MataKuliah/MataKuliah";
import User from "@/Pages/Admin/User/User";
import Kelas from "@/Pages/Admin/Kelas/Kelas";
import RencanaStudi from "@/Pages/Admin/RencanaStudi/RencanaStudi";
import PageNotFound from "@/Pages/Error/PageNotFound";

const queryClient = new QueryClient();

const router = createBrowserRouter([
  {
    path: "/",
    element: <AuthLayout />,
    children: [
      {
        index: true,
        element: <Navigate to="/login" replace />,
      },
      {
        path: "login",
        element: <Login />,
      },
      {
        path: "register",
        element: <Register />,
      },
    ],
  },
  {
    path: "/admin",
    element: (
      <ProtectedRoute>
        <AdminLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <Navigate to="dashboard" replace />,
      },
      {
        path: "dashboard",
        element: (
          <ProtectedRoute permission="dashboard.page">
            <Dashboard />
          </ProtectedRoute>
        ),
      },
      {
        path: "mahasiswa",
        children: [
          {
            index: true,
            element: (
              <ProtectedRoute permission="mahasiswa.page">
                <Mahasiswa />
              </ProtectedRoute>
            ),
          },
          {
            path: ":id",
            element: (
              <ProtectedRoute permission="mahasiswa.read">
                <MahasiswaDetail />
              </ProtectedRoute>
            ),
          },
        ],
      },
      {
        path: "dosen",
        element: (
          <ProtectedRoute permission="dosen.page">
            <Dosen />
          </ProtectedRoute>
        ),
      },
      {
        path: "mata-kuliah",
        element: (
          <ProtectedRoute permission="mataKuliah.page">
            <MataKuliah />
          </ProtectedRoute>
        ),
      },
      {
        path: "kelas",
        element: (
          <ProtectedRoute permission="kelas.page">
            <Kelas />
          </ProtectedRoute>
        ),
      },
      {
        path: "rencana-studi",
        element: (
          <ProtectedRoute permission="rencana-studi.page">
            <RencanaStudi />
          </ProtectedRoute>
        ),
      },
      {
        path: "user",
        element: (
          <ProtectedRoute permission="user.page">
            <User />
          </ProtectedRoute>
        ),
      },
    ],
  },
  {
    path: "*",
    element: <PageNotFound />,
  },
]);

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Toaster position="top-right" reverseOrder={false} />
        <RouterProvider router={router} />
      </AuthProvider>
    </QueryClientProvider>
  </React.StrictMode>
);
