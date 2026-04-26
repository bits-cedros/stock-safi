import { usePageTitle } from "../../hooks/usePageTitle";

import { useEffect, useState } from "react";
import styles from './UserManagement.module.css';

import { useAuth } from "../../context/AuthContext";

export default function UserManagement() {

usePageTitle("Gestionar Usuarios");

  const { user, token } = useAuth();

  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [form, setForm] = useState({ 
    username: "",
    password: "",
    role_id: "",
    full_name: "",
    email: "",
    status: "active"
  });
  const [editingUser, setEditingUser] = useState(null);

  useEffect(() => {
    fetchUsers();
    fetchRoles();
  }, []);

  const fetchUsers = async () => {
    const res = await fetch("http://localhost:5000/api/users",{
      headers: {
        "Authorization": `Bearer ${token}`, // 👈 aquí va el token
        "Content-Type": "application/json"
      }
    });
    const data = await res.json();
     // Asegúrate que cada usuario tenga role_id
  const usersWithRoleId = data.map(u => ({
    ...u,
    role_id: u.role_id || u.roleId || null  // dependiendo de cómo se llame en tu consulta
  }));
    setUsers(data);
  };

  const fetchRoles = async () => {
    const res = await fetch("http://localhost:5000/api/roles",{
      headers: {
        "Authorization": `Bearer ${token}`, // 👈 aquí va el token
        "Content-Type": "application/json"
      }

    });
    const data = await res.json();
    setRoles(data);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (editingUser) {
      const res=await fetch(`http://localhost:5000/api/users/${editingUser.id}`, {
        method: "PUT",
        // headers: { "Content-Type": "application/json" },
        headers: {
          "Authorization": `Bearer ${token}`, // 👈 aquí va el token
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ 
          username: form.username, 
          role_id: form.role_id,
          full_name: form.full_name,
          email: form.email,
          status: form.status 
        }),
      });

      const data = await res.json();

  if (res.ok) {
    alert(`✅ ${data.message}`);
  } else {
    alert(`❌ Error: ${data.error || "No se pudo actualizar el usuario"}`);
  }

    } else {
      const res=await fetch("http://localhost:5000/api/users", {
        method: "POST",
        // headers: { "Content-Type": "application/json" },
        headers: {
          "Authorization": `Bearer ${token}`, // 👈 aquí va el token
          "Content-Type": "application/json"
        },
        body: JSON.stringify(form),
      });
      
    const data = await res.json();

        if (res.ok) {
          alert(`✅ ${data.message}\nContraseña temporal: ${data.tempPassword}`);
        } else {
          alert(`❌ Error: ${data.error || "No se pudo crear el usuario"}`);
        }
    }

    setForm({ 
      username: "",
      // password: "", 
      role_id: "",
      full_name: "",
      email: "",
      state:''
      
    });
    setEditingUser(null);
    fetchUsers();
  };

  const handleEdit = (user) => {
    setEditingUser(user);
    setForm({ 
      username: user.username,
      password: "", 
      role_id: user.role_id,
      full_name: user.full_name || "",
      email: user.email || "",
      status: user.status || "active"
     });
  };

  const handleDelete = async (id) => {
    try{
    const res=await fetch(`http://localhost:5000/api/users/${id}`, {
      method: "DELETE",
      headers: {
        "Authorization": `Bearer ${token}`, // 👈 aquí va el token
        "Content-Type": "application/json"
      }
    });

    const data = await res.json();

    if (res.ok) {
      alert(`✅ ${data.message}`);
    } else {
      alert(`❌ Error: ${data.message || data.error || "No se pudo eliminar el usuario"}`);
    }


    fetchUsers();
    } catch (err) {
    console.error("Error al eliminar usuario:", err);
    alert("❌ Error de red o servidor");
  }
  };
