import { useState } from "react";
import { confirmDelete, confirmUpdate } from "@/Utils/Helpers/SwalHelpers";
import { toastError } from "@/Utils/Helpers/ToastHelpers";
import {
  useKelas,
  useStoreKelas,
  useUpdateKelas,
  useDeleteKelas,
} from "@/Utils/Hooks/useKelas";
import { useDosen } from "@/Utils/Hooks/useDosen";
import { useMahasiswa } from "@/Utils/Hooks/useMahasiswa";
import { useMataKuliah } from "@/Utils/Hooks/useMataKuliah";
import Button from "@/Pages/Admin/Components/Button";
import Card from "@/Pages/Admin/Components/Card";
import Heading from "@/Pages/Admin/Components/Heading";
import Input from "@/Pages/Admin/Components/Input";
import Label from "@/Pages/Admin/Components/Label";
import Pagination from "@/Pages/Admin/Components/Pagination";
import Select from "@/Pages/Admin/Components/Select";
import { useAuthStateContext } from "@/Utils/Contexts/AuthContext";

const emptyForm = {
  kode: "",
  nama: "",
  ruang: "",
  mata_kuliah_id: "",
  dosen_id: "",
};

const toNumber = (value) => Number(value);

const SummaryCard = ({ title, value, description }) => (
  <div className="rounded-xl border bg-white p-4 shadow-sm">
    <p className="text-sm text-gray-500">{title}</p>
    <p className="mt-1 text-2xl font-bold text-gray-800">{value}</p>
    <p className="mt-1 text-xs text-gray-500">{description}</p>
  </div>
);

