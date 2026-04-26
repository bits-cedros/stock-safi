import { usePageTitle } from "../../hooks/usePageTitle";
import React, { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import styles from './ValidateOutputTable.module.css';

const PendingOutputTable = () => {
  const { token, user } = useAuth();
  // const [pendings, setPendings] = useState([]);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

const [error, setError] = useState('');

  const[users, setUsers]=useState([]);
  const[userOptions,setUserOptions]=useState([]);
  const[employees, setEmployees]=useState([]);
  const[employeesOptions,setEmployeesOptions]=useState([]);
  

  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [userSelected,setUserSelected]=useState('TODOS');
  const [stateSelected,setStateSelected]=useState('TODOS');
  const [employeeSelected,setEmployeeSelected]=useState('TODOS');
  const [codeOutput,setCodeOutput]=useState('TODOS');
  
  
  usePageTitle("Confirmacion de Productos Recibidos");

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
      const matchedUser = userOptions.find(u => u.full_nameUser === inputValue);
      
      if (matchedUser) {
        setUserSelected(inputValue);
        setError('');
      } else {
        setUserSelected(inputValue); // Lo dejamos en el input
        setError('Usuario no válido. Selecciona uno de la lista o usa "*" para todos.');
      }
    }
};


 const handleReceivedBySelected = (e) => {
  const inputValue = e.target.value;

  if (inputValue === '*') {
    setEmployeeSelected("TODOS");
    setError('');
  } else {
    // Solo actualizamos si el valor está en la lista o dejamos como está
    const matchedEmployee = employeesOptions.find(e => e.full_nameEmployee === inputValue);
    if (matchedEmployee) {
      setEmployeeSelected(inputValue);
      setError('');
    } else {
      setEmployeeSelected(inputValue); // Lo dejamos en el input
      setError('Usuario no válido. Selecciona uno de la lista o usa "*" para todos.');
    }
  }
}


  const handleCodeOutput = (e) => {
  const input = e.target.value;

  // Permitir solo dígitos o el asterisco '*'
  if (/^\d*$/.test(input) || input === '*') {
    setCodeOutput(input === '*' ? 'TODOS' : input);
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
    const selectedUser = userOptions.find(u => u.full_nameUser === userSelected);
    if (!selectedUser) {
      setRecords([]); // Limpiar tabla
      setError("Usuario no válido. Selecciona uno de la lista o usa '*' para todos.");
      return; // Detener la consulta
    }
    console.log('selectedUser', selectedUser);
    userId = selectedUser.codUser;
  }

 // Validar empleado
  let employeeId = "TODOS";
  if (employeeSelected !== "TODOS") {
    const selectedEmployee = employeesOptions.find(e => e.full_nameEmployee === employeeSelected);
    if (!selectedEmployee) {
      setRecords([]); // Limpiar tabla
      setError("Usuario no válido. Selecciona uno de la lista o usa '*' para todos.");
      return; // Detener la consulta
    }
    console.log('selectedEmployee', selectedEmployee);
    employeeId = selectedEmployee.codEmployee;
  }


  try {
    const response = await fetch('http://localhost:5000/api/getOutputState', {
      method: 'POST',
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        startDate,
        endDate,
        userSelected: userId,
        stateSelected,
        employeeSelected:employeeId,
        codeOutput,
        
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
const filterOptionsUser = (options, inputValue) => {
  const inputLower = inputValue.toLowerCase();
  return options.filter(option => option.full_nameUser.toLowerCase().includes(inputLower));
};

const filterOptionsEmployee = (options, inputValue) => {
  const inputLower = inputValue.toLowerCase();
  return options.filter(option => option.full_nameEmployee.toLowerCase().includes(inputLower));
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
      full_nameUser:user.full_name
      
      
    }))
    setUsers(users);
    setUserOptions(userOpt);
    } catch (error) {
      console.log('Error al obtener usuarios:', error); 
    }

  };
  

//Obtener empleados
 useEffect(()=>{
    const fetchEmployees = async ()=>{
        try {
            const response=await fetch('http://localhost:5000/api/getEmployees', {
              headers: {
              "Authorization": `Bearer ${token}`, // 👈 aquí va el token
              "Content-Type": "application/json"
            }
    });
            const employees=await response.json() ;
           
            const employeesOpt = employees
  .filter(employee => employee && employee.id) // asegura que hay datos mínimos
  .map(employee => ({
    codEmployee: employee.id,
    // full_nameEmployee: `${employee.nombres || ''} ${employee.paterno || ''} ${employee.materno || ''}`.trim()
    full_nameEmployee: `${employee.nombres || ''} ${employee.paterno || ''} ${employee.materno || ''}`
  .trim()
  .replace(/\s+/g, ' ')

}));
                setEmployees(employees);
                setEmployeesOptions(employeesOpt);
        } catch (error) {
            console.log('Error al obtener los empleados');
        }
    }
    fetchEmployees();
    },[token]);

