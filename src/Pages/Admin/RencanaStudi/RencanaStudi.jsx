import { useState } from "react";
import Button from "@/Pages/Admin/Components/Button";
import Card from "@/Pages/Admin/Components/Card";
import Heading from "@/Pages/Admin/Components/Heading";
import { useAuthStateContext } from "@/Utils/Contexts/AuthContext";
import { confirmDelete } from "@/Utils/Helpers/SwalHelpers";
import { toastError } from "@/Utils/Helpers/ToastHelpers";
import { useDosen } from "@/Utils/Hooks/useDosen";
import { useKelas, useStoreKelas, useUpdateKelas, useDeleteKelas } from "@/Utils/Hooks/useKelas";
import { useMahasiswa } from "@/Utils/Hooks/useMahasiswa";
import { useMataKuliah } from "@/Utils/Hooks/useMataKuliah";
import ModalRencanaStudi from "./ModalRencanaStudi";
import TableRencanaStudi from "./TableRencanaStudi";

const toNumber = (value) => Number(value);

const RencanaStudi = () => {
  const { hasPermission } = useAuthStateContext();
  const [selectedMhs, setSelectedMhs] = useState({});
  const [selectedDsn, setSelectedDsn] = useState({});
  const [form, setForm] = useState({ mata_kuliah_id: "", dosen_id: "" });
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { data: kelasResult = { data: [] }, isLoading: loadingKelas } = useKelas();
  const { data: dosenResult = { data: [] }, isLoading: loadingDosen } = useDosen();
  const { data: mahasiswaResult = { data: [] }, isLoading: loadingMahasiswa } = useMahasiswa();
  const { data: mataKuliahResult = { data: [] }, isLoading: loadingMataKuliah } = useMataKuliah();

  const { mutate: storeKelas } = useStoreKelas();
  const { mutate: updateKelas } = useUpdateKelas();
  const { mutate: deleteKelas } = useDeleteKelas();

  const kelas = (kelasResult.data || []).filter((item) => "mata_kuliah_id" in item && Array.isArray(item.mahasiswa_ids));
  const dosen = dosenResult.data || [];
  const mahasiswa = mahasiswaResult.data || [];
  const mataKuliah = mataKuliahResult.data || [];
  const isLoading = loadingKelas || loadingDosen || loadingMahasiswa || loadingMataKuliah;

  const mataKuliahSudahDipakai = kelas.map((item) => toNumber(item.mata_kuliah_id));
  const mataKuliahBelumAdaKelas = mataKuliah.filter((item) => !mataKuliahSudahDipakai.includes(toNumber(item.id)));

  const getMataKuliahById = (id) => mataKuliah.find((item) => toNumber(item.id) === toNumber(id));
  const getDosenById = (id) => dosen.find((item) => toNumber(item.id) === toNumber(id));
  const getMahasiswaById = (id) => mahasiswa.find((item) => toNumber(item.id) === toNumber(id));
  const getMaxSksMahasiswa = (id) => getMahasiswaById(id)?.max_sks || 0;
  const getMaxSksDosen = (id) => getDosenById(id)?.max_sks || 0;

  const getTotalSksMahasiswa = (mhsId) => {
    return kelas
      .filter((item) => (item.mahasiswa_ids || []).map(toNumber).includes(toNumber(mhsId)))
      .map((item) => getMataKuliahById(item.mata_kuliah_id)?.sks || 0)
      .reduce((total, sks) => total + Number(sks), 0);
  };

  const getTotalSksDosen = (dosenId) => {
    return kelas
      .filter((item) => toNumber(item.dosen_id) === toNumber(dosenId))
      .map((item) => getMataKuliahById(item.mata_kuliah_id)?.sks || 0)
      .reduce((total, sks) => total + Number(sks), 0);
  };

  const openAddModal = () => {
    setForm({ mata_kuliah_id: "", dosen_id: "" });
    setIsModalOpen(true);
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!form.mata_kuliah_id || !form.dosen_id) {
      toastError("Mata kuliah dan dosen wajib dipilih");
      return;
    }

    const matkul = getMataKuliahById(form.mata_kuliah_id);
    const dosenPengampu = getDosenById(form.dosen_id);
    const kelasSks = Number(matkul?.sks || 0);
    const totalSksDosen = getTotalSksDosen(form.dosen_id);
    const maxSksDosen = getMaxSksDosen(form.dosen_id);

    if (totalSksDosen + kelasSks > maxSksDosen) {
      toastError(`Dosen melebihi batas maksimal SKS (${maxSksDosen})`);
      return;
    }

    const payload = {
      kode: `RS-${matkul?.kode || form.mata_kuliah_id}`,
      nama: `${matkul?.nama || "Mata Kuliah"} - Rencana Studi`,
      waliKelas: dosenPengampu?.nama || "-",
      ruang: "Online",
      mata_kuliah_id: toNumber(form.mata_kuliah_id),
      dosen_id: toNumber(form.dosen_id),
      mahasiswa_ids: [],
    };

    storeKelas(payload, {
      onSuccess: () => {
        setIsModalOpen(false);
        setForm({ mata_kuliah_id: "", dosen_id: "" });
      },
    });
  };

  const handleAddMahasiswa = (kelasItem, mhsId) => {
    if (!mhsId) {
      toastError("Pilih mahasiswa terlebih dahulu");
      return;
    }

    const mahasiswaIds = (kelasItem.mahasiswa_ids || []).map(toNumber);
    if (mahasiswaIds.includes(toNumber(mhsId))) {
      toastError("Mahasiswa sudah terdaftar pada kelas ini");
      return;
    }

    const matkul = getMataKuliahById(kelasItem.mata_kuliah_id);
    const kelasSks = Number(matkul?.sks || 0);
    const totalSksMahasiswa = getTotalSksMahasiswa(mhsId);
    const maxSks = getMaxSksMahasiswa(mhsId);

    if (totalSksMahasiswa + kelasSks > maxSks) {
      toastError(`SKS mahasiswa melebihi batas maksimal (${maxSks})`);
      return;
    }

    const payload = {
      ...kelasItem,
      mahasiswa_ids: [...mahasiswaIds, toNumber(mhsId)],
    };

    updateKelas(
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

    updateKelas({ id: kelasItem.id, data: payload });
  };

  const handleChangeDosen = (kelasItem) => {
    const dsnId = selectedDsn[kelasItem.id];
    if (!dsnId) {
      toastError("Pilih dosen pengganti terlebih dahulu");
      return;
    }

    const kelasSks = Number(getMataKuliahById(kelasItem.mata_kuliah_id)?.sks || 0);
    const totalSksDosen = getTotalSksDosen(dsnId);
    const maxSks = getMaxSksDosen(dsnId);

    if (totalSksDosen + kelasSks > maxSks) {
      toastError(`Dosen melebihi batas maksimal SKS (${maxSks})`);
      return;
    }

    const dosenPengampu = getDosenById(dsnId);
    const payload = {
      ...kelasItem,
      dosen_id: toNumber(dsnId),
      waliKelas: dosenPengampu?.nama || kelasItem.waliKelas,
    };

    updateKelas(
      { id: kelasItem.id, data: payload },
      {
        onSuccess: () => setSelectedDsn((prev) => ({ ...prev, [kelasItem.id]: "" })),
      }
    );
  };

  const handleDeleteKelas = (kelasItem) => {
    if ((kelasItem.mahasiswa_ids || []).length > 0) {
      toastError("Kelas hanya dapat dihapus jika belum memiliki mahasiswa");
      return;
    }

    confirmDelete(() => deleteKelas(kelasItem.id));
  };

  return (
    <>
      <Card>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <div>
            <Heading as="h2" className="mb-0 text-left">
              Rencana Studi
            </Heading>
            <p className="text-sm text-gray-500 mt-1">
              Manajemen kelas, dosen pengampu, mahasiswa, dan validasi batas SKS.
            </p>
          </div>

          {hasPermission("rencana-studi.create") && (
            <Button onClick={openAddModal} className="whitespace-nowrap">
              + Tambah Kelas
            </Button>
          )}
        </div>

        {isLoading ? (
          <div className="text-center text-gray-500 py-10">Memuat data rencana studi...</div>
        ) : hasPermission("rencana-studi.read") ? (
          <TableRencanaStudi
            kelas={kelas}
            mahasiswa={mahasiswa}
            dosen={dosen}
            mataKuliah={mataKuliah}
            selectedMhs={selectedMhs}
            setSelectedMhs={setSelectedMhs}
            selectedDsn={selectedDsn}
            setSelectedDsn={setSelectedDsn}
            getTotalSksMahasiswa={getTotalSksMahasiswa}
            handleAddMahasiswa={handleAddMahasiswa}
            handleDeleteMahasiswa={handleDeleteMahasiswa}
            handleChangeDosen={handleChangeDosen}
            handleDeleteKelas={handleDeleteKelas}
          />
        ) : (
          <p className="text-center text-gray-500 py-10">
            Anda tidak memiliki izin untuk melihat rencana studi.
          </p>
        )}
      </Card>

      <ModalRencanaStudi
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSubmit}
        onChange={handleChange}
        form={form}
        dosen={dosen}
        mataKuliah={mataKuliahBelumAdaKelas}
      />
    </>
  );
};

export default RencanaStudi;
