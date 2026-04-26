import { usePageTitle } from "../../hooks/usePageTitle";


import * as XLSX from "xlsx";
import React, { useEffect, useState, useRef } from 'react';
import '../../styles/resets.css';
import styles from './ListProductsTable.module.css';
import '../../styles/global.css';

import { useAuth } from "../../context/AuthContext";


import ProductReport from './ProductReport';
import { PDFViewer } from '@react-pdf/renderer';
import ReactDOM from 'react-dom/client';


const ListProductTable = () => {

usePageTitle("Productos");

 const fileInputRef = useRef(null);
  const { user, token } = useAuth();


const isAdmin = user?.role === 'admin';
const isSupervisor = user?.role === 'supervisor';

const canAdd = isAdmin || isSupervisor;
const canEdit = isAdmin || isSupervisor;
const canDelete = isAdmin;


    const [categoriesOptions, setCategoriesOptions] = useState([]);
    const [searchTerm, setSearchTerm]= useState(''); // Variable estado que refleja el cambio en el cuadro de busqueda
    const [isAdding,setIsAdding]=useState(false); // Variable bandera o conmutador que maneja el estado de adicion de una tabla
    const [indexIsEditing,setIndexIsEditing]=useState([]); // Variable arrays que contiene los indices de una tabla que estan en modo edicion
    const [editingProducts,setEditingProducts]=useState({}); // Variable objeto que contiene productos, donde la clave es el indice y el valor un objeto producto que esta en modo edicion 
    const [products,setProducts]=useState([]); // Variable array que contiene productos, obtenidos desde el backend
    const [filteredProducts,setFilteredProducts]=useState([]); // Variable array que contiene productos filtrados, que en su campo nombre incluye lo que tiene la variable searchTerm
    const [newProducts, setNewProducts] = useState([]); // Variable array que contiene los nuevos registros de una tabla para adicionar a productos 
    const [selectAll, setSelectAll] = useState(false); // Variable bandera o conmutador para controlar el checkbox de la cabecera
    const searchInputRef = useRef(null); // Referencia al campo de búsqueda
    const codigoInputRef = useRef(null); // Referencia para el campo codigo del primer registro

// Estados para la paginación
  const [currentPage, setCurrentPage] = useState(1); // Página actual
  const [rowsPerPage] = useState(20); // Número de filas por página (puedes ajustarlo)

  // Calcular los datos visibles
  const totalRows = isAdding ? newProducts.length : filteredProducts.length;
  const totalPages = Math.ceil(totalRows / rowsPerPage); // Total de páginas
  const startIndex = (currentPage - 1) * rowsPerPage; // Índice de inicio
  const endIndex = startIndex + rowsPerPage; // Índice de fin
  const currentRows = isAdding? newProducts.slice(startIndex,endIndex):filteredProducts.slice(startIndex, endIndex);

  // Manejadores de navegación
  const handlePrevPage = () => setCurrentPage((prev) => Math.max(prev - 1, 1));
  const handleNextPage = () => setCurrentPage((prev) => Math.min(prev + 1, totalPages));
  const handleFirstPage = () => setCurrentPage(1);
  const handleLastPage = () => setCurrentPage(totalPages);

/*Manejador de la vista de reportes*/
const handleViewPdf = () => {
  const newWindow = window.open();
  newWindow.document.write('<html><head><title>REPORTE DE PRODUCTOS</title></head><body>');
  newWindow.document.write('<div id="pdf-root"></div></body></html>');
  newWindow.document.close();

  const pdfRoot = newWindow.document.getElementById('pdf-root');
  if (pdfRoot) {
    const pdfApp = (
      <PDFViewer style={{ width: '100%', height: '100vh' }}>
        <ProductReport data={filteredProducts} />
      </PDFViewer>
    );
    ReactDOM.createRoot(pdfRoot).render(pdfApp);
  }
};
  // Colocar foco en el campo nit cuando se activa el modo isAdding
  useEffect(() => {
    if (isAdding && codigoInputRef.current) {
      codigoInputRef.current.focus(); // Colocar el foco en el campo nit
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
          handleShowAllProducts();
          break;
        case "KeyA": // Shift + A
          event.preventDefault();
          if (isAdding) {
            handleAddRow(); // Ejecutar cuando está en modo adición
          } else {
            handleAddNewProduct(); // Ejecutar en otros casos
          }
        break;
        case "KeyV": // Shift + V
          event.preventDefault();
          handleViewPdf();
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
},[products, newProducts]); // Dependencia para que el efecto escuche cambios en `isAdding`

//
// Función para obtener los productos desde el backend


const fetchProducts = () => {
   const currentToken = localStorage.getItem("token"); // 🔑 token siempre actualizado
  fetch('http://localhost:5000/api/getProducts', {
    headers: {
      "Authorization": `Bearer ${currentToken}`, // 👈 aquí va el token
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
    .then(products => {
      setProducts(products);
      setFilteredProducts(products); // Actualizamos ambos estados con los productos obtenidos
    })
    .catch(error => {
      console.error("No se pudo establecer conexión con el servidor. Verifica la URL o el estado de la red. Detalle del error:", error);
    });
};
//
// Efecto que se ejecuta después del primer renderizado para cargar los productos iniciales
useEffect(() => {
  fetchProducts();
}, [token]);

//
// Efecto que se ejecuta despues del primer renderizado, aqui se obtiene todos las suppliers
  useEffect(() => {
   const currentToken = localStorage.getItem("token"); // 🔑 token siempre actualizado
    fetch('http://localhost:5000/api/getCategories', {
    headers: {
      "Authorization": `Bearer ${currentToken}`, // 👈 aquí va el token
      "Content-Type": "application/json"
    }
  })
      .then(response=>{
        if (!response.ok) {
           console.log("El servidor respondió, pero hubo un error en la solicitud. Verifica la respuesta o el estado del servidor.");
           return;
        }
        return response.json();
      })
      .then (categories=>{
        setCategoriesOptions(categories);
      })
      .catch (error=> {
        console.log("No se pudo establecer conexión con el servidor. Verifica la URL o el estado de la red. Detalle del error:", error);
      });
    },[token]);

//
// Manejador que elimina un registro de la tabla 
const handleDelete = async (productId, name) => {
    // Confirmar si el usuario desea eliminar el registro
    const confirmDelete = window.confirm(
        `¿Estás seguro de que deseas eliminar al producto: ${name}?`
    );
    if (!confirmDelete) {
        alert('Eliminación cancelada.');
        return; // Salir si el usuario cancela
    }
    try {
       const currentToken = localStorage.getItem("token"); // 🔑 token siempre actualizado
        const response = await fetch(`http://localhost:5000/api/deleteProducts/${productId}`, {
          method: 'DELETE',
          headers: {
            "Authorization": `Bearer ${currentToken}`, // 👈 aquí va el token
            'Content-Type': 'application/json',
          },
        });

        if (!response.ok) {
          throw new Error('Error al eliminar el producto');
        }
          const result = await response.json();
          // Aquí puedes actualizar el estado o volver a cargar la lista de productos
          // Por ejemplo, si usas useState para almacenar los productos:
          setProducts((prevProducts) => prevProducts.filter((product) => product.id !== productId));
          // Elimina el producto de la lista en el estado local
      } catch (error) {
        console.error('Error al realizar la solicitud:', error);
    }
};

//
//Maneja la actualizacion de los registros en edicion
const handleSave = async (index) => {
  try {
    const productToUpdate = { ...editingProducts[index] }; // Obtenemos el producto en edición
    // Buscar el producto original en la lista `products` usando el ID
    const originalProduct = products.find(product => product.id === productToUpdate.id);
    const hasChanges = Object.keys(originalProduct).some((key) => {
      const originalValue = originalProduct[key];
      const updatedValue = productToUpdate[key];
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
    const productWithDuplicates = CheckDuplicateFieldUpdateProduct(productToUpdate);
    if (!productWithDuplicates) {
      return;
    }
    // Manejar descripción y categoría
    if (productToUpdate.descripcion === "") {
      productToUpdate.descripcion = null;
    }
    productToUpdate.categoria = productToUpdate.categoriaId;
    delete productToUpdate.categoriaId;
    // Confirmar cambios
    const confirmEdit = window.confirm(
      `¿Deseas confirmar los cambios realizados al registro N°: ${startIndex + index + 1}?`
    );
    if (!confirmEdit) {
      return handleCancel(index);
    }

   const currentToken = localStorage.getItem("token"); // 🔑 token siempre actualizado
    // Realizar la actualización
    const response = await fetch(`http://localhost:5000/api/updateProducts`, {
      method: 'PUT',
      headers: { 
        "Authorization": `Bearer ${currentToken}`, // 👈 aquí va el token
        'Content-Type': 'application/json' 
      },
      body: JSON.stringify({ updatedProducts: [productToUpdate] }),
    });
    if (response.ok) {
      alert("Los cambios realizados al producto se guardaron correctamente.");
      // Recargar los productos desde el backend
      await fetchProducts();
      // Eliminar el producto de la lista de edición
      const updatedEditingProducts = { ...editingProducts };
      delete updatedEditingProducts[index];
      setEditingProducts(updatedEditingProducts);
      // Eliminar el índice de la lista de registros editables
      setIndexIsEditing(indexIsEditing.filter((i) => i !== index));
    } else {
      alert('No se pudo actualizar el producto');
      console.error('Error al actualizar el producto');
    }
  } catch (error) {
    console.error('Error al realizar la solicitud:', error);
  }
};

//
//Manejador que guarda todos los nuevos products seleccionados de la tabla 
const handleSaveAll = async () => {
  try {
   
    // Define un array (selectedProducts) que contiene los products seleccionados y no guardados, 
        const selectedProducts = newProducts
            .map((product, index) => ({ ...product, originalIndex: index }))// Incluye el índice que corresponde al array de estado newProducts
            .filter((product) => product.isSelected && !product.isSaved);
    if (selectedProducts.length === 0) {
        alert("No hay registros seleccionados para guardar.");
        return;
    }
    const productsWithDuplicates=CheckDuplicateFieldsAddingProducts(selectedProducts);
    if (!productsWithDuplicates) {
        return;
    }
    const productsToAdd = selectedProducts.map(product => ({
      codigo: product.codigo,
      nombre: product.nombre,
      descripcion: product.descripcion,
      id_categoria: product.id_categoria
    }));
    // Asegúrate de que los datos opcionales vacíos sean `null`
    if (productsToAdd.descripcion === "") {
        productsToAdd.descripcion = null;
    }
   const currentToken = localStorage.getItem("token"); // 🔑 token siempre actualizado
    // Enviar los registros al servidor
    const response = await fetch('http://localhost:5000/api/addProducts', {
      method: 'POST',
      headers: {
        "Authorization": `Bearer ${currentToken}`, // 👈 aquí va el token
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ newProducts: productsToAdd }),
    });
    if (response.ok) {
        alert(
            `${productsToAdd.length} ${
                productsToAdd.length > 1
                    ? "ingresos han sido registrados con éxito."
                    : "ingreso ha sido registrado con éxito."
            }`
        );
        // Sincroniza los estados
        synchronizeStatesAdd(selectedProducts);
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
    // const newErrors = { ...errors };
    // console.log(value); 
    if (field === 'codigo') {
        stateVariable[index][field] = value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3);
    } else if (field === 'nombre') {
        // stateVariable[index][field] = value.toUpperCase().replace(/[^A-Z0-9\s.,'()"]/g, '').slice(0,50);
      stateVariable[index][field] = value
            // .replace(/[^A-Za-z0-9\s.,'()"]/g, '') // Permitir solo caracteres válidos
            .replace(/[^A-Za-zÑñ0-9\s.,'()"]/g, '')

            .replace(/[a-z]/g, (char, offset) => {
                // Permitir minúsculas si están dentro de paréntesis
                const isInsideParentheses =
                    value.lastIndexOf('(', offset) > value.lastIndexOf(')', offset);
                return isInsideParentheses ? char : char.toUpperCase();
            })
            .slice(0, 50);
    } else if (field === 'descripcion') {
        stateVariable[index][field] = value.toUpperCase().replace(/[^A-ZÑñ0-9\s.,'()"]/g, '');
    } else if (field === 'categoria_nombre') {
        stateVariable[index][field] = value.toUpperCase();
    } else if (field === 'id_categoria'){
      stateVariable[index][field]=value;
    } 
    setStateVariable(stateVariable);
    // setErrors(newErrors);
};
/* End Common */

/* Start show products*/
// Maneja el array de estado de productos, mostrando todos los productos
const handleShowAllProducts = ()=>{
    setIsAdding(false); // Salir del modo de adición
    setIndexIsEditing([]); // Limpiar el estado de edición
    setSearchTerm(''); // Restablecer todos los productos en el filtro
    setFilteredProducts([...products]);
    setCurrentPage(1); // Reiniciar a la primera página
    fetchProducts(); // Vuelve a cargar los productos desde el backend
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
const result=products.filter(product=>product.nombre.toUpperCase().includes(searchTerm.toUpperCase()));
setFilteredProducts(result);
},[searchTerm, products])
/* End show products */

/* Start edition products*/ 
// Funcion que verifica si existen datos duplicados en el el nit y el nombre al actualizar los campos del productos
const CheckDuplicateFieldUpdateProduct=(productToUpdate)=>{ 
        let isValid= true;
        // let errorMessages = [];
        const duplicateMessages = [];
        //Verificar duplicados de codigo
        const isDuplicateCode = products.some(
            (p) => p.codigo === productToUpdate.codigo && p.id !== productToUpdate.id // En la comparacion del nit excluyo el registro actual
        );
        if (isDuplicateCode) {
            duplicateMessages.push(`El codigo "${productToUpdate.codigo}" ya existe.`);
        }
        // Verificar duplicados de nombre
        const isDuplicateName = products.some(
            (p) => p.nombre === productToUpdate.nombre && p.id !== productToUpdate.id // En la comparacion del nombre excluyo el registro actual
        );
        if (isDuplicateName) {
            duplicateMessages.push(`El nombre "${productToUpdate.nombre}" ya existe.`);
        }
        // Si hay errores, mostrar todos en una alerta y salir de la función
        if (duplicateMessages.length > 0) {
            alert(duplicateMessages.join("\n"));
            return;
        }
        // Validación de categoría
        if (productToUpdate.categoria_nombre) {
          const matchedCategory = categoriesOptions.find(category => category.nombre === productToUpdate.categoria_nombre);
          if (!matchedCategory && productToUpdate.categoria_nombre !== '') {
            alert(`La categoría "${productToUpdate.categoria_nombre}" no es válida. Por favor, seleccione una categoría de la lista.`);
            return;
          } else {
            productToUpdate.id_categoria = matchedCategory ? matchedCategory.id : '';
          }
        }
            // Asegúrate de que los datos opcionales vacíos sean `null`
            if (productToUpdate.descripcion === "") {
                productToUpdate.descripcion = null;
            }
            if (!isValid) {
                return isValid;
            }
        return productToUpdate;
}
//
// Adicionamos el indice del registro que entro es estado de edicion 
 const handleEdit = (index, product) => {
  if (!indexIsEditing.includes(index)) {
    setIndexIsEditing([...indexIsEditing, index]);
    //  Adicionamos al objeto editingProducts una propiedad con clave igual al indice del registro actual
    //  como valor el objeto que representa al registro 
    setEditingProducts({
      ...editingProducts,
      [index]: { ...product, id: product.id }  // Aseguramos que el id esté en el objeto ?
    });
  }
  console.log(indexIsEditing);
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
//Maneja los cambios en los campos de la tabla al momento de editar productos
const handleEditChange = (index, field, e) => {
  const value = e.target.value;
  setEditingProducts((prevEditingProducts) => {
    // Crear una copia del estado actual
    const updatedProducts = { ...prevEditingProducts };
    // Obtener el producto correspondiente al índice
    const currentProduct = updatedProducts[index] || {};
    // Actualizar el campo que cambió
    const updatedProduct = {
      ...currentProduct,
      [field]: value,
    };
    // Validar si los campos obligatorios están llenos
    const isCodigoFilled = Boolean(updatedProduct.codigo);
    const isNombreFilled = Boolean(updatedProduct.nombre);
    // Validar si la categoría existe
    const selectedCategory = categoriesOptions.find(
      (category) => category.nombre === updatedProduct.categoria_nombre
    );
    // Si la categoría es válida, asignar el id correspondiente
    if (field === "categoria_nombre" && selectedCategory) {
      updatedProduct.id_categoria = selectedCategory.id;
    } else if (field === "categoria_nombre" && !selectedCategory) {
      updatedProduct.id_categoria = null; // Limpiar si no es válida
    }
    // Determinar si todos los campos requeridos están llenos y válidos
    const allFieldsFilled =
      isCodigoFilled && isNombreFilled && selectedCategory;
    // Actualizar el estado del botón "Guardar"
    updatedProduct.saveButtonEnabled = allFieldsFilled;
    // Actualizar el producto en el estado
    updatedProducts[index] = updatedProduct;
    // Llamar a validateField para procesar y limpiar los datos
    validateField(index, field, value, updatedProducts, setEditingProducts);
    return updatedProducts;
  });
};
/* End edition products */

/* Start add products*/
// Funcion que verifica si existen datos duplicados en el codigo y el nombre al adicionar nuevos productos, y si el nombre de categoria es valido
const CheckDuplicateFieldsAddingProducts=(selectedProducts)=>{
        const duplicateMessages = [];
        const productsWithDuplicates = selectedProducts.map((product,index2) => {

        const index=++product.originalIndex;
       
       // Asegúrate de que los datos opcionales vacíos sean `null`
        if (product.descripcion === "") {
            product.descripcion = null;
        }
        //Verificar si existe el codigo en los productos actuales
        const codeDuplicate = products.find(
            (existingProduct) => existingProduct.codigo === product.codigo
        );
        //Verificar si existe el nombre en los productos actuales
        const nameDuplicate = products.find(
            (existingProduct) =>
                existingProduct.nombre.toLowerCase() === product.nombre.toLowerCase()
        );
       // Verificar codigos duplicados entre los nuevos productos
        const codeDuplicateInNew = selectedProducts.find(
            (newProduct, newIndex) =>
                newIndex !== index2 && newProduct.codigo === product.codigo
        );
       // Verificar nombres duplicados entre los nuevos productos
        const nameDuplicateInNew = selectedProducts.find(
            (newProduct, newIndex) =>
                newIndex !== index2 && newProduct.nombre && newProduct.nombre.toLowerCase() === product.nombre.toLowerCase()
        );                
        //Adiciona un mensaje a un array, con referencia especifica del campo con codigo duplicado 
        if (codeDuplicate) {
            duplicateMessages.push(
                `Registro ${index}: Codigo duplicado (${product.codigo}).`
            );
        }
        //Adiciona un mensaje a un array, con referencia especifica del campo con nombre duplicado 
        if (nameDuplicate) {
            duplicateMessages.push(
                `Registro ${index}: Nombre duplicado (${product.nombre}).`
            );
        }
        // Adicionar mensaje si hay código duplicado entre los nuevos productos
        if (codeDuplicateInNew) {
            duplicateMessages.push(
                `Registro ${index}: Código duplicado (${product.codigo}) en los nuevos registros.`
            );
        }
        // Adicionar mensaje si hay nombre duplicado entre los nuevos productos
        if (nameDuplicateInNew) {
            duplicateMessages.push(
                `Registro ${index}: Nombre duplicado (${product.nombre}) en los nuevos registros.`
            );
        }        
        return {
            ...product,
            hasDuplicate: codeDuplicate || nameDuplicate, // Marca como duplicado
        };
        });
          if (duplicateMessages.length > 0) {
            alert(`Se encontraron duplicados:\n` + duplicateMessages.join("\n"));
            return;
        }
        return productsWithDuplicates;
    }
//
// Manejador de la adicion de filas al registrar nuevos suppliers
  const handleAddRow = () => {
    setNewProducts([...newProducts, { codigo: '', nombre: '', descripcion: '', id_categoria: '', categoria_nombre: '', checkboxEnabled: false }]);
  };


const handleClearAll = () => {
  // Verificar si algún registro tiene datos en cualquier campo
  const hasData = newProducts.some(product =>
    Object.values(product).some(value => value !== '' && value !== null && value !== false)
  );

  if (hasData) {
    // Preguntar si desea limpiar los registros si hay datos
    const confirmClear = window.confirm("Existen datos en los registros. ¿Deseas limpiarlos?");
    if (confirmClear) {
      // Crear 10 registros vacíos
      const emptyProducts = Array(10).fill().map(() => ({
        codigo: '',
        nombre: '',
        descripcion: '',
        id_categoria: '',
        categoria_nombre: '',
        checkboxEnabled: false,
      }));

      setNewProducts(emptyProducts);
      // Redirigir a la página 1
      setCurrentPage(1);
    }
  } else {
    // Crear 10 registros vacíos si no hay datos directamente
    const emptyProducts = Array(10).fill().map(() => ({
      codigo: '',
      nombre: '',
      descripcion: '',
      id_categoria: '',
      categoria_nombre: '',
      checkboxEnabled: false,
    }));

    setNewProducts(emptyProducts);
     // Redirigir a la página 1
    setCurrentPage(1);
  }
};

  //
  //Verificar si "Seleccionar todo" debe estar deshabilitado
  useEffect(() => {
  const hasEnabledCheckboxes = newProducts.some((product) => product.checkboxEnabled);

  // Si no hay checkboxes habilitados, desactivar y deseleccionar "Seleccionar todo"
  if (!hasEnabledCheckboxes) {
    setSelectAll(false);
  }
}, [newProducts]);
//
// Maneja el cambio en el checkbox de la cabecera para seleccionar o deseleccionar todos
  const handleSelectAllChange = () => {
    setSelectAll((prevSelectAll) => {
      const newSelectAllState = !prevSelectAll;
      setNewProducts((prevProducts) =>
        prevProducts.map((product) => ({
          ...product,
          isSelected: product.checkboxEnabled ? newSelectAllState : product.isSelected
        }))
      );
      return newSelectAllState;
    });
  };
//
// Maneja el cambio del control checkBox, si se selecciona al product identificado por su index se adiciona la propiedad isSelected con valor true
const handleCheckboxChange = (index) => {
  setNewProducts(prevProducts =>
    prevProducts.map((product, i) =>
      i === index
        ? { ...product, isSelected: !product.isSelected }// Cuando no existe la propiedad su valor se considera falsy, al negar se convierte en true
        : product
    )
  );
}
//
// Syncroniza el estado de los productos nuevos
const synchronizeStatesAdd = (selectedProducts) => {
    // Actualiza el estado de los productos nuevos (newProducts)
    setNewProducts((prevProducts) =>
        prevProducts.map((product) =>
            selectedProducts.some(
                (unsaved) => unsaved.codigo === product.codigo
            )
                ? { ...product, isSaved: true, hasDuplicate: false }
                : product
        )
    );
    // Agrega los productos guardados al estado principal (products)
    setProducts((prevProducts) => [
        ...prevProducts,
        ...selectedProducts.map((product) => ({
            ...product,
            isSelected: false,
            isSaved: true,
        })),
    ]);
    setSelectAll(false);
};
//

const handleAddNewProduct = () => {
    setIsAdding(true);
    setSearchTerm('');
    setFilteredProducts([]);
    
    // Generar un array de 10 objetos con los valores predeterminados
    const newRows = Array(10).fill().map(() => ({
        codigo: '', 
        nombre: '', 
        descripcion: '', 
        id_categoria: '', 
        categoria_nombre: '', 
        checkboxEnabled: false
    }));
    
    setNewProducts(newRows); // Establece el estado con las 10 nuevas filas
     // Redirigir a la página 1
    setCurrentPage(1);
};

//
//Maneja los cambios en los campos de la tabla al momento de adicionar productos
const handleInputChange = (index, field, e) => {
  const value = e.target.value;
  setNewProducts((prevNewProducts) => {
    // Crear una copia del estado anterior y actualizar solo el producto correspondiente
    const updatedProducts = prevNewProducts.map((product, index2) => {
      if (index2 === index) {
        // Actualizar el campo que cambió
        const updatedProduct = {
          ...product,
          [field]: value,
        };
        // Verificar si todos los campos obligatorios están llenos
        const isCodigoFilled = Boolean(updatedProduct.codigo);
        const isNombreFilled = Boolean(updatedProduct.nombre);
        // Validar si la categoría existe
        const selectedCategory = categoriesOptions.find(
          (category) => category.nombre === updatedProduct.categoria_nombre
        );
        // Si la categoría es válida, asignar el id correspondiente
        if (field === "categoria_nombre" && selectedCategory) {
          updatedProduct.id_categoria = selectedCategory.id;
        } else if (field === "categoria_nombre" && !selectedCategory) {
          updatedProduct.id_categoria = null; // Limpiar si no es válida
        }
        // Determinar si todos los campos requeridos están llenos y válidos
        const allFieldsFilled =
          isCodigoFilled &&
          isNombreFilled &&
          selectedCategory; // La categoría debe ser válida
        return {
          ...updatedProduct,
          checkboxEnabled: allFieldsFilled, // Asignar true o false explícitamente
          isSelected: allFieldsFilled ? product.isSelected : false

        };
      }
      return product;
    });
     // Llamar a validateField para procesar y limpiar los datos
     validateField(index, field, value, updatedProducts, setNewProducts);
    return updatedProducts;
  });
};
/* End add products */




  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const data = new Uint8Array(e.target.result);
      const workbook = XLSX.read(data, { type: "array" });
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(sheet);

      // 🚨 Aquí cada fila debe tener las columnas: codigo, nombre, descripcion, id_categoria
      console.log("📂 Datos importados:", rows);

   const currentToken = localStorage.getItem("token"); // 🔑 token siempre actualizado

      // Enviar al backend
      fetch("http://localhost:5000/api/uploadProductsExcel", {
        method: "POST",
        headers: {
        "Authorization": `Bearer ${currentToken}`, // 👈 aquí va el token
           "Content-Type": "application/json"
        },
        body: JSON.stringify(rows),
      })
        .then((res) => res.json())
        .then((res) => {
          alert(res.message || "Productos cargados con éxito");
        })
        .catch((err) => console.error("❌ Error cargando productos:", err));
    };
    reader.readAsArrayBuffer(file);
  };


    const handleUploadClick = () => {
    fileInputRef.current.click();
  };




return (
  <div className={styles.sectionPanel} >
      <h2 className='title'>{isAdding ? 'ADICIONAR  PRODUCTOS' : 'LISTA DE PRODUCTOS' }</h2>
      <div>
        {canAdd}
          <div className='navigation'> 
            <div className='sectionNavigation1'> 
              <button title={"Acceso directo: Shift + M"} onClick={handleShowAllProducts} >MOSTRAR PRODUCTOS</button>
            {canAdd && (
              <>
              <button
                title={"Acceso directo: Shift + A"}
                onClick={handleAddNewProduct}
                disabled={isAdding} // Deshabilita el botón si está en modo adición
                style={{
                  display: isAdding ? "none" : "inline-block", // Oculta el botón si está en modo adición
                  cursor: isAdding ? "not-allowed" : "pointer", // Cambia el cursor al estado adecuado
                }}
              >
                ADICIONAR NUEVO PRODUCTO
              </button>
                {/* 👉 Botón nuevo para cargar productos */}
              <button onClick={handleUploadClick}>CARGAR PRODUCTOS</button>
              <input
                type="file"
                ref={fileInputRef}
                style={{ display: "none" }}
                accept=".xlsx, .xls"
                onChange={handleFileUpload}
              />
              </>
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
                      placeholder="Buscar producto..."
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
            <th id={styles.PNum}>#</th>
            <th id={styles.PCodigo}>CÓDIGO</th>
            <th id={styles.PNombre}>NOMBRE</th>
            <th id={styles.PDescripcion}>DESCRIPCIÓN</th>
            <th id={styles.PCategoria}>CATEGORÍA</th>
             {isAdding?
                    <th id={styles.PCheck}>
                        <input
                            type="checkbox"
                            className="smallCheckbox"
                            checked={selectAll} //Controla el estado de la cabecera
                            onChange={handleSelectAllChange} //Cambia el estado de todos los checkboxes
                            disabled={!newProducts.some((product) => product.checkboxEnabled)} // Deshabilitar si no hay checkboxes habilitados
                        />
                    </th>
                    :<th id={styles.PAction}>ACCIONES</th>
              }
          </tr>
        </thead>
        <tbody>
          {isAdding
            // ? newProducts.map((newProduct, index) => (
            ? currentRows.map((newProduct, index) => (
                <tr 
                  key={index}
                        style={{
                             backgroundColor: newProduct.hasDuplicate ? "#ffe6e6" : "transparent",
                        }} 
                >
                  <td>{startIndex + index + 1}</td>
                  <td className={styles.tdInput}>
                    <input 
                        type="text"
                        value={newProduct.codigo}
                        onChange={(e)=>handleInputChange(startIndex+index, "codigo", e)}
                        disabled={newProduct.isSaved} // Deshabilita si el registro ya está guardado
                        placeholder="*"
                        ref={index === 0 ? codigoInputRef : null} // Asignar referencia al primer registro
                        className={styles.input}
                    />
                  </td>
                  <td className={styles.tdInput}>
                    <input 
                        type="text"
                        value={newProduct.nombre}
                        onChange={(e)=>handleInputChange(startIndex + index, "nombre", e)}
                        disabled={newProduct.isSaved} // Deshabilita si el registro ya está guardado
                        placeholder="*"
                    />
                  </td>
                  <td>
                    <input 
                        type="text"
                        value={newProduct.descripcion}
                        onChange={(e)=>handleInputChange(startIndex + index, "descripcion", e)}
                        disabled={newProduct.isSaved} // Deshabilita si el registro ya está guardado
                    />
                  </td>
                  <td>
                    <input
                        type="text"
                        value={newProduct.categoria_nombre}
                        onChange={(e)=>handleInputChange(startIndex + index, "categoria_nombre", e)}
                        disabled={newProduct.isSaved} // Deshabilita si el registro ya está guardado
                        list={`categoryList-${startIndex + index}`}
                        placeholder="*"
                    />
                    <datalist id={`categoryList-${startIndex + index}`}>
                      {categoriesOptions
                        .filter((category) =>
                          category.nombre
                            .toLowerCase()
                            .includes(newProduct.categoria_nombre.toLowerCase()) // Filtra resultados que coincidan con lo escrito
                        )
                        .slice(0, 6) // Limita a los primeros 10 resultados
                        .map((category) => (
                          <option key={category.id} value={category.nombre} />
                        ))}
                    </datalist>
                  </td>
                  <td>
                      <input
                        type="checkbox"
                        className="smallCheckbox"
                        checked={!!newProduct.isSelected}
                        onChange={(e)=>handleCheckboxChange(startIndex + index)}
                        disabled={!newProduct.checkboxEnabled || newProduct.isSaved} // Deshabilita si el registro ya está guardado
                      />
                  </td>
                </tr>
              ))
            // : filteredProducts
            : currentRows
            .sort((a, b) => a.nombre.localeCompare(b.nombre)) 
            .map((product, index) => (
               <tr
                  key={index}
                  onDoubleClick={() => handleEdit(index, product)} // Activar modo de edición al hacer doble clic
               >
                <td>{startIndex + index + 1}</td>
                <td>
                  {indexIsEditing.includes(index)?(
                  <input
                      type="text" 
                      value={editingProducts[index]?.codigo || ''}
                      onChange={(e)=>handleEditChange(index, "codigo", e)}
                      onKeyDown={(e) => handleKeyDown(e, index)} // Usa la función
                  />
                  ) : (
                    product.codigo
                  )}
                </td>
                <td>
                  {indexIsEditing.includes(index)?(
                  <input
                      type="text" 
                      value={editingProducts[index]?.nombre || ''}
                      onChange={(e)=>handleEditChange(index, "nombre", e)}
                      onKeyDown={(e) => handleKeyDown(e, index)} // Usa la función
                  />
                  ) : (
                    product.nombre
                  )}
                </td>
                <td>
                  {indexIsEditing.includes(index)?(
                  <input
                      type="text" 
                      value={editingProducts[index]?.descripcion || ''}
                      onChange={(e)=>handleEditChange(index, "descripcion", e)}
                      onKeyDown={(e) => handleKeyDown(e, index)} // Usa la función
                  />
                  ) : (
                    product.descripcion
                  )}
                </td>
                <td>
                  {indexIsEditing.includes(index) ? (
                <div>
                    <input
                      type="text"
                      value={editingProducts[index]?.categoria_nombre || ""}
                      onChange={(e) => handleEditChange(index, "categoria_nombre", e)}
                      list={`categoryList-${index}`}
                    />
                    <datalist 
                      id={`categoryList-${index}`}>
                      {categoriesOptions.map((category) => (
                      <option 
                          key={category.id} 
                          value={category.nombre} 
                        />
            ))}
                </datalist>
                </div>
                  ) : (
                    product.categoria_nombre
                  )}
                </td> 
                <td className={styles.PTDEdicion}>
                  {indexIsEditing.includes(index) ? (
                    <>
                      <button 
                        onClick={() => handleSave(index)}
                        disabled={!editingProducts[index]?.saveButtonEnabled}
                      > Guardar
                      </button>
                      <button onClick={() => setIndexIsEditing(indexIsEditing.filter((i) => i !== index))}>Cancelar</button>
                    </>
                  ) : (
                    <>
                    {canEdit && (
                      <button id={styles.PEditar}  onClick={() => handleEdit(index, product)}>Editar</button>
                    )}
                    {canDelete && (  
                      <button id={styles.PEliminar} onClick={() => handleDelete(product.id, product.nombre)}>Eliminar</button>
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
                        disabled={!newProducts.some(product => product.isSelected && !product.isSaved)} 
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
                      <button  title=' Av Pág' onClick={handleNextPage} disabled={currentPage === totalPages}>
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
                          TOTAL DE REGISTROS: <span className='total'>{filteredProducts.length}</span>
                        </span>
                      ) : (
                        <span>
                          {/* REGISTROS GUARDADOS: <span className='total'>{newProducts.length}</span> */}
                          <span>
                          REGISTROS GUARDADOS: <span className='total'>{newProducts.filter(product => product.isSaved).length}</span>
                        </span>
                        </span>
                      )}
                    </div>
          </div>
   </div>
 );
};
export default ListProductTable;


