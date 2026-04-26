import { usePageTitle } from "../../hooks/usePageTitle";
import React, { useEffect, useState, useRef } from 'react';
import '../../styles/resets.css';
import styles from './ListCategoriesTable.module.css';
import '../../styles/global.css';
import CategoryReport from './CategoryReport';
import { PDFViewer } from '@react-pdf/renderer';
import ReactDOM from 'react-dom/client';



import { useAuth } from "../../context/AuthContext";

const ListCategoriesTable = () => {

usePageTitle("Categorias");
  
  const { user, token } = useAuth();

    const isAdmin = user?.role === 'admin';
    const isSupervisor = user?.role === 'supervisor';

    const canAdd = isAdmin || isSupervisor;
    const canEdit = isAdmin || isSupervisor;
    const canDelete = isAdmin;

    const [searchTerm, setSearchTerm]= useState(''); // Variable estado que refleja el cambio en el cuadro de busqueda
    const [isAdding,setIsAdding]=useState(false); // Variable bandera o conmutador que maneja el estado de adicion de una tabla
    const [indexIsEditing,setIndexIsEditing]=useState([]); // Variable arrays que contiene los indices de una tabla que estan en modo edicion
    const [editingCategories,setEditingCategories]=useState({}); // Variable objeto que contiene categorias, donde la clave es el indice y el valor un objeto categoria que esta en modo edicion 
    const [categories,setCategories]=useState([]); // Variable array que contiene categorias, obtenidos desde el backend
    const [filteredCategories,setFilteredCategories]=useState([]); // Variable array que contiene categorias filtrados, que en su campo nombre incluye lo que tiene la variable searchTerm
    const [newCategories, setNewCategories] = useState([]); // Variable array que contiene los nuevos registros de una tabla para adicionar a categorias 
    const [selectAll, setSelectAll] = useState(false); // Variable bandera o conmutador para controlar el checkbox de la cabecera
    const searchInputRef = useRef(null); // Referencia al campo de búsqueda
    const nameInputRef = useRef(null); // Referencia para el campo nit del primer registro

// Estados para la paginación
  const [currentPage, setCurrentPage] = useState(1); // Página actual
  const [rowsPerPage] = useState(20); // Número de filas por página (puedes ajustarlo)

  // Calcular los datos visibles
  const totalRows = isAdding ? newCategories.length : filteredCategories.length;
  const totalPages = Math.ceil(totalRows / rowsPerPage); // Total de páginas
  const startIndex = (currentPage - 1) * rowsPerPage; // Índice de inicio
  const endIndex = startIndex + rowsPerPage; // Índice de fin
  const currentRows =isAdding ? newCategories.slice(startIndex,endIndex) : filteredCategories.slice(startIndex, endIndex);

  // Manejadores de navegación
  const handlePrevPage = () => setCurrentPage((prev) => Math.max(prev - 1, 1));
  const handleNextPage = () => setCurrentPage((prev) => Math.min(prev + 1, totalPages));
  const handleFirstPage = () => setCurrentPage(1);
  const handleLastPage = () => setCurrentPage(totalPages);


/*Manejador de la vista de reportes*/
const handleViewPdf = () => {
  const newWindow = window.open();
  newWindow.document.write('<html><head><title>REPORTE DE CATEGORIAS</title></head><body>');
  newWindow.document.write('<div id="pdf-root"></div></body></html>');
  newWindow.document.close();

  const pdfRoot = newWindow.document.getElementById('pdf-root');
  if (pdfRoot) {
    const pdfApp = (
      <PDFViewer style={{ width: '100%', height: '100vh' }}>
        <CategoryReport data={filteredCategories} />
      </PDFViewer>
    );
    ReactDOM.createRoot(pdfRoot).render(pdfApp);
  }
};

  //
  // Colocar foco en el campo nnombre cuando se activa el modo isAdding
  useEffect(() => {
    if (isAdding && nameInputRef.current) {
      nameInputRef.current.focus(); // Colocar el foco en el campo nit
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
          handleShowAllCategories();
          break;
        case "KeyA": // Shift + A
          event.preventDefault();
          if (isAdding) {
            handleAddRow(); // Ejecutar cuando está en modo adición
          } else {
            handleAddNewCategory(); // Ejecutar en otros casos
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
},[categories, newCategories]); // Dependencia para que el efecto escuche cambios en `isAdding`
//
// Función para obtener los categoryos desde el backend


const fetchCategories = () => {
  fetch('http://localhost:5000/api/getCategories', {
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
    .then(categories => {
      setCategories(categories);
      setFilteredCategories(categories); // Actualizamos ambos estados con los categoryos obtenidos
    })
    .catch(error => {
      console.error("No se pudo establecer conexión con el servidor. Verifica la URL o el estado de la red. Detalle del error:", error);
    });
};
//
// Efecto que se ejecuta después del primer renderizado para cargar los categoryos iniciales
useEffect(() => {
  fetchCategories();
}, []);
//
// Manejador que elimina un registro de la tabla 
const handleDelete = async (categoryId, name) => {
    // Confirmar si el usuario desea eliminar el registro
    const confirmDelete = window.confirm(
        `¿Estás seguro de que deseas eliminar al categoria: ${name}?`
    );

    if (!confirmDelete) {
        alert('Eliminación cancelada.');
        return; // Salir si el usuario cancela
    }
    try {
        console.log('Id de categoria:', categoryId);
        const response = await fetch(`http://localhost:5000/api/deleteCategories/${categoryId}`, {
          method: 'DELETE',
          headers: {
            "Authorization": `Bearer ${token}`, // 👈 aquí va el token
            'Content-Type': 'application/json',
          },
        });

        if (!response.ok) {
          throw new Error('Error al eliminar la categoria');
        }

          const result = await response.json();
          console.log('categoria eliminado:', result.message);

          // Aquí puedes actualizar el estado o volver a cargar la lista de categorias
          // Por ejemplo, si usas useState para almacenar los categorias:
          setCategories((prevCategories) => prevCategories.filter((category) => category.id !== categoryId));
          // Elimina el categoria de la lista en el estado local

      } catch (error) {
        console.error('Error al realizar la solicitud:', error);
    }
};

//
//Maneja la actualizacion de los registros en edicion
const handleSave = async (index) => {
  try {
    const categoryToUpdate = { ...editingCategories[index] }; // Obtenemos el categoryo en edición
    // Buscar el categoryo original en la lista `categorys` usando el ID
    const originalCategory = categories.find(category => category.id === categoryToUpdate.id);
    const hasChanges = Object.keys(originalCategory).some((key) => {
      const originalValue = originalCategory[key];
      const updatedValue = categoryToUpdate[key];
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
    const categoryWithDuplicates = CheckDuplicateFieldUpdateCategory(categoryToUpdate);
    if (!categoryWithDuplicates) {
      return;
    }
    // Manejar descripción y categoría
    if (categoryToUpdate.descripcion === "") {
      categoryToUpdate.descripcion = null;
    }
    categoryToUpdate.categoria = categoryToUpdate.categoriaId;
    delete categoryToUpdate.categoriaId;
    // Confirmar cambios
    const confirmEdit = window.confirm(
      `¿Deseas confirmar los cambios realizados al registro N°: ${startIndex + index + 1}?`
    );
    if (!confirmEdit) {
      return handleCancel(index);
    }
    // Realizar la actualización
    const response = await fetch(`http://localhost:5000/api/updateCategories`, {
      method: 'PUT',
      headers: {
          "Authorization": `Bearer ${token}`, // 👈 aquí va el token
         'Content-Type': 'application/json' 
      },
      body: JSON.stringify({ updatedCategories: [categoryToUpdate] }),
    });
    if (response.ok) {
      alert("Los cambios realizados al categorias se guardaron correctamente.");
      // Recargar los categoryos desde el backend
      await fetchCategories();
      // Eliminar el categoryo de la lista de edición
      const updatedEditingCategories = { ...editingCategories };
      delete updatedEditingCategories[index];
      setEditingCategories(updatedEditingCategories);
      // Eliminar el índice de la lista de registros editables
      setIndexIsEditing(indexIsEditing.filter((i) => i !== index));
    } else {
      alert('No se pudo actualizar el categorias');
      console.error('Error al actualizar el categorias');
    }
  } catch (error) {
    console.error('Error al realizar la solicitud:', error);
  }
};

//Manejador que guarda todos las nuevas categorias seleccionadas de la tabla 
const handleSaveAll = async () => {
    try {
    // Define un array (selectedcategories) que contiene los categories seleccionados y no guardados, 
        const selectedCategories = newCategories
            .map((category, index) => ({ ...category, originalIndex: index }))// Incluye el índice que corresponde al array de estado newCategories
            .filter((category) => category.isSelected && !category.isSaved);
    if (selectedCategories.length === 0) {
        alert("No hay registros seleccionados para guardar.");
        return;
    }
    const categoriesWithDuplicates=CheckDuplicateFieldsAddingCategories(selectedCategories);
    if (!categoriesWithDuplicates) {
        return;
    }

    const categoriesToAdd = selectedCategories.map(category => ({
      nombre: category.nombre,
      descripcion: category.descripcion,
    }));

    // Asegúrate de que los datos opcionales vacíos sean `null`
    if (categoriesToAdd.descripcion === "") {
        categoriesToAdd.descripcion = null;
    }
    
    // Enviar los registros al servidor
    const response = await fetch('http://localhost:5000/api/addCategories', {
      method: 'POST',
      headers: { 
        "Authorization": `Bearer ${token}`, // 👈 aquí va el token
        'Content-Type': 'application/json' 
      },
      body: JSON.stringify({ newCategories: categoriesToAdd }),
    });

    if (response.ok) {
        alert(
            `${categoriesToAdd.length} ${
                categoriesToAdd.length > 1
                    ? "ingresos han sido registrados con éxito."
                    : "ingreso ha sido registrado con éxito."
            }`
        );

        // Sincroniza los estados
        synchronizeStatesAdd(selectedCategories);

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
    if (field === 'nombre') {
        stateVariable[index][field] = value.toUpperCase().replace(/[^A-ZÑñ0-9\s.,'()"]/g, '').slice(0,50);
    } else if (field === 'descripcion') {
        stateVariable[index][field] = value.toUpperCase().replace(/[^A-ZÑñ0-9\s.,'()"]/g, '');
    } 
    setStateVariable(stateVariable);
    
};

/* End Common */

  /* Start show categories*/
  // Maneja el array de estado de categoryos, mostrando todos los categoryos
  const handleShowAllCategories = ()=>{
      setIsAdding(false); // Salir del modo de adición
      setIndexIsEditing([]); // Limpiar el estado de edición
      setSearchTerm(''); // Restablecer todos los categoryos en el filtro
      setFilteredCategories([...categories]);
      setCurrentPage(1); // Reiniciar a la primera página
      fetchCategories(); // Vuelve a cargar los categoryos desde el backend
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
  const result=categories.filter(category=>category.nombre.toUpperCase().includes(searchTerm.toUpperCase()));
  setFilteredCategories(result);
  },[searchTerm, categories])
  /* End show categories */


/* Start edition categories*/ 
// Funcion que verifica si existen datos duplicados en el el nit y el nombre al actualizar los campos del categoryos
const CheckDuplicateFieldUpdateCategory=(categoryToUpdate)=>{ 
        const duplicateMessages = [];
        // Verificar duplicados de nombre
        const isDuplicateName = categories.some(
            (p) => p.nombre === categoryToUpdate.nombre && p.id !== categoryToUpdate.id // En la comparacion del nombre excluyo el registro actual
        );
        if (isDuplicateName) {
            duplicateMessages.push(`El nombre "${categoryToUpdate.nombre}" ya existe.`);
        }
        // Si hay errores, mostrar todos en una alerta y salir de la función
        if (duplicateMessages.length > 0) {
            alert(duplicateMessages.join("\n"));
            return;
        }
        // Asegúrate de que los datos opcionales vacíos sean `null`
            if (categoryToUpdate.descripcion === "") {
                categoryToUpdate.descripcion = null;
            }
        return categoryToUpdate;
}

  //
  // Adicionamos el indice del registro que entro es estado de edicion 
  const handleEdit = (index, category) => {
  if (!indexIsEditing.includes(index)) {
    setIndexIsEditing([...indexIsEditing, index]);
    //  Adicionamos al objeto editingcategories una propiedad con clave igual al indice del registro actual
    //  como valor el objeto que representa al registro 
    setEditingCategories({
      ...editingCategories,
      [index]: { ...category, id: category.id }  // Aseguramos que el id esté en el objeto ?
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
  setEditingCategories((prevEditingCategories) => {
    // Crear una copia del estado actual
    const updatedCategories = { ...prevEditingCategories };
    // Obtener el categoryo correspondiente al índice
    const currentCategory = updatedCategories[index] || {};
    // Actualizar el campo que cambió
    const updatedCategory = {
      ...currentCategory,
      [field]: value,
    };
    // Validar si los campos obligatorios están llenos
    const isNombreFilled = Boolean(updatedCategory.nombre);
    // Determinar si todos los campos requeridos están llenos y válidos
    const allFieldsFilled =isNombreFilled;
    // Actualizar el estado del botón "Guardar"
    updatedCategory.saveButtonEnabled = allFieldsFilled;
    // Actualizar el categoryo en el estado
    updatedCategories[index] = updatedCategory;
    // Llamar a validateField para procesar y limpiar los datos
    validateField(index, field, value, updatedCategories, setEditingCategories);
    return updatedCategories;
  });
};
/* End edition categories */

/* Start add categories*/
// Funcion que verifica si existen datos duplicados en el codigo y el nombre al adicionar nuevos categoryos, y si el nombre de categoria es valido
const CheckDuplicateFieldsAddingCategories=(selectedCategories)=>{
        const duplicateMessages = [];
        const categoriesWithDuplicates = selectedCategories.map((category,index2) => {

            const index=++category.originalIndex;
          
          // Asegúrate de que los datos opcionales vacíos sean `null`
            if (category.descripcion === "") {
                category.descripcion = null;
            }
            //Verificar si existe el nombre en las categorias actuales
            const nameDuplicate = categories.find(
                (existingcategory) =>
                    existingcategory.nombre.toLowerCase() === category.nombre.toLowerCase()
            );
          // Verificar nombres duplicados entre las nuevas categorias
            const nameDuplicateInNew = selectedCategories.find(
                (newcategory, newIndex) =>
                    newIndex !== index2 && newcategory.nombre && newcategory.nombre.toLowerCase() === category.nombre.toLowerCase()
            );                
            //Adiciona un mensaje a un array, con referencia especifica del campo con nombre duplicado 
            if (nameDuplicate) {
                duplicateMessages.push(
                    `Registro ${index}: Nombre duplicado (${category.nombre}).`
                );
            }
            // Adicionar mensaje si hay nombre duplicado entre las nuevas categorias
            if (nameDuplicateInNew) {
                duplicateMessages.push(
                    `Registro ${index}: Nombre duplicado (${category.nombre}) en los nuevos registros.`
                );
            }        
            return {
                ...category,
                hasDuplicate: nameDuplicate, // Marca como duplicado
            };
        });
        if (duplicateMessages.length > 0) {
            alert(`Se encontraron duplicados:\n` + duplicateMessages.join("\n"));
            return;
        }
        return categoriesWithDuplicates;
    }

//
// Manejador de la adicion de filas al registrar nuevas categories
  const handleAddRow = () => {
    setNewCategories([...newCategories, { nombre: '', descripcion: '', checkboxEnabled: false    }]);
  };


// Maneja la eliminacion de todas las filas
// const handleClearAll = () => {
//   // Verificar si algún registro tiene datos en cualquier campo
//   const hasData = newCategories.some(category =>
//     Object.values(category).some(value => value !== '' && value !== null && value!=false)
//   );
//   if (hasData) {
//     // Preguntar si desea limpiar los registros si hay datos
//     const confirmClear = window.confirm("Existen datos en los registros. ¿Deseas limpiarlos?");
//     if (confirmClear) {
//       setNewCategories([
//         {
//           nombre: '',
//           descripcion: '',
//         }
//       ]);
//       // alert("Todos los registros han sido limpiados.");
//     }
//   } else {
//     // Limpiar directamente si no hay datos
//     setNewCategories([
//       {
//           nombres: '',
//           descripcion: '',
//       }
//     ]);
//   }
// };  


// Maneja la eliminacion de todas las filas
const handleClearAll = () => {
  // Verificar si algún registro tiene datos en cualquier campo
  const hasData = newCategories.some(category =>
    Object.values(category).some(value => value !== '' && value !== null && value!=false)
  );
  if (hasData) {
    // Preguntar si desea limpiar los registros si hay datos
    const confirmClear = window.confirm("Existen datos en los registros. ¿Deseas limpiarlos?");
    if (confirmClear) {
      // Crear 10 registros vacíos
      const emptyCategories = Array(10).fill().map(() => ({
          nombre: '',
          descripcion: '',
      }));

      setNewCategories(emptyCategories);
      // Redirigir a la página 1
      setCurrentPage(1);
    }
  } else {
      const emptyCategories = Array(10).fill().map(() => ({
          nombre: '',
          descripcion: '',
      }));
      setNewCategories(emptyCategories);
      // Redirigir a la página 1
      setCurrentPage(1);
  }
};

  //
  //Verificar si "Seleccionar todo" debe estar deshabilitado
  useEffect(() => {
  const hasEnabledCheckboxes = newCategories.some((category) => category.checkboxEnabled);

  // Si no hay checkboxes habilitados, desactivar y deseleccionar "Seleccionar todo"
  if (!hasEnabledCheckboxes) {
    setSelectAll(false);
  }
}, [newCategories]);


  //
  // Maneja el cambio en el checkbox de la cabecera para seleccionar o deseleccionar todos
  const handleSelectAllChange = () => {
    setSelectAll((prevSelectAll) => {
      const newSelectAllState = !prevSelectAll;
      setNewCategories((prevCategories) =>
        prevCategories.map((category) => ({
          ...category,
          isSelected: category.checkboxEnabled ? newSelectAllState : category.isSelected

        }))
      );
      return newSelectAllState;
    });
  };

//
// Maneja el cambio del control checkBox, si se selecciona la category identificada  por su index se adiciona la propiedad isSelected con valor true
const handleCheckboxChange = (index) => {
  setNewCategories(prevCategories =>
    prevCategories.map((category, i) =>
      i === index
        ? { ...category, isSelected: !category.isSelected }// Cuando no existe la propiedad su valor se considera falsy, al negar se convierte en true
        : category
    )
  );
}
//
// Syncroniza el estado de los categorias nuevas
const synchronizeStatesAdd = (selectedCategories) => {
    // Actualiza el estado de las nuevas categorias (newCategories)
    setNewCategories((prevCategories) =>
        prevCategories.map((category) =>
            selectedCategories.some(
                (unsaved) => unsaved.nombre === category.nombre
            )
                ? { ...category, isSaved: true, hasDuplicate: false }
                : category
        )
    );

    // Agrega los categorias guardados al estado principal (categories)
    setCategories((prevCategories) => [
        ...prevCategories,
        ...selectedCategories.map((category) => ({
            ...category,
            isSelected: false,
            isSaved: true,
        })),
    ]);

    setSelectAll(false);
};

//
// Maneja el array de estado (newcategories) adicionando un nuevo objeto category
// const handleAddNewCategory = ()=>{
//     setIsAdding(true);
//     setSearchTerm('');
//     setFilteredCategories([]);
//     setNewCategories([{ nombre: '', descripcion: '',checkboxEnabled: false  }]);
// };
// Maneja el array de estado (newCategory) adicionando 10 nuevos objetos category
const handleAddNewCategory = ()=>{
    setIsAdding(true);
    setSearchTerm('');
    setFilteredCategories([]);
    // Generar un array de 10 objetos con los valores predeterminados
         const newRows = Array(10).fill().map(() => ({
          nombre: '',
          descripcion: '',
      }));

      setNewCategories(newRows);  // Establece el estado con las 10 nuevas filas
      // Redirigir a la página 1
      setCurrentPage(1);
    // setNewSuppliers([{ id: '', nit:'', nombre: '', contacto:'', tel_cel:'', direccion: '', e_mail: '', checkboxEnabled: false }]);
};
//
//Maneja los cambios en los campos de la tabla al momento de adicionar categoryos
const handleInputChange = (index, field, e) => {
  const value = e.target.value;
  setNewCategories((prevNewCategories) => {
    // Crear una copia del estado anterior y actualizar solo el categoryo correspondiente
    const updatedCategories = prevNewCategories.map((category, index2) => {
      if (index2 === index) {
        // Actualizar el campo que cambió
        const updatedCategory = {
          ...category,
          [field]: value,
        };
        // Verificar si todos los campos obligatorios están llenos
        const isNombreFilled = Boolean(updatedCategory.nombre);
        // Determinar si todos los campos requeridos están llenos y válidos
        const allFieldsFilled = isNombreFilled 
        return {
          ...updatedCategory,
          checkboxEnabled: allFieldsFilled, // Asignar true o false explícitamente
          // checkbox: allFieldsFilled ? category.checkbox : false, // Desactivar el checkbox si no está completo
          isSelected: allFieldsFilled ? category.isSelected : false

        };
      }
      return category;
    });
     // Llamar a validateField para procesar y limpiar los datos
     validateField(index, field, value, updatedCategories, setNewCategories);
    return updatedCategories;
  });
};
/* End add categorys */

 return (
  <div className={styles.sectionPanel} >
      <h2 className='title'>{isAdding ? 'ADICIONAR  CATEGORIAS' : 'LISTA DE CATEGORIAS'}</h2>
      <div>
          <div className='navigation'> 
            <div className='sectionNavigation1'> 
              <button title={"Acceso directo: Shift + M"} onClick={handleShowAllCategories} >MOSTRAR CATEGORIAS</button>
            {canAdd && (
              <button
                      title={"Acceso directo: Shift + A"}
                      onClick={handleAddNewCategory}
                      disabled={isAdding} // Deshabilita el botón si está en modo adición
                      style={{
                        display: isAdding ? "none" : "inline-block", // Oculta el botón si está en modo adición
                        cursor: isAdding ? "not-allowed" : "pointer", // Cambia el cursor al estado adecuado
                      }}
                    >
              ADICIONAR NUEVA CATEGORIA</button>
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
                      placeholder="Buscar categorias..."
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
            <th id={styles.CNum}>#</th>
            <th id={styles.CNombre}>NOMBRE DE CATEGORIA</th>
            <th id={styles.CDescripcion}>DESCRIPCIÓN</th>
             {isAdding?
                    <th id={styles.CCheck}>
                        <input
                            type="checkbox"
                            className="smallCheckbox"
                            checked={selectAll} //Controla el estado de la cabecera
                            onChange={handleSelectAllChange} //Cambia el estado de todos los checkboxes
                            disabled={!newCategories.some((category) => category.checkboxEnabled)} // Deshabilitar si no hay checkboxes habilitados
                        />
                    </th>
                    :<th id={styles.CAction}>ACCIONES</th>
              }
          </tr>
        </thead>
        <tbody>
          {isAdding
            // ? newCategories.map((newCategory, index) => (
            ? currentRows.map((newCategory, index) => (
                <tr 
                  key={index}
                >
                  <td>{ startIndex + index + 1}</td>
                  <td className={styles.tdInput}>
                    <input 
                        type="text"
                        value={newCategory.nombre||''}
                        onChange={(e)=>handleInputChange(startIndex + index, "nombre", e)}
                        disabled={newCategory.isSaved} // Deshabilita si el registro ya está guardado
                        ref={index === 0 ? nameInputRef : null} // Asignar referencia al primer registro
                        className={styles.input}
                        placeholder="*"
                    />
                  </td>
                  <td>
                    <input 
                        type="text"
                        value={newCategory.descripcion||''}
                        onChange={(e)=>handleInputChange(startIndex + index, "descripcion", e)}
                        disabled={newCategory.isSaved} // Deshabilita si el registro ya está guardado
                    />
                  </td>
                  <td>
                      <input
                        type="checkbox"
                        className="smallCheckbox"
                        checked={!!newCategory.isSelected}
                        onChange={(e)=>handleCheckboxChange(startIndex + index)}
                        disabled={!newCategory.checkboxEnabled || newCategory.isSaved} // Deshabilita si el registro ya está guardado
                      />
                  </td>
                </tr>
              ))
            : currentRows
            .sort((a, b) => a.nombre.localeCompare(b.nombre)) 
            .map((category, index) => (
               <tr
                  key={index}
                  onDoubleClick={() => handleEdit(index, category)} // Activar modo de edición al hacer doble clic
               >
                <td>{startIndex + index + 1}</td>
                <td>
                  {indexIsEditing.includes(index)?(
                  <input
                      type="text" 
                      value={editingCategories[index]?.nombre || ''}
                      onChange={(e)=>handleEditChange(index, "nombre", e)}
                      onKeyDown={(e) => handleKeyDown(e, index)} // Usa la función
                  />
                  ) : (
                    category.nombre
                  )}
                </td>
                <td>
                  {indexIsEditing.includes(index)?(
                  <input
                      type="text" 
                      value={editingCategories[index]?.descripcion || ''}
                      onChange={(e)=>handleEditChange(index, "descripcion", e)}
                      onKeyDown={(e) => handleKeyDown(e, index)} // Usa la función
                  />
                  ) : (
                    category.descripcion
                  )}
                </td>
                <td className={styles.CTDEdicion}>
                  {indexIsEditing.includes(index) ? (
                    <>
                      <button 
                        onClick={() => handleSave(index)}
                        disabled={!editingCategories[index]?.saveButtonEnabled}
                      > Guardar
                      </button>
                      <button onClick={() => setIndexIsEditing(indexIsEditing.filter((i) => i !== index))}>Cancelar</button>
                    </>
                  ) : (
                    <>
                    {canEdit && (
                      <button id={styles.CEditar}  onClick={() => handleEdit(index, category)}>Editar</button>
                    )}
                    {canDelete && (  
                      <button id={styles.CEliminar} onClick={() => handleDelete(category.id, category.nombre)}>Eliminar</button>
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
                        disabled={!newCategories.some(category => category.isSelected && !category.isSaved)} 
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
                          TOTAL DE REGISTROS: <span className='total'>{filteredCategories.length}</span>
                        </span>
                      ) : (
                        <span>
                          {/* REGISTROS GUARDADOS: <span className='total'>{newProducts.length}</span> */}
                          <span>
                          REGISTROS GUARDADOS: <span className='total'>{newCategories.filter(category =>category.isSaved).length}</span>
                        </span>
                        </span>
                      )}
                    </div>
          </div>
   </div>
 );
};
export default ListCategoriesTable; 