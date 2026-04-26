import { useRejected } from "../../context/RejectedContext";

import React, { useEffect, useState } from "react";

const RejectedInputsTable = ({ token, onLoadToMain }) => {
  const [rejected, setRejected] = useState([]);
   const { setRejectedInputCount } = useRejected(); // 👈 obtienes del contexto

  // 👇 tooltip como en QueryInputTable
  const [tooltip, setTooltip] = useState({
    visible: false,
    text: "",
    x: 0,
    y: 0,
  });

  const handleMouseEnter = (e, text) => {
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

  useEffect(() => {
    const fetchRejected = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await fetch("http://localhost:5000/api/getRejectedInputs", {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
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

  const handleSelect = (idx) => {
    const updated = [...rejected];
    updated[idx].isSelected = !updated[idx].isSelected;
    setRejected(updated);
  };

  const handleLoad = () => {
    const seleccionados = rejected.filter((r) => r.isSelected);
    if (seleccionados.length > 0) {
      onLoadToMain(seleccionados);
    } else {
      alert("Selecciona al menos un registro para cargar.");
    }
  };

  if (rejected.length === 0) return null;


const handleArchive = async (id) => {
  try {
    const token = localStorage.getItem("token"); // 👈 asegúrate de obtenerlo aquí
    const res = await fetch(`http://localhost:5000/api/archiveRejected/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    if (!res.ok) throw new Error("Error al archivar");

    setRejected(rejected.filter(r => r.id !== id));
    setRejectedInputCount(prev => prev - 1); // 👈 disminuye el badge
    alert("Registro archivado con éxito");
  } catch (error) {
    console.error("Error al archivar:", error);
  }
};



  return (
    // <div className="rejectedSection">
    <div style={{ marginTop: "2rem" }}>
      <h3>📌 Ingresos Rechazados</h3>
      <table className="table">
        <thead>
          <tr>
            <th>#</th>
            <th>F. Ingreso</th>
            <th>Código Ingreso</th>
            <th>Nombre Producto</th>
            <th>NIT Proveedor</th>
            <th>Proveedor</th>
            <th>Factura</th>
            <th>Cantidad</th>
            <th>Precio Unitario</th>
            <th>Total</th>
            <th>Observación</th>
            <th>Fecha de Rechazo</th>
            <th>Motivo Rechazo</th>
            <th>Seleccionar</th>
            <th>Acción</th>
          </tr>
        </thead>
        <tbody>
          {rejected.map((item, idx) => (
            <tr key={item.id}>
              <td>{idx + 1}</td>
              <td>{new Date(item.fecha).toLocaleString()}</td>
              {/* <td>{item.codigoProducto}</td> */}
              <td>{item.id}</td>
              <td>{item.nombreProducto}</td>
              <td>{item.nitProveedor}</td>
              <td>{item.nombreProveedor}</td>
              <td>{item.num_factura}</td>
              <td>{Number(item.cantidad)}</td>
              <td>{item.precio_unitario}</td>
              <td>{(item.cantidad * item.precio_unitario).toFixed(2)}</td>

              {/* 👇 Tooltip en observación */}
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
                    handleMouseEnter(e, item.observacion || "")
                  }
                  onMouseMove={handleMouseMove}
                  onMouseLeave={handleMouseLeave}
                >
                  {item.observacion || ""}
                </div>
              </td>
              {/* <td>
                {new Date(item.fecha_validacion).toLocaleString()}
              </td> */}


<td>
  <div
    style={{
      cursor: "pointer",
      whiteSpace: "nowrap",
    }}
    onMouseEnter={(e) =>
      handleMouseEnter(
        e,
        item.validador_username
          ? `Rechazado por: ${item.validador_username} ${':'} ${item.validador_nombre_completo} `
          : "Rechazado por: Desconocido"
      )
    }
    onMouseMove={handleMouseMove}
    onMouseLeave={handleMouseLeave}
  >
    {new Date(item.fecha_validacion).toLocaleString()}
  </div>
</td>


              {/* 👇 Tooltip en motivo rechazo */}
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
                    handleMouseEnter(e, item.observacion_validacion || "")
                  }
                  onMouseMove={handleMouseMove}
                  onMouseLeave={handleMouseLeave}
                >
                  {item.observacion_validacion || ""}
                </div>
              </td>

              <td>
                <input
                  type="checkbox"
                  checked={item.isSelected || false}
                  onChange={() => handleSelect(idx)}
                />
              </td>
              <td>
                    <button 
                        onClick={() => handleArchive(item.id)}
                        style={{ backgroundColor: "tomato", color: "white", border: "none", padding: "4px 8px", borderRadius: "4px" }}
                    >
                        Archivar
                    </button>
                </td>

            </tr>
          ))}
        </tbody>
      </table>

      <button onClick={handleLoad}>Cargar en formulario</button>

      {/* 👇 tooltip flotante */}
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
            zIndex: 9999,
            pointerEvents: "none",
          }}
        >
          {tooltip.text}
        </div>
      )}
    </div>
  );
};

export default RejectedInputsTable;

