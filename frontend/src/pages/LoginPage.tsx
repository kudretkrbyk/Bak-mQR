import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import { KeyRound } from "lucide-react";
import { useLoginMutation } from "../api/apiSlice";
import { useAppDispatch } from "../hooks/useAppDispatch";
import { setCredentials } from "../app/authSlice";
import { Button } from "../components/Button";
import { Field } from "../components/Field";

export function LoginPage() {
  const [email, setEmail] = useState("usta@example.com");
  const [password, setPassword] = useState("Usta123!");
  const [login, { isLoading, error }] = useLoginMutation();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  async function submit(event: FormEvent) {
    event.preventDefault();
    const response = await login({ email, password }).unwrap();
    dispatch(setCredentials(response.data));
    navigate("/");
  }

  return (
    <main className="login">
      <form onSubmit={submit} className="login-box">
        <h1>Bakım QR</h1>
        <p>Servis hesabınıza giriş yapın.</p>
        <Field label="E-posta" type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
        <Field label="Şifre" type="password" value={password} onChange={(event) => setPassword(event.target.value)} />
        {error && <div className="alert">Giriş yapılamadı.</div>}
        <Button disabled={isLoading} icon={<KeyRound size={18} />}>{isLoading ? "Giriş yapılıyor" : "Giriş Yap"}</Button>
      </form>
    </main>
  );
}
