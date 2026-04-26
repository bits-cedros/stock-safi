
import { usePageTitle } from "../../hooks/usePageTitle";

import { useEffect, useState, useRef } from "react";
import '../../styles/resets.css';
import styles from './ListSuppliersTable.module.css';
import '../../styles/global.css';


import SupplierReport from './SupplierReport';
import { PDFViewer } from '@react-pdf/renderer';
import ReactDOM from 'react-dom/client';


import { useAuth } from "../../context/AuthContext";


function ListSuppliersTable(){

usePageTitle("Proveedores");

const {user, token } = useAuth();


const isAdmin = user?.role === 'admin';
const isSupervisor = user?.role === 'supervisor';

const canAdd = isAdmin || isSupervisor;
const canEdit = isAdmin || isSupervisor;
const canDelete = isAdmin;

    const [searchTerm, setSearchTerm]= useState(''); // Variable estado que refleja el cambio en el cuadro de busqueda
    const [isAdding,setIsAdding]=useState(false); // Variable bandera o conmutador que maneja el estado de adicion de una tabla
    const [indexIsEditing,setIndexIsEditing]=useState([]); // Variable arrays que contiene los indices de una tabla que estan en modo edicion
    const [editingSuppliers,setEditingSuppliers]=useState({}); // Variable objeto que contiene proovedores, donde la clave es el indice y el valor un objeto proveedor que esta en modo edicion 
    const [suppliers,setSuppliers]=useState([]); // Variable array que contiene prooveedores, obtenidos desde el backend
    const [filteredSuppliers,setFilteredSuppliers]=useState([]); // Variable array que contiene proveedores filtrados, que en su campo nombre incluye lo que tiene la variable searchTerm
    const [newSuppliers, setNewSuppliers] = useState([]); // Variable array que contiene los nuevos registros de una tabla para adicionar a proveedores 
    const [selectAll, setSelectAll] = useState(false); // Variable bandera o conmutador para controlar el checkbox de la cabecera
    const searchInputRef = useRef(null); // Referencia al campo de búsqueda
    const nitInputRef = useRef(null); // Referencia para el campo nit del primer registro


// Estados para la paginación
  const [currentPage, setCurrentPage] = useState(1); // Página actual
  const [rowsPerPage] = useState(20); // Número de filas por página (puedes ajustarlo)

  // Calcular los datos visibles
  const totalRows = isAdding ? newSuppliers.length : filteredSuppliers.length;
  const totalPages = Math.ceil(totalRows / rowsPerPage); // Total de páginas
  const startIndex = (currentPage - 1) * rowsPerPage; // Índice de inicio
  const endIndex = startIndex + rowsPerPage; // Índice de fin
  const currentRows = isAdding ? newSuppliers.slice(startIndex,endIndex):filteredSuppliers.slice(startIndex, endIndex);

  // Manejadores de navegación
  const handlePrevPage = () => setCurrentPage((prev) => Math.max(prev - 1, 1));
  const handleNextPage = () => setCurrentPage((prev) => Math.min(prev + 1, totalPages));
  const handleFirstPage = () => setCurrentPage(1);
  const handleLastPage = () => setCurrentPage(totalPages);

/*Manejador de la vista de reportes*/
const handleViewPdf = () => {
  const newWindow = window.open();
  newWindow.document.write('<html><head><title>REPORTE DE PROVEEDORES</title></head><body>');
  newWindow.document.write('<div id="pdf-root"></div></body></html>');
  newWindow.document.close();

  const pdfRoot = newWindow.document.getElementById('pdf-root');
  if (pdfRoot) {
    const pdfApp = (
      <PDFViewer style={{ width: '100%', height: '100vh' }}>
        <SupplierReport data={filteredSuppliers} />
      </PDFViewer>
    );
    ReactDOM.createRoot(pdfRoot).render(pdfApp);
  }
};
   //
   // Colocar foco en el campo nit cuando se activa el modo isAdding
  useEffect(() => {
    if (isAdding && nitInputRef.current) {
      nitInputRef.current.focus(); // Colocar el foco en el campo nit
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
          handleShowAllSuppliers();
          break;
        case "KeyA": // Shift + A
          event.preventDefault();
          if (isAdding) {
            handleAddRow(); // Ejecutar cuando está en modo adición
          } else {
            handleAddNewSupplier(); // Ejecutar en otros casos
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
        // default:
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
},[suppliers,newSuppliers]); // Dependencia para que el efecto escuche cambios en `isAdding`

//
// Función para obtener los productos desde el backend




const fetchSuppliers = () => {
  fetch('http://localhost:5000/api/getSuppliers', {
    headers: {
      "Authorization": `Bearer ${token}`, // 👈 aquí va el token
      "Content-Type": "application/json"
    }
  })
    .then(response => {
      if (!response.ok) {
        console.error("El servidor respondió, pero hubo un error en la solicitud. Verifica la respuesta o el estado del servidor.");
        return;
      }
      return response.json();
    })
    .then(suppliers => {
      setSuppliers(suppliers);
      setFilteredSuppliers(suppliers); // Actualizamos ambos estados con los productos obtenidos
    })
    .catch(error => {
      console.error("No se pudo establecer conexión con el servidor. Verifica la URL o el estado de la red. Detalle del error:", error);
    });
};
//
// Efecto que se ejecuta después del primer renderizado para cargar los productos iniciales
useEffect(() => {
  fetchSuppliers();
}, []);


//Manejador que elimina un registro de la tabla
const handleDelete= async (supplierId, nit)=>{
    // Confirmar si el usuario desea eliminar el registro
    const confirmDelete = window.confirm(
        `¿Estás seguro de que deseas eliminar al proveedor con NIT: ${nit}?`
    );

    if (!confirmDelete) {
        alert('Eliminación cancelada.');
        return; // Salir si el usuario cancela
    }
    try {
        const response=await fetch(`http://localhost:5000/api/deleteSuppliers/${supplierId}`,{
            method: 'DELETE',
            headers:{
              "Authorization": `Bearer ${token}`, // 👈 aquí va el token
              'Content-Type':'application/json',
            },
        });
        if (!response.ok){
            throw new Error('Error al eliminar el proovedor');
        }
        setSuppliers(prevSuppliers=>prevSuppliers.filter(supplier=>supplier.id!==supplierId));
    } catch (error) {
        console.log('Error al realizar la solicitud: ', error);    
    }
};

//
//Maneja la actualizacion de los registros en edicion
const handleSave = async (index) => {
  try {
    const supplierToUpdate = { ...editingSuppliers[index] }; // Obtenemos el suppliero en edición
    // Buscar el supplier original en la lista `suppliers` usando el ID
    const originalSupplier = suppliers.find(supplier => supplier.id === supplierToUpdate.id);
    const hasChanges = Object.keys(originalSupplier).some((key) => {
      const originalValue = originalSupplier[key];
      const updatedValue = supplierToUpdate[key];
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
    const supplierWithDuplicates = CheckDuplicateFieldUpdateSupplier(supplierToUpdate);
    if (!supplierWithDuplicates) {
      return;
    }
    
    // Confirmar cambios
    const confirmEdit = window.confirm(
      `¿Deseas confirmar los cambios realizados al registro N°: ${startIndex + index + 1}?`
    );
    if (!confirmEdit) {
      return handleCancel(index);
    }
    // Realizar la actualización
    const response = await fetch(`http://localhost:5000/api/updateSuppliers`, {
      method: 'PUT',
      headers: {
        "Authorization": `Bearer ${token}`, // 👈 aquí va el token
         'Content-Type': 'application/json' 
        },
      body: JSON.stringify({ updatedSuppliers: [supplierToUpdate] }),
    });
    if (response.ok) {
      alert("Los cambios realizados al suppliero se guardaron correctamente.");
      // Recargar los supplieros desde el backend
      await fetchSuppliers();
      // Eliminar el suppliero de la lista de edición
      const updatedEditingSuppliers = { ...editingSuppliers };
      delete updatedEditingSuppliers[index];
      setEditingSuppliers(updatedEditingSuppliers);
      // Eliminar el índice de la lista de registros editables
      setIndexIsEditing(indexIsEditing.filter((i) => i !== index));
    } else {
      alert('No se pudo actualizar el proveedor');
      console.error('Error al actualizar el proveedor');
    }
  } catch (error) {
    console.error('Error al realizar la solicitud:', error);
  }
};

//Manejador que guarda todos los nuevos suppliers seleccionados de la tabla 
const handleSaveAll = async () => {
    try {
        // Define un array (selectedSuppliers) que contiene los suppliers seleccionados y no guardados, 
            const selectedSuppliers = newSuppliers
                .map((supplier, index) => ({ ...supplier, originalIndex: index }))// Incluye el índice que corresponde al array de estado newSuppliers
                .filter((supplier) => supplier.isSelected && !supplier.isSaved);
        if (selectedSuppliers.length === 0) {
            alert("No hay registros seleccionados para guardar.");
            return;
        }
        const suppliersWithDuplicates=CheckDuplicateFieldsAddingSuppliers(selectedSuppliers);
        if (!suppliersWithDuplicates) {
            return;
        }
        const suppliersToAdd = selectedSuppliers.map((supplier) => ({
            nit: supplier.nit,
            nombre: supplier.nombre,
            contacto: supplier.contacto,
            tel_cel: supplier.tel_cel,
            direccion: supplier.direccion,
            e_mail: supplier.e_mail,
        }));
        // Asegúrate de que los datos opcionales vacíos sean `null`
        if (suppliersToAdd.contacto === "") {
            suppliersToAdd.contacto = null;
        }
        if (suppliersToAdd.direccion === "") {
            suppliersToAdd.direccion = null;
        }
        if (suppliersToAdd.e_mail === "") {
            suppliersToAdd.e_mail = null;
        }
        // Enviar los registros al servidor
        const response = await fetch("http://localhost:5000/api/addSuppliers", {
            method: "POST",
            headers: {
              "Authorization": `Bearer ${token}`, // 👈 aquí va el token
              "Content-Type": "application/json"
            },
            body: JSON.stringify({ newSuppliers: suppliersToAdd }),
        });

        if (response.ok) {
            alert(
                `${suppliersToAdd.length} ${
                    suppliersToAdd.length > 1
                        ? "ingresos han sido registrados con éxito."
                        : "ingreso ha sido registrado con éxito."
                }`
            );

        // Sincroniza los estados
            synchronizeStatesAdd(selectedSuppliers);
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
    if (field === 'nit') {
        stateVariable[index][field] = value.toUpperCase().replace(/[^0-9]/g, '').slice(0, 12);
    } else if (field === 'nombre') {
        stateVariable[index][field] = value.toUpperCase();
    } else if (field === 'contacto') {
        stateVariable[index][field] = value.toUpperCase().replace(/[^A-ZÑñ\s]/g, '');
    } else if (field === 'tel_cel') {
        stateVariable[index][field] = value.replace(/[^0-9]/g, '');
    } else if (field === 'direccion') {
        stateVariable[index][field] = value.toUpperCase();
    }
    setStateVariable(stateVariable);
};
/* End Common */

/* Start show suppliers */
// Maneja el array de estado de supplier, mostrando todos los suppliers
const handleShowAllSuppliers = ()=>{
    setIsAdding(false);
    setIndexIsEditing([]);
    setSearchTerm('');
    setFilteredSuppliers([...suppliers]);
    setCurrentPage(1); // Reiniciar a la primera página
    fetchSuppliers(); // Vuelve a cargar los productos desde el backend
};

//
// Maneja el cambio en la búsqueda
 const handleSearchChange = (e) => {
    setSearchTerm(e.target.value.toUpperCase()); // Convertir a mayúsculas
    setCurrentPage(1); // Reiniciar a la primera página
};
//
// Con cada caracter ingresado en el input buscar proveedor se actualiza el estado del array filteredSuppliers
useEffect(()=>{ 
const result=suppliers.filter(supplier=>supplier.nombre.toUpperCase().includes(searchTerm.toUpperCase()));
setFilteredSuppliers(result);
},[searchTerm, suppliers])
/* End show suppliers */

/* Start edition suppliers*/
// Funcion que verifica si existen datos duplicados en el el nit y el nombre al actualizar los campos del proveedor
 const CheckDuplicateFieldUpdateSupplier=(suppliersToUpdate)=>{ 
        let isValid= true;
        const duplicateMessages = [];
        //Verificar duplicados de Nit
        const isDuplicateNit = suppliers.some(
            (s) => s.nit === suppliersToUpdate.nit && s.id !== suppliersToUpdate.id // En la comparacion del nit excluyo el registro actual
        );
        if (isDuplicateNit) {
            duplicateMessages.push(`El NIT "${suppliersToUpdate.nit}" ya existe.`);
        }
        // Verificar duplicados de nombre
        const isDuplicateName = suppliers.some(
            (s) => s.nombre === suppliersToUpdate.nombre && s.id !== suppliersToUpdate.id // En la comparacion del nombre excluyo el registro actual
        );
        if (isDuplicateName) {
            duplicateMessages.push(`El nombre "${suppliersToUpdate.nombre}" ya existe.`);
        }
        // Si hay errores, mostrar todos en una alerta y salir de la función
        if (duplicateMessages.length > 0) {
            alert(duplicateMessages.join("\n"));
            return;
        }
        
        // Asegúrate de que los datos opcionales vacíos sean `null`
        if (suppliersToUpdate.contacto === "") {
            suppliersToUpdate.contacto = null;
        }
        if (suppliersToUpdate.direccion === "") {
            suppliersToUpdate.direccion= null;
        }
        if (suppliersToUpdate.e_mail === "") {
            suppliersToUpdate.e_mail = null;
        }
       
        if (!isValid) {
            return isValid;
        }
        return suppliersToUpdate;
} 
//   
// Adicionamos el indice del registro que entro es estado de edicion 
const handleEdit=(index,supplier)=>{
    if(!indexIsEditing.includes(index)){ 
        setIndexIsEditing([...indexIsEditing, index]);
        //  Adicionamos al objeto editingSuppliers una propiedad con clave igual al indice del registro actual
        //  como valor el objeto que representa al registro 
        setEditingSuppliers({
            ...editingSuppliers,
            [index]: { ...supplier, id: supplier.id }  // Aseguramos que el id esté en el objeto ?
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
//Maneja los cambios en los campos de la tabla al momento de editar proveedores
//Maneja los cambios en los campos de la tabla al momento de editar productos
const handleEditChange = (index, field, e) => {
  const value = e.target.value;
  setEditingSuppliers((prevEditingSuppliers) => {
    // Crear una copia del estado actual
    const updatedSuppliers = { ...prevEditingSuppliers };
    // Obtener el producto correspondiente al índice
    const currentSupplier = updatedSuppliers[index] || {};
    // Actualizar el campo que cambió
    const updatedSupplier = {
      ...currentSupplier,
      [field]: value,
    };
    // Validar si los campos obligatorios están llenos
    const isNitFilled = Boolean(updatedSupplier.nit);
    const isNombreFilled = Boolean(updatedSupplier.nombre);
    const isTel_CelFilled = Boolean(updatedSupplier.tel_cel);
    // Validar si los campos obligatorios están llenos
    const allFieldsFilled =
      isNitFilled && isNombreFilled && isTel_CelFilled;
    // Actualizar el estado del botón "Guardar"
    updatedSupplier.saveButtonEnabled = allFieldsFilled;
    // Actualizar el producto en el estado
    updatedSuppliers[index] = updatedSupplier;
    // Llamar a validateField para procesar y limpiar los datos
    validateField(index, field, value, updatedSuppliers, setEditingSuppliers);
    return updatedSuppliers;
  });
};
/* End edition suppliers */


/* Start add suppliers*/
// Funcion que verifica si existen datos duplicados en el codigo y el nombre al adicionar nuevos productos, y si el nombre de categoria es valido
const CheckDuplicateFieldsAddingSuppliers=(selectedSuppliers)=>{
        let isValid= true;
        const duplicateMessages = [];
        const suppliersWithDuplicates = selectedSuppliers.map((supplier,index2) => {

        const index=++supplier.originalIndex;
       
       // Asegúrate de que los datos opcionales vacíos sean `null`
        if (supplier.contacto === "") {
            supplier.contacto = null;
        }
        if (supplier.direccion === "") {
            supplier.direccion = null;
        }
        if (supplier.e_mail === "") {
            supplier.e_mail = null;
        }
        //Verificar si existe el codigo en los productos actuales
        const nitDuplicate = suppliers.find(
            (existingSupplier) => existingSupplier.nit === supplier.nit
        );
        //Verificar si existe el nombre en los productos actuales
        const nameDuplicate = suppliers.find(
            (existingSupplier) =>
                existingSupplier.nombre.toLowerCase() === supplier.nombre.toLowerCase()
        );
       // Verificar codigos duplicados entre los nuevos productos
        const nitDuplicateInNew = selectedSuppliers.find(
            (newSupplier, newIndex) =>
                newIndex !== index2 && newSupplier.nit === supplier.nit
        );
       // Verificar nombres duplicados entre los nuevos productos
        const nameDuplicateInNew = selectedSuppliers.find(
            (newSupplier, newIndex) =>
                newIndex !== index2 && newSupplier.nombre && newSupplier.nombre.toLowerCase() === supplier.nombre.toLowerCase()
        );                
        //Adiciona un mensaje a un array, con referencia especifica del campo con codigo duplicado 
        if (nitDuplicate) {
            duplicateMessages.push(
                `Registro ${index}: Codigo duplicado (${supplier.nit}).`
            );
        }
        //Adiciona un mensaje a un array, con referencia especifica del campo con nombre duplicado 
        if (nameDuplicate) {
            duplicateMessages.push(
                `Registro ${index}: Nombre duplicado (${supplier.nombre}).`
            );
        }
        // Adicionar mensaje si hay código duplicado entre los nuevos productos
        if (nitDuplicateInNew) {
            duplicateMessages.push(
                `Registro ${index}: Código duplicado (${supplier.nit}) en los nuevos registros.`
            );
        }
        // Adicionar mensaje si hay nombre duplicado entre los nuevos productos
        if (nameDuplicateInNew) {
            duplicateMessages.push(
                `Registro ${index}: Nombre duplicado (${supplier.nombre}) en los nuevos registros.`
            );
        }        
        return {
            ...supplier,
            hasDuplicate: nitDuplicate || nameDuplicate, // Marca como duplicado
        };
        });
          if (duplicateMessages.length > 0) {
            alert(`Se encontraron duplicados:\n` + duplicateMessages.join("\n"));
            isValid=false;
            return;
        }
        if (!isValid) {
            return isValid;
        }
        return suppliersWithDuplicates;
    }

// Manejador de la adicion de filas al registrar nuevos suppliers
const handleAddRow=()=>{
 setNewSuppliers([...newSuppliers,{ id:'', nit:'', nombre:'', contacto: '', tel_cel: '', direccion: '', e_mail: '', checkboxEnabled: false }]);
}

// Maneja la eliminacion de todas las filas
const handleClearAll = () => {
  // Verificar si algún registro tiene datos en cualquier campo
  const hasData = newSuppliers.some(product =>
    Object.values(product).some(value => value !== '' && value !== null && value!==false)
  );
  if (hasData) {
    // Preguntar si desea limpiar los registros si hay datos
    const confirmClear = window.confirm("Existen datos en los registros. ¿Deseas limpiarlos?");
    if (confirmClear) {
      // Crear 10 registros vacíos
      const emptySuppliers = Array(10).fill().map(() => ({
          id: '',
          nit: '',
          nombre: '',
          contacto: '',
          tel_cel: '',
          direccion: '',
          e_mail: '',
      }));

      setNewSuppliers(emptySuppliers);
      // Redirigir a la página 1
      setCurrentPage(1);
    }
  } else {
      const emptySuppliers = Array(10).fill().map(() => ({
          id: '',
          nit: '',
          nombre: '',
          contacto: '',
          tel_cel: '',
          direccion: '',
          e_mail: '',
      }));
      setNewSuppliers(emptySuppliers);
      // Redirigir a la página 1
      setCurrentPage(1);
  }
};

 //
  //Verificar si "Seleccionar todo" debe estar deshabilitado
  useEffect(() => {
  const hasEnabledCheckboxes = newSuppliers.some((supplier) => supplier.checkboxEnabled);

  // Si no hay checkboxes habilitados, desactivar y deseleccionar "Seleccionar todo"
  if (!hasEnabledCheckboxes) {
    setSelectAll(false);
  }
}, [newSuppliers]);
//
// Maneja el cambio en el checkbox de la cabecera para seleccionar o deseleccionar todos
  const handleSelectAllChange = () => {
    setSelectAll((prevSelectAll) => {
      const newSelectAllState = !prevSelectAll;
      setNewSuppliers((prevSuppliers) =>
        prevSuppliers.map((supplier) => ({
          ...supplier,
          // isSelected: newSelectAllState,
          isSelected: supplier.checkboxEnabled ? newSelectAllState : supplier.isSelected
        }))
      );
      return newSelectAllState;
    });
  };


// Maneja el cambio del control checkBox, si se selecciona al supplier identificado por su index se adiciona la propiedad isSelected con valor true
const handleCheckboxChange = (index) => {
  setNewSuppliers(prevSuppliers =>
    prevSuppliers.map((supplier, i) =>
      i === index
        ? { ...supplier, isSelected: !supplier.isSelected }// Cuando no existe la propiedad su valor se considera falsy, al negar se convierte en true
        : supplier
    )
  );
}

//
// Syncroniza el estado de los proveedores nuevos
const synchronizeStatesAdd = (selectedSuppliers) => {
    // Actualiza el estado de los nuevos proveedores (newSuppliers)
    setNewSuppliers((prevSupplier) =>
        prevSupplier.map((supplier) =>
            selectedSuppliers.some(
                (unsaved) => unsaved.nit === supplier.nit
            )
                ? { ...supplier, isSaved: true, hasDuplicate: false }
                : supplier
        )
    );

    // Agrega los proveedores guardados al estado principal (suppliers)
    setSuppliers((prevSuppliers) => [
        ...prevSuppliers,
        ...selectedSuppliers.map((supplier) => ({
            ...supplier,
            isSelected: false,
            isSaved: true,
        })),
    ]);

    setSelectAll(false);
};

//
// Maneja el array de estado (newSuppliers) adicionando un nuevo objeto supplier
const handleAddNewSupplier = ()=>{
    setIsAdding(true);
    setSearchTerm('');
    setFilteredSuppliers([]);
    // Generar un array de 10 objetos con los valores predeterminados
         const newRows = Array(10).fill().map(() => ({
          id: '',
          nit: '',
          nombre: '',
          contacto: '',
          tel_cel: '',
          direccion: '',
          e_mail: '',
      }));

      setNewSuppliers(newRows);  // Establece el estado con las 10 nuevas filas
      // Redirigir a la página 1
      setCurrentPage(1);
    // setNewSuppliers([{ id: '', nit:'', nombre: '', contacto:'', tel_cel:'', direccion: '', e_mail: '', checkboxEnabled: false }]);
};

//
//Maneja los cambios en los campos de la tabla al momento de adicionar productos
const handleInputChange = (index, field, e) => {
  const value = e.target.value;
  setNewSuppliers((prevNewSuppliers) => {
    // Crear una copia del estado anterior y actualizar solo el producto correspondiente
    const updatedSuppliers = prevNewSuppliers.map((supplier, index2) => {
      if (index2 === index) {
        // Actualizar el campo que cambió
        const updatedSupplier = {
          ...supplier,
          [field]: value,
        };
        // Verificar si todos los campos obligatorios están llenos
        const isNitFilled = Boolean(updatedSupplier.nit);
        const isNombreFilled = Boolean(updatedSupplier.nombre);
        const isTel_celFilled = Boolean(updatedSupplier.tel_cel);
        // Validar si la categoría existe
        
        // Determinar si todos los campos requeridos están llenos y válidos
        const allFieldsFilled =
          isNitFilled &&
          isNombreFilled &&
          isTel_celFilled
        return {
          ...updatedSupplier,
          checkboxEnabled: allFieldsFilled, // Asignar true o false explícitamente
          isSelected: allFieldsFilled ? supplier.isSelected : false

        };
      }
      return supplier;
    });
     // Llamar a validateField para procesar y limpiar los datos
     validateField(index, field, value, updatedSuppliers, setNewSuppliers);
    return updatedSuppliers;
  });
};
/* End add suppliers */

return (
    <div className={styles.sectionPanel}>
        <h2 className="title">{isAdding ? 'ADICIONAR  PROVEEDORES' : 'LISTA DE PROVEEDORES'}</h2>
        <div>
            <div className='navigation'> 
                <div className='sectionNavigation1'> 
                    <button title={"Acceso directo: Shift + M"}  onClick={handleShowAllSuppliers} >MOSTRAR PROVEEDORES</button>
                    {canAdd && (
                    <button
                      title={"Acceso directo: Shift + A"}
                      onClick={handleAddNewSupplier}
                      disabled={isAdding} // Deshabilita el botón si está en modo adición
                      style={{
                        display: isAdding ? "none" : "inline-block", // Oculta el botón si está en modo adición
                        cursor: isAdding ? "not-allowed" : "pointer", // Cambia el cursor al estado adecuado
                      }}
                    >
                    ADICIONAR NUEVO PROVEEDOR</button>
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
                    <input 
                        value={searchTerm}
                        onChange={handleSearchChange}
                        placeholder="Buscar proveedor..."
                        title="Acceso directo: Shift + B" // Texto de la leyenda
                        ref={searchInputRef} // Asignar la referencia aquí
                    />
                : 
                    <span className="asterisk-note">
                        Los campos marcados con asterisco (*) son obligatorios
                    </span>
                }
                </div>
        </div>
        <table className="table">
            <thead>
                <tr>
                    <th id={styles.SNum}>#</th>
                    <th id={styles.SNit}>NIT</th>
                    <th id={styles.SName}>NOMBRE</th>
                    <th id={styles.SContact}>CONTACTO</th>
                    <th id={styles.SFono}>TELEFONO</th>
                    <th id={styles.SAddress}>DIRECCION</th>
                    <th id={styles.SEmail}>E-MAIL</th>
                    {isAdding?
                    <th id={styles.SCheck}>
                        <input
                            type="checkbox"
                            className="smallCheckbox"
                            checked={selectAll} //Controla el estado de la cabecera
                            onChange={handleSelectAllChange} //Cambia el estado de todos los checkboxes
                            disabled={!newSuppliers.some((supplier) => supplier.checkboxEnabled)} // Deshabilitar si no hay checkboxes habilitados

                        />
                    </th>
                    :<th id={styles.SAction}>ACCIONES</th>
                    }
                </tr>
            </thead>
            <tbody>
                {isAdding 
                  //  ? newSuppliers.map((newSupplier, index)=>(
                   ? currentRows.map((newSupplier, index)=>(
                    <tr 
                        key={index}
                    > 
                        <td>{startIndex + index+1}</td>
                        <td>
                            <input
                                type="text"
                                value={newSupplier.nit||''}
                                onChange={(e)=>handleInputChange(startIndex + index, "nit", e)}
                                disabled={newSupplier.isSaved} // Deshabilita si el registro ya está guardado
                                placeholder="*"
                                ref={index === 0 ? nitInputRef : null} // Asignar referencia al primer registro
                                className={styles.input}
                            />
                        </td>
                        <td>
                            <input
                                type="text"
                                value={newSupplier.nombre||''}
                                onChange={(e)=>handleInputChange(startIndex + index, 'nombre', e)}
                                disabled={newSupplier.isSaved} // Deshabilita si el registro ya está guardado
                                placeholder="*"
                            />
                        </td>
                        <td>
                            <input
                                type="text"
                                value={newSupplier.contacto||''}
                                onChange={(e)=>handleInputChange(startIndex + index, 'contacto', e)}
                                disabled={newSupplier.isSaved} // Deshabilita si el registro ya está guardado
                            />
                        </td>
                        <td>
                            <input
                                type="text"
                                value={newSupplier.tel_cel||''}
                                onChange={(e)=>handleInputChange(startIndex + index, 'tel_cel', e)}
                                disabled={newSupplier.isSaved} // Deshabilita si el registro ya está guardado
                                placeholder="*"
                            />
                        
                        </td>
                        <td>
                            <input
                                type="text"
                                value={newSupplier.direccion||''}
                                onChange={(e)=>handleInputChange(startIndex + index,'direccion', e)}
                                disabled={newSupplier.isSaved} // Deshabilita si el registro ya está guardado
                            />
                        </td>
                        <td>
                            <input
                                type="text"
                                value={newSupplier.e_mail||''}
                                onChange={(e)=>handleInputChange(startIndex + index,'e_mail', e)}
                                disabled={newSupplier.isSaved} // Deshabilita si el registro ya está guardado
                            />
                        </td>
                        <td>
                            <input
                                type="checkbox"
                                className="smallCheckbox"
                                // checked={newSupplier.isSelected}
                                checked={!!newSupplier.isSelected} // convierte undefined/null en false
                                onChange={(e)=>handleCheckboxChange(startIndex + index)}
                                disabled={!newSupplier.checkboxEnabled || newSupplier.isSaved} // Deshabilita si el registro ya está guardado
                            />
                        </td>
                    </tr>
                ))
                :currentRows
                .sort((a, b) => a.nombre.localeCompare(b.nombre)) 
                .map((supplier, index) => (
                    <tr 
                        key={index}
                        onDoubleClick={() => handleEdit(index, supplier)} // Activar modo de edición al hacer doble clic
                    >
                        <td>{startIndex + index + 1}</td>
                        <td>
                            {indexIsEditing.includes(index)?(
                                <input
                                    type="text" 
                                    value={editingSuppliers[index]?.nit || ''}
                                    onChange={(e)=>handleEditChange(index, "nit", e)}
                                    onKeyDown={(e) => handleKeyDown(e, index)} // Usa la función
                                />
                            ):(    
                            supplier.nit
                            )}
                        </td>
                        <td>
                            {indexIsEditing.includes(index)?(
                                <input
                                    type="text"
                                    value={editingSuppliers[index]?.nombre || ''}
                                    onChange={(e)=>handleEditChange(index, "nombre", e)}
                                    onKeyDown={(e) => handleKeyDown(e, index)} // Usa la función
                                />
                            ):(
                            supplier.nombre
                            )}
                        </td>
                        <td>
                            {indexIsEditing.includes(index)?(
                                <input
                                    type="text"
                                    value={editingSuppliers[index]?.contacto || ''}
                                    onChange={(e)=>handleEditChange(index, "contacto", e)}
                                    onKeyDown={(e) => handleKeyDown(e, index)} // Usa la función
                                />     
                            ):(
                            supplier.contacto
                            )}
                        </td>
                        <td>
                            {indexIsEditing.includes(index)?(
                               <input
                                    type="text"
                                    value={editingSuppliers[index]?.tel_cel||''}
                                    onChange={(e)=>handleEditChange(index, "tel_cel", e)}
                                    onKeyDown={(e) => handleKeyDown(e, index)} // Usa la función
                               /> 
                            ):(
                            supplier.tel_cel
                            )}
                        </td>
                        <td>
                            {indexIsEditing.includes(index)?(
                                <input
                                    type="text"
                                    value={editingSuppliers[index]?.direccion||''}
                                    onChange={(e)=>handleEditChange(index, "direccion", e)}
                                    onKeyDown={(e) => handleKeyDown(e, index)} // Usa la función
                                />
                            ):(
                            supplier.direccion
                            )}
                        </td>
                        <td>
                            {indexIsEditing.includes(index)?(
                                <input
                                    type="e_mail"
                                    value={editingSuppliers[index]?.e_mail||''}
                                    onChange={(e)=>handleEditChange(index, "e_mail", e)}
                                    onKeyDown={(e) => handleKeyDown(e, index)} // Usa la función
                                /> 
                            ):( 
                            supplier.e_mail
                        )}
                        </td>
                         <td className={styles.STDEdicion}>
                            {indexIsEditing.includes(index) ? (
                                <>
                                    <button 
                                    onClick={() => handleSave(index)}
                                    disabled={!editingSuppliers[index]?.saveButtonEnabled}
                                    > Guardar
                                    </button>
                                    <button onClick={() => setIndexIsEditing(indexIsEditing.filter((i) => i !== index))}>Cancelar</button>
                                </>
                            ) : (
                                <>
                    {canEdit && (
                                    <button id={styles.SEditar}  onClick={() => handleEdit(index, supplier)}>Editar</button>
                    )}
                    {canDelete && (  
                                    <button id={styles.SEliminar} onClick={() => handleDelete(supplier.id, supplier.nombre)}>Eliminar</button>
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
                        disabled={!newSuppliers.some(supplier => supplier.isSelected && !supplier.isSaved)} 
                      >GUARDAR TODO</button>
                    </div>
                  {/* Secciones de paginación  */}
                    <div className="sectionPagination" style={{ visibility: indexIsEditing.length === 0 ? "visible" : "hidden" }}>
                      <button  title='Inicio' onClick={handleFirstPage} disabled={currentPage === 1}>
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
                          TOTAL DE REGISTROS: <span className='total'>{filteredSuppliers.length}</span>
                        </span>
                      ) : (
                        <span>
                          {/* REGISTROS GUARDADOS: <span className='total'>{newProducts.length}</span> */}
                          <span>
                          REGISTROS GUARDADOS: <span className='total'>{newSuppliers.filter(supplier => supplier.isSaved).length}</span>
                        </span>
                        </span>
                      )}
                    </div>
          </div>
    </div>
)}

export default ListSuppliersTable;