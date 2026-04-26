import { usePageTitle } from "../../hooks/usePageTitle";
import React, { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import styles from './ValidateInputTable.module.css';

const PendingInputTable = () => {
  const { token, user } = useAuth();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  const [error, setError] = useState('');

  const[users, setUsers]=useState([]);
  const[userOptions,setUserOptions]=useState([]);

  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [stateSelected,setStateSelected]=useState('TODOS');
  const [userSelected,setUserSelected]=useState('TODOS');
  const [codeInput,setCodeInput]=useState('TODOS');
  const [invoiceInput,setInvoiceInput]=useState('TODOS');
      
  usePageTitle("Consolidacion de Ingreso de Productos");

  
// 👇 tooltip como en RejectedInputsTable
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



const handleKeyDown = (e) => {
  if (e.key === '*') {
    if (e.target.id === 'state') {
      e.preventDefault();
      setStateSelected('TODOS');
    }
  }

  if (e.key === 'Enter') {
    e.preventDefault(); // Evita que se envíe un formulario
    handleConsulta();   // Ejecuta tu función de consulta
  }
};


// Función genérica para manejar la tecla Suprimir
const handleDeleteKey = (e, setValue) => {
  if (e.key === "Delete") {
    e.preventDefault(); // Evita comportamiento por defecto
    setValue("");       // Limpia el campo
  }
};



const handleStateSelected=(e)=>{
 const state=e.target.value;
 setStateSelected(state);
}

  const handleRegisteredBySelected = (e) => {
  const inputValue = e.target.value;

  if (inputValue === '*') {
    setUserSelected("TODOS");
    setError('');
  } else {
    // Solo actualizamos si el valor está en la lista o dejamos como está
    const matchedUser = users.find(u => u.full_name === inputValue);
    if (matchedUser) {
      setUserSelected(inputValue);
      setError('');
    } else {
      setUserSelected(inputValue); // Lo dejamos en el input
      setError('Usuario no válido. Selecciona uno de la lista o usa "*" para todos.');
    }
  }
};

  const handleCodeInput = (e) => {
  const input = e.target.value;

  // Permitir solo dígitos o el asterisco '*'
  if (/^\d*$/.test(input) || input === '*') {
    setCodeInput(input === '*' ? 'TODOS' : input);
  }
};
  const handleInvoiceInput = (e) => {
  const input = e.target.value;

  // Permitir solo números enteros positivos o '*'
  if (/^\d*$/.test(input) || input === '*') {
    setInvoiceInput(input === '*' ? 'TODOS' : input);
  }
};

    useEffect(() => {
    // Calcular la fecha de inicio (primer día del mes actual) en hora local
    const firstDayOfMonth = new Date();
    firstDayOfMonth.setDate(1); // Primer día del mes
    const localFirstDay = new Date(firstDayOfMonth.getTime() - firstDayOfMonth.getTimezoneOffset() * 60000);
    setStartDate(localFirstDay.toISOString().split('T')[0]);

    // Calcular la fecha de fin (día actual) en hora local
    const today = new Date();
    const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000);
    setEndDate(localToday.toISOString().split('T')[0]);
  }, []); // Se ejecuta una vez al montar el componente
 // Hook para cargar la tabla automáticamente al montar el componente


const handleConsulta = async () => {
  if (!startDate || !endDate) {
    setError('Por favor ingresa ambas fechas.');
    return;
  }

  setError('');

  // Validar usuario
  let userId = "TODOS";
  if (userSelected !== "TODOS") {
    const selectedUser = users.find(u => u.full_name === userSelected);
    if (!selectedUser) {
      setRecords([]); // Limpiar tabla
      setError("Usuario no válido. Selecciona uno de la lista o usa '*' para todos.");
      return; // Detener la consulta
    }
    userId = selectedUser.id;
  }

  console.log('Usuario',userId);
  console.log('Codigo de ingreso',codeInput);

  try {
    const response = await fetch('http://localhost:5000/api/getInputState', {
      method: 'POST',
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        startDate,
        endDate,
        stateSelected,
        userSelected: userId,
        codeInput,
        invoiceInput,
      }),
    });

    if (response.ok) {
      const data = await response.json();
      setRecords(data);
      console.log(data);
    } else {
      throw new Error('Error en la consulta');
    }
  } catch (error) {
    console.error('Error al realizar la consulta:', error);
    setError('Error al realizar la consulta.');
  }
};

  // Filtra productos (insensible a mayúsculas)
