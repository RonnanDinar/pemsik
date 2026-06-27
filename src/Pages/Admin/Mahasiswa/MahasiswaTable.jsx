import { useNavigate } from "react-router-dom";
import Button from "@/Pages/Admin/Components/Button";
import { useAuthStateContext } from "@/Utils/Contexts/AuthContext";

const MahasiswaTable = ({ mahasiswa, openEditModal, onDelete, isLoading, getTotalSks = () => 0 }) => {
  const navigate = useNavigate();
  const { hasPermission } = useAuthStateContext();

  return (
    <table className="w-full text-left border-collapse mt-4">
      <thead>
        <tr className="border-b bg-gray-50">
          <th className="py-3 px-2">NIM</th>
          <th className="py-3 px-2">Nama</th>
          <th className="py-3 px-2">Program Studi</th>
          <th className="py-3 px-2 text-center">Max SKS</th>
          <th className="py-3 px-2 text-center">SKS Terpakai</th>
          <th className="py-3 px-2">Status</th>
          <th className="py-3 px-2">Aksi</th>
        </tr>
      </thead>
      <tbody>
        {isLoading ? (
          <tr>
            <td colSpan="7" className="py-10 text-center text-gray-500">
              Memuat data...
            </td>
          </tr>
        ) : mahasiswa.length === 0 ? (
          <tr>
            <td colSpan="7" className="py-10 text-center text-gray-500">
              Belum ada data mahasiswa. Silakan tambah data baru.
            </td>
          </tr>
        ) : (
          mahasiswa.map((mhs) => (
            <tr key={mhs.id} className="border-b hover:bg-gray-50">
              <td className="py-3 px-2">{mhs.nim}</td>
              <td className="py-3 px-2">{mhs.nama}</td>
              <td className="py-3 px-2">{mhs.prodi}</td>
              <td className="py-3 px-2 text-center">{mhs.max_sks || "-"}</td>
              <td className="py-3 px-2 text-center">{getTotalSks(mhs.id)}</td>
              <td className="py-3 px-2">
                <span className={`px-2 py-1 text-xs font-semibold rounded-full ${mhs.status ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                  {mhs.status ? "Aktif" : "Tidak Aktif"}
                </span>
              </td>
              <td className="py-3 px-2 flex space-x-2">
                {hasPermission("mahasiswa.read") && (
                  <Button size="sm" onClick={() => navigate(`/admin/mahasiswa/${mhs.id}`)}>
                    Detail
                  </Button>
                )}
                {hasPermission("mahasiswa.update") && (
                  <Button size="sm" variant="warning" onClick={() => openEditModal(mhs)}>
                    Edit
                  </Button>
                )}
                {hasPermission("mahasiswa.delete") && (
                  <Button size="sm" variant="danger" onClick={() => onDelete(mhs.id)}>
                    Hapus
                  </Button>
                )}
              </td>
            </tr>
          ))
        )}
      </tbody>
    </table>
  );
};

export default MahasiswaTable;
