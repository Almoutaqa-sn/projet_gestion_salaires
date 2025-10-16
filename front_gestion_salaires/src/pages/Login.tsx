import { useState } from "react";
import { login } from "../services/authService";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  setError("");
  try {
    const user = await login(email, password);
    if (user.role === "SUPER_ADMIN") {
      window.location.href = "/dashboard";
    } else if (user.role === "ADMIN") {
      // Get entrepriseId from token
      const token = localStorage.getItem("token");
      if (token) {
        const payload = JSON.parse(atob(token.split('.')[1]));
        const entrepriseId = payload.entrepriseId;
        if (entrepriseId) {
          window.location.href = `/dashboard-admin/${entrepriseId}`;
        } else {
          setError("Entreprise non trouvée pour cet utilisateur");
        }
      } else {
        setError("Token manquant");
      }
    } else if (user.role === "CAISSIER") {
      // Get entrepriseId from token
      const token = localStorage.getItem("token");
      if (token) {
        const payload = JSON.parse(atob(token.split('.')[1]));
        const entrepriseId = payload.entrepriseId;
        if (entrepriseId) {
          window.location.href = `/caissier-dashboard/${entrepriseId}`;
        } else {
          setError("Entreprise non trouvée pour cet utilisateur");
        }
      } else {
        setError("Token manquant");
      }
    } else {
      setError("Rôle non autorisé");
    }
  } catch (err: any) {
    setError(err.message);
  }
};


  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <form
        onSubmit={handleSubmit}
        className="bg-white p-8 rounded shadow-md w-96"
      >
        <h2 className="text-2xl font-bold mb-6 text-center">
          Connexion
        </h2>

        {error && (
          <div className="bg-red-100 text-red-700 p-2 mb-4 rounded">{error}</div>
        )}

        <div className="mb-4">
          <label className="block mb-1 font-medium">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border border-gray-300 p-2 rounded"
            required
          />
        </div>

        <div className="mb-6">
          <label className="block mb-1 font-medium">Mot de passe</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border border-gray-300 p-2 rounded"
            required
          />
        </div>

        <button
          type="submit"
          className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700 transition"
        >
          Se connecter
        </button>
      </form>
    </div>
  );
}