const Kelas = () => {
  const { hasPermission } = useAuthStateContext();
  const { mutate: store } = useStoreKelas();
  const { mutate: update } = useUpdateKelas();
  const { mutate: remove } = useDeleteKelas();

  const [form, setForm] = useState(emptyForm);
  const [selectedKelas, setSelectedKelas] = useState(null);
  const [isModalOpen, setModalOpen] = useState(false);
  const [selectedMhs, setSelectedMhs] = useState({});
  const [selectedDsn, setSelectedDsn] = useState({});
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(5);
  const [sortBy, setSortBy] = useState("kode");
  const [sortOrder, setSortOrder] = useState("asc");

  // Query pertama dipakai untuk tampilan yang memiliki pagination.
  const { data: result = { data: [], total: 0 }, isLoading: loadingDisplayKelas } = useKelas({
    q: searchQuery,
    _sort: sortBy,
    _order: sortOrder,
    _page: page,
    _limit: limit,
  });

  // Query kedua mengambil semua kelas agar validasi SKS dan validasi mata kuliah tetap akurat.
  const { data: allKelasResult = { data: [] }, isLoading: loadingAllKelas } = useKelas();
  const { data: dosenResult = { data: [] }, isLoading: loadingDosen } = useDosen();
  const { data: mahasiswaResult = { data: [] }, isLoading: loadingMahasiswa } = useMahasiswa();
  const { data: mataKuliahResult = { data: [] }, isLoading: loadingMataKuliah } = useMataKuliah();

  const kelas = result.data || [];
  const allKelas = allKelasResult.data || [];
  const dosen = dosenResult.data || [];
  const mahasiswa = mahasiswaResult.data || [];
  const mataKuliah = mataKuliahResult.data || [];

  const isLoading = loadingDisplayKelas || loadingAllKelas || loadingDosen || loadingMahasiswa || loadingMataKuliah;
  const totalCount = result.total;
  const totalPages = Math.max(Math.ceil(totalCount / limit), 1);

  const getMataKuliahById = (id) => mataKuliah.find((item) => toNumber(item.id) === toNumber(id));
  const getDosenById = (id) => dosen.find((item) => toNumber(item.id) === toNumber(id));
  const getMahasiswaById = (id) => mahasiswa.find((item) => toNumber(item.id) === toNumber(id));

  const getTotalSksDosen = (dosenId, excludeKelasId = null) => {
    return allKelas
      .filter((item) => toNumber(item.dosen_id) === toNumber(dosenId))
      .filter((item) => excludeKelasId === null || toNumber(item.id) !== toNumber(excludeKelasId))
      .map((item) => getMataKuliahById(item.mata_kuliah_id)?.sks || 0)
      .reduce((total, sks) => total + Number(sks), 0);
  };

  const getTotalSksMahasiswa = (mhsId, excludeKelasId = null) => {
    return allKelas
      .filter((item) => (item.mahasiswa_ids || []).map(toNumber).includes(toNumber(mhsId)))
      .filter((item) => excludeKelasId === null || toNumber(item.id) !== toNumber(excludeKelasId))
      .map((item) => getMataKuliahById(item.mata_kuliah_id)?.sks || 0)
      .reduce((total, sks) => total + Number(sks), 0);
  };

  const isMataKuliahSudahDipakai = (mataKuliahId, excludeKelasId = null) => {
    return allKelas.some(
      (item) =>
        toNumber(item.mata_kuliah_id) === toNumber(mataKuliahId) &&
        (excludeKelasId === null || toNumber(item.id) !== toNumber(excludeKelasId))
    );
  };

  const validateDosenSks = (dosenId, mataKuliahId, excludeKelasId = null) => {
    const dsn = getDosenById(dosenId);
    const matkul = getMataKuliahById(mataKuliahId);
    const totalSksDosen = getTotalSksDosen(dosenId, excludeKelasId);
    const kelasSks = Number(matkul?.sks || 0);
    const maxSksDosen = Number(dsn?.max_sks || 0);

    if (totalSksDosen + kelasSks > maxSksDosen) {
      toastError(
        `${dsn?.nama || "Dosen"} melebihi batas maksimal SKS. Terpakai: ${totalSksDosen}, tambahan: ${kelasSks}, maksimal: ${maxSksDosen}.`
      );
      return false;
    }

    return true;
  };

  const validateMahasiswaSksSaatEditMatkul = (kelasItem, mataKuliahId) => {
    const matkul = getMataKuliahById(mataKuliahId);
    const kelasSks = Number(matkul?.sks || 0);

    for (const mhsId of kelasItem.mahasiswa_ids || []) {
      const mhs = getMahasiswaById(mhsId);
      const totalTanpaKelasIni = getTotalSksMahasiswa(mhsId, kelasItem.id);
      const maxSks = Number(mhs?.max_sks || 0);

      if (totalTanpaKelasIni + kelasSks > maxSks) {
        toastError(
          `${mhs?.nama || "Mahasiswa"} akan melebihi batas SKS jika mata kuliah diganti. Terpakai: ${totalTanpaKelasIni}, tambahan: ${kelasSks}, maksimal: ${maxSks}.`
        );
        return false;
      }
    }

    return true;
  };

  const handleLimitChange = (value) => {
    setLimit(value);
    setPage(1);
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const openAddModal = () => {
    setSelectedKelas(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEditModal = (kls) => {
    setSelectedKelas(kls);
    setForm({
      kode: kls.kode || "",
      nama: kls.nama || "",
      ruang: kls.ruang || "",
      mata_kuliah_id: kls.mata_kuliah_id || "",
      dosen_id: kls.dosen_id || "",
    });
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!form.kode || !form.nama || !form.ruang || !form.mata_kuliah_id || !form.dosen_id) {
      toastError("Kode kelas, nama kelas, ruang, mata kuliah, dan dosen wajib diisi.");
      return;
    }

    const duplicateKode = allKelas.find(
      (item) => item.kode?.toLowerCase() === form.kode.toLowerCase() && toNumber(item.id) !== toNumber(selectedKelas?.id)
    );

    if (duplicateKode) {
      toastError("Kode kelas sudah digunakan. Gunakan kode kelas yang lain.");
      return;
    }

    if (isMataKuliahSudahDipakai(form.mata_kuliah_id, selectedKelas?.id ?? null)) {
      toastError("Mata kuliah ini sudah memiliki kelas dan dosen pengampu.");
      return;
    }

    if (!validateDosenSks(form.dosen_id, form.mata_kuliah_id, selectedKelas?.id ?? null)) {
      return;
    }

    if (selectedKelas && !validateMahasiswaSksSaatEditMatkul(selectedKelas, form.mata_kuliah_id)) {
      return;
    }

    const dosenPengampu = getDosenById(form.dosen_id);
    const payload = {
      ...(selectedKelas || {}),
      kode: form.kode,
      nama: form.nama,
      ruang: form.ruang,
      waliKelas: dosenPengampu?.nama || "-",
      mata_kuliah_id: toNumber(form.mata_kuliah_id),
      dosen_id: toNumber(form.dosen_id),
      mahasiswa_ids: selectedKelas?.mahasiswa_ids || [],
    };

    if (selectedKelas) {
      confirmUpdate(() => {
        update(
          { id: selectedKelas.id, data: payload },
          {
            onSuccess: () => {
              setModalOpen(false);
              setSelectedKelas(null);
              setForm(emptyForm);
            },
          }
        );
      });
      return;
    }

    store(payload, {
      onSuccess: () => {
        setModalOpen(false);
        setForm(emptyForm);
      },
    });
  };

  const handleChangeDosen = (kelasItem) => {
    const dosenId = selectedDsn[kelasItem.id];

    if (!dosenId) {
      toastError("Pilih dosen pengganti terlebih dahulu.");
      return;
    }

    if (!validateDosenSks(dosenId, kelasItem.mata_kuliah_id, kelasItem.id)) {
      return;
    }

    const dosenPengampu = getDosenById(dosenId);
    const payload = {
      ...kelasItem,
      dosen_id: toNumber(dosenId),
      waliKelas: dosenPengampu?.nama || "-",
    };

    confirmUpdate(() => {
      update(
        { id: kelasItem.id, data: payload },
        {
          onSuccess: () => setSelectedDsn((prev) => ({ ...prev, [kelasItem.id]: "" })),
        }
      );
    });
  };

  const handleAddMahasiswa = (kelasItem, mhsId) => {
    if (!mhsId) {
      toastError("Pilih mahasiswa terlebih dahulu.");
      return;
    }

    const mahasiswaIds = (kelasItem.mahasiswa_ids || []).map(toNumber);

    if (mahasiswaIds.includes(toNumber(mhsId))) {
      toastError("Mahasiswa sudah ada di kelas ini.");
      return;
    }

    const mhs = getMahasiswaById(mhsId);
    const matkul = getMataKuliahById(kelasItem.mata_kuliah_id);
    const kelasSks = Number(matkul?.sks || 0);
    const totalSksMahasiswa = getTotalSksMahasiswa(mhsId);
    const maxSks = Number(mhs?.max_sks || 0);

    if (totalSksMahasiswa + kelasSks > maxSks) {
      toastError(
        `${mhs?.nama || "Mahasiswa"} melebihi batas maksimal SKS. Terpakai: ${totalSksMahasiswa}, tambahan: ${kelasSks}, maksimal: ${maxSks}.`
      );
      return;
    }

    const payload = {
      ...kelasItem,
      mahasiswa_ids: [...mahasiswaIds, toNumber(mhsId)],
    };

    update(
      { id: kelasItem.id, data: payload },
      {
        onSuccess: () => setSelectedMhs((prev) => ({ ...prev, [kelasItem.id]: "" })),
      }
    );
  };

  const handleDeleteMahasiswa = (kelasItem, mhsId) => {
    const payload = {
      ...kelasItem,
      mahasiswa_ids: (kelasItem.mahasiswa_ids || []).filter((id) => toNumber(id) !== toNumber(mhsId)),
    };

    confirmDelete(() => {
      update({ id: kelasItem.id, data: payload });
    });
  };

  const handleDeleteKelas = (kelasItem) => {
    if ((kelasItem.mahasiswa_ids || []).length > 0) {
      toastError("Kelas hanya dapat dihapus jika belum memiliki mahasiswa.");
      return;
    }

    confirmDelete(() => {
      remove(kelasItem.id);
    });
  };

  const getSisaSksMahasiswa = (mhsId) => {
    const mhs = getMahasiswaById(mhsId);
    return Number(mhs?.max_sks || 0) - getTotalSksMahasiswa(mhsId);
  };

  return (
    <>
      <Card>
        <div className="flex flex-col gap-4 mb-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <Heading as="h2" className="mb-0 text-left">
                Pengelolaan Kelas
              </Heading>
              <p className="text-sm text-gray-500 mt-1">
                Pilih mata kuliah, dosen pengampu, dan mahasiswa. Sistem membatasi 1 mata kuliah hanya memiliki 1 dosen serta memvalidasi maksimal SKS dosen dan mahasiswa.
              </p>
            </div>

            {hasPermission("kelas.create") && (
              <Button onClick={openAddModal} className="whitespace-nowrap">
                + Tambah Kelas
              </Button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <SummaryCard title="Total Kelas" value={allKelas.length} description="Kelas yang sudah dibuat" />
            <SummaryCard title="Mata Kuliah" value={mataKuliah.length} description="Data mata kuliah tersedia" />
            <SummaryCard title="Dosen" value={dosen.length} description="Dosen pengampu" />
            <SummaryCard title="Mahasiswa" value={mahasiswa.length} description="Mahasiswa terdaftar" />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="w-full md:w-72">
              <Input
                type="text"
                placeholder="Cari kode atau nama kelas..."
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
              <option value="ruang">Sort by Ruang</option>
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

        {hasPermission("kelas.read") ? (
          <>
            {isLoading ? (
              <div className="text-center text-gray-500 py-10">Memuat data kelas...</div>
            ) : kelas.length === 0 ? (
              <div className="text-center text-gray-500 py-10 border rounded-xl bg-gray-50">
                Belum ada data kelas.
              </div>
            ) : (
              <div className="space-y-5">
                {kelas.map((kls) => {
                  const matkul = getMataKuliahById(kls.mata_kuliah_id);
                  const dosenPengampu = getDosenById(kls.dosen_id);
                  const totalSksDosen = getTotalSksDosen(kls.dosen_id);
                  const mahasiswaIds = Array.isArray(kls.mahasiswa_ids) ? kls.mahasiswa_ids.map(toNumber) : [];
                  const mahasiswaKelas = mahasiswaIds
                    .map((id) => getMahasiswaById(id))
                    .filter(Boolean);

                  return (
                    <div key={kls.id} className="border rounded-xl overflow-hidden shadow-sm bg-white">
                      <div className="flex flex-col xl:flex-row justify-between gap-4 p-4 bg-gray-50 border-b">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-lg font-bold text-gray-800">
                              {kls.kode} - {kls.nama}
                            </h3>
                            <span className="px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-700 font-semibold">
                              {matkul?.sks || 0} SKS
                            </span>
                          </div>
                          <p className="text-sm text-gray-600 mt-1">
                            Mata Kuliah: <strong>{matkul ? `${matkul.kode} - ${matkul.nama}` : "-"}</strong>
                          </p>
                          <p className="text-sm text-gray-600">
                            Dosen: <strong>{dosenPengampu?.nama || "-"}</strong> | SKS Dosen: <strong>{totalSksDosen}/{dosenPengampu?.max_sks || 0}</strong>
                          </p>
                          <p className="text-sm text-gray-600">
                            Ruang: <strong>{kls.ruang || "-"}</strong> | Jumlah Mahasiswa: <strong>{mahasiswaKelas.length}</strong>
                          </p>
                        </div>

                        <div className="flex flex-col sm:flex-row flex-wrap gap-2 items-stretch sm:items-center">
                          {hasPermission("kelas.update") && (
                            <>
                              <Select
                                value={selectedDsn[kls.id] || ""}
                                onChange={(e) => setSelectedDsn({ ...selectedDsn, [kls.id]: e.target.value })}
                                size="sm"
                                className="sm:w-64"
                              >
                                <option value="">-- Ganti Dosen --</option>
                                {dosen.map((item) => (
                                  <option key={item.id} value={item.id}>
                                    {item.nama} | {getTotalSksDosen(item.id, kls.id)}/{item.max_sks || 0} SKS
                                  </option>
                                ))}
                              </Select>
                              <Button size="sm" onClick={() => handleChangeDosen(kls)}>
                                Simpan Dosen
                              </Button>
                              <Button size="sm" variant="warning" onClick={() => openEditModal(kls)}>
                                Edit Kelas
                              </Button>
                            </>
                          )}

                          {hasPermission("kelas.delete") && (
                            <Button size="sm" variant="danger" onClick={() => handleDeleteKelas(kls)}>
                              Hapus Kelas
                            </Button>
                          )}
                        </div>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                          <thead className="bg-blue-600 text-white">
                            <tr>
                              <th className="py-3 px-4">No</th>
                              <th className="py-3 px-4">Nama Mahasiswa</th>
                              <th className="py-3 px-4">NIM</th>
                              <th className="py-3 px-4">Program Studi</th>
                              <th className="py-3 px-4 text-center">Max SKS</th>
                              <th className="py-3 px-4 text-center">SKS Terpakai</th>
                              <th className="py-3 px-4 text-center">Sisa SKS</th>
                              <th className="py-3 px-4 text-center">Aksi</th>
                            </tr>
                          </thead>
                          <tbody>
                            {mahasiswaKelas.length > 0 ? (
                              mahasiswaKelas.map((mhs, index) => {
                                const sksTerpakai = getTotalSksMahasiswa(mhs.id);
                                const sisaSks = Number(mhs.max_sks || 0) - sksTerpakai;

                                return (
                                  <tr key={mhs.id} className="border-b hover:bg-gray-50">
                                    <td className="py-3 px-4">{index + 1}</td>
                                    <td className="py-3 px-4 font-medium text-gray-800">{mhs.nama}</td>
                                    <td className="py-3 px-4">{mhs.nim}</td>
                                    <td className="py-3 px-4">{mhs.prodi}</td>
                                    <td className="py-3 px-4 text-center">{mhs.max_sks || 0}</td>
                                    <td className="py-3 px-4 text-center">{sksTerpakai}</td>
                                    <td className="py-3 px-4 text-center">
                                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${sisaSks < 0 ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"}`}>
                                        {sisaSks}
                                      </span>
                                    </td>
                                    <td className="py-3 px-4 text-center">
                                      {hasPermission("kelas.update") ? (
                                        <Button size="sm" variant="danger" onClick={() => handleDeleteMahasiswa(kls, mhs.id)}>
                                          Hapus
                                        </Button>
                                      ) : (
                                        <span className="text-gray-400">-</span>
                                      )}
                                    </td>
                                  </tr>
                                );
                              })
                            ) : (
                              <tr>
                                <td colSpan="8" className="py-5 px-4 text-center text-gray-500 italic">
                                  Belum ada mahasiswa di kelas ini.
                                </td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>

                      {hasPermission("kelas.update") && (
                        <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-2 p-4 border-t bg-gray-50">
                          <Select
                            value={selectedMhs[kls.id] || ""}
                            onChange={(e) => setSelectedMhs({ ...selectedMhs, [kls.id]: e.target.value })}
                            size="sm"
                            className="lg:w-96"
                          >
                            <option value="">-- Pilih Mahasiswa --</option>
                            {mahasiswa.map((item) => {
                              const sudahAdaDiKelas = mahasiswaIds.includes(toNumber(item.id));
                              const sksTerpakai = getTotalSksMahasiswa(item.id);
                              const tambahanSks = Number(matkul?.sks || 0);
                              const melewatiBatas = sksTerpakai + tambahanSks > Number(item.max_sks || 0);
                              const disabled = sudahAdaDiKelas || melewatiBatas;

                              return (
                                <option key={item.id} value={item.id} disabled={disabled}>
                                  {item.nama} ({item.nim}) | Terpakai {sksTerpakai}/{item.max_sks || 0} SKS
                                  {sudahAdaDiKelas ? " - sudah di kelas" : melewatiBatas ? " - melebihi SKS" : ` - sisa ${getSisaSksMahasiswa(item.id)} SKS`}
                                </option>
                              );
                            })}
                          </Select>
                          <Button size="sm" onClick={() => handleAddMahasiswa(kls, selectedMhs[kls.id])}>
                            Tambah Mahasiswa
                          </Button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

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
            Anda tidak memiliki izin untuk melihat data kelas.
          </p>
        )}
      </Card>

      {isModalOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-[rgba(0,0,0,0.4)] z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg">
            <div className="flex justify-between items-start p-5 border-b">
              <div>
                <h2 className="text-xl font-bold text-gray-800">
                  {selectedKelas ? "Edit Kelas" : "Tambah Kelas"}
                </h2>
                <p className="text-sm text-gray-500">
                  Pilih mata kuliah dan dosen. Satu mata kuliah hanya boleh digunakan pada satu kelas.
                </p>
              </div>
              <button onClick={() => setModalOpen(false)} className="text-gray-400 hover:text-red-500 text-2xl font-semibold">
                &times;
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="kode">Kode Kelas</Label>
                  <Input type="text" name="kode" value={form.kode} onChange={handleChange} placeholder="Contoh: TI-3A" />
                </div>
                <div>
                  <Label htmlFor="ruang">Ruang</Label>
                  <Input type="text" name="ruang" value={form.ruang} onChange={handleChange} placeholder="Contoh: Lab 301" />
                </div>
              </div>

              <div>
                <Label htmlFor="nama">Nama Kelas</Label>
                <Input type="text" name="nama" value={form.nama} onChange={handleChange} placeholder="Contoh: Teknik Informatika 3A" />
              </div>

              <div>
                <Label htmlFor="mata_kuliah_id">Mata Kuliah</Label>
                <Select name="mata_kuliah_id" value={form.mata_kuliah_id} onChange={handleChange}>
                  <option value="">-- Pilih Mata Kuliah --</option>
                  {mataKuliah.map((item) => {
                    const dipakai = isMataKuliahSudahDipakai(item.id, selectedKelas?.id ?? null);
                    return (
                      <option key={item.id} value={item.id} disabled={dipakai}>
                        {item.kode} - {item.nama} ({item.sks} SKS){dipakai ? " - sudah punya kelas" : ""}
                      </option>
                    );
                  })}
                </Select>
              </div>

              <div>
                <Label htmlFor="dosen_id">Dosen Pengampu</Label>
                <Select name="dosen_id" value={form.dosen_id} onChange={handleChange}>
                  <option value="">-- Pilih Dosen --</option>
                  {dosen.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.nama} | SKS Terpakai {getTotalSksDosen(item.id, selectedKelas?.id ?? null)}/{item.max_sks || 0}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="rounded-lg bg-blue-50 text-blue-700 text-sm p-3">
                Validasi: kelas tidak bisa disimpan jika mata kuliah sudah dipakai, SKS dosen melewati batas, atau mahasiswa pada kelas tersebut akan melewati maksimal SKS.
              </div>

              <div className="flex justify-end space-x-3 mt-8">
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

export default Kelas;
