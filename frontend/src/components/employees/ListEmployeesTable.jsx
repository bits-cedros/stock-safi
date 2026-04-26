import { usePageTitle } from "../../hooks/usePageTitle";
import React, { useEffect, useState, useRef } from 'react';
import '../../styles/resets.css';
import styles from './ListEmployeesTable.module.css';
import '../../styles/global.css';
import EmployeeReport from './EmployeeReport';
import { PDFViewer } from '@react-pdf/renderer';
import ReactDOM from 'react-dom/client';

import { useAuth } from "../../context/AuthContext";



const ListEmployeesTable = () => {

usePageTitle("Personal");

const { user, token } = useAuth();

const isAdmin = user?.role === 'admin';
const isSupervisor = user?.role === 'supervisor';

const canAdd = isAdmin || isSupervisor;
const canEdit = isAdmin || isSupervisor;
const canDelete = isAdmin;

    const [searchTerm, setSearchTerm]= useState(''); // Variable estado que refleja el cambio en el cuadro de busqueda
    const [isAdding,setIsAdding]=useState(false); // Variable bandera o conmutador que maneja el estado de adicion de una tabla
    const [indexIsEditing,setIndexIsEditing]=useState([]); // Variable arrays que contiene los indices de una tabla que estan en modo edicion
    const [editingEmployees,setEditingEmployees]=useState({}); // Variable objeto que contiene sucursals, donde la clave es el indice y el valor un objeto empleado que esta en modo edicion 
    const [employees,setEmployees]=useState([]); // Variable array que contiene sucursals, obtenidos desde el backend
    const [filteredEmployees,setFilteredEmployees]=useState([]); // Variable array que contiene sucursals filtrados, que en su campo nombre incluye lo que tiene la variable searchTerm
    const [newEmployees, setNewEmployees] = useState([]); // Variable array que contiene los nuevos registros de una tabla para adicionar a sucursals 
    const [selectAll, setSelectAll] = useState(false); // Variable bandera o conmutador para controlar el checkbox de la cabecera
    const searchInputRef = useRef(null); // Referencia al campo de búsqueda
    const ciInputRef = useRef(null); // Referencia para el campo nit del primer registro

// Estados para la paginación
  const [currentPage, setCurrentPage] = useState(1); // Página actual
  const [rowsPerPage] = useState(20); // Número de filas por página (puedes ajustarlo)

  // Calcular los datos visibles
  const totalRows = isAdding ? newEmployees.length : filteredEmployees.length;
  const totalPages = Math.ceil(totalRows / rowsPerPage); // Total de páginas
  const startIndex = (currentPage - 1) * rowsPerPage; // Índice de inicio
  const endIndex = startIndex + rowsPerPage; // Índice de fin
  const currentRows = isAdding ? newEmployees.slice(startIndex,endIndex): filteredEmployees.slice(startIndex, endIndex);

  // Manejadores de navegación
  const handlePrevPage = () => setCurrentPage((prev) => Math.max(prev - 1, 1));
  const handleNextPage = () => setCurrentPage((prev) => Math.min(prev + 1, totalPages));
  const handleFirstPage = () => setCurrentPage(1);
  const handleLastPage = () => setCurrentPage(totalPages);


/*Manejador de la vista de reportes*/
const handleViewPdf = () => {
  const newWindow = window.open();
  newWindow.document.write('<html><head><title>REPORTE DE EMPLEADOS</title></head><body>');
  newWindow.document.write('<div id="pdf-root"></div></body></html>');
  newWindow.document.close();

  const pdfRoot = newWindow.document.getElementById('pdf-root');
  if (pdfRoot) {
    const pdfApp = (
      <PDFViewer style={{ width: '100%', height: '100vh' }}>
        <EmployeeReport data={filteredEmployees} />
      </PDFViewer>
    );
    ReactDOM.createRoot(pdfRoot).render(pdfApp);
  }
};
  //
  // Colocar foco en el campo nnombre cuando se activa el modo isAdding
  useEffect(() => {
    if (isAdding && ciInputRef.current) {
      ciInputRef.current.focus(); // Colocar el foco en el campo nit
    }
  }, [isAdding]);

 // Maneja el evento de los accesos directos 
  useEffect(() => {
  const handleKeyDown = (event) => {
    // Combinaciones con Shift
    if (event.shiftKey) {
      switch (event.code) {
        case "KeyM": // Shift + M
          event.preventDefault(); // Prevenir comportamiento por defecto
          handleShowAllEmployees();
          break;
        case "KeyA": // Shift + A
          event.preventDefault();
          if (isAdding) {
            handleAddRow(); // Ejecutar cuando está en modo adición
          } else {
            handleAddNewEmployee(); // Ejecutar en otros casos
          }
        break;
        case "KeyV": // Shift + V
          event.preventDefault();
          handleViewPdf();
          break;
        case "KeyF": // Shift + F
          event.preventDefault();
          handleAddRow();
          break;
        case "KeyL": // Shift + L
          event.preventDefault();
          handleClearAll();
          break;
        case "KeyG": // Shift + G
          event.preventDefault();
          handleSaveAll();
          break;
        case "KeyB": // Shift + B
          event.preventDefault(); // Prevenir comportamiento por defecto
          if (searchInputRef.current) {
            searchInputRef.current.focus(); // Colocar el foco en el campo de búsqueda
          }
          break;
        default:
          break;
      }
    } else {
      // Teclas sin Shift
      switch (event.code) {
        // case "ArrowRight": // Flecha Derecha
        //   event.preventDefault();
        //   handleNextPage();
        //   break;

        // case "ArrowLeft": // Flecha Izquierda
        //   event.preventDefault();
        //   handlePrevPage();
        //   break;
        case "PageDown": // Pagina siguiente
          event.preventDefault();
          handleNextPage();
          break;
        case "PageUp": // Pagina anterior
          event.preventDefault();
          handlePrevPage();
          break;
        case "Home": // Ir a la primera página
            event.preventDefault();
            handleFirstPage(); // Llama a la función para ir a la primera página
            break;
        case "End": // Ir a la última página
            event.preventDefault();
            handleLastPage(); // Llama a la función para ir a la última página
            break;
        default:
          break;
      }
    }
  };
    // Agregar evento
    document.addEventListener("keydown", handleKeyDown);

    // Limpieza del evento al desmontar el componente
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
},[employees,newEmployees]); // Dependencia para que el efecto escuche cambios en `isAdding`

//
// Función para obtener los categoryos desde el backend


const token2 = localStorage.getItem("token");

const fetchEmployeees = () => {
   const currentToken = localStorage.getItem("token"); // 🔑 token siempre actualizado

  fetch('http://localhost:5000/api/getEmployees', {
    headers: {
      "Authorization": `Bearer ${currentToken}`, // 👈 aquí va el token
      // "Authorization": `Bearer ${token}`, // 👈 aquí va el token
      "Content-Type": "application/json"
    }
  })
    .then(response => {
      if (!response.ok) {
        console.error("El servidor respondió, pero hubo un error en la solicitud. Verifica la respuesta o el estado del servidor.",response.errorData);
        return;
      }
      return response.json();
    })
    .then(employee => {
      setEmployees(employee);
      setFilteredEmployees(employee); // Actualizamos ambos estados con los categoryos obtenidos
    })
    .catch(error => {
      console.error("No se pudo establecer conexión con el servidor. Verifica la URL o el estado de la red. Detalle del error:", error);
    });
};
//
// Efecto que se ejecuta después del primer renderizado para cargar los categoryos iniciales
useEffect(() => {
  fetchEmployeees();
}, [token]);
//
// Manejador que elimina un registro de la tabla 
const handleDelete = async (brancheId, name) => {
    // Confirmar si el usuario desea eliminar el registro
    const confirmDelete = window.confirm(
        `¿Estás seguro de que deseas eliminar al empleado: ${name}?`
    );

    if (!confirmDelete) {
        alert('Eliminación cancelada.');
        return; // Salir si el usuario cancela
    }
    try {
        console.log('Id de empleado:', brancheId);
        const response = await fetch(`http://localhost:5000/api/deleteEmployees/${brancheId}`, {
          method: 'DELETE',
          headers: {
            "Authorization": `Bearer ${token}`, // 👈 aquí va el token
            'Content-Type': 'application/json',
          },
        });

        if (!response.ok) {
          throw new Error('Error al eliminar la empleado');
        }

          const result = await response.json();
          console.log('empleado eliminado:', result.message);

          // Aquí puedes actualizar el estado o volver a cargar la lista de sucursals
          // Por ejemplo, si usas useState para almacenar los sucursals:
          setEmployees((prevEmployees) => prevEmployees.filter((employee) => employee.id !== brancheId));
          // Elimina el empleado de la lista en el estado local

      } catch (error) {
        console.error('Error al realizar la solicitud:', error);
    }
};

//
//Maneja la actualizacion de los registros en edicion
const handleSave = async (index) => {
  try {
    const employeeToUpdate = { ...editingEmployees[index] }; // Obtenemos el categoryo en edición
    // Buscar el categoryo original en la lista `categorys` usando el ID
    const originalEmployee = employees.find(employee => employee.id === employeeToUpdate.id);
    const hasChanges = Object.keys(originalEmployee).some((key) => {
      const originalValue = originalEmployee[key];
      const updatedValue = employeeToUpdate[key];
      // Convertir ambos valores a cadenas para evitar problemas con null, undefined, etc.
      const originalValueStr = originalValue === null || originalValue === undefined ? '' : String(originalValue).trim();
      const updatedValueStr = updatedValue === null || updatedValue === undefined ? '' : String(updatedValue).trim();
      // Comparar valores convertidos
      return originalValueStr !== updatedValueStr;
    });    
    if (!hasChanges) {
      alert("No se detectaron cambios en los datos. No hay nada que guardar.");
      return;
    }
    // Verificar duplicados
    const employeeWithDuplicates = CheckDuplicateFieldUpdateEmployee(employeeToUpdate);
    if (!employeeWithDuplicates) {
      return;
    }
    // Si paterno no tiene datos establecer a null
    if (employeeToUpdate.paterno === "") {
      employeeToUpdate.paterno = null;
    }
    // Si materno no tiene datos establecer a null
    if (employeeToUpdate.materno === "") {
      employeeToUpdate.materno = null;
    }
    employeeToUpdate.employee = employeeToUpdate.employeeId;
    delete employeeToUpdate.employeeId;
    // Confirmar cambios
    const confirmEdit = window.confirm(
      `¿Deseas confirmar los cambios realizados al registro N°: ${startIndex + index + 1}?`
    );
    if (!confirmEdit) {
      return handleCancel(index);
    }
    // Realizar la actualización
    const response = await fetch(`http://localhost:5000/api/updateEmployees`, {
      method: 'PUT',
      headers: { 
        "Authorization": `Bearer ${token}`, // 👈 aquí va el token
        'Content-Type': 'application/json' 
      },
      body: JSON.stringify({ updatedEmployees: [employeeToUpdate] }),
    });
    if (response.ok) {
      alert("Los cambios realizados al sucursals se guardaron correctamente.");
      // Recargar los categoryos desde el backend
      await fetchEmployeees();
      // Eliminar el categoryo de la lista de edición
      const updatedEditingEmployeees = { ...editingEmployees };
      delete updatedEditingEmployeees[index];
      setEditingEmployees(updatedEditingEmployeees);
      // Eliminar el índice de la lista de registros editables
      setIndexIsEditing(indexIsEditing.filter((i) => i !== index));
    } else {
      alert('No se pudo actualizar los empleados');
      console.error('Error al actualizar el empleados');
    }
  } catch (error) {
    console.error('Error al realizar la solicitud:', error);
  }
};

//Manejador que guarda todos las nuevas sucursals seleccionadas de la tabla 
const handleSaveAll = async () => {
    try {
    // Define un array (selectedcategories) que contiene los employee seleccionados y no guardados, 
        const selectedEmployees = newEmployees
            .map((employee, index) => ({ ...employee, originalIndex: index }))// Incluye el índice que corresponde al array de estado newEmployees
            .filter((employee) => employee.isSelected && !employee.isSaved);
    if (selectedEmployees.length === 0) {
        alert("No hay registros seleccionados para guardar.");
        return;
    }
    const employeesWithDuplicates=CheckDuplicateFieldsAddingEmployees(selectedEmployees);

    if (!employeesWithDuplicates) {
        return;
    }

    const employeesToAdd = selectedEmployees.map(employee => ({
      ci: employee.ci,
      paterno: employee.paterno,
      materno: employee.materno,
      nombres: employee.nombres,
    }));
    // Enviar los registros al servidor
    const response = await fetch('http://localhost:5000/api/addEmployees', {
      method: 'POST',
      headers: {
         "Authorization": `Bearer ${token}`, // 👈 aquí va el token
         'Content-Type': 'application/json' 
      },
      body: JSON.stringify({ newEmployees: employeesToAdd }),
    });

    if (response.ok) {
        alert(
            `${employeesToAdd.length} ${
                employeesToAdd.length > 1
                    ? "ingresos han sido registrados con éxito."
                    : "ingreso ha sido registrado con éxito."
            }`
        );

        // Sincroniza los estados
        synchronizeStatesAdd(selectedEmployees);
    //           // Verificar si "Seleccionar todo" debe estar deshabilitado
    //   checkIfHeaderCheckboxShouldBeDisabled();

        } else {
            const errorData = await response.json();
            console.error("Error del servidor:", errorData);
            alert("Error al registrar los ingresos. Verifique los datos.");
        }
        } catch (error) {
          console.error("Error al registrar los ingresos:", error);
          alert("Error al registrar los ingresos. Intente nuevamente.");
        }
    };

/* Start Common */
// Funcion que valida los campos de tabla 
const validateField = (index, field, value, stateVariable, setStateVariable) => {
    // console.log(value); 
    if (field === 'ci') {
        stateVariable[index][field] = value.replace(/[^0-9]/g, '');
    } else if (field === 'paterno') {
        stateVariable[index][field] = value.toUpperCase().replace(/[^A-ZÑñ\s]/g, '');
    } else if (field === 'materno') {
        stateVariable[index][field] = value.toUpperCase().replace(/[^A-ZÑñ\s]/g, '');
    } else if (field === 'nombres') {
        stateVariable[index][field] = value.toUpperCase().replace(/[^A-ZÑñ\s]/g, '');
    } 
    setStateVariable(stateVariable);
};

/* End Common */

  /* Start show employee*/
  // Maneja el array de estado de sucursales, mostrando todos las sucursales
  const handleShowAllEmployees = ()=>{
      setIsAdding(false); // Salir del modo de adición
      setIndexIsEditing([]); // Limpiar el estado de edición
      setSearchTerm(''); // Restablecer todos los categoryos en el filtro
      setFilteredEmployees([...employees]);
      setCurrentPage(1); // Reiniciar a la primera página
      fetchEmployeees(); // Vuelve a cargar los categoryos desde el backend
  };
  //
  // Manejador del cambio en la búsqueda
  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value.toUpperCase()); // Convertir a mayúsculas
    setCurrentPage(1); // Reiniciar a la primera página
  };
  //
  // Con cada caracter ingresado en el input buscar proveedor se actualiza el estado del array filteredSuppliers
  useEffect(()=>{ 
  const result=employees.filter(employee=>employee.ci.toUpperCase().includes(searchTerm.toUpperCase()));
  setFilteredEmployees(result);
  },[searchTerm, employees])
  /* End show employee */


