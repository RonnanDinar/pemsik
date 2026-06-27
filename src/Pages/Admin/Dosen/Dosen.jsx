import { useState } from "react";
import { confirmDelete, confirmUpdate } from "@/Utils/Helpers/SwalHelpers";
import { toastError } from "@/Utils/Helpers/ToastHelpers";
import {
  useDosen,
  useStoreDosen,
  useUpdateDosen,
  useDeleteDosen,
} from "@/Utils/Hooks/useDosen";
import Button from "@/Pages/Admin/Components/Button";
import Card from "@/Pages/Admin/Components/Card";
import Heading from "@/Pages/Admin/Components/Heading";
import Input from "@/Pages/Admin/Components/Input";
import Label from "@/Pages/Admin/Components/Label";
import Pagination from "@/Pages/Admin/Components/Pagination";
import { useAuthStateContext } from "@/Utils/Contexts/AuthContext";

const emptyForm = { nidn: "", nama: "", email: "", prodi: "", max_sks: 12 };

const Dosen = () => {
  const { hasPermission } = useAuthStateContext();
  const { mutate: store } = useStoreDosen();
  const { mutate: update } = useUpdateDosen();
  const { mutate: remove } = useDeleteDosen();

  const [form, setForm] = useState(emptyForm);
  const [selectedDosen, setSelectedDosen] = useState(null);
  const [isModalOpen, setModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(5);
  const [sortBy, setSortBy] = useState("nidn");
  const [sortOrder, setSortOrder] = useState("asc");

  const { data: result = { data: [], total: 0 }, isLoading } = useDosen({
    q: searchQuery,
    _sort: sortBy,
    _order: sortOrder,
    _page: page,
    _limit: limit,
  });

  const dosen = result.data;
  const totalCount = result.total;
  const totalPages = Math.max(Math.ceil(totalCount / limit), 1);

  const handleLimitChange = (value) => {
    setLimit(value);
    setPage(1);
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.name === "max_sks" ? Number(e.target.value) : e.target.value });
  };

  const openAddModal = () => {
    setSelectedDosen(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEditModal = (dsn) => {
    setSelectedDosen(dsn);
    setForm({ nidn: dsn.nidn, nama: dsn.nama, email: dsn.email, prodi: dsn.prodi, max_sks: dsn.max_sks || 12 });
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!form.nidn || !form.nama || !form.email || !form.prodi || !form.max_sks) {
      toastError("Semua field dosen wajib diisi");
      return;
    }

    if (selectedDosen) {
      confirmUpdate(() => {
        update(
          { id: selectedDosen.id, data: form },
          { onSuccess: () => setModalOpen(false) }
        );
      });
      return;
    }

    const exists = dosen.find((dsn) => dsn.nidn === form.nidn);
    if (exists) {
      toastError("NIDN sudah terdaftar! Gunakan NIDN yang unik.");
      return;
    }

    store(form, { onSuccess: () => setModalOpen(false) });
  };

  const handleDelete = (id) => {
    confirmDelete(() => {
      remove(id);
    });
  };

  return (
    <>
      <Card>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <Heading as="h2" className="mb-0 text-left w-full md:w-auto">
            Daftar Dosen
          </Heading>
          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            <div className="w-full md:w-64">
              <Input
                type="text"
                placeholder="Cari NIDN atau Nama..."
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
              <option value="nidn">Sort by NIDN</option>
              <option value="nama">Sort by Nama</option>
              <option value="prodi">Sort by Prodi</option>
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

            {hasPermission("dosen.create") && (
              <Button onClick={openAddModal} className="whitespace-nowrap">
                + Tambah Data
              </Button>
            )}
          </div>
        </div>

        {hasPermission("dosen.read") ? (
          <>
            <table className="w-full text-left border-collapse mt-4">
              <thead>
                <tr className="border-b bg-gray-50">
                  <th className="py-3 px-2">NIDN</th>
                  <th className="py-3 px-2">Nama</th>
                  <th className="py-3 px-2">Email</th>
                  <th className="py-3 px-2">Program Studi</th>
                  <th className="py-3 px-2 text-center">Max SKS</th>
                  <th className="py-3 px-2">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr>
                    <td colSpan="6" className="py-10 text-center text-gray-500">Memuat data...</td>
                  </tr>
                ) : dosen.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="py-10 text-center text-gray-500">Belum ada data dosen.</td>
                  </tr>
                ) : (
                  dosen.map((dsn) => (
                    <tr key={dsn.id} className="border-b hover:bg-gray-50">
                      <td className="py-3 px-2">{dsn.nidn}</td>
                      <td className="py-3 px-2">{dsn.nama}</td>
                      <td className="py-3 px-2">{dsn.email}</td>
                      <td className="py-3 px-2">{dsn.prodi}</td>
                      <td className="py-3 px-2 text-center">{dsn.max_sks || "-"}</td>
                      <td className="py-3 px-2 flex space-x-2">
                        {hasPermission("dosen.update") && (
                          <Button size="sm" variant="warning" onClick={() => openEditModal(dsn)}>Edit</Button>
                        )}
                        {hasPermission("dosen.delete") && (
                          <Button size="sm" variant="danger" onClick={() => handleDelete(dsn.id)}>Hapus</Button>
                        )}
                        {!hasPermission("dosen.update") && !hasPermission("dosen.delete") && (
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
            Anda tidak memiliki izin untuk melihat data dosen.
          </p>
        )}
      </Card>

      {isModalOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-[rgba(0,0,0,0.4)] z-50">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md">
            <div className="flex justify-between items-center p-5 border-b">
              <h2 className="text-xl font-bold text-gray-800">
                {selectedDosen ? "Edit Dosen" : "Tambah Dosen"}
              </h2>
              <button onClick={() => setModalOpen(false)} className="text-gray-400 hover:text-red-500 text-2xl font-semibold">
                &times;
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div>
                <Label htmlFor="nidn">NIDN</Label>
                <Input type="text" name="nidn" value={form.nidn} onChange={handleChange} placeholder="Masukkan NIDN" />
              </div>
              <div>
                <Label htmlFor="nama">Nama Dosen</Label>
                <Input type="text" name="nama" value={form.nama} onChange={handleChange} placeholder="Masukkan nama dosen" />
              </div>
              <div>
                <Label htmlFor="email">Email</Label>
                <Input type="email" name="email" value={form.email} onChange={handleChange} placeholder="Masukkan email" />
              </div>
              <div>
                <Label htmlFor="prodi">Program Studi</Label>
                <Input type="text" name="prodi" value={form.prodi} onChange={handleChange} placeholder="Masukkan program studi" />
              </div>
              <div>
                <Label htmlFor="max_sks">Max SKS</Label>
                <Input type="number" name="max_sks" value={form.max_sks} onChange={handleChange} placeholder="Masukkan Max SKS" />
              </div>
              <div className="flex justify-end space-x-3 mt-8">
                <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Batal</Button>
                <Button type="submit">Simpan</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default Dosen;