const handleResetPassword = async (id) => {
  const res = await fetch(`http://localhost:5000/api/reset-password/${id}`, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  if (res.ok) {
    const data = await res.json();
    alert(`✅ ${data.message}`);
  } else {
    const data = await res.json();
    alert("❌ Error: " + data.error);
  }
};


// 🔹 Filtrar usuarios antes de ordenarlos
let filteredUsers = [...users];

// Si el logeado es admin → no mostrar superadmin ni otros admins (solo a sí mismo)
if (user?.role === "admin") {
  filteredUsers = filteredUsers.filter(
    (u) => !(u.role === "superadmin" || (u.role === "admin" && u.id !== user.id))
  );
}

// Si el logeado es superadmin → mostrar todo (no se filtra)

// 🔹 Ordenar: el logeado primero
let orderedUsers = [...filteredUsers];
if (user?.role === "superadmin" || user?.role === "admin") {
  orderedUsers.sort((a, b) => {
    if (a.id === user.id) return -1; // logeado primero
    if (b.id === user.id) return 1;
    return 0;
  });
}


const handleActivate = async (u) => {
  try {
    const res = await fetch(`http://localhost:5000/api/users/${u.id}`, {
      method: "PUT",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        username: u.username,
        full_name: u.full_name || "",
        email: u.email || "",
        role_id: u.role_id,  // 🔹 obligatorio
        status: "active",    // 🔹 para activar
         is_deleted: 0        // 🔹 desbloquear eliminado
      }),
    });

    const data = await res.json();
    if (res.ok) {
      alert(`✅ Usuario activado correctamente`);
      fetchUsers();
    } else {
      alert(`❌ Error: ${data.error || "No se pudo actualizar el usuario"}`);
    }
  } catch (err) {
    console.error(err);
    alert("❌ Error de red o servidor");
  }
};
// Diccionario de traducción
const statusLabels = {
  active: "Activo",
  inactive: "Inactivo",
  suspended: "Suspendido",
  eliminado: "Eliminado", // este es especial
};