/* Start edition employee*/ 
// Funcion que verifica si existen datos duplicados en el el nit y el nombre al actualizar los campos del categoryos
const CheckDuplicateFieldUpdateEmployee=(employeeToUpdate)=>{ 
        const duplicateMessages = [];
       
        // Verificar duplicados de nombre de empleado
        const isDuplicateNameEmployee = employees.some(
            (b) => b.ci === employeeToUpdate.ci && b.id !== employeeToUpdate.id // En la comparacion del nombre excluyo el registro actual
        );
        if (isDuplicateNameEmployee) {
            duplicateMessages.push(`La cedula de identidad "${employeeToUpdate.ci}" ya existe.`);
        }
        
        // Si hay errores, mostrar todos en una alerta y salir de la función
        if (duplicateMessages.length > 0) {
            alert(duplicateMessages.join("\n"));
            return;
        }
        return employeeToUpdate;
}

  //
  // Adicionamos el indice del registro que entro es estado de edicion 
  const handleEdit = (index, employee) => {
  if (!indexIsEditing.includes(index)) {
    setIndexIsEditing([...indexIsEditing, index]);
    //  Adicionamos al objeto editingcategories una propiedad con clave igual al indice del registro actual
    //  como valor el objeto que representa al registro 
    setEditingEmployees({
      ...editingEmployees,
      [index]: { ...employee, id: employee.id }  // Aseguramos que el id esté en el objeto ?
    });
  }
};
//
// Maneja la cancelacion con la tecla escape
const handleKeyDown = (e, index) => {
    if (e.key === "Escape") {
        handleCancel(index);
    }
};

