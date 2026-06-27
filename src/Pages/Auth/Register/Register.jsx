import { useState } from "react";
import { useNavigate } from "react-router-dom";

import Input from "@/Pages/Auth/Components/Input";
import Label from "@/Pages/Auth/Components/Label";
import Button from "@/Pages/Auth/Components/Button";
import Link from "@/Pages/Auth/Components/Link";
import Card from "@/Pages/Auth/Components/Card";
import Heading from "@/Pages/Auth/Components/Heading";
import Form from "@/Pages/Auth/Components/Form";
import { toastSuccess, toastError } from "@/Utils/Helpers/ToastHelpers";
import { registerUser } from "@/Utils/Apis/AuthApi";

const Register = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name || !form.email || !form.password) {
      toastError("Nama, email, dan password wajib diisi");
      return;
    }

    if (form.password.length < 6) {
      toastError("Password minimal 6 karakter");
      return;
    }

    try {
      await registerUser(form);
      toastSuccess("Registrasi berhasil, silakan login");
      navigate("/login");
    } catch (err) {
      toastError(err.message);
    }
  };

  return (
    <Card className="max-w-md mx-auto mt-20">
      <Heading as="h2">Registrasi User</Heading>
      <Form onSubmit={handleSubmit}>
        <div className="mb-4">
          <Label htmlFor="name">Nama</Label>
          <Input
            type="text"
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Masukkan nama"
            required
          />
        </div>
        <div className="mb-4">
          <Label htmlFor="email">Email</Label>
          <Input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="Masukkan email"
            required
          />
        </div>
        <div className="mb-4">
          <Label htmlFor="password">Password</Label>
          <Input
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            placeholder="Masukkan password"
            required
          />
        </div>
        <p className="text-xs text-gray-500 -mt-2 mb-2">
          User baru otomatis mendapat role mahasiswa dan permission dasar.
        </p>
        <Button type="submit" className="w-full">Daftar</Button>
      </Form>
      <p className="text-sm text-center text-gray-600 mt-4">
        Sudah punya akun? <Link href="/login">Login</Link>
      </p>
    </Card>
  );
};

export default Register;
