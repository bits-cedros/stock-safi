
// src/hooks/useRoutePermissions.js
import { useEffect, useState } from "react";

export function useRoutePermissions() {
  const [permissions, setPermissions] = useState({ api: {}, frontend: {} });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchPermissions() {
      try {
        const res = await fetch("http://localhost:5000/api/permissions");
        const data = await res.json();
        setPermissions(data);
      } catch (err) {
        console.error("Error al obtener permisos:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchPermissions();
  }, []);

  return { permissions, loading };
}