//
//Manejador que elimina del array de estado (indexIsEditing) el indice correspondiente al registro de la tabla
const handleCancel=(index)=>setIndexIsEditing(indexIsEditing.filter(idx=>idx!==index));
//
//Maneja los cambios en los campos de la tabla al momento de editar categoryos

const handleEditChange = (index, field, e) => {
  const value = e.target.value;
  setEditingEmployees((prevEditingEmployees) => {
    // Crear una copia del estado actual
    const updatedEmployees = { ...prevEditingEmployees };
    // Obtener el empleado correspondiente al índice
    const currentEmployee = updatedEmployees[index] || {};
    // Actualizar el campo que cambió
    const updateEmployee = {
      ...currentEmployee,
      [field]: value,
    };

    // Validar si los campos obligatorios están llenos
    const isCiEmployeeFilled = Boolean(updateEmployee.ci);
    const isNombresEmployeeFilled = Boolean(updateEmployee.nombres);

    // Validar si "paterno" o "materno" están llenos
    const isPaternoOrMaternoValid =
      Boolean(updateEmployee.paterno) || Boolean(updateEmployee.materno);

    // Determinar si todos los campos requeridos están llenos y válidos
    const allFieldsFilled =
      isCiEmployeeFilled && isNombresEmployeeFilled && isPaternoOrMaternoValid;

    // Actualizar el estado del botón "Guardar"
    updateEmployee.saveButtonEnabled = allFieldsFilled;

    // Actualizar el empleado en el estado
    updatedEmployees[index] = updateEmployee;

    // Llamar a validateField para procesar y limpiar los datos
    validateField(index, field, value, updatedEmployees, setEditingEmployees);
    return updatedEmployees;
  });
};

