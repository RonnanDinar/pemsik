import { useState } from "react";
import { confirmUpdate } from "@/Utils/Helpers/SwalHelpers";
import { toastError } from "@/Utils/Helpers/ToastHelpers";
import { useAuthStateContext } from "@/Utils/Contexts/AuthContext";
import { useUsers, useUpdateUser } from "@/Utils/Hooks/useUser";
import {
  DEFAULT_ROLE_PERMISSIONS,
  PERMISSION_OPTIONS,
  ROLE_OPTIONS,
} from "@/Utils/Constants/PermissionList";

import Button from "@/Pages/Admin/Components/Button";
import Card from "@/Pages/Admin/Components/Card";
import Heading from "@/Pages/Admin/Components/Heading";
import Input from "@/Pages/Admin/Components/Input";
import Label from "@/Pages/Admin/Components/Label";
import Pagination from "@/Pages/Admin/Components/Pagination";

const User = () => {
  const { user: loggedUser, setUser, hasPermission } = useAuthStateContext();
  const { mutate: update } = useUpdateUser();

  const [selectedUser, setSelectedUser] = useState(null);
  const [form, setForm] = useState({ role: "", permission: [] });
  const [isModalOpen, setModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(5);
  const [sortBy, setSortBy] = useState("name");
  const [sortOrder, setSortOrder] = useState("asc");

  const { data: result = { data: [], total: 0 }, isLoading } = useUsers({
    q: searchQuery,
    _sort: sortBy,
    _order: sortOrder,
    _page: page,
    _limit: limit,
  });

  const users = result.data;
  const totalCount = result.total;
  const totalPages = Math.max(Math.ceil(totalCount / limit), 1);

  const handleLimitChange = (value) => {
    setLimit(value);
    setPage(1);
  };

  const openEditModal = (selected) => {
    setSelectedUser(selected);
    setForm({
      role: selected.role || "mahasiswa",
      permission: selected.permission || [],
    });
    setModalOpen(true);
  };

  const handleRoleChange = (e) => {
    const role = e.target.value;
    setForm({
      role,
      permission: DEFAULT_ROLE_PERMISSIONS[role] || [],
    });
  };

  const handlePermissionChange = (permissionKey) => {
    const hasSelected = form.permission.includes(permissionKey);

    setForm({
      ...form,
      permission: hasSelected
        ? form.permission.filter((item) => item !== permissionKey)
        : [...form.permission, permissionKey],
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.role) {
      toastError("Role wajib dipilih");
      return;
    }

    if (form.permission.length === 0) {
      toastError("Minimal pilih satu permission");
      return;
    }

    confirmUpdate(() => {
      const payload = {
        ...selectedUser,
        role: form.role,
        permission: form.permission,
      };

      update(
        { id: selectedUser.id, data: payload },
        {
          onSuccess: (res) => {
            if (loggedUser?.id === selectedUser.id) {
              setUser(res.data);
            }
            setModalOpen(false);
          },
        }
      );
    });
  };

  return (
    <>
      <Card>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <Heading as="h2" className="mb-0 text-left w-full md:w-auto">
            Manajemen User
          </Heading>

          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            <div className="w-full md:w-72">
              <Input
                type="text"
                placeholder="Cari nama, email, atau role..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(1);
                }}
                className="!mt-0"
              />
            </div>

            <select
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value);
                setPage(1);
              }}
              className="border px-3 py-2 rounded-lg"
            >
              <option value="name">Sort by Nama</option>
              <option value="email">Sort by Email</option>
              <option value="role">Sort by Role</option>
            </select>

            <select
              value={sortOrder}
              onChange={(e) => {
                setSortOrder(e.target.value);
                setPage(1);
              }}
              className="border px-3 py-2 rounded-lg"
            >
              <option value="asc">Asc</option>
              <option value="desc">Desc</option>
            </select>
          </div>
        </div>

        {hasPermission("user.read") ? (
          <>
            <table className="w-full text-left border-collapse mt-4">
              <thead>
                <tr className="border-b bg-gray-50">
                  <th className="py-3 px-2">Nama</th>
                  <th className="py-3 px-2">Email</th>
                  <th className="py-3 px-2">Role</th>
                  <th className="py-3 px-2">Permission</th>
                  <th className="py-3 px-2">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr>
                    <td colSpan="5" className="py-10 text-center text-gray-500">
                      Memuat data...
                    </td>
                  </tr>
                ) : users.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="py-10 text-center text-gray-500">
                      Belum ada data user.
                    </td>
                  </tr>
                ) : (
                  users.map((item) => (
                    <tr key={item.id} className="border-b hover:bg-gray-50 align-top">
                      <td className="py-3 px-2 font-medium text-gray-800">{item.name}</td>
                      <td className="py-3 px-2">{item.email}</td>
                      <td className="py-3 px-2">
                        <span className="px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-700 capitalize">
                          {item.role || "-"}
                        </span>
                      </td>
                      <td className="py-3 px-2">
                        <div className="flex flex-wrap gap-1 max-w-xl">
                          {(item.permission || []).slice(0, 8).map((permission) => (
                            <span key={permission} className="px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-700">
                              {permission}
                            </span>
                          ))}
                          {(item.permission || []).length > 8 && (
                            <span className="px-2 py-1 text-xs rounded-full bg-gray-200 text-gray-700">
                              +{item.permission.length - 8} lainnya
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-2">
                        {hasPermission("user.update") ? (
                          <Button size="sm" variant="warning" onClick={() => openEditModal(item)}>
                            Edit Role
                          </Button>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
            <Pagination
              page={page}
              totalPages={totalPages}
              totalCount={totalCount}
              limit={limit}
              onPageChange={setPage}
              onLimitChange={handleLimitChange}
            />
          </>
        ) : (
          <p className="text-center text-gray-500 py-10">
            Anda tidak memiliki izin untuk melihat data user.
          </p>
        )}
      </Card>

      {isModalOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-[rgba(0,0,0,0.4)] z-50">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-5 border-b sticky top-0 bg-white z-10">
              <div>
                <h2 className="text-xl font-bold text-gray-800">Edit Role dan Permission</h2>
                <p className="text-sm text-gray-500">{selectedUser?.name} - {selectedUser?.email}</p>
              </div>
              <button onClick={() => setModalOpen(false)} className="text-gray-400 hover:text-red-500 text-2xl font-semibold">
                &times;
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-5">
              <div>
                <Label htmlFor="role">Role User</Label>
                <select
                  name="role"
                  value={form.role}
                  onChange={handleRoleChange}
                  className="w-full px-4 py-2 mt-1 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white capitalize"
                >
                  {ROLE_OPTIONS.map((role) => (
                    <option key={role} value={role} className="capitalize">
                      {role}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-gray-500 mt-1">
                  Saat role diganti, permission akan mengikuti default role dan masih bisa disesuaikan manual.
                </p>
              </div>

              <div>
                <Label>Permission</Label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-2">
                  {PERMISSION_OPTIONS.map((permission) => (
                    <label
                      key={permission.key}
                      className="flex items-start gap-2 border rounded-lg px-3 py-2 hover:bg-gray-50 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={form.permission.includes(permission.key)}
                        onChange={() => handlePermissionChange(permission.key)}
                        className="mt-1"
                      />
                      <span>
                        <span className="block text-sm font-medium text-gray-700">{permission.label}</span>
                        <span className="block text-xs text-gray-500">{permission.key}</span>
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex justify-end space-x-3 mt-8 border-t pt-4">
                <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
                  Batal
                </Button>
                <Button type="submit">Simpan</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default User;
