import { confirmLogout } from "@/Utils/Helpers/SwalHelpers";
import { toastSuccess } from "@/Utils/Helpers/ToastHelpers";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuthStateContext } from "@/Utils/Contexts/AuthContext";

const Header = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, setUser } = useAuthStateContext();

  const titleMap = {
    "/admin/dashboard": "Dashboard",
    "/admin/mahasiswa": "Mahasiswa",
    "/admin/dosen": "Dosen",
    "/admin/mata-kuliah": "Mata Kuliah",
    "/admin/user": "Manajemen User",
  };

  const pageTitle = titleMap[location.pathname] || "Admin";

  const toggleProfileMenu = () => {
    const menu = document.getElementById("profileMenu");
    if (menu) menu.classList.toggle("hidden");
  };

  const handleLogout = () => {
    confirmLogout(() => {
      setUser(null);
      toastSuccess("Berhasil logout!");
      navigate("/login");
    });
  };

  return (
    <header className="bg-white shadow-md">
      <div className="flex justify-between items-center px-6 py-4">
        <h1 className="text-2xl font-semibold text-gray-800">{pageTitle}</h1>
        <div className="relative">
          <img 
            src={`https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || "User")}&background=2563eb&color=fff&bold=true`} 
            alt="Profile Avatar" 
            onClick={toggleProfileMenu}
            className="w-9 h-9 rounded-full object-cover border-2 border-blue-100 shadow-sm cursor-pointer hover:ring-2 hover:ring-blue-500 transition-all focus:outline-none"
          />
          <div
            id="profileMenu"
            className="absolute right-0 mt-2 w-52 bg-white rounded-md shadow-lg py-2 hidden z-50"
          >
            <div className="px-4 py-2 border-b">
              <p className="text-sm font-semibold text-gray-800">{user?.name}</p>
              <p className="text-xs text-gray-500 capitalize">Role: {user?.role}</p>
            </div>
            <button
              onClick={handleLogout}
              className="w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-100"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