/* End edition employee */

/* Start add employee*/
// Funcion que verifica si existen datos duplicados en el codigo y el nombre al adicionar nuevos categoryos, y si el nombre de empleado es valido
const CheckDuplicateFieldsAddingEmployees=(selectedEmployees)=>{
        const duplicateMessages = [];
        
        const employeesWithDuplicates = selectedEmployees.map((employee,index2) => {

            const index=++employee.originalIndex;
              // Asegúrate de que los datos opcionales vacíos sean `null`
            if (employee.paterno === "") {
                employee.paterno = null;
            }
            if (employee.materno === "") {
                employee.materno = null;
            }
          
            //Verificar si existe el ci de empleado en los registros actuales
            const ciDuplicate = employees.find(
                (existingEmployee) => existingEmployee.ci === employee.ci
            );
                     
                     
          // Verificar ci de empleado duplicados entre las nuevas sucursales
            const ciDuplicateInNew = selectedEmployees.find(
                (newEmployee, newIndex) =>
                    newIndex !== index2 && newEmployee.ci === employee.ci
            );                
            //Adiciona un mensaje a un array, con referencia especifica del campo con nombre duplicado 
            if (ciDuplicate) {
                duplicateMessages.push(
                    `Registro ${index}: Cedula de identidad duplicado (${employee.ci}).`
                );
            }
            // Adicionar mensaje si hay nombre duplicado entre las nuevas sucursals
            if (ciDuplicateInNew) {
                duplicateMessages.push(
                    `Registro ${index}: Cedula de identidad duplicado (${employee.ci}) en los nuevos registros.`
                );
            }        
            
            return {
                ...employee,
                hasDuplicate: ciDuplicate || ciDuplicateInNew, // Marca como duplicado

            };
        });


        if (duplicateMessages.length > 0) {
            alert(`Se encontraron duplicados:\n` + duplicateMessages.join("\n"));
            return;
        }
        
        return employeesWithDuplicates;
    }

