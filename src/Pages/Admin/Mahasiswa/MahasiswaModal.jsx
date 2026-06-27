import { useState, useEffect } from "react";
import { toastError } from "@/Utils/Helpers/ToastHelpers";
import Input from "@/Pages/Admin/Components/Input";
import Label from "@/Pages/Admin/Components/Label";
import Button from "@/Pages/Admin/Components/Button";

const MahasiswaModal = ({ isModalOpen, onClose, onSubmit, selectedMahasiswa }) => {
  // State form dilokalisasi di komponen Modal
  const [form, setForm] = useState({ nim: "", nama: "", prodi: "", status: true, max_sks: 18 });

  // Sesuai Instruksi: useEffect memantau selectedMahasiswa dan isModalOpen
  useEffect(() => {
    if (selectedMahasiswa) {
      setForm(selectedMahasiswa); // Isi detail jika ada selectedMahasiswa
    } else {
      setForm({ nim: "", nama: "", prodi: "", status: true, max_sks: 18 }); // Kosongkan jika null
    }
  }, [selectedMahasiswa, isModalOpen]);

  // Sesuai Instruksi: Baris kondisi ketika isModalOpen false maka return null
  if (!isModalOpen) return null;

  // handleChange untuk form
  const handleChange = (e) => {
    const { name, value } = e.target;
    const parsedValue = name === "status" ? value === "true" : name === "max_sks" ? Number(value) : value;
    setForm({ ...form, [name]: parsedValue });
  };

  // handleSubmit form validasi
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Form Validasi menggunakan Toast
    if (!form.nim || !form.nama || !form.prodi || !form.max_sks) {
      toastError("NIM, Nama, Program Studi, dan Max SKS wajib diisi!");
      return;
    }

    // Panggil onSubmit dengan parameter state form
    await onSubmit(form);
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-[rgba(0,0,0,0.4)] z-50 transition-opacity">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md transform transition-all">
        <div className="flex justify-between items-center p-5 border-b">
          <h2 className="text-xl font-bold text-gray-800">
            {selectedMahasiswa ? "Edit Mahasiswa" : "Tambah Mahasiswa"}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-red-500 text-2xl font-semibold focus:outline-none">
            &times;
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4" noValidate>
          <div>
            <Label htmlFor="nim">NIM</Label>
            <div className="relative mt-1">
              <Input
                type="text"
                name="nim"
                value={form.nim}
                onChange={handleChange}
                readOnly={!!selectedMahasiswa} 
                // Jika mode edit, background jadi abu-abu, teks redup, cursor dilarang, dan ada padding kanan (pr-10) untuk tempat ikon
                className={selectedMahasiswa ? "bg-gray-100 text-gray-500 cursor-not-allowed pr-10" : ""}
                placeholder="Masukkan NIM"
              />
              
              {/* Ikon Gembok Merah hanya muncul jika sedang dalam mode Edit */}
              {selectedMahasiswa && (
                <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none mt-1">
                  <svg 
                    xmlns="http://www.w3.org/2000/svg" 
                    className="h-5 w-5 text-red-500" 
                    viewBox="0 0 20 20" 
                    fill="currentColor"
                  >
                    <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                  </svg>
                </div>
              )}
            </div>
          </div>
          <div>
            <Label htmlFor="nama">Nama</Label>
            <Input
              type="text"
              name="nama"
              value={form.nama}
              onChange={handleChange}
              placeholder="Masukkan Nama"
            />
          </div>
          <div>
            <Label htmlFor="prodi">Program Studi</Label>
            <Input
              type="text"
              name="prodi"
              value={form.prodi}
              onChange={handleChange}
              placeholder="Masukkan Program Studi"
            />
          </div>
          <div>
            <Label htmlFor="max_sks">Max SKS</Label>
            <Input
              type="number"
              name="max_sks"
              value={form.max_sks}
              onChange={handleChange}
              placeholder="Masukkan Max SKS"
            />
          </div>

          <div>
            <Label htmlFor="status">Status Mahasiswa</Label>
            <select
              name="status"
              value={form.status}
              onChange={handleChange}
              className="w-full px-4 py-2 mt-1 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            >
              <option value={true}>Aktif</option>
              <option value={false}>Tidak Aktif</option>
            </select>
          </div>

          <div className="flex justify-end space-x-3 mt-8">
            <Button type="button" className="bg-gray-500 hover:bg-gray-600 px-5" onClick={onClose}>
              Batal
            </Button>
            <Button type="submit" className="px-5 shadow-md">
              Simpan
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default MahasiswaModal;