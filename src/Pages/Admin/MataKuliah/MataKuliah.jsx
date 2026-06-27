import { useState } from "react";
import { confirmDelete, confirmUpdate } from "@/Utils/Helpers/SwalHelpers";
import { toastError } from "@/Utils/Helpers/ToastHelpers";
import {
  useMataKuliah,
  useStoreMataKuliah,
  useUpdateMataKuliah,
  useDeleteMataKuliah,
} from "@/Utils/Hooks/useMataKuliah";
import Button from "@/Pages/Admin/Components/Button";
import Card from "@/Pages/Admin/Components/Card";
import Heading from "@/Pages/Admin/Components/Heading";
import Input from "@/Pages/Admin/Components/Input";
import Label from "@/Pages/Admin/Components/Label";
import Pagination from "@/Pages/Admin/Components/Pagination";
import { useAuthStateContext } from "@/Utils/Contexts/AuthContext";

const emptyForm = { kode: "", nama: "", sks: "", semester: "" };

const MataKuliah = () => {
  const { hasPermission } = useAuthStateContext();
  const { mutate: store } = useStoreMataKuliah();
  const { mutate: update } = useUpdateMataKuliah();
  const { mutate: remove } = useDeleteMataKuliah();

  const [form, setForm] = useState(emptyForm);
  const [selectedMataKuliah, setSelectedMataKuliah] = useState(null);
  const [isModalOpen, setModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(5);
  const [sortBy, setSortBy] = useState("kode");
  const [sortOrder, setSortOrder] = useState("asc");

  const { data: result = { data: [], total: 0 }, isLoading } = useMataKuliah({
    q: searchQuery,
    _sort: sortBy,
    _order: sortOrder,
    _page: page,
    _limit: limit,
  });

  const mataKuliah = result.data;
  const totalCount = result.total;
  const totalPages = Math.max(Math.ceil(totalCount / limit), 1);

  const handleLimitChange = (value) => {
    setLimit(value);
    setPage(1);
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const openAddModal = () => {
    setSelectedMataKuliah(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEditModal = (mk) => {
    setSelectedMataKuliah(mk);
    setForm({ kode: mk.kode, nama: mk.nama, sks: mk.sks, semester: mk.semester });
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!form.kode || !form.nama || !form.sks || !form.semester) {
      toastError("Semua field mata kuliah wajib diisi");
      return;
    }

    const payload = {
      ...form,
      sks: Number(form.sks),
      semester: Number(form.semester),
    };

    if (selectedMataKuliah) {
      confirmUpdate(() => {
        update(
          { id: selectedMataKuliah.id, data: payload },
          { onSuccess: () => setModalOpen(false) }
        );
      });
      return;
    }

    const exists = mataKuliah.find((mk) => mk.kode === form.kode);
    if (exists) {
      toastError("Kode mata kuliah sudah terdaftar! Gunakan kode yang unik.");
      return;
    }

    store(payload, { onSuccess: () => setModalOpen(false) });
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
            Daftar Mata Kuliah
          </Heading>
          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            <div className="w-full md:w-64">
              <Input
                type="text"
                placeholder="Cari kode atau nama..."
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
              <option value="kode">Sort by Kode</option>
              <option value="nama">Sort by Nama</option>
              <option value="sks">Sort by SKS</option>
              <option value="semester">Sort by Semester</option>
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

            {hasPermission("mataKuliah.create") && (
              <Button onClick={openAddModal} className="whitespace-nowrap">
                + Tambah Data
              </Button>
            )}
          </div>
        </div>

        {hasPermission("mataKuliah.read") ? (
          <>
            <table className="w-full text-left border-collapse mt-4">
              <thead>
                <tr className="border-b bg-gray-50">
                  <th className="py-3 px-2">Kode</th>
                  <th className="py-3 px-2">Nama Mata Kuliah</th>
                  <th className="py-3 px-2">SKS</th>
                  <th className="py-3 px-2">Semester</th>
                  <th className="py-3 px-2">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr>
                    <td colSpan="5" className="py-10 text-center text-gray-500">Memuat data...</td>
                  </tr>
                ) : mataKuliah.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="py-10 text-center text-gray-500">Belum ada data mata kuliah.</td>
                  </tr>
                ) : (
                  mataKuliah.map((mk) => (
                    <tr key={mk.id} className="border-b hover:bg-gray-50">
                      <td className="py-3 px-2">{mk.kode}</td>
                      <td className="py-3 px-2">{mk.nama}</td>
                      <td className="py-3 px-2">{mk.sks}</td>
                      <td className="py-3 px-2">{mk.semester}</td>
                      <td className="py-3 px-2 flex space-x-2">
                        {hasPermission("mataKuliah.update") && (
                          <Button size="sm" variant="warning" onClick={() => openEditModal(mk)}>Edit</Button>
                        )}
                        {hasPermission("mataKuliah.delete") && (
                          <Button size="sm" variant="danger" onClick={() => handleDelete(mk.id)}>Hapus</Button>
                        )}
                        {!hasPermission("mataKuliah.update") && !hasPermission("mataKuliah.delete") && (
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
            Anda tidak memiliki izin untuk melihat data mata kuliah.
          </p>
        )}
      </Card>

      {isModalOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-[rgba(0,0,0,0.4)] z-50">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md">
            <div className="flex justify-between items-center p-5 border-b">
              <h2 className="text-xl font-bold text-gray-800">
                {selectedMataKuliah ? "Edit Mata Kuliah" : "Tambah Mata Kuliah"}
              </h2>
              <button onClick={() => setModalOpen(false)} className="text-gray-400 hover:text-red-500 text-2xl font-semibold">
                &times;
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div>
                <Label htmlFor="kode">Kode Mata Kuliah</Label>
                <Input type="text" name="kode" value={form.kode} onChange={handleChange} placeholder="Masukkan kode" />
              </div>
              <div>
                <Label htmlFor="nama">Nama Mata Kuliah</Label>
                <Input type="text" name="nama" value={form.nama} onChange={handleChange} placeholder="Masukkan nama mata kuliah" />
              </div>
              <div>
                <Label htmlFor="sks">SKS</Label>
                <Input type="number" name="sks" value={form.sks} onChange={handleChange} placeholder="Masukkan jumlah SKS" />
              </div>
              <div>
                <Label htmlFor="semester">Semester</Label>
                <Input type="number" name="semester" value={form.semester} onChange={handleChange} placeholder="Masukkan semester" />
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

export default MataKuliah;