//
// Manejador de la adicion de filas al registrar nuevas employee
  const handleAddRow = () => {
    setNewEmployees([...newEmployees, { ci: '', paterno: '', materno: '', nombres: '', checkboxEnabled: false  }]);
  };

// 
// Maneja la eliminacion de todas las filas
const handleClearAll = () => {
  // Verificar si algún registro tiene datos en cualquier campo
  const hasData = newEmployees.some(employee =>
    Object.values(employee).some(value => value !== '' && value !== null && value!=false)
  );
  if (hasData) {
    // Preguntar si desea limpiar los registros si hay datos
    const confirmClear = window.confirm("Existen datos en los registros. ¿Deseas limpiarlos?");
    if (confirmClear) {
      // Crear 10 registros vacíos
      const emptyEmployees = Array(10).fill().map(() => ({
          ci: '',
          paterno: '',
          materno: '',
          nombres: '',
      }));

      setNewEmployees(emptyEmployees);
      // Redirigir a la página 1
      setCurrentPage(1);
    }
  } else {
      const emptyEmployees = Array(10).fill().map(() => ({
          ci: '',
          paterno: '',
          materno: '',
          nombres: '',
      }));
      setNewEmployees(emptyEmployees);
      // Redirigir a la página 1
      setCurrentPage(1);
  }
};
  //
  //Verificar si "Seleccionar todo" debe estar deshabilitado
  useEffect(() => {
  const hasEnabledCheckboxes = newEmployees.some((employee) => employee.checkboxEnabled);

  // Si no hay checkboxes habilitados, desactivar y deseleccionar "Seleccionar todo"
  if (!hasEnabledCheckboxes) {
    setSelectAll(false);
  }
}, [newEmployees]);

  //
  // Maneja el cambio en el checkbox de la cabecera para seleccionar o deseleccionar todos
  const handleSelectAllChange = () => {
    setSelectAll((prevSelectAll) => {
      const newSelectAllState = !prevSelectAll;
      setNewEmployees((prevEmployees) =>
        prevEmployees.map((employee) => ({
          ...employee,
          isSelected: employee.checkboxEnabled ? newSelectAllState : employee.isSelected

        }))
      );
      return newSelectAllState;
    });
  };

