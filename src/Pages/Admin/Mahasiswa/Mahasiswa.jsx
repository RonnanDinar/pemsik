import { useState } from "react";
import { confirmDelete, confirmUpdate } from "@/Utils/Helpers/SwalHelpers";
import { toastError } from "@/Utils/Helpers/ToastHelpers";
import {
  useMahasiswa,
  useStoreMahasiswa,
  useUpdateMahasiswa,
  useDeleteMahasiswa,
} from "@/Utils/Hooks/useMahasiswa";
import { useKelas } from "@/Utils/Hooks/useKelas";
import { useMataKuliah } from "@/Utils/Hooks/useMataKuliah";

import Button from "@/Pages/Admin/Components/Button";
import Card from "@/Pages/Admin/Components/Card";
import Heading from "@/Pages/Admin/Components/Heading";
import Input from "@/Pages/Admin/Components/Input";
import Pagination from "@/Pages/Admin/Components/Pagination";
import { useAuthStateContext } from "@/Utils/Contexts/AuthContext";

import MahasiswaTable from "./MahasiswaTable";
import MahasiswaModal from "./MahasiswaModal";

const Mahasiswa = () => {
  const { hasPermission } = useAuthStateContext();
  const { mutate: store } = useStoreMahasiswa();
  const { mutate: update } = useUpdateMahasiswa();
  const { mutate: remove } = useDeleteMahasiswa();

  const [selectedMahasiswa, setSelectedMahasiswa] = useState(null);
  const [isModalOpen, setModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(5);
  const [sortBy, setSortBy] = useState("nim");
  const [sortOrder, setSortOrder] = useState("asc");

  const { data: result = { data: [], total: 0 }, isLoading } = useMahasiswa({
    q: searchQuery,
    _sort: sortBy,
    _order: sortOrder,
    _page: page,
    _limit: limit,
  });
  const { data: kelasResult = { data: [] } } = useKelas();
  const { data: mataKuliahResult = { data: [] } } = useMataKuliah();

  const mahasiswa = result.data;
  const totalCount = result.total;
  const totalPages = Math.max(Math.ceil(totalCount / limit), 1);
  const kelas = (kelasResult.data || []).filter((item) => Array.isArray(item.mahasiswa_ids));
  const mataKuliah = mataKuliahResult.data || [];

  const getTotalSks = (mhsId) => {
    return kelas
      .filter((item) => (item.mahasiswa_ids || []).map(Number).includes(Number(mhsId)))
      .map((item) => mataKuliah.find((mk) => Number(mk.id) === Number(item.mata_kuliah_id))?.sks || 0)
      .reduce((total, sks) => total + Number(sks), 0);
  };

  const handleLimitChange = (value) => {
    setLimit(value);
    setPage(1);
  };

  const handleSubmit = async (formData) => {
    if (selectedMahasiswa) {
      confirmUpdate(() => {
        update({ id: selectedMahasiswa.id, data: formData });
        setModalOpen(false);
      });
      return;
    }

    const exists = mahasiswa.find((m) => m.nim === formData.nim);
    if (exists) {
      toastError("NIM sudah terdaftar! Gunakan NIM yang unik.");
      return;
    }

    store(formData);
    setModalOpen(false);
  };

  const handleDelete = (id) => {
    confirmDelete(() => {
      remove(id);
    });
  };

  const openAddModal = () => {
    setModalOpen(true);
    setSelectedMahasiswa(null);
  };

  const openEditModal = (mhsObj) => {
    setModalOpen(true);
    setSelectedMahasiswa(mhsObj);
  };

  return (
    <>
      <Card>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <Heading as="h2" className="mb-0 text-left w-full md:w-auto">
            Daftar Mahasiswa
          </Heading>

          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            <div className="w-full md:w-64">
              <Input
                type="text"
                placeholder="Cari NIM atau Nama..."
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
              <option value="nim">Sort by NIM</option>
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

            {hasPermission("mahasiswa.create") && (
              <Button onClick={openAddModal} className="whitespace-nowrap">
                + Tambah Data
              </Button>
            )}
          </div>
        </div>

        {hasPermission("mahasiswa.read") ? (
          <>
            <MahasiswaTable
              mahasiswa={mahasiswa}
              openEditModal={openEditModal}
              onDelete={handleDelete}
              isLoading={isLoading}
              getTotalSks={getTotalSks}
            />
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
            Anda tidak memiliki izin untuk melihat data mahasiswa.
          </p>
        )}
      </Card>

      <MahasiswaModal
        isModalOpen={isModalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSubmit}
        selectedMahasiswa={selectedMahasiswa}
      />
    </>
  );
};

export default Mahasiswa;
