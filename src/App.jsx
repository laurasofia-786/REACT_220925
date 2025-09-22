import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import SearchInput from "./components/SearchInput";
import Card from "./components/Card";

export default function App() {
  const [usuarios, setUsuarios] = useState([]);
  const [filtrados, setFiltrados] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  const API_URL = "http://localhost:8000";

  const obtenerUsuarios = async () => {
    setLoading(true); // 👈 inicia cargando
    try {
      const response = await axios.get(`${API_URL}/usuarios`);
      setUsuarios(response.data);
      setFiltrados(response.data);
    } catch (error) {
      console.log("Error al obtener los usuarios", error);
      setError("Error al obtener los usuarios");
      toast.error("Error al obtener los usuarios");
    } finally {
      setLoading(false); // 👈 termina cargando
    }
  };

  useEffect(() => {
    obtenerUsuarios();
  }, []);

  const filtrarUsuarios = useCallback(
    (query) => {
      setLoading(true); // 👈 empieza cargando
      setTimeout(() => {
        const q = query.trim().toLowerCase();
        const resultados = usuarios.filter((u) =>
          [u.nombre, u.apellidos, u.perfil, u.intereses, u.correo].some((campo) =>
            String(campo).toLowerCase().includes(q)
          )
        );

        setFiltrados(resultados);
        setLoading(false); // 👈 termina cargando
      }, 500); // medio segundo de delay para ver el spinner
    },
    [usuarios]
  );

  return (
    <div className="min-h-screen bg-gray-100 p-8 space-y-4">
      <h1 className="text-3xl font-bold text-center mb-4">
        Buscador de Usuarios
      </h1>

      <SearchInput onSearch={filtrarUsuarios} />

      {loading ? (
        // 🔹 Spinner mientras carga
        <div className="flex justify-center items-center py-10">
          <div className="w-12 h-12 border-4 border-blue-500 border-dashed rounded-full animate-spin"></div>
        </div>
      ) : (
        // 🔹 Lista de tarjetas
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtrados.map((usuario) => (
            <Card
              key={usuario.id}
              usuario={usuario}
              onClick={() => setSelectedUser(usuario)}
            />
          ))}
        </div>
      )}

      {/* 🔹 Modal */}
      {selectedUser && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm z-50">
          <div className="bg-white p-6 rounded-xl shadow-lg max-w-md w-full relative">
            {/* Botón de cerrar */}
            <button
              className="absolute top-2 right-2 text-gray-500 hover:text-black"
              onClick={() => setSelectedUser(null)}
            >
              ✖
            </button>

            <img
              className="w-32 h-32 rounded-full mx-auto mb-4"
              src={selectedUser.foto}
              alt="avatar"
            />
            <h2 className="text-2xl font-bold mb-2 text-center">
              {selectedUser.nombre} {selectedUser.apellidos}
            </h2>
            <p className="text-gray-700 text-center">{selectedUser.perfil}</p>
            <p className="text-gray-600 italic text-center mt-1">
              {selectedUser.intereses}
            </p>
            <p className="text-blue-600 text-center mt-2">
              {selectedUser.correo}
            </p>
          </div>
        </div>
      )}

      <ToastContainer />
    </div>
  );
}