//
// Maneja el cambio del control checkBox, si se selecciona la employee identificada  por su index se adiciona la propiedad isSelected con valor true
const handleCheckboxChange = (index) => {
  setNewEmployees(prevEmployees =>
    prevEmployees.map((employee, i) =>
      i === index
        ? { ...employee, isSelected: !employee.isSelected }// Cuando no existe la propiedad su valor se considera falsy, al negar se convierte en true
        : employee
    )
  );
}
//
// Syncroniza el estado de los categoryos nuevos
const synchronizeStatesAdd = (selectedEmployees) => {
    // Actualiza el estado de las nuevas sucursals (newEmployees)
    setNewEmployees((prevEmployees) =>
        prevEmployees.map((employee) =>
            selectedEmployees.some(
                (unsaved) => unsaved.ci === employee.ci
            )
                ? { ...employee, isSaved: true, hasDuplicate: false }
                : employee
        )
    );

    // Agrega los sucursals guardados al estado principal (employee)
    setEmployees((prevEmployees) => [
       ...prevEmployees,
        ...selectedEmployees.map((employee) => ({
            ...employee,
            isSelected: false,
            isSaved: true,
        })),
    ]);

    setSelectAll(false);
};

// Maneja el array de estado (newSuppliers) adicionando un nuevo objeto supplier
const handleAddNewEmployee = ()=>{
    setIsAdding(true);
    setSearchTerm('');
    setFilteredEmployees([]);
    // Generar un array de 10 objetos con los valores predeterminados
         const newRows = Array(10).fill().map(() => ({
          ci: '',
          paterno: '',
          materno: '',
          nombres: '',
      }));

      setNewEmployees(newRows);  // Establece el estado con las 10 nuevas filas
      // Redirigir a la página 1
      setCurrentPage(1);
    // setNewSuppliers([{ id: '', nit:'', nombre: '', contacto:'', tel_cel:'', direccion: '', e_mail: '', checkboxEnabled: false }]);
};
//Maneja los cambios en los campos de la tabla al momento de adicionar empleados
const handleInputChange = (index, field, e) => {
  const value = e.target.value;
  setNewEmployees((prevNewEmployeees) => {
    // Crear una copia del estado anterior y actualizar solo el empleado correspondiente
    const updatedEmployees = prevNewEmployeees.map((employee, index2) => {
      if (index2 === index) {
        // Actualizar el campo que cambió
        const updateEmployee = {
          ...employee,
          [field]: value,
        };

        // Verificar si los campos obligatorios están llenos
        const isCiFilled = Boolean(updateEmployee.ci);
        const isNombresFilled = Boolean(updateEmployee.nombres);
        const isPaternoFilled = Boolean(updateEmployee.paterno);
        const isMaternoFilled = Boolean(updateEmployee.materno);

        // Nuevo: Verificar si al menos uno de los campos (paterno o materno) está lleno
        const isPaternoOrMaternoFilled = isPaternoFilled || isMaternoFilled;

        // Determinar si todos los campos requeridos están llenos y válidos
        const allFieldsFilled =
          isCiFilled && isNombresFilled && isPaternoOrMaternoFilled;

        return {
          ...updateEmployee,
          checkboxEnabled: allFieldsFilled, // Asignar true o false explícitamente
          isSelected: allFieldsFilled ? employee.isSelected : false,
        };
      }
      return employee;
    });

    // Llamar a validateField para procesar y limpiar los datos
    validateField(index, field, value, updatedEmployees, setNewEmployees);
    return updatedEmployees;
  });
};

