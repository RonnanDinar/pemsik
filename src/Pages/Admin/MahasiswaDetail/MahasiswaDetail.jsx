import { useParams, useNavigate } from "react-router-dom";
import { useMahasiswaById } from "@/Utils/Hooks/useMahasiswa";
import Card from "@/Pages/Admin/Components/Card";
import Heading from "@/Pages/Admin/Components/Heading";
import Button from "@/Pages/Admin/Components/Button";

const MahasiswaDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data, isLoading } = useMahasiswaById(id);

  if (isLoading) {
    return (
      <Card>
        <p className="text-center text-gray-500">Memuat data...</p>
      </Card>
    );
  }

  if (!data) {
    return (
      <Card>
        <Heading as="h2">Data Tidak Ditemukan</Heading>
        <p>Data mahasiswa tidak ada dalam sistem.</p>
        <Button onClick={() => navigate(-1)} className="mt-4">Kembali</Button>
      </Card>
    );
  }

  return (
    <Card>
      <Heading as="h2">Detail Mahasiswa</Heading>
      <div className="mt-4 space-y-2">
        <p><strong>NIM:</strong> {data.nim}</p>
        <p><strong>Nama:</strong> {data.nama}</p>
        <p><strong>Program Studi:</strong> {data.prodi || "Belum diatur"}</p>
        <p><strong>Status:</strong> {data.status ? "Aktif" : "Tidak Aktif"}</p>
      </div>

      <Button onClick={() => navigate(-1)} className="mt-6">
        Kembali
      </Button>
    </Card>
  );
};

export default MahasiswaDetail;
