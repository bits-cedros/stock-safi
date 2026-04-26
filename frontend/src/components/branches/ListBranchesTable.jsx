import { usePageTitle } from "../../hooks/usePageTitle";
import React, { useEffect, useState, useRef } from 'react';
import '../../styles/resets.css';
import styles from './ListBranchesTable.module.css';
import '../../styles/global.css';
import BranchReport from './BranchReport';
import { PDFViewer } from '@react-pdf/renderer';
import ReactDOM from 'react-dom/client';


import { useAuth } from "../../context/AuthContext";

const ListBranchesTable = () => {

usePageTitle("Sucursales");

const { user, token } = useAuth();

const isAdmin = user?.role === 'admin';
const isSupervisor = user?.role === 'supervisor';

const canAdd = isAdmin || isSupervisor;
const canEdit = isAdmin || isSupervisor;
const canDelete = isAdmin;

    const [searchTerm, setSearchTerm]= useState(''); // Variable estado que refleja el cambio en el cuadro de busqueda
    const [isAdding,setIsAdding]=useState(false); // Variable bandera o conmutador que maneja el estado de adicion de una tabla
    const [indexIsEditing,setIndexIsEditing]=useState([]); // Variable arrays que contiene los indices de una tabla que estan en modo edicion
    const [editingBranches,setEditingBranches]=useState({}); // Variable objeto que contiene sucursals, donde la clave es el indice y el valor un objeto sucursal que esta en modo edicion 
    const [branches,setBranches]=useState([]); // Variable array que contiene sucursals, obtenidos desde el backend
    const [filteredBranches,setFilteredBranches]=useState([]); // Variable array que contiene sucursals filtrados, que en su campo nombre incluye lo que tiene la variable searchTerm
    const [newBranches, setNewBranches] = useState([]); // Variable array que contiene los nuevos registros de una tabla para adicionar a sucursals 
    const [selectAll, setSelectAll] = useState(false); // Variable bandera o conmutador para controlar el checkbox de la cabecera
    const searchInputRef = useRef(null); // Referencia al campo de búsqueda
    const nameCityRef = useRef(null); // Referencia para el campo nit del primer registro

// Estados para la paginación
  const [currentPage, setCurrentPage] = useState(1); // Página actual
  const [rowsPerPage] = useState(20); // Número de filas por página (puedes ajustarlo)

  // Calcular los datos visibles
  const totalRows = isAdding ? newBranches.length : filteredBranches.length;
  const totalPages = Math.ceil(totalRows / rowsPerPage); // Total de páginas
  const startIndex = (currentPage - 1) * rowsPerPage; // Índice de inicio
  const endIndex = startIndex + rowsPerPage; // Índice de fin
  const currentRows = isAdding ? newBranches.slice(startIndex,endIndex): filteredBranches.slice(startIndex, endIndex);

  // Manejadores de navegación
  const handlePrevPage = () => setCurrentPage((prev) => Math.max(prev - 1, 1));
  const handleNextPage = () => setCurrentPage((prev) => Math.min(prev + 1, totalPages));
  const handleFirstPage = () => setCurrentPage(1);
  const handleLastPage = () => setCurrentPage(totalPages);


/*Manejador de la vista de reportes*/
const handleViewPdf = () => {
  const newWindow = window.open();
  newWindow.document.write('<html><head><title>REPORTE DE SUCURSALES</title></head><body>');
  newWindow.document.write('<div id="pdf-root"></div></body></html>');
  newWindow.document.close();

  const pdfRoot = newWindow.document.getElementById('pdf-root');
  if (pdfRoot) {
    const pdfApp = (
      <PDFViewer style={{ width: '100%', height: '100vh' }}>
        <BranchReport data={filteredBranches} />
      </PDFViewer>
    );
    ReactDOM.createRoot(pdfRoot).render(pdfApp);
  }
};
  //
  // Colocar foco en el campo nnombre cuando se activa el modo isAdding
  useEffect(() => {
    if (isAdding && nameCityRef.current) {
      nameCityRef.current.focus(); // Colocar el foco en el campo nit
    }
  }, [isAdding]);

  //
  // Maneja el evento de los accesos directos 
  useEffect(() => {
  const handleKeyDown = (event) => {
    // Combinaciones con Shift
    if (event.shiftKey) {
      switch (event.code) {
        case "KeyM": // Shift + M
          event.preventDefault(); // Prevenir comportamiento por defecto
          handleShowAllBranches();
          break;
        case "KeyA": // Shift + A
          event.preventDefault();
          if (isAdding) {
            handleAddRow(); // Ejecutar cuando está en modo adición
          } else {
            handleAddNewBranch(); // Ejecutar en otros casos
          }
        break;
        case "KeyV": // Shift + V
          event.preventDefault();
          handleViewPdf();
          break;
        // case "KeyF": // Shift + F
        //   event.preventDefault();
        //   handleAddRow();
        //   break;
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
},[branches, newBranches]); // Dependencia para que el efecto escuche cambios en `isAdding`


//
// Función para obtener los categoryos desde el backend



const fetchBranches = () => {
  fetch('http://localhost:5000/api/getBranches', {
    headers: {
      "Authorization": `Bearer ${token}`, // 👈 aquí va el token
      "Content-Type": "application/json"
    }
  })
    .then(response => {
      if (!response.ok) {
        console.error("El servidor respondió, pero hubo un error en la solicitud. Verifica la respuesta o el estado del servidor...");
        return;
      }
      return response.json();
    })
    .then(branches => {
      setBranches(branches);
      setFilteredBranches(branches); // Actualizamos ambos estados con los categoryos obtenidos
    })
    .catch(error => {
      console.error("No se pudo establecer conexión con el servidor. Verifica la URL o el estado de la red. Detalle del error:", error);
    });
};
//
// Efecto que se ejecuta después del primer renderizado para cargar los categoryos iniciales
useEffect(() => {
  fetchBranches();
}, [token]);
//
// Manejador que elimina un registro de la tabla 




const handleDelete = async (brancheId, name) => {
    // Confirmar si el usuario desea eliminar el registro
    const confirmDelete = window.confirm(
        `¿Estás seguro de que deseas eliminar al sucursal: ${name}?`
    );

    if (!confirmDelete) {
        alert('Eliminación cancelada.');
        return; // Salir si el usuario cancela
    }
    try {
        console.log('Id de sucursal:', brancheId);
        const response = await fetch(`http://localhost:5000/api/deleteBranches/${brancheId}`, {
          method: 'DELETE',
          headers: {
            "Authorization": `Bearer ${token}`, // 👈 aquí va el token
            'Content-Type': 'application/json',
          },
        });

        if (!response.ok) {
          throw new Error('Error al eliminar la sucursal');
        }

          const result = await response.json();
          console.log('sucursal eliminado:', result.message);

          // Aquí puedes actualizar el estado o volver a cargar la lista de sucursals
          // Por ejemplo, si usas useState para almacenar los sucursals:
          setBranches((prevBranches) => prevBranches.filter((branche) => branche.id !== brancheId));
          // Elimina el sucursal de la lista en el estado local

      } catch (error) {
        console.error('Error al realizar la solicitud:', error);
    }
};

//
//Maneja la actualizacion de los registros en edicion
const handleSave = async (index) => {
  try {
    const brancheToUpdate = { ...editingBranches[index] }; // Obtenemos el categoryo en edición
    // Buscar el categoryo original en la lista `categorys` usando el ID
    const originalBranch = branches.find(branche => branche.id === brancheToUpdate.id);
    const hasChanges = Object.keys(originalBranch).some((key) => {
      const originalValue = originalBranch[key];
      const updatedValue = brancheToUpdate[key];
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
    const categoryWithDuplicates = CheckDuplicateFieldUpdateBranch(brancheToUpdate);
    if (!categoryWithDuplicates) {
      return;
    }
    // Manejar descripción y categoría
    if (brancheToUpdate.descripcion === "") {
      brancheToUpdate.descripcion = null;
    }
    brancheToUpdate.sucursal = brancheToUpdate.sucursalId;
    delete brancheToUpdate.sucursalId;
    // Confirmar cambios
    const confirmEdit = window.confirm(
      `¿Deseas confirmar los cambios realizados al registro N°: ${startIndex + index + 1}?`
    );
    if (!confirmEdit) {
      return handleCancel(index);
    }
    // Realizar la actualización
    const response = await fetch(`http://localhost:5000/api/updateBranches`, {
      method: 'PUT',
      headers: { 
        "Authorization": `Bearer ${token}`, // 👈 aquí va el token
        'Content-Type': 'application/json' 
      },
      body: JSON.stringify({ updatedBranches: [brancheToUpdate] }),
    });
    if (response.ok) {
      alert("Los cambios realizados en la sucursal se guardaron correctamente.");
      // Recargar los categoryos desde el backend
      await fetchBranches();
      // Eliminar el categoryo de la lista de edición
      const updatedEditingBranches = { ...editingBranches };
      delete updatedEditingBranches[index];
      setEditingBranches(updatedEditingBranches);
      // Eliminar el índice de la lista de registros editables
      setIndexIsEditing(indexIsEditing.filter((i) => i !== index));
    } else {
      alert('No se pudo actualizar el sucursals');
      console.error('Error al actualizar el sucursals');
    }
  } catch (error) {
    console.error('Error al realizar la solicitud:', error);
  }
};

//Manejador que guarda todos las nuevas sucursals seleccionadas de la tabla 
const handleSaveAll = async () => {
    try {
    // Define un array (selectedcategories) que contiene los branches seleccionados y no guardados, 
        const selectedBranches = newBranches
            .map((branche, index) => ({ ...branche, originalIndex: index }))// Incluye el índice que corresponde al array de estado newBranches
            .filter((branche) => branche.isSelected && !branche.isSaved);
    if (selectedBranches.length === 0) {
        alert("No hay registros seleccionados para guardar.");
        return;
    }
    const branchesWithDuplicates=CheckDuplicateFieldsAddingBranches(selectedBranches);
    if (!branchesWithDuplicates) {
        return;
    }

    const branchesToAdd = selectedBranches.map(branche => ({
      nombre_ciudad: branche.nombre_ciudad,
      nombre_sucursal: branche.nombre_sucursal,
    }));

    // Enviar los registros al servidor
    const response = await fetch('http://localhost:5000/api/addBranches', {
      method: 'POST',
      headers: { 
        "Authorization": `Bearer ${token}`, // 👈 aquí va el token
        'Content-Type': 'application/json'
       },
      body: JSON.stringify({ newBranches: branchesToAdd }),
    });

    if (response.ok) {
        alert(
            `${branchesToAdd.length} ${
                branchesToAdd.length > 1
                    ? "ingresos han sido registrados con éxito."
                    : "ingreso ha sido registrado con éxito."
            }`
        );

        // Sincroniza los estados
        synchronizeStatesAdd(selectedBranches);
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
    console.log(value); 
    if (field === 'nombre_ciudad') {
        stateVariable[index][field] = value.toUpperCase().replace(/[^A-ZÑñ0-9\s.,'()"]/g, '').slice(0,50);
    } else if (field === 'nombre_sucursal') {
        stateVariable[index][field] = value.toUpperCase().replace(/[^A-ZÑñ0-9\s.,'()"]/g, '');
    } 
    setStateVariable(stateVariable);
};

/* End Common */

  /* Start show branches*/
  // Maneja el array de estado de sucursales, mostrando todos las sucursales
  const handleShowAllBranches = ()=>{
      setIsAdding(false); // Salir del modo de adición
      setIndexIsEditing([]); // Limpiar el estado de edición
      setSearchTerm(''); // Restablecer todos los categoryos en el filtro
      setFilteredBranches([...branches]);
      setCurrentPage(1); // Reiniciar a la primera página
      fetchBranches(); // Vuelve a cargar los categoryos desde el backend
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
  const result=branches.filter(branche=>branche.nombre_ciudad.toUpperCase().includes(searchTerm.toUpperCase()));
  setFilteredBranches(result);
  },[searchTerm, branches])
  /* End show branches */


/* Start edition branches*/ 
// Funcion que verifica si existen datos duplicados en el el nit y el nombre al actualizar los campos del categoryos
const CheckDuplicateFieldUpdateBranch=(brancheToUpdate)=>{ 
        const duplicateMessages = [];
       
        // Verificar duplicados de nombre de sucursal
        const isDuplicateNameBranch = branches.some(
            (b) => b.nombre_sucursal === brancheToUpdate.nombre_sucursal && b.id !== brancheToUpdate.id // En la comparacion del nombre excluyo el registro actual
        );
        if (isDuplicateNameBranch) {
            duplicateMessages.push(`El nombre de la sucursal "${brancheToUpdate.nombre_sucursal}" ya existe.`);
        }
        
        // Si hay errores, mostrar todos en una alerta y salir de la función
        if (duplicateMessages.length > 0) {
            alert(duplicateMessages.join("\n"));
            return;
        }
        return brancheToUpdate;
}

  //
  // Adicionamos el indice del registro que entro es estado de edicion 
  const handleEdit = (index, branche) => {
  if (!indexIsEditing.includes(index)) {
    setIndexIsEditing([...indexIsEditing, index]);
    //  Adicionamos al objeto editingcategories una propiedad con clave igual al indice del registro actual
    //  como valor el objeto que representa al registro 
    setEditingBranches({
      ...editingBranches,
      [index]: { ...branche, id: branche.id }  // Aseguramos que el id esté en el objeto ?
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
  setEditingBranches((prevEditingBranches) => {
    // Crear una copia del estado actual
    const updatedBranches = { ...prevEditingBranches };
    // Obtener la sucursal correspondiente al índice
    const currentBranch = updatedBranches[index] || {};
    // Actualizar el campo que cambió
    const updatedBranch = {
      ...currentBranch,
      [field]: value,
    };
    // Validar si los campos obligatorios están llenos
    const isNameCityFilled = Boolean(updatedBranch.nombre_ciudad);
    const isNameBranchFilled = Boolean(updatedBranch.nombre_sucursal);
    // Determinar si todos los campos requeridos están llenos y válidos
    const allFieldsFilled =isNameCityFilled && isNameBranchFilled;
    // Actualizar el estado del botón "Guardar"
    updatedBranch.saveButtonEnabled = allFieldsFilled;
    // Actualizar la sucursal en el estado
    updatedBranches[index] = updatedBranch;
    // Llamar a validateField para procesar y limpiar los datos
    validateField(index, field, value, updatedBranches, setEditingBranches);
    return updatedBranches;
  });
};
/* End edition branches */

/* Start add branches*/
// Funcion que verifica si existen datos duplicados en el codigo y el nombre al adicionar nuevos categoryos, y si el nombre de sucursal es valido
const CheckDuplicateFieldsAddingBranches=(selectedBranches)=>{
        const duplicateMessages = [];
        const branchesWithDuplicates = selectedBranches.map((branche,index2) => {

            const index=++branche.originalIndex;
          
            //Verificar si existe el nombre de sucursal en los registros actuales
            const nameBrancheDuplicate = branches.find(
                (existingBranche) =>
                    existingBranche.nombre_sucursal.toLowerCase() === branche.nombre_sucursal.toLowerCase()
            );
                     
          // Verificar nombres de sucursal duplico entre las nuevas sucursales
            const nameBrancheDuplicateInNew = selectedBranches.find(
                (newBranche, newIndex) =>
                    newIndex !== index2 && newBranche.nombre_sucursal && newBranche.nombre_sucursal.toLowerCase() === branche.nombre_sucursal.toLowerCase()
            );                
            //Adiciona un mensaje a un array, con referencia especifica del campo con nombre duplicado 
            //Adiciona un mensaje a un array, con referencia especifica del campo con nombre duplicado 
            if (nameBrancheDuplicate) {
                duplicateMessages.push(
                    `Registro ${index}: Nombre duplicado (${branche.nombre_sucursal}).`
                );
            }
            // Adicionar mensaje si hay nombre duplicado entre las nuevas sucursals
            if (nameBrancheDuplicateInNew) {
                duplicateMessages.push(
                    `Registro ${index}: Nombre duplicado (${branche.nombre_sucursal}) en los nuevos registros.`
                );
            }        
            return {
                ...branche,
                hasDuplicate: nameBrancheDuplicate && nameBrancheDuplicateInNew, // Marca como duplicado

            };
        });
        if (duplicateMessages.length > 0) {
            alert(`Se encontraron duplicados:\n` + duplicateMessages.join("\n"));
            return;
        }
        return branchesWithDuplicates;
    }

//
// Manejador de la adicion de filas al registrar nuevas branches
  const handleAddRow = () => {
    setNewBranches([...newBranches, { nombre_ciudad: '', nombre_sucursal: '', checkboxEnabled: false    }]);
  };


// Maneja la eliminacion de todas las filas
// const handleClearAll = () => {
//   // Verificar si algún registro tiene datos en cualquier campo
//   const hasData = newBranches.some(branch =>
//     Object.values(branch).some(value => value !== '' && value !== null && value!=false)
//   );
//   if (hasData) {
//     // Preguntar si desea limpiar los registros si hay datos
//     const confirmClear = window.confirm("Existen datos en los registros. ¿Deseas limpiarlos?");
//     if (confirmClear) {
//       setNewBranches([
//         {
//           nombre_ciudad: '',
//           nombre_sucursal: '',
//         }
//       ]);
//       // alert("Todos los registros han sido limpiados.");
//     }
//   } else {
//     // Limpiar directamente si no hay datos
//     setNewBranches([
//       {
//           nombre_ciudad: '',
//           nombre_sucursal: '',
//       }
//     ]);
//   }
// };  
  
// Maneja la eliminacion de todas las filas
const handleClearAll = () => {
  // Verificar si algún registro tiene datos en cualquier campo
  const hasData = newBranches.some(branch =>
    Object.values(branch).some(value => value !== '' && value !== null && value!==false)
  );
  if (hasData) {
    // Preguntar si desea limpiar los registros si hay datos
    const confirmClear = window.confirm("Existen datos en los registros. ¿Deseas limpiarlos?");
    if (confirmClear) {
      // Crear 10 registros vacíos
      const emptyBranches = Array(10).fill().map(() => ({
          nombre_ciudad: '',
          nombre_sucursal: '',
      }));

      setNewBranches(emptyBranches);
      // Redirigir a la página 1
      setCurrentPage(1);
    }
  } else {
      const emptyBranches = Array(10).fill().map(() => ({
          nombre_ciudad: '',
          nombre_sucursal: '',
      }));
      setNewBranches(emptyBranches);
      // Redirigir a la página 1
      setCurrentPage(1);
  }
};
  //
  //Verificar si "Seleccionar todo" debe estar deshabilitado
  useEffect(() => {
  const hasEnabledCheckboxes = newBranches.some((branche) => branche.checkboxEnabled);

  // Si no hay checkboxes habilitados, desactivar y deseleccionar "Seleccionar todo"
  if (!hasEnabledCheckboxes) {
    setSelectAll(false);
  }
}, [newBranches]);

  //
  // Maneja el cambio en el checkbox de la cabecera para seleccionar o deseleccionar todos
  const handleSelectAllChange = () => {
    setSelectAll((prevSelectAll) => {
      const newSelectAllState = !prevSelectAll;
      setNewBranches((prevBranches) =>
        prevBranches.map((branche) => ({
          ...branche,
          isSelected: branche.checkboxEnabled ? newSelectAllState : branche.isSelected

        }))
      );
      return newSelectAllState;
    });
  };

//
// Maneja el cambio del control checkBox, si se selecciona la branche identificada  por su index se adiciona la propiedad isSelected con valor true
const handleCheckboxChange = (index) => {
  setNewBranches(prevBranches =>
    prevBranches.map((branche, i) =>
      i === index
        ? { ...branche, isSelected: !branche.isSelected }// Cuando no existe la propiedad su valor se considera falsy, al negar se convierte en true
        : branche
    )
  );
}
//
// Syncroniza el estado de los categoryos nuevos
const synchronizeStatesAdd = (selectedBranches) => {
    // Actualiza el estado de las nuevas sucursals (newBranches)
    setNewBranches((prevBranches) =>
        prevBranches.map((branche) =>
            selectedBranches.some(
                (unsaved) => unsaved.nombre_ciudad === branche.nombre_ciudad
            )
                ? { ...branche, isSaved: true, hasDuplicate: false }
                : branche
        )
    );

    // Agrega los sucursals guardados al estado principal (branches)
    setBranches((prevBranches) => [
        ...prevBranches,
        ...selectedBranches.map((branche) => ({
            ...branche,
            isSelected: false,
            isSaved: true,
        })),
    ]);

    setSelectAll(false);
};

//
// Maneja el array de estado (newcategories) adicionando un nuevo objeto branche
// const handleAddNewBranch = ()=>{
//     setIsAdding(true);
//     setSearchTerm('');
//     setFilteredBranches([]);
//     setNewBranches([{ nombre_ciudad: '', nombre_sucursal: '',checkboxEnabled: false  }]);
// };
// Maneja el array de estado (newCategory) adicionando 10 nuevos objetos category
const handleAddNewBranch = ()=>{
    setIsAdding(true);
    setSearchTerm('');
    setFilteredBranches([]);
    // Generar un array de 10 objetos con los valores predeterminados
         const newRows = Array(10).fill().map(() => ({
          nombre_ciudad: '',
          nombre_sucursal: '',
      }));

      setNewBranches(newRows);  // Establece el estado con las 10 nuevas filas
      // Redirigir a la página 1
      setCurrentPage(1);
    // setNewSuppliers([{ id: '', nit:'', nombre: '', contacto:'', tel_cel:'', direccion: '', e_mail: '', checkboxEnabled: false }]);
};
//
//Maneja los cambios en los campos de la tabla al momento de adicionar categoryos
const handleInputChange = (index, field, e) => {
  const value = e.target.value;
  setNewBranches((prevNewBranches) => {
    // Crear una copia del estado anterior y actualizar solo el categoryo correspondiente
    const updatedBranches = prevNewBranches.map((branche, index2) => {
      if (index2 === index) {
        // Actualizar el campo que cambió
        const updatedBranch = {
          ...branche,
          [field]: value,
        };
        // Verificar si todos los campos obligatorios están llenos
        const isNombreCiudadFilled = Boolean(updatedBranch.nombre_ciudad);
        const isNombreSucursalFilled = Boolean(updatedBranch.nombre_sucursal);
        // Determinar si todos los campos requeridos están llenos y válidos
        const allFieldsFilled = isNombreCiudadFilled && isNombreSucursalFilled 
        return {
          ...updatedBranch,
          checkboxEnabled: allFieldsFilled, // Asignar true o false explícitamente
          isSelected: allFieldsFilled ? branche.isSelected : false

        };
      }
      return branche;
    });
     // Llamar a validateField para procesar y limpiar los datos
     validateField(index, field, value, updatedBranches, setNewBranches);
    return updatedBranches;
  });
};
/* End add categorys */

 return (
  <div className={styles.sectionPanel} >
      <h2 className='title'>{isAdding ? 'ADICIONAR  SUCURSAL' : 'LISTA DE SUCURSAL'}</h2>
      <div>
          <div className='navigation'> 
            <div className='sectionNavigation1'> 
              <button title={"Acceso directo: Shift + M"} onClick={handleShowAllBranches} >MOSTRAR SUCURSAL</button>
            {canAdd && (
              <button
                      title={"Acceso directo: Shift + A"}
                      onClick={handleAddNewBranch}
                      disabled={isAdding} // Deshabilita el botón si está en modo adición
                      style={{
                        display: isAdding ? "none" : "inline-block", // Oculta el botón si está en modo adición
                        cursor: isAdding ? "not-allowed" : "pointer", // Cambia el cursor al estado adecuado
                      }}
                    >
              ADICIONAR NUEVA SUCURSAL</button>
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
                      placeholder="Buscar sucursal..."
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
            <th id={styles.BNum}>#</th>
            <th id={styles.BNombreCiudad}>NOMBRE DE CIUDAD</th>
            <th id={styles.BNombreSucursal}>NOMBRE DE SUCURSAL</th>
             {isAdding?
                    <th id={styles.BCheck}>
                        <input
                            type="checkbox"
                            className="smallCheckbox"
                            checked={selectAll} //Controla el estado de la cabecera
                            onChange={handleSelectAllChange} //Cambia el estado de todos los checkboxes
                            disabled={!newBranches.some((branche) => branche.checkboxEnabled)} // Deshabilitar si no hay checkboxes habilitados
                        />
                    </th>
                    :<th id={styles.BAction}>ACCIONES</th>
              }
          </tr>
        </thead>
        <tbody>
          {isAdding
            // ? newBranches.map((newBranch, index) => (
            ? currentRows.map((newBranch, index) => (
                <tr 
                  key={index}
                >
                  <td>{startIndex + index + 1}</td>
                  <td className={styles.tdInput}>
                    <input 
                        type="text"
                        value={newBranch.nombre_ciudad}
                        onChange={(e)=>handleInputChange(startIndex + index, "nombre_ciudad", e)}
                        disabled={newBranch.isSaved} // Deshabilita si el registro ya está guardado
                        ref={index === 0 ? nameCityRef : null} // Asignar referencia al primer registro
                        className={styles.input}
                        placeholder="*"
                    />
                  </td>
                  <td>
                    <input 
                        type="text"
                        value={newBranch.nombre_sucursal}
                        onChange={(e)=>handleInputChange(startIndex + index, "nombre_sucursal", e)}
                        disabled={newBranch.isSaved} // Deshabilita si el registro ya está guardado
                        placeholder="*"
                    />
                  </td>
                  <td>
                      <input
                        type="checkbox"
                        className="smallCheckbox"
                        checked={newBranch.isSelected}
                        onChange={(e)=>handleCheckboxChange(startIndex + index)}
                        disabled={!newBranch.checkboxEnabled || newBranch.isSaved} // Deshabilita si el registro ya está guardado
                      />
                  </td>
                </tr>
              ))
            : currentRows
            .sort((a, b) => a.nombre_sucursal.localeCompare(b.nombre_sucursal)) 
            .map((branche, index) => (
               <tr
                  key={index}
                  onDoubleClick={() => handleEdit(index, branche)} // Activar modo de edición al hacer doble clic
               >
                <td>{startIndex + index + 1}</td>
                <td>
                  {indexIsEditing.includes(index)?(
                  <input
                      type="text" 
                      value={editingBranches[index]?.nombre_ciudad || ''}
                      onChange={(e)=>handleEditChange(index, "nombre_ciudad", e)}
                      onKeyDown={(e) => handleKeyDown(e, index)} // Usa la función
                  />
                  ) : (
                    branche.nombre_ciudad
                  )}
                </td>
                <td>
                  {indexIsEditing.includes(index)?(
                  <input
                      type="text" 
                      value={editingBranches[index]?.nombre_sucursal || ''}
                      onChange={(e)=>handleEditChange(index, "nombre_sucursal", e)}
                      onKeyDown={(e) => handleKeyDown(e, index)} // Usa la función
                  />
                  ) : (
                    branche.nombre_sucursal
                  )}
                </td>
                <td className={styles.BTDEdicion}>
                  {indexIsEditing.includes(index) ? (
                    <>
                      <button 
                        onClick={() => handleSave(index)}
                        disabled={!editingBranches[index]?.saveButtonEnabled}
                      > Guardar
                      </button>
                      <button onClick={() => setIndexIsEditing(indexIsEditing.filter((i) => i !== index))}>Cancelar</button>
                    </>
                  ) : (
                    <>
                    {canEdit && (
                      <button id={styles.BEditar}  onClick={() => handleEdit(index, branche)}>Editar</button>
                    )}
                    {canDelete && (  
                      <button id={styles.BEliminar} onClick={() => handleDelete(branche.id, branche.nombre_ciudad)}>Eliminar</button>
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
                        disabled={!newBranches.some(branch => branch.isSelected && !branch.isSaved)} 
                      >GUARDAR TODO</button>
                    </div>
                  {/* Secciones de paginación  */}
                    <div className='sectionPagination' style={{ visibility: indexIsEditing.length === 0 ? "visible" : "hidden" }}>
                      <button title='Inicio' onClick={handleFirstPage} disabled={currentPage === 1}>
                        Primera
                      </button>
                      <button title='Re Pag' onClick={handlePrevPage} disabled={currentPage === 1}>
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
                          TOTAL DE REGISTROS: <span className='total'>{filteredBranches.length}</span>
                        </span>
                      ) : (
                        <span>
                          {/* REGISTROS GUARDADOS: <span className='total'>{newProducts.length}</span> */}
                          <span>
                          REGISTROS GUARDADOS: <span className='total'>{newBranches.filter(branch =>branch.isSaved).length}</span>
                        </span>
                        </span>
                      )}
                    </div>
          </div>
   </div>
 );
};
export default ListBranchesTable; 