import Button from "@/Pages/Admin/Components/Button";
import Label from "@/Pages/Admin/Components/Label";
import Select from "@/Pages/Admin/Components/Select";

const ModalRencanaStudi = ({
  isOpen,
  onClose,
  onSubmit,
  onChange,
  form,
  dosen,
  mataKuliah,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-[rgba(0,0,0,0.4)] z-50">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md">
        <div className="flex justify-between items-center p-5 border-b">
          <div>
            <h2 className="text-xl font-bold text-gray-800">Tambah Kelas Baru</h2>
            <p className="text-sm text-gray-500">Pilih mata kuliah dan dosen pengampu.</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-red-500 text-2xl font-semibold">
            &times;
          </button>
        </div>

        <form onSubmit={onSubmit} className="p-5 space-y-4">
          <div>
            <Label htmlFor="mata_kuliah_id">Mata Kuliah</Label>
            <Select
              name="mata_kuliah_id"
              value={form.mata_kuliah_id}
              onChange={onChange}
              required
            >
              <option value="">-- Pilih Mata Kuliah --</option>
              {mataKuliah.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.kode} - {item.nama} ({item.sks} SKS)
                </option>
              ))}
            </Select>
            {mataKuliah.length === 0 && (
              <p className="text-xs text-red-500 mt-1">
                Semua mata kuliah sudah memiliki kelas rencana studi.
              </p>
            )}
          </div>

          <div>
            <Label htmlFor="dosen_id">Dosen Pengampu</Label>
            <Select
              name="dosen_id"
              value={form.dosen_id}
              onChange={onChange}
              required
            >
              <option value="">-- Pilih Dosen --</option>
              {dosen.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.nama} - Max {item.max_sks || 0} SKS
                </option>
              ))}
            </Select>
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <Button type="button" variant="secondary" onClick={onClose}>
              Batal
            </Button>
            <Button type="submit">Simpan</Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ModalRencanaStudi;
