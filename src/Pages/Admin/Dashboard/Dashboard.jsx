import Card from "@/Pages/Admin/Components/Card";
import Heading from "@/Pages/Admin/Components/Heading";
import { useAuthStateContext } from "@/Utils/Contexts/AuthContext";
import { useDosen } from "@/Utils/Hooks/useDosen";
import { useKelas } from "@/Utils/Hooks/useKelas";
import { useMahasiswa } from "@/Utils/Hooks/useMahasiswa";
import { useMataKuliah } from "@/Utils/Hooks/useMataKuliah";

const groupCount = (items, key) => {
  return items.reduce((result, item) => {
    const label = item[key] || "Lainnya";
    result[label] = (result[label] || 0) + 1;
    return result;
  }, {});
};

const StatCard = ({ title, value, description }) => (
  <div className="bg-white rounded-2xl shadow p-5 border border-gray-100">
    <p className="text-sm text-gray-500">{title}</p>
    <p className="text-3xl font-bold text-gray-800 mt-2">{value}</p>
    <p className="text-xs text-gray-500 mt-2">{description}</p>
  </div>
);

const ChartContainer = ({ title, subtitle, children }) => (
  <div className="bg-white rounded-2xl shadow p-5 border border-gray-100">
    <div className="mb-4">
      <h3 className="font-bold text-gray-800">{title}</h3>
      <p className="text-sm text-gray-500">{subtitle}</p>
    </div>
    {children}
  </div>
);

const BarChart = ({ data }) => {
  const maxValue = Math.max(...data.map((item) => item.value), 1);

  return (
    <div className="space-y-3">
      {data.map((item) => (
        <div key={item.label}>
          <div className="flex justify-between text-sm mb-1">
            <span className="font-medium text-gray-700">{item.label}</span>
            <span className="text-gray-500">{item.value}</span>
          </div>
          <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-600 rounded-full"
              style={{ width: `${(item.value / maxValue) * 100}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
};

const DonutChart = ({ active, inactive }) => {
  const total = Math.max(active + inactive, 1);
  const activePercent = Math.round((active / total) * 100);
  const inactivePercent = 100 - activePercent;

  return (
    <div className="flex flex-col md:flex-row items-center gap-6">
      <div
        className="w-40 h-40 rounded-full flex items-center justify-center"
        style={{
          background: `conic-gradient(#2563eb 0 ${activePercent}%, #ef4444 ${activePercent}% 100%)`,
        }}
      >
        <div className="w-24 h-24 bg-white rounded-full flex flex-col items-center justify-center shadow-inner">
          <span className="text-2xl font-bold text-gray-800">{activePercent}%</span>
          <span className="text-xs text-gray-500">Aktif</span>
        </div>
      </div>
      <div className="space-y-3 w-full">
        <div className="flex justify-between items-center text-sm">
          <span className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-blue-600" />Aktif</span>
          <strong>{active} mahasiswa</strong>
        </div>
        <div className="flex justify-between items-center text-sm">
          <span className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-red-500" />Tidak Aktif</span>
          <strong>{inactive} mahasiswa</strong>
        </div>
        <div className="text-xs text-gray-500">Tidak aktif: {inactivePercent}% dari total data.</div>
      </div>
    </div>
  );
};

const LineChart = ({ data }) => {
  const width = 420;
  const height = 180;
  const padding = 28;
  const maxValue = Math.max(...data.map((item) => item.value), 1);
  const points = data.map((item, index) => {
    const x = data.length === 1 ? width / 2 : padding + (index * (width - padding * 2)) / (data.length - 1);
    const y = height - padding - (item.value / maxValue) * (height - padding * 2);
    return { ...item, x, y };
  });
  const path = points.map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`).join(" ");

  return (
    <div className="w-full overflow-x-auto">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full min-w-[360px] h-56">
        <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="#e5e7eb" />
        <line x1={padding} y1={padding} x2={padding} y2={height - padding} stroke="#e5e7eb" />
        <path d={path} fill="none" stroke="#2563eb" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        {points.map((point) => (
          <g key={point.label}>
            <circle cx={point.x} cy={point.y} r="5" fill="#2563eb" />
            <text x={point.x} y={point.y - 10} textAnchor="middle" className="fill-gray-700 text-xs font-semibold">
              {point.value}
            </text>
            <text x={point.x} y={height - 8} textAnchor="middle" className="fill-gray-500 text-xs">
              {point.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
};

const Dashboard = () => {
  const { user } = useAuthStateContext();
  const { data: mahasiswaResult = { data: [] }, isLoading: loadingMahasiswa } = useMahasiswa();
  const { data: dosenResult = { data: [] }, isLoading: loadingDosen } = useDosen();
  const { data: mataKuliahResult = { data: [] }, isLoading: loadingMataKuliah } = useMataKuliah();
  const { data: kelasResult = { data: [] }, isLoading: loadingKelas } = useKelas();

  const mahasiswa = mahasiswaResult.data || [];
  const dosen = dosenResult.data || [];
  const mataKuliah = mataKuliahResult.data || [];
  const kelas = kelasResult.data || [];
  const isLoading = loadingMahasiswa || loadingDosen || loadingMataKuliah || loadingKelas;

  const mahasiswaByProdi = Object.entries(groupCount(mahasiswa, "prodi")).map(([label, value]) => ({ label, value }));
  const aktif = mahasiswa.filter((item) => item.status).length;
  const tidakAktif = mahasiswa.length - aktif;
  const matkulBySemester = Object.entries(groupCount(mataKuliah, "semester"))
    .sort(([a], [b]) => Number(a) - Number(b))
    .map(([label, value]) => ({ label: `Smt ${label}`, value }));

  return (
    <div className="space-y-6">
      <Card>
        <Heading as="h2" className="text-left mb-2">
          Selamat Datang di Dashboard
        </Heading>
        <p className="text-gray-600">
          Login sebagai <strong>{user?.name}</strong> dengan role <strong className="capitalize">{user?.role}</strong>.
        </p>
        <p className="text-sm text-gray-500 mt-2">
          Dashboard ini menampilkan ringkasan data akademik menggunakan minimal 3 chart sesuai tugas.
        </p>
      </Card>

      {isLoading ? (
        <Card>
          <p className="text-center text-gray-500 py-10">Memuat data dashboard...</p>
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            <StatCard title="Total Mahasiswa" value={mahasiswa.length} description="Jumlah seluruh data mahasiswa" />
            <StatCard title="Total Dosen" value={dosen.length} description="Jumlah seluruh data dosen" />
            <StatCard title="Total Mata Kuliah" value={mataKuliah.length} description="Jumlah mata kuliah tersedia" />
            <StatCard title="Total Kelas" value={kelas.length} description="Jumlah kelas pada sistem" />
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            <ChartContainer title="Chart 1 - Mahasiswa per Program Studi" subtitle="Perbandingan jumlah mahasiswa berdasarkan prodi.">
              <BarChart data={mahasiswaByProdi} />
            </ChartContainer>

            <ChartContainer title="Chart 2 - Status Mahasiswa" subtitle="Komposisi mahasiswa aktif dan tidak aktif.">
              <DonutChart active={aktif} inactive={tidakAktif} />
            </ChartContainer>

            <ChartContainer title="Chart 3 - Mata Kuliah per Semester" subtitle="Jumlah mata kuliah yang tersedia pada setiap semester.">
              <LineChart data={matkulBySemester} />
            </ChartContainer>
          </div>
        </>
      )}
    </div>
  );
};

export default Dashboard;
