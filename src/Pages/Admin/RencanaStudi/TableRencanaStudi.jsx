import Button from "@/Pages/Admin/Components/Button";
import Select from "@/Pages/Admin/Components/Select";
import { useAuthStateContext } from "@/Utils/Contexts/AuthContext";

const toNumber = (value) => Number(value);

const TableRencanaStudi = ({
  kelas,
  mahasiswa,
  dosen,
  mataKuliah,
  selectedMhs,
  setSelectedMhs,
  selectedDsn,
  setSelectedDsn,
  getTotalSksMahasiswa,
  handleAddMahasiswa,
  handleDeleteMahasiswa,
  handleChangeDosen,
  handleDeleteKelas,
}) => {
  const { hasPermission } = useAuthStateContext();

  if (kelas.length === 0) {
    return (
      <div className="text-center text-gray-500 py-10 border rounded-xl bg-gray-50">
        Belum ada data rencana studi. Klik tombol tambah kelas untuk membuat data pertama.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {kelas.map((kls) => {
        const matkul = mataKuliah.find((item) => toNumber(item.id) === toNumber(kls.mata_kuliah_id));
        const dosenPengampu = dosen.find((item) => toNumber(item.id) === toNumber(kls.dosen_id));
        const mahasiswaIds = Array.isArray(kls.mahasiswa_ids) ? kls.mahasiswa_ids : [];
        const mhsInClass = mahasiswaIds
          .map((id) => mahasiswa.find((item) => toNumber(item.id) === toNumber(id)))
          .filter(Boolean);

        return (
          <div key={kls.id} className="border rounded-xl shadow-sm bg-white overflow-hidden">
            <div className="flex flex-col lg:flex-row justify-between gap-4 px-4 py-4 border-b bg-gray-50">
              <div>
                <h3 className="text-lg font-bold text-gray-800">
                  {matkul?.nama || "Mata kuliah tidak ditemukan"}
                </h3>
                <p className="text-sm text-gray-600 mt-1">
                  Kode: <strong>{matkul?.kode || "-"}</strong> | SKS: <strong>{matkul?.sks || 0}</strong>
                </p>
                <p className="text-sm text-gray-600">
                  Dosen: <strong>{dosenPengampu?.nama || "-"}</strong> | Max SKS Dosen: <strong>{dosenPengampu?.max_sks || 0}</strong>
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                {hasPermission("rencana-studi.update") && (
                  <>
                    <Select
                      value={selectedDsn[kls.id] || ""}
                      onChange={(e) => setSelectedDsn({ ...selectedDsn, [kls.id]: e.target.value })}
                      size="sm"
                      className="sm:w-56"
                    >
                      <option value="">-- Ganti Dosen --</option>
                      {dosen.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.nama}
                        </option>
                      ))}
                    </Select>
                    <Button size="sm" onClick={() => handleChangeDosen(kls)}>
                      Simpan
                    </Button>
                  </>
                )}

                {hasPermission("rencana-studi.delete") && mhsInClass.length === 0 && (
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
                    <th className="py-3 px-4">Nama</th>
                    <th className="py-3 px-4">NIM</th>
                    <th className="py-3 px-4 text-center">Max SKS</th>
                    <th className="py-3 px-4 text-center">SKS Terpakai</th>
                    <th className="py-3 px-4 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {mhsInClass.length > 0 ? (
                    mhsInClass.map((mhs, index) => (
                      <tr key={mhs.id} className="border-b hover:bg-gray-50">
                        <td className="py-3 px-4">{index + 1}</td>
                        <td className="py-3 px-4 font-medium text-gray-800">{mhs.nama}</td>
                        <td className="py-3 px-4">{mhs.nim}</td>
                        <td className="py-3 px-4 text-center">{mhs.max_sks || 0}</td>
                        <td className="py-3 px-4 text-center">{getTotalSksMahasiswa(mhs.id)}</td>
                        <td className="py-3 px-4 text-center">
                          {hasPermission("rencana-studi.update") ? (
                            <Button size="sm" variant="danger" onClick={() => handleDeleteMahasiswa(kls, mhs.id)}>
                              Hapus
                            </Button>
                          ) : (
                            <span className="text-gray-400">-</span>
                          )}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="6" className="py-5 px-4 text-center italic text-gray-500">
                        Belum ada mahasiswa pada kelas ini.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {hasPermission("rencana-studi.update") && (
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 px-4 py-4 border-t bg-gray-50">
                <Select
                  value={selectedMhs[kls.id] || ""}
                  onChange={(e) => setSelectedMhs({ ...selectedMhs, [kls.id]: e.target.value })}
                  size="sm"
                  className="sm:w-72"
                >
                  <option value="">-- Pilih Mahasiswa --</option>
                  {mahasiswa.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.nama} ({item.nim}) - Max {item.max_sks || 0} SKS
                    </option>
                  ))}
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
  );
};

export default TableRencanaStudi;