const filterOptions = (options, inputValue) => {
  const inputLower = inputValue.toLowerCase();
  return options.filter(option => option.fullnameUser.toLowerCase().includes(inputLower));
};


  function formatNumber(value) {
    const number = parseFloat(value); // Aseguramos que sea un número
    if (Number.isNaN(number)) return value; // Si no es un número válido, retornamos el valor original
    return Number.isInteger(number) ? number : number.toFixed(2);
};

  //Obtener usuarios
  const getUsers= async ()=>{
    try {
      const response=await fetch('http://localhost:5000/api/users',{
      headers:{
        'content-type':'aplication/json',
        Authorization:`Bearer ${token}`,
      },
    })
    const users=await response.json();
    // console.log(users);
    const userOpt=users.map(user=>({
      codUser:user.id,
      nameUser:user.username,
      fullnameUser:user.full_name
    }))
    setUsers(users);
    setUserOptions(userOpt);
    } catch (error) {
      console.log('Error al obtener usuarios:', error); 
    }

  };
  // Fetch de pendientes
  const fetchPendings = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/getPendingInput", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await response.json();
      setRecords(data);
    } catch (error) {
      console.error("Error al obtener pendientes:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getUsers();
    fetchPendings();
  }, []);

  // Función para validar o rechazar
  const handleAction = async (id, accion, observacion = null) => {
    try {
      const body = { accion };
      if (observacion) body.observacion = observacion;

      const response = await fetch(`http://localhost:5000/api/validateInput/${id}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });

      const result = await response.json();
      alert(result.message);
      fetchPendings(); // refrescar tabla
    } catch (error) {
      console.error("Error al procesar acción:", error);
    }
  };

  return (

    <div>
      <h2 className='title'>CONSOLIDACION DE INGRESOS</h2>
      <div className={styles.sectionQuery}>
        <div className={styles.boxDate}> {/*Section Date*/}
            <div>
              <label htmlFor="startDate" >FECHA INICIO : </label>
              <input
                type="date"
                id="startDate"
                value={startDate}
                onChange={e => setStartDate(e.target.value)}
                // ref={startDateRef}
              />
            </div>
            <div>
              <label htmlFor="endDate">FECHA FIN : </label>
              <input
                type="date"
                id="endDate"
                value={endDate}
                onChange={e => setEndDate(e.target.value)}
                // ref={endDateRef}
              />
            </div>
        </div>
        <div className={styles.boxOption}> {/*Section Option*/}
            <div>
              <label htmlFor='state'>ESTADO : </label>

              <select 
                name="state"
                id="state"
                value={stateSelected}
                onChange={handleStateSelected}
                onKeyDown={handleKeyDown}
              >
                <option value="TODOS">TODOS</option>
                <option value="PENDIENTE">PENDIENTE</option>
                <option value="VALIDADO">VALIDADO</option>
                <option value="RECHAZADO">RECHAZADO</option>
                <option value="ARCHIVADO">ARCHIVADO</option>

              </select>
             

{["superadmin", "admin", "accountant"].includes(user?.role) && (
  <>
    <label htmlFor='registeredBy'>REGISTRADO POR : </label>
    <input
      id='registeredBy'
      list='users'
      value={userSelected}
      onChange={handleRegisteredBySelected}
      onKeyDown={(e)=>{
        handleKeyDown(e);
        handleDeleteKey(e,setUserSelected);
      }}
      onBlur={() => {
        if (!userSelected.trim()) setUserSelected('TODOS');
      }}
    />
    <datalist id='users'>
      {filterOptions(userOptions, userSelected)
        .slice(0,6)
        .map((user)=>(
          <option key={user.codUser} value={user.fullnameUser} />
        ))
      } 
    </datalist>
  </>
)}

            </div>
            
            <div>
            <label htmlFor='codInput'>CODIGO DE INGRESO : </label>
                  <input
                    // type="number"
                    id='codInput'
                    list='codInput'
                    value={codeInput}
                    onChange={handleCodeInput}
                    onKeyDown={(e)=>{
                      handleKeyDown(e);
                      handleDeleteKey(e,setCodeInput);
                    }
                    }
                    onBlur={() => {
                      if (!codeInput.trim()) setCodeInput('TODOS');
                    }}
                    // onBlur={() =>handleBlur(selectedInvoice, setSelectedInvoice, selectedInvoice, true)}
                    // ref={invoiceRef}
                  />
                <label htmlFor=''>FACTURA : </label>
                  <input
                    id='invoice'
                    value={invoiceInput}
                    onChange={handleInvoiceInput}
                    // onKeyDown={handleKeyDown}
                    onKeyDown={(e)=>{
                      handleKeyDown(e);
                      handleDeleteKey(e,setInvoiceInput);
                    }}
                    onBlur={() => {
                      if (!invoiceInput.trim()) setInvoiceInput('TODOS');
                    }}
                    // onBlur={() =>handleBlur(selectedInvoice, setSelectedInvoice, selectedInvoice, true)}
                    // ref={invoiceRef}
                  />
            </div>
          
        </div>
        <div>
          <div>
              <button type="button" onClick={handleConsulta}>CONSULTAR</button>
          </div>
          <div>
                <button
                        type='button'
                        title={"Acceso directo: Shift + P"}
                        // onClick={handleViewPdf}
                >
                   Ver PDF
                </button>
          </div>
        </div>
      </div>

<table className="table">
  <thead>
    <tr>
      <th>#</th>
      <th>Fecha</th>
      <th>Cuenta de usuario</th>
      <th>Cod ingreso</th>
      <th>Nombre Producto</th>
      <th>NIT Proveedor</th>
      <th>Proveedor</th>
      <th>Factura</th>
      <th>Cantidad</th>
      <th>Precio Unitario</th>
      <th>Total</th>
      <th>Observación</th>
      <th>Estado</th>
       {/* 👇 Mostrar solo si el usuario es administrador */}
          {user?.role === "admin" && (
              <>
                <th>Validado por</th>
                <th>Fecha de validación</th>
              </>
          )}
      <th>Observacion de estado</th>
          { user?.role==='accountant' &&(
              <th>Acciones</th>
          )
      }
    </tr>
  </thead>
  <tbody>
    {records.length === 0 ? (
      <tr>
        <td colSpan="16" style={{ textAlign: "center", padding: "1rem" }}>
          No hay registros disponibles
        </td>
      </tr>
    ) : (
      records.map((item, idx) => (
        <tr key={item.id}>
          <td>{idx + 1}</td>
          <td>{new Date(item.fecha).toLocaleString()}</td>
  <td>
  <div
    style={{
      maxWidth: "150px",
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap",
      cursor: "pointer",
    }}
    onMouseEnter={(e) => handleMouseEnter(e, item.full_name_creado_por || "")}
    onMouseMove={handleMouseMove}
    onMouseLeave={handleMouseLeave}
  >
    {item.creado_por}
  </div>
</td>
          <td>{item.id}</td>
 <td>
  <div
    style={{
      maxWidth: "150px",
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap",
      cursor: "pointer",
    }}
    onMouseEnter={(e) => handleMouseEnter(e, item.codigoProducto || "")}
    onMouseMove={handleMouseMove}
    onMouseLeave={handleMouseLeave}
  >
    {item.nombreProducto}
  </div>
</td>

          <td>{item.nitProveedor}</td>
          <td>{item.nombreProveedor}</td>
          <td>{item.num_factura}</td>
          <td>{formatNumber(item.cantidad)}</td>
          <td>{item.precio_unitario}</td>
          <td>{(item.cantidad * item.precio_unitario).toFixed(2)}</td>
          {/* <td>{item.observacion}</td> */}
          <td>
              <div
                style={{
                  maxWidth: "150px",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                  cursor: "pointer",
                }}
                onMouseEnter={(e) => handleMouseEnter(e, item.observacion || "")}
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
              >
                {item.observacion || ""}
              </div>
          </td>

          <td>{item.estado}</td>
              {/* 👇 Solo visible para admin */}
                {user?.role === "admin" && (
                  <>
                    <td>{item.nombre_validador || "-"}</td>
                    <td>
                      {item.fecha_validacion
                        ? new Date(item.fecha_validacion).toLocaleString()
                        : "-"}
                    </td>
                  </>
                )}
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

          {item.estado === "PENDIENTE" && user?.role === "accountant" && (
            <td>
              <button onClick={() => handleAction(item.id, "VALIDAR")}>Validar</button>
              <button
                onClick={() => {
                  const motivo = prompt("Ingrese motivo de rechazo:");
                  if (motivo) handleAction(item.id, "RECHAZAR", motivo);
                }}
              >
                Rechazar
              </button>
            </td>
          )}
        </tr>
      ))
    )}
  </tbody>
</table>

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

export default PendingInputTable;