// Fetch de salidas pendientes
const fetchPendings = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/getPendingOutput", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await response.json();
      setRecords(data);
      
console.log(data)
    } catch (error) {
      console.error("Error al obtener salidas pendientes:", error);
    } finally {
      setLoading(false);
    }
  };
  
  useEffect(() => {
    getUsers();
    fetchPendings();
  }, []);

  // Acción: validar o rechazar salida
  const handleAction = async (id, accion, observacion = null) => {
    try {
      const body = { accion };
      if (observacion) body.observacion = observacion;
      console.log('Datos para validar: ',body);
      const response = await fetch(`http://localhost:5000/api/validateOutput/${id}`, {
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
      <h2 className='title'>CONFIRMACION DE PRODUCTOS RECIBIDOS</h2>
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

            {["superadmin", "admin",'supervisor'].includes(user?.role) && (
  <>
    <label htmlFor='registeredBy'>REGISTRADO POR : </label>
    <input
      id='registeredBy'
      list='users'
      autoComplete="off"   // 👈 esto evita sugerencias del navegador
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
      {filterOptionsUser(userOptions, userSelected)
        .slice(0,6)
        .map((user)=>(
          <option key={user.codUser} value={user.full_nameUser} />
        ))
      } 
    </datalist>
  </>
)}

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
             
            </div>
            
            <div>

               <label htmlFor='receivedBy'>RECIBIDO POR : </label>
    <input
      id='receivedBy'
      list='employees'
      value={employeeSelected}
      onChange={handleReceivedBySelected}
      onKeyDown={(e)=>{
        handleKeyDown(e);
        handleDeleteKey(e,setEmployeeSelected);
      }}
      onBlur={() => {
        if (!employeeSelected.trim()) setEmployeeSelected('TODOS');
      }}
    />
    <datalist id='employees'>
      {filterOptionsEmployee(employeesOptions, employeeSelected)
        .slice(0,6)
        .map((employee)=>(
          <option key={employee.codEmployee} value={employee.full_nameEmployee} />
        ))
      } 
    </datalist>
            
                  <label htmlFor='codOutput'>CODIGO DE SALIDA : </label>
                  <input
                    // type="number"
                    id='codOutput'
                    list='codOutput'
                    value={codeOutput}
                    onChange={handleCodeOutput}
                    onKeyDown={(e)=>{
                      handleKeyDown(e);
                      handleDeleteKey(e,setCodeOutput);
                    }
                    }
                    onBlur={() => {
                      if (!codeOutput.trim()) setCodeOutput('TODOS');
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
 {/* Mostrar error */}
  {/* {error && (
    <div style={{ color: 'red', marginTop: '0.5rem' }}>
      {error}
    </div>
  )} */}


    <table className="table">
      <thead>
        <tr>
          <th>#</th>
          <th>Fecha</th>
          <th>Cuenta de usuario</th>
          <th>Cod Salida</th>
          <th>Nombre Producto</th>
          <th>Cantidad Entregada</th>
          <th>Sucursal</th>
          <th>Asignado a</th>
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
       

          {(
  records.some(item => 
    item.estado === "PENDIENTE" && 
    (
      user?.personal_id === item.id_personal ||
      ["admin", "superadmin", "supervisor"].includes(user?.role)
    )
  )
) && (
  <th>Acciones</th>
)}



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
          <tr key={item.id_salida}>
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

            <td>{item.id_salida}</td>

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
            <td>{formatNumber(item.cantidad)}</td>
            <td>{item.nombreSucursal}</td>
            <td>{item.nombreReceptor}</td>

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
              handleMouseEnter(e, item.motivo_rechazo || "")
            }
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
          >
            {item.motivo_rechazo || ""}
          </div>
        </td>
         


{item.estado === "PENDIENTE" && 
  (user?.personal_id === item.id_personal || user?.role === "admin") ? (
  <td>
    <button onClick={() => handleAction(item.id_salida, "VALIDAR")}>Validar</button>
    <button
      onClick={() => {
        const motivo = prompt("Ingrese motivo de rechazo:");
        if (motivo) handleAction(item.id_salida, "RECHAZAR", motivo);
      }}
    >
      Rechazar
    </button>
  </td>
) : (
  <td>-</td>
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

export default PendingOutputTable;