return (
  <div className="p-6">
    <h2 className={`text-xl font-bold mb-4 ${styles.titleUser}`}>GESTIÓN DE USUARIOS</h2>
    
    {/* Formulario */}
    <div>
      <form onSubmit={handleSubmit} className={styles.sectionBarra}>
        <input
          type="text"
          placeholder="Usuario"
          value={form.username}
          onChange={(e) => setForm({ ...form, username: e.target.value })}
          className={styles.input}
          required
        />
        <select
          value={form.role_id}
          onChange={(e) => setForm({ ...form, role_id: e.target.value })}
          className={`${styles.select} ${styles.rol}`}
          required
        >
          <option value="">Selecciona un rol</option>
          {roles
            .filter(role =>
              role.name !== "superadmin" &&
              (user?.role === "superadmin" || (user?.role === "admin" && role.name !== "admin"))
            )
            .map(role => (
              <option key={role.id} value={role.id}>{role.name}</option>
          ))}
        </select>

        <input
          type="text"
          placeholder="Nombre completo"
          value={form.full_name}
          onChange={(e) => setForm({ ...form, full_name: e.target.value })}
          className={styles.input}
          required
        />
        <input
          type="email"
          placeholder="Correo electrónico"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          className={styles.input}
          required
        />

        {/* Select de estado */}
        {editingUser && (
          <select
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
            className={`${styles.select} ${styles.rol}`}
          >
            {user?.role === "superadmin" ? (
              <>
                <option value="active">Activo</option>
                <option value="inactive">Inactivo</option>
                <option value="suspended">Deshabilitado</option>
              </>
            ) : (
              <>
                <option value="active">Activo</option>
                <option value="inactive">Inactivo</option>
              </>
            )}
          </select>
        )}

        <button id={styles.createUpdate}>
          {editingUser ? "ACTUALIZAR" : "CREAR"}
        </button>
      </form>
    </div>

    {/* Tabla */}
    <table className={styles.table}>
      <thead>
        <tr className="bg-gray-200">
          <th id={styles.UNum}>#</th>
          <th id={styles.UUserName}>USUARIO</th>
          <th id={styles.URol}>ROL</th>
          <th id={styles.ULastName}>NOMBRE COMPLETO</th>
          <th id={styles.UEmail}>E-MAIL</th>
          <th id={styles.UState}>ESTADO</th>
          <th id={styles.UActio}>ACCIONES</th>            
        </tr>
      </thead>

    <tbody>
  {orderedUsers.map((u, index) => {
    // Filtrado: admin no ve otros admins ni suspended
    if (
      user?.role === "admin" &&
      (u.role === "superadmin" || (u.role === "admin" && u.id !== user.id))
    ) return null;

    // Determinar label de estado
    let displayStatus = u.status;
    if (u.is_deleted === 1) displayStatus = "Eliminado";
    else if (u.status === "suspended") displayStatus = "Deshabilitado";

    // Deshabilitar acciones para eliminados o suspendidos
    const disableActions = u.is_deleted === 1 || u.status === "suspended";

    return (
      <tr key={u.id} className="border-t">
        <td>{index + 1}</td>
        <td className="p-2">{u.username}</td>
        <td className="p-2">{u.role}</td>
        <td className="p-2">{u.full_name}</td>
        <td className="p-2">{u.email}</td>
        {/* <td className="p-2">
          {u.is_deleted === 1
            ? "Eliminado"
            : u.status === "suspended"
            ? "Deshabilitado"
            : u.status}
        </td> */}

         {/* Al renderizar la columna de estado */}
        <td>
          {u.is_deleted === 1
            ? statusLabels["eliminado"]
            : statusLabels[u.status] || u.status}
        </td>

        <td>
          <div className={styles.optionUser}>

            {user?.role === "superadmin" && (u.is_deleted === 1 || u.status === "suspended") && (
              <button
                onClick={() => handleActivate(u)}
                className="bg-green-600 text-white px-2 py-1 rounded"
              >
                Activar
              </button>
            )}

            {/* Acciones normales solo si no está eliminado ni deshabilitado */}
            {!disableActions && (
              <>
                {user?.role === "superadmin" && u.id === user.id && (
                  <button
                    onClick={() => handleResetPassword(u.id)}
                    className="bg-purple-600 text-white px-2 py-1 rounded"
                  >
                    Resetear contraseña
                  </button>
                )}
                {user?.role === "superadmin" && u.id !== user.id && (
                  <>
                    <button
                      onClick={() => handleEdit(u)}
                      className="bg-yellow-500 text-white px-2 py-1 rounded"
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => handleDelete(u.id)}
                      className="bg-red-600 text-white px-2 py-1 rounded"
                    >
                      Eliminar
                    </button>
                    <button
                      onClick={() => handleResetPassword(u.id)}
                      className="bg-purple-600 text-white px-2 py-1 rounded"
                    >
                      Resetear contraseña
                    </button>
                  </>
                )}
                {user?.role === "admin" && u.id === user.id && (
                  <button
                    onClick={() => handleResetPassword(u.id)}
                    className="bg-purple-600 text-white px-2 py-1 rounded"
                  >
                    Resetear contraseña
                  </button>
                )}
                {user?.role === "admin" && u.role !== "admin" && (
                  <>
                    <button
                      onClick={() => handleEdit(u)}
                      className="bg-yellow-500 text-white px-2 py-1 rounded"
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => handleDelete(u.id)}
                      className="bg-red-600 text-white px-2 py-1 rounded"
                    >
                      Eliminar
                    </button>
                    <button
                      onClick={() => handleResetPassword(u.id)}
                      className="bg-purple-600 text-white px-2 py-1 rounded"
                    >
                      Resetear contraseña
                    </button>
                  </>
                )}
              </>
            )}
          </div>
        </td>
      </tr>
    );
  })}
</tbody>


    </table>
  </div>
);
}


