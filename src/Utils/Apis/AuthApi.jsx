import axios from "@/Utils/AxiosInstance";
import { DEFAULT_ROLE_PERMISSIONS } from "@/Utils/Constants/PermissionList";

export const login = async (email, password) => {
  const res = await axios.get("/user", { params: { email } });
  const user = res.data[0];

  if (!user) throw new Error("Email tidak ditemukan");
  if (user.password !== password) throw new Error("Password salah");

  return user;
};

export const registerUser = async (data) => {
  const cekEmail = await axios.get("/user", { params: { email: data.email } });

  if (cekEmail.data.length > 0) {
    throw new Error("Email sudah terdaftar");
  }

  const newUser = {
    ...data,
    role: "mahasiswa",
    permission: DEFAULT_ROLE_PERMISSIONS.mahasiswa,
  };

  const res = await axios.post("/user", newUser);
  return res.data;
};
