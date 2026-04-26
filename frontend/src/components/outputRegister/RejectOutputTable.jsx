

import React, { useEffect, useState } from "react";
import { useRejected } from "../../context/RejectedContext";

const RejectedOutputsTable = ({ token }) => {
  const [rejected, setRejected] = useState([]);
  const { setRejectedOutputCount } = useRejected(); // 👈 para actualizar el badge global

  // tooltip como en inputs
  const [tooltip, setTooltip] = useState({
    visible: false,
    text: "",
    x: 0,
    y: 0,
  });

const handleMouseEnter = (e, text) => {
  if (!text) return; // ⬅ solo mostrar tooltip si hay texto
  setTooltip({
    visible: true,
    text,
    x: e.clientX + 10,
    y: e.clientY + 10,
  });
};

  const handleMouseMove = (e) => {
    setTooltip((prev) => ({
      ...prev,
      x: e.clientX + 10,
      y: e.clientY + 10,
    }));
  };

  const handleMouseLeave = () => {
    setTooltip({ visible: false, text: "", x: 0, y: 0 });
  };

  // 🔹 Traer registros rechazados
  useEffect(() => {
    const fetchRejected = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await fetch("http://localhost:5000/api/getRejectedOutputs", {
          headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });
        if (!res.ok) throw new Error("Error en la petición");


        const data = await res.json();
        
        setRejected(data);
      console.log(data);
      } catch (err) {
        console.error("Error al obtener rechazados:", err);
      }
    };

    fetchRejected();
  }, []);

  // 🔹 Archivar salida rechazada
  const handleArchive = async (id) => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`http://localhost:5000/api/archiveRejectedOutput/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) throw new Error("Error al archivar");

      setRejected(rejected.filter(r => r.id !== id));
      setRejectedOutputCount(prev => prev - 1); // 👈 baja el contador en el badge
      
      alert("Salida archivada con éxito");
    } catch (error) {
      console.error("Error al archivar:", error);
    }
  };

  if (rejected.length === 0) return null;

  return (
    <div style={{ marginTop: "2rem" }}>
      <h3>📌 Salidas Rechazadas</h3>
      <table className="table">
        <thead>
          <tr>
            <th>#</th>
            <th>F. Salida</th>
            <th>Código salida</th>
            <th>Nombre Producto</th>
            <th>Receptor</th>
            <th>Sucursal</th>
            <th>Cantidad</th>
            <th>Observación</th>
            <th>F. Validacion</th>
            <th>Motivo de Rechazo</th>
            <th>Acción</th>
          </tr>
        </thead>
        <tbody>
          {rejected.map((r, i) => (
            <tr key={r.id}>
              <td>{i + 1}</td>
              <td>{new Date(r.fecha).toLocaleString()}</td>
              <td>{r.id}</td>
              <td>{r.nombreProducto}</td>
              <td>{r.nombreReceptor}</td>
              <td>{r.nombreSucursal}</td>
              <td>{Number(r.cantidad)}</td>

<td
 style={{
      maxWidth: "150px",
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap",
      cursor: "pointer",
    }}
  onMouseEnter={(e) => 
    handleMouseEnter(e, r.observacion || "")
  }
  onMouseMove={handleMouseMove}
  onMouseLeave={handleMouseLeave}
>
  {r.observacion || ""}
</td>
{/* <td>{new Date(r.fecha_validacion).toLocaleString()}</td> */}



<td>
  <div
    style={{
      cursor: "pointer",
      whiteSpace: "nowrap",
    }}
    onMouseEnter={(e) =>
      handleMouseEnter(
        e,
        r.validador_username
          ? `Rechazado por: ${r.validador_username} ${':'} ${r.validador_nombre_completo} `
          : "Rechazado por: Desconocido"
      )
    }
    onMouseMove={handleMouseMove}
    onMouseLeave={handleMouseLeave}
  >
    {new Date(r.fecha_validacion).toLocaleString()}
  </div>
</td>

{/* Motivo rechazo con tooltip, adaptado como en ingresos */}
<td>
  <div
    style={{
      maxWidth: "150px",
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap",
      cursor: "pointer",
    }}
    onMouseEnter={(e) => 
        handleMouseEnter(e, r.motivoRechazo || "")
    }
    onMouseMove={handleMouseMove}
    onMouseLeave={handleMouseLeave}
  >
    {r.motivoRechazo || ""}
  </div>
</td>

              

              <td>
                <button
                  onClick={() => handleArchive(r.id)}
                  style={{
                    backgroundColor: "tomato",
                    color: "white",
                    border: "none",
                    padding: "4px 8px",
                    borderRadius: "4px",
                  }}
                >
                  Archivar
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* tooltip flotante */}
      {tooltip.visible && (
        <div
          style={{
            position: "fixed",
            top: tooltip.y,
            left: tooltip.x,
            background: "#333",
            color: "#fff",
            padding: "6px 10px",
            borderRadius: "6px",
            maxWidth: "300px",
            whiteSpace: "normal",
            zIndex: 1000,
          }}
        >
          {tooltip.text}
        </div>
      )}
    </div>
  );
};

export default RejectedOutputsTable;