/* End add categorys */

 return (
  <div className={styles.sectionPanel} >
      <h2 className='title'>{isAdding ? 'ADICIONAR  EMPLEADO' : 'LISTA DE EMPLEADOS'}</h2>
      <div>
          <div className='navigation'> 
            <div className='sectionNavigation1'> 
              <button title={"Acceso directo: Shift + M"} onClick={handleShowAllEmployees} >MOSTRAR EMPLEADOS</button>
            {canAdd && (
              <button
                      title={"Acceso directo: Shift + A"}
                      onClick={handleAddNewEmployee}
                      disabled={isAdding} // Deshabilita el botón si está en modo adición
                      style={{
                        display: isAdding ? "none" : "inline-block", // Oculta el botón si está en modo adición
                        cursor: isAdding ? "not-allowed" : "pointer", // Cambia el cursor al estado adecuado
                      }}
                    >
              ADICIONAR NUEVO EMPLEADO</button>
            )}
            </div>
            <div className='sectionNavigation2'>
                    {/*Ver reporte*/}
                    <div style={{display:'inline-block'}}>
                        <button
                            title={"Acceso directo: Shift + P"}
                            onClick={handleViewPdf}
                        >
                            Ver PDF
                        </button>
                    </div>
            </div>        
          </div>
            <div className='sectionSearch'>
              {!isAdding ? 
                <div>
                  <input 
                      value={searchTerm}
                      onChange={handleSearchChange}
                      placeholder="Buscar empleados..."
                      title="Acceso directo: Shift + B" // Texto de la leyenda
                      ref={searchInputRef} // Asignar la referencia aquí
                  />
                </div>
              : 
                <div>
                  <span className="asterisk-note">
                      Los campos marcados con asterisco (*) son obligatorios
                  </span>
                </div>
              }
            </div>
      </div>
      <table className='table'>
        <thead>
          <tr>
            <th id={styles.ENum}>#</th>
            <th id={styles.ECi}>C.I.</th>
            <th id={styles.EPaterno}>APELLIDO PATERNO</th>
            <th id={styles.EMaterno}>APELLIDO MATERNO</th>
            <th id={styles.ENombres}>NOMBRES</th>
             {isAdding?
                    <th id={styles.ECheck}>
                        <input
                            type="checkbox"
                            className="smallCheckbox"
                            checked={selectAll} //Controla el estado de la cabecera
                            onChange={handleSelectAllChange} //Cambia el estado de todos los checkboxes
                            disabled={!newEmployees.some((employee) => employee.checkboxEnabled)} // Deshabilitar si no hay checkboxes habilitados
                        />
                    </th>
                    :<th id={styles.EAction}>ACCIONES</th>
              }
          </tr>
        </thead>
        <tbody>
          {isAdding
            // ? newEmployees.map((newEmployee, index) => (
            ? currentRows.map((newEmployee, index) => (
                <tr 
                  key={index}
                >
                  <td>{startIndex + index + 1}</td>
                  <td className={styles.tdInput}>
                    <input 
                        type="text"
                        value={newEmployee.ci||''}
                        onChange={(e)=>handleInputChange(startIndex + index, "ci", e)}
                        disabled={newEmployee.isSaved} // Deshabilita si el registro ya está guardado
                        ref={index === 0 ? ciInputRef : null} // Asignar referencia al primer registro
                        className={styles.input}
                        placeholder="*"
                    />
                  </td>
                  <td className={styles.tdInput}>
                    <input 
                        type="text"
                        value={newEmployee.paterno||''}
                        onChange={(e)=>handleInputChange(startIndex + index, "paterno", e)}
                        disabled={newEmployee.isSaved} // Deshabilita si el registro ya está guardado
                        ref={index === 0 ? ciInputRef : null} // Asignar referencia al primer registro
                        className={styles.input}
                        // placeholder="*"
                        placeholder={newEmployee.materno ? "" : "*"} // Mostrar "*" solo si "materno" está vacío
                    />
                  </td>
                  <td className={styles.tdInput}>
                    <input 
                        type="text"
                        value={newEmployee.materno||''}
                        onChange={(e)=>handleInputChange(startIndex + index, "materno", e)}
                        disabled={newEmployee.isSaved} // Deshabilita si el registro ya está guardado
                        ref={index === 0 ? ciInputRef : null} // Asignar referencia al primer registro
                        className={styles.input}
                        // placeholder="*"
                        placeholder={newEmployee.paterno ? "" : "*"} // Mostrar "*" solo si "paterno" está vacío
                    />
                  </td>
                  <td>
                    <input 
                        type="text"
                        value={newEmployee.nombres||''}
                        onChange={(e)=>handleInputChange(startIndex + index, "nombres", e)}
                        disabled={newEmployee.isSaved} // Deshabilita si el registro ya está guardado
                        placeholder="*"
                    />
                  </td>
                  <td>
                      <input
                        type="checkbox"
                        className="smallCheckbox"
                        checked={!!newEmployee.isSelected}
                        onChange={(e)=>handleCheckboxChange(startIndex + index)}
                        disabled={!newEmployee.checkboxEnabled || newEmployee.isSaved} // Deshabilita si el registro ya está guardado
                      />
                  </td>
                </tr>
              ))
            : currentRows
            .sort((a, b) => a.ci.localeCompare(b.ci)) 
            .map((employee, index) => (
               <tr
                  key={index}
                  onDoubleClick={() => handleEdit(index, employees)} // Activar modo de edición al hacer doble clic
               >
                <td>{startIndex + index + 1}</td>
                <td>
                  {indexIsEditing.includes(index)?(
                  <input
                      type="text" 
                      value={editingEmployees[index]?.ci || ''}
                      onChange={(e)=>handleEditChange(index, "ci", e)}
                      onKeyDown={(e) => handleKeyDown(e, index)} // Usa la función
                  />
                  ) : (
                    employee.ci
                  )}
                </td>
                <td>
                  {indexIsEditing.includes(index)?(
                  <input
                      type="text" 
                      value={editingEmployees[index]?.paterno || ''}
                      onChange={(e)=>handleEditChange(index, "paterno", e)}
                      onKeyDown={(e) => handleKeyDown(e, index)} // Usa la función
                  />
                  ) : (
                    employee.paterno
                  )}
                </td>
                <td>
                  {indexIsEditing.includes(index)?(
                  <input
                      type="text" 
                      value={editingEmployees[index]?.materno || ''}
                      onChange={(e)=>handleEditChange(index, "materno", e)}
                      onKeyDown={(e) => handleKeyDown(e, index)} // Usa la función
                  />
                  ) : (
                    employee.materno
                  )}
                </td>
                <td>
                  {indexIsEditing.includes(index)?(
                  <input
                      type="text" 
                      value={editingEmployees[index]?.nombres || ''}
                      onChange={(e)=>handleEditChange(index, "nombres", e)}
                      onKeyDown={(e) => handleKeyDown(e, index)} // Usa la función
                  />
                  ) : (
                    employee.nombres
                  )}
                </td>
                <td className={styles.ETDEdicion}>
                  {indexIsEditing.includes(index) ? (
                    <>
                      <button 
                        onClick={() => handleSave(index)}
                        disabled={!editingEmployees[index]?.saveButtonEnabled}
                      > Guardar
                      </button>
                      <button onClick={() => setIndexIsEditing(indexIsEditing.filter((i) => i !== index))}>Cancelar</button>
                    </>
                  ) : (
                    <>
                    {canEdit && (
                      <button id={styles.EEditar}  onClick={() => handleEdit(index, employee)}>Editar</button>
                    )}
                    {canDelete && (  
                      <button id={styles.EEliminar} onClick={() => handleDelete(employee.id, employee.nombres)}>Eliminar</button>
                    )}
                    </>
                  )}
                </td>
              </tr>
            ))}
        </tbody>
      </table>
         <div className='sectionFooter'>
                  {/* Seccion de opciones */}
                    <div className='sectionOptions'  style={{ visibility: isAdding ? "visible" : "hidden" }}>
                      <button 
                        title='Acceso directo: Shift + A'
                        onClick={handleAddRow}
                      >AGREGAR FILA</button>
                      <button 
                        title='Acceso directo: Shift + L'
                        onClick={handleClearAll}
                      >LIMPIAR TODO</button>
                      <button 
                        title='Acceso directo: Shift + G'
                        onClick={handleSaveAll}
                        disabled={!newEmployees.some(employee => employee.isSelected && !employee.isSaved)} 
                      >GUARDAR TODO</button>
                    </div>
                  {/* Secciones de paginación  */}
                    <div className="sectionPagination" style={{ visibility: indexIsEditing.length === 0 ? "visible" : "hidden" }}>
                      <button title='Inicio' onClick={handleFirstPage} disabled={currentPage === 1}>
                        Primera
                      </button>
                      <button title='Re Pág' onClick={handlePrevPage} disabled={currentPage === 1}>
                        Anterior
                      </button>
                      <span>
                        Página {currentPage} de {totalPages}
                      </span>
                      <button  title='Av Pág' onClick={handleNextPage} disabled={currentPage === totalPages}>
                        Siguiente
                      </button>
                      <button title='Fin' onClick={handleLastPage} disabled={currentPage === totalPages}>
                        Última
                      </button>
                    </div>
                    {/*Secciones de totales */}
                    <div className='sectionTotals'>
                      {!isAdding ? (
                        <span>
                          TOTAL DE REGISTROS: <span className='total'>{filteredEmployees.length}</span>
                        </span>
                      ) : (
                        <span>
                          {/* REGISTROS GUARDADOS: <span className='total'>{newProducts.length}</span> */}
                          <span>
                          REGISTROS GUARDADOS: <span className='total'>{newEmployees.filter(employee =>employee.isSaved).length}</span>
                        </span>
                        </span>
                      )}
                    </div>
          </div>
   </div>
 );
};
export default ListEmployeesTable; 