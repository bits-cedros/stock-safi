
import { usePageTitle } from "../../hooks/usePageTitle";

import React, { useEffect, useState, useRef } from 'react';
import '../../styles/resets.css';
import styles from './InputRegisterTable.module.css';
import '../../styles/global.css';

import RejectedInputsTable from "./RejectInputTable";

import { useAuth } from "../../context/AuthContext";
import { useBroadcast } from "../../context/BroadcastProvider";//

const InputRegisterTable=()=>{

  const [focusedRow, setFocusedRow] = useState(null);


      const { sendMessage } = useBroadcast();//

      usePageTitle("Registro Ingreso de Productos");

      const { token } = useAuth();

      const [products,setProducts]= useState([]);
      const [supplies,setSupplies]= useState([]);

      //Para manejar el campo observacion
      const [editingIndex, setEditingIndex] = useState(null);
      const [tempText, setTempText] = useState("");
      const textareaRef = useRef(null);

      
      const [newRecordInputProducts, setNewRecordInputProducts] = useState(
        Array(10).fill().map(() => ({
          codigoProducto: '',
          nombreProducto: '',
          nitProveedor: '',
          nombreProveedor: '',
          numFactura: '',
          cantidad: '',
          precioUnitario: '',
          total: '',
          observacion: '',
          isSelected: false,
          isSaved: false
        }))
      );

      const [codeProductsOptions, setCodeProductsOptions] = useState([]);
      const [nameProductsOptions, setNameProductsOptions] = useState([]);
      const [nitSuppliesOptions, setNitSuppliesOptions] = useState([]);
      const [nameSuppliesOptions, setNameSuppliesOptions] = useState([]);
      const [selectAll, setSelectAll] = useState(false); // Estado para controlar el checkbox de la cabecera
      const [isHeaderCheckboxDisabled, setIsHeaderCheckboxDisabled] = useState(true);
      // const productRef=useRef(null);

// Estados para la paginación
  const [currentPage, setCurrentPage] = useState(1); // Página actual
  const [rowsPerPage] = useState(20); // Número de filas por página (puedes ajustarlo)

  // Calcular los datos visibles
  const totalRows = newRecordInputProducts.length;
  const totalPages = Math.ceil(totalRows / rowsPerPage); // Total de páginas
  const startIndex = (currentPage - 1) * rowsPerPage; // Índice de inicio
  const endIndex = startIndex + rowsPerPage; // Índice de fin
  const currentRows = newRecordInputProducts.slice(startIndex, endIndex);

  // Manejadores de navegación
  const handlePrevPage = () => setCurrentPage((prev) => Math.max(prev - 1, 1));
  const handleNextPage = () => setCurrentPage((prev) => Math.min(prev + 1, totalPages));
  const handleFirstPage = () => setCurrentPage(1);
  const handleLastPage = () => setCurrentPage(totalPages);

// 👉 Esta función recibe un registro rechazado y lo carga en la tabla de ingresos

const handleLoadRejected = (rejectedRecords) => {
  setNewRecordInputProducts((prev) => {
    let updated = [...prev];

    rejectedRecords.forEach((record) => {
      const emptyIndex = updated.findIndex(
        (r) =>
          !r.codigoProducto &&
          !r.nombreProducto &&
          !r.nitProveedor &&
          !r.nombreProveedor
      );

      const newRecord = {
        codigoProducto: record.codigoProducto || '',             // clave correcta
        nombreProducto: record.nombreProducto || '',
        nitProveedor: record.nitProveedor || '',        // clave correcta
        nombreProveedor: record.nombreProveedor || '',
        numFactura: record.num_factura || '',
        cantidad: record.cantidad || '',
        precioUnitario: record.precio_unitario || '',
        total:
          record.cantidad && record.precio_unitario
            ? Number(record.cantidad * record.precio_unitario).toFixed(2)
            : '',
        observacion: record.observacion || '',
        isSelected: false,
        isSaved: false,
      };

      if (emptyIndex !== -1) {
        updated[emptyIndex] = newRecord;
      } else {
        updated.push(newRecord);
      }
    });

    return updated;
  });

  alert(`${rejectedRecords.length} registro(s) cargado(s) para corrección ✅`);
};


 //Para manejar cierre al hacer clic fuera:observaciones
 useEffect(() => {
  const handleClickOutside = (e) => {
    if (textareaRef.current && !textareaRef.current.contains(e.target)) {
      setEditingIndex(null);
    }
  };
  document.addEventListener("mousedown", handleClickOutside);
  return () => document.removeEventListener("mousedown", handleClickOutside);
}, []);


  //
  // Maneja el evento de los accesos directos 
  useEffect(() => {
  const handleKeyDown = (event) => {
    // Combinaciones con Shift
    if (event.shiftKey) {
      switch (event.code) {
        case "KeyA": // Shift + A
          event.preventDefault();
            handleAddRow(); // Ejecutar cuando está en modo adición
        break;
        case "KeyL": // Shift + L
          event.preventDefault();
          handleClearAll();
          break;
        case "KeyG": // Shift + G
          event.preventDefault();
          handleSaveAll();
          break;
        default:
          break;
      }
    } else {
      // Teclas sin Shift
      switch (event.code) {
        case "ArrowRight": // Flecha Derecha
          event.preventDefault();
          handleNextPage();
          break;
        case "ArrowLeft": // Flecha Izquierda
          event.preventDefault();
          handlePrevPage();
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
},[products,newRecordInputProducts]); // Dependencia para que el efecto escuche cambios en `isAdding`
//
    useEffect(()=>{ 
        const fetchProducts = async ()=>{ 
            try {
                const response=await fetch('http://localhost:5000/api/getProducts', {
                headers: {
                "Authorization": `Bearer ${token}`, // 👈 aquí va el token
                "Content-Type": "application/json"
            }
        });
                const products=await response.json();
                const codeProductsOpt=products.map(product=>({
                    value:product.codigo,
                    label:product.codigo,
                    name:product.nombre,
                     descripcion: product.descripcion // 👈 añadir
                }));
                const nameProductsOpt=products.map(product=>({
                    value:product.nombre,
                    label:product.nombre,
                    code:product.codigo,
                     descripcion: product.descripcion // 👈 añadir
                }));
                setProducts(products);
                setCodeProductsOptions(codeProductsOpt);
                setNameProductsOptions(nameProductsOpt);
            } catch (error) {
                    console.error('Error al obtener las categorias:',error); 
            }
        }
        fetchProducts();
    },[]);

    useEffect(()=>{
    const fetchSupplies = async ()=>{
        try {
            const response=await fetch('http://localhost:5000/api/getSuppliers', {
            headers: {
            "Authorization": `Bearer ${token}`, // 👈 aquí va el token
            "Content-Type": "application/json"
        }
    });
            const supplies=await response.json() ;
            const nitSuppliesOpt=supplies.map(supplie=>({
                    value:supplie.nit,
                    label:supplie.nit,
                    name:supplie.nombre,
                    contacto:supplie.contacto
            }));
            const nameSuppliesOpt=supplies.map(supplie=>({
                    value:supplie.nombre,
                    label:supplie.nombre,
                    nit:supplie.nit,
                    contacto:supplie.contacto
            }));
                setSupplies(supplies);
                setNitSuppliesOptions(nitSuppliesOpt);
                setNameSuppliesOptions(nameSuppliesOpt);
        } catch (error) {
            console.log('Error al obtener los supplies');
        }
    }
    fetchSupplies();
},[]);

// Maneja la adicion de filas 
const handleAddRow = () =>{ 
      setNewRecordInputProducts([...newRecordInputProducts,{ 
        codigoProducto: '',
        nombreProducto: '', 
        nitProveedor: '',
        nombreProveedor:'',
        numFactura: '',
        cantidad:'',
        precioUnitario:'',
        total:'',
        observacion:'',
        isDisable: true,     // 👈 necesario
        isSelected: false,   // 👈 necesario
        isSaved: false       // 👈 necesario
}]);
};
const handleClearAll = () => {
  // Verificar si algún registro tiene datos en cualquier campo
  const hasData = newRecordInputProducts.some(product =>
    Object.values(product).some(value => value !== '' && value !== null && value!=false && value!=true)
  );

  if (hasData) {
    // Preguntar si desea limpiar los registros si hay datos
    const confirmClear = window.confirm("Existen datos en los registros. ¿Deseas limpiarlos?");
    if (confirmClear) {
      // Crear 10 registros vacíos
      const emptyProducts = Array(10).fill().map(() => ({
        codigoProducto: '',
        nombreProducto: '',
        nitProveedor: '',
        nombreProveedor: '',
        numFactura: '',
        cantidad: '',
        precioUnitario: '',
        total: '',
        observacion: '',
        isDisable: true,     // 👈 necesario
        isSelected: false,   // 👈 necesario
        isSaved: false       // 👈 necesario
      }));

      setNewRecordInputProducts(emptyProducts);
      // Redirigir a la página 1
      setCurrentPage(1);
      // alert("Todos los registros han sido limpiados.");
    }
  } else {
    // Crear 10 registros vacíos si no hay datos directamente
    const emptyProducts = Array(10).fill().map(() => ({
      codigoProducto: '',
      nombreProducto: '',
      nitProveedor: '',
      nombreProveedor: '',
      numFactura: '',
      cantidad: '',
      precioUnitario: '',
      total: '',
      observacion: '',
      isDisable: true,     // 👈 necesario
      isSelected: false,   // 👈 necesario
      isSaved: false       // 👈 necesario
    }));

    setNewRecordInputProducts(emptyProducts);
      // Redirigir a la página 1
    setCurrentPage(1);
  }
};

// Calcula el número de registros guardados
  const savedCount = newRecordInputProducts.filter(product => product.isSaved).length;
//
// Maneja el ingreso de varios registros de productos
const handleSaveAll = async () => {
  try {
    // Filtrar registros seleccionados y no guardados
    const selectedProducts = newRecordInputProducts.filter(
      (product) => product.isSelected && !product.isSaved
    );
    if (selectedProducts.length === 0) {
      alert("No hay registros seleccionados para guardar.");
      return;
    }
   
    // Convertir los registros seleccionados al formato requerido
    const productsWithDate = selectedProducts.map((product) => {
    // Crear la fecha actual
    const now = new Date();
     if (product.observacion === "") {
                product.observacion = null;
    }
    // Formatear la fecha al estilo MySQL
    const formattedDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;

      // Convertir los registros no guardados al formato requerido
      return{
        codigo: product.codigoProducto,
        nit_proveedor: product.nitProveedor,
        num_factura: product.numFactura,
        cantidad: product.cantidad,
        precio_unitario: product.precioUnitario,
        fecha: formattedDate, // Fecha en foramto MySQL
        observacion: product.observacion,
      }
    });
    // Enviar los registros al servidor
    // const response = await fetch("http://localhost:5000/api/inputRegister", {
    const response = await fetch("http://localhost:5000/api/inputRegisterPending", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${token}`, // 👈 aquí va el token
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ products: productsWithDate }),
    });
    if (response.ok) {
      alert(
        `${productsWithDate.length} ${
          productsWithDate.length > 1
            ? "ingresos han sido registrados con éxito."
            : "ingreso ha sido registrado con éxito."
        }`
      );
      // Actualizar estado para marcar registros guardados
      setNewRecordInputProducts((prevProducts) =>
        prevProducts.map((product) =>
        selectedProducts.some((unsaved) => unsaved.codigoProducto === product.codigoProducto)
            ? { ...product, isSaved: true } // Marcar como guardado
            : product
        )
      );
    
    // Notificar a otras pestañas/componentes
    sendMessage({ type: "newInput" });

    setSelectAll(false); 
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
//
// Función para validar campos
const validateField = (field, value) => {
  if ((field === "cantidad" || field === "precioUnitario") && /^[\.\-]/.test(value)) {
    return false; // No permitir valores que comiencen con punto o signo negativo
  }

  if ((field === "cantidad" || field === "precioUnitario") && value !== "" && !/^(0|[1-9]\d*)(\.\d+)?$/.test(value)) {
    return false; // Validar números válidos
  }

  if (field === "nitProveedor" || field === "numFactura") {
    return /^\d*$/.test(value); // Solo permitir dígitos
  }

  return true; // Sin restricciones para otros campos
};
//
// Función handleChange con validación
const handleChange = (index, field, value) => {
  const updatedNewRecordInputProducts = [...newRecordInputProducts];

  // Validar el campo antes de procesarlo
  if (!validateField(field, value)) {
    return; // Salir si la validación falla
  }

  // Lógica específica por campo
  if (field === "cantidad" || field === "precioUnitario") {
    updatedNewRecordInputProducts[index][field] = value;

    const cantidad = parseFloat(updatedNewRecordInputProducts[index].cantidad) || 0;
    const precioUnitario = parseFloat(updatedNewRecordInputProducts[index].precioUnitario) || 0;
    const total = cantidad * precioUnitario;
    updatedNewRecordInputProducts[index].total = parseFloat(total.toFixed(2));

  } else if (field === "codigoProducto") {
  const inputValue = value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 3);

  updatedNewRecordInputProducts[index][field] = inputValue;

  // buscar producto solo si coincide exacto
  const selectedProduct = codeProductsOptions.find(
    (product) => product.value === inputValue
  );

  if (selectedProduct) {
    updatedNewRecordInputProducts[index]["nombreProducto"] = selectedProduct.name.toUpperCase();
  } else {
    updatedNewRecordInputProducts[index]["nombreProducto"] = "";
  }

} else if (field === "nombreProducto") {
  const inputValue = value.toUpperCase();

  updatedNewRecordInputProducts[index][field] = inputValue;

  const selectedProduct = nameProductsOptions.find(
    (product) => product.value === inputValue
  );

  if (selectedProduct) {
    updatedNewRecordInputProducts[index]["codigoProducto"] = selectedProduct.code.toUpperCase();
  } else {
    updatedNewRecordInputProducts[index]["codigoProducto"] = "";
  }

  } else if (field === "nitProveedor") {
    updatedNewRecordInputProducts[index][field] = value;
    const selectedSupplie = nitSuppliesOptions.find((supplie) => supplie.value === value);

    updatedNewRecordInputProducts[index]["nombreProveedor"] = selectedSupplie
      ? selectedSupplie.name.toUpperCase()
      : "";
  } else if (field === "nombreProveedor") {
    updatedNewRecordInputProducts[index][field] = value.toUpperCase();
    const selectedSupplie = nameSuppliesOptions.find((supplie) => supplie.value === value.toUpperCase());

    updatedNewRecordInputProducts[index]["nitProveedor"] = selectedSupplie
      ? selectedSupplie.nit.toUpperCase()
      : "";
  } else if (field === "numFactura" || field === "observacion") {
    updatedNewRecordInputProducts[index][field] = value.toUpperCase();
  }
  // Actualizar estado
  setNewRecordInputProducts(updatedNewRecordInputProducts);
};
//
// Filtrado comun para codigo, nombre de productos y nit, nombre de proveedor 
   const filterOptions = (options, inputValue) => {
    return options.filter(option =>
      option.value.toLowerCase().includes(inputValue.toLowerCase())
    );
  };
  //
  // Actualizar el estado de habilitación del checkbox de la cabecera
  useEffect(() => {
    const hasEnabledCheckboxes = newRecordInputProducts.some(handleCheckboxState);
    setIsHeaderCheckboxDisabled(!hasEnabledCheckboxes);
  }, [newRecordInputProducts]);
  //
  // Manejar la selección/deselección masiva
  const handleSelectAllChange = () => {
    setSelectAll((prevSelectAll) => {
      const newSelectAllState = !prevSelectAll;

      setNewRecordInputProducts((prevProducts) =>
        prevProducts.map((product) => {
          if (handleCheckboxState(product)) {
            return {
              ...product,
              isSelected: newSelectAllState,
            };
          }
          return product; // Mantener sin cambios los registros que no cumplen las condiciones
        })
      );

      return newSelectAllState;
    });
  };
  //
  // Verificar que todos los campos obligatorios estén completos
  const handleCheckboxState = (newRecordInputProduct) => {
  const requiredFieldsFilled =
    newRecordInputProduct.codigoProducto &&
    newRecordInputProduct.nombreProducto &&
    newRecordInputProduct.nitProveedor &&
    newRecordInputProduct.nombreProveedor &&
    newRecordInputProduct.numFactura &&
    newRecordInputProduct.cantidad > 0 &&
    newRecordInputProduct.precioUnitario > 0;
  return !newRecordInputProduct.isSaved && requiredFieldsFilled;
};

 // 👇 este bloque lo colocas aquí
  const activeProduct = focusedRow !== null ? newRecordInputProducts[focusedRow] : null;
  const productDetail = activeProduct
    ? products.find(p => p.codigo === activeProduct.codigoProducto)
    : null;

  // 🔹 cálculo del proveedor activo
const activeRow = focusedRow !== null ? newRecordInputProducts[focusedRow] : null;

const providerDetail = activeRow
  ? supplies.find(p =>
      p.nit === activeRow.nitProveedor ||
      p.nombre?.toUpperCase() === activeRow.nombreProveedor?.toUpperCase()
    )
  : null;


return(
    <div className='sectionPane'>
      <div className='sectionHead'>
        <div className='RTitulo1'>
          <h2 className='title'>REGISTRO </h2>
          <h2 className='title'>INGRESO DE PRODUCTOS</h2>
        </div>
        <div className='RTitulo2'>
                <span className="asterisk-note">
                    Los campos marcados con asterisco (*) son obligatorios
                </span>
        </div>
      </div>
       <table className='table'>
            <thead>
                <tr>
                    <th id={styles.INum}>#</th>
                    <th id={styles.ICodigoProducto}>CÓDIGO</th>
                    <th id={styles.INombreProducto}>NOMBRE DE PRODUCTO</th>
                    <th id={styles.INitProveedor}>NIT</th>
                    <th id={styles.INombreProveedor}>NOMBRE DE PROVEEDOR</th>
                    <th id={styles.IFactura}>FACTURA</th>
                    <th id={styles.ICantidad}>CANTIDAD</th>
                    <th id={styles.IPrecioUnitario}>PRECIO</th>
                    <th id={styles.ITotal}>TOTAL</th>
                    <th id={styles.IObservacion}>OBSERVACION</th>
                    <th id={styles.ICheck}>
                        <input
                          type="checkbox"
                          className="small-checkbox"
                          checked={selectAll} // Controla el estado de la cabecera
                          onChange={handleSelectAllChange} // Cambia el estado de todos los checkboxes
                          disabled={isHeaderCheckboxDisabled} // Se deshabilita según el estado calculado
                        />
                    </th> 
                </tr>
            </thead>
            <tbody>
              {/* {newRecordInputProducts.map((newRecordInputProduct,index)=>( */}
              {currentRows.map((newRecordInputProduct,index)=>(
                <tr key={index} className='RRow'>
                    <td>{startIndex + index + 1}</td>
                    <td>
                        <input
                          type="text"
                          value={newRecordInputProduct.codigoProducto}
                          placeholder="*"
                          onChange={(e) => handleChange(startIndex + index, 'codigoProducto', e.target.value)}
                          list={`newRecordProductCode-${startIndex + index}`}
                          disabled={newRecordInputProduct.isSaved} // Deshabilita si el registro ya está guardado
                           onFocus={() => setFocusedRow(startIndex + index)} // 👈 fila en foco
                        />
                        <datalist 
                           id={`newRecordProductCode-${startIndex + index}`}>
                            {filterOptions(codeProductsOptions, newRecordInputProduct.codigoProducto)
                                .slice(0, 6)
                                .map((product) => ( 
                            <option 
                            key={product.label} 
                            value={product.value} 
                            />
                        ))} 
                        </datalist>
                    </td>
                    <td>
                        <input
                          type="text"
                          value={newRecordInputProduct.nombreProducto??''}
                          placeholder="*"
                          onChange={(e) => handleChange(startIndex + index, 'nombreProducto', e.target.value)}
                          list={`newRecordProductName-${startIndex + index}`}
                          disabled={newRecordInputProduct.isSaved} // Deshabilita si el registro ya está guardado
                           onFocus={() => setFocusedRow(startIndex + index)} // 👈 fila en foco
                        />
                        <datalist 
                           id={`newRecordProductName-${startIndex + index}`}>
                            {filterOptions(nameProductsOptions, newRecordInputProduct.nombreProducto)
                                .slice(0, 6)
                                .map((product,idx) => ( 
                            <option 
                            // key={product.label} 
                            key={`${product.value}-${idx}`} // combinación segura
                            value={product.value} 
                            />
                        ))} 
                        </datalist>
                    </td>
                    <td>
                        <input
                          type="text"
                          value={newRecordInputProduct.nitProveedor}
                          placeholder="*"
                          onChange={(e) => handleChange(startIndex + index, 'nitProveedor', e.target.value)}
                          list={`newRecordSupplieNit-${startIndex + index}`}
                          disabled={newRecordInputProduct.isSaved} // Deshabilita si el registro ya está guardado
                           onFocus={() => setFocusedRow(startIndex + index)} // 👈 fila en foco
                        />
                        <datalist 
                           id={`newRecordSupplieNit-${ startIndex + index}`}>
                             {filterOptions(nitSuppliesOptions, newRecordInputProduct.nitProveedor)
                                .slice(0, 6)
                                .map((supplier, idx) => ( 
                            <option 
                            // key={supplier.nit} 
                            key={`${supplier.value}-${idx}`} // combinación segura
                            value={supplier.value} 
                            />
                        ))} 
                        </datalist>
                    </td>
                    <td>
                        <input
                          type="text"
                          value={newRecordInputProduct.nombreProveedor}
                          placeholder="*"
                          onChange={(e) => handleChange(startIndex + index, 'nombreProveedor', e.target.value)}
                          list={`newRecordSupplieName-${startIndex + index}`}
                          disabled={newRecordInputProduct.isSaved} // Deshabilita si el registro ya está guardado
                           onFocus={() => setFocusedRow(startIndex + index)} // 👈 fila en foco
                        />
                        <datalist 
                           id={`newRecordSupplieName-${startIndex + index}`}>
                             {filterOptions(nameSuppliesOptions, newRecordInputProduct.nombreProveedor)
                                .slice(0, 6)
                                .map((supplier, idx) => ( 
                            <option 
                            // key={supplier.nombre} 
                            key={`${supplier.value}-${idx}`} // combinación segura
                            value={supplier.value} 
                            />
                        ))} 
                        </datalist>
                    </td>
                    <td>
                        <input
                          className='RNum'
                          type="text" 
                          value={newRecordInputProduct.numFactura} 
                          placeholder="*"
                          onChange={(e) => handleChange(startIndex + index, 'numFactura', e.target.value)} 
                          disabled={newRecordInputProduct.isSaved} // Deshabilita si el registro ya está guardado
                           onFocus={() => setFocusedRow(startIndex + index)} // 👈 fila en foco
                        />
                    </td>
                    <td>
                        <input 
                          className='RNum'
                          type="number" 
                          min={0}
                          value={newRecordInputProduct.cantidad??''} 
                          placeholder="*"
                          onChange={(e) => handleChange(startIndex + index, 'cantidad', e.target.value)} 
                          disabled={newRecordInputProduct.isSaved} // Deshabilita si el registro ya está guardado
                           onFocus={() => setFocusedRow(startIndex + index)} // 👈 fila en foco
                        />
                    </td>
                    <td>
                        <input
                            className='RNum'
                            type="number"
                            min={0}
                            value={newRecordInputProduct.precioUnitario}
                            placeholder="*"
                            onChange={(e) => handleChange(startIndex + index, 'precioUnitario', e.target.value)}
                            disabled={newRecordInputProduct.isSaved} // Deshabilita si el registro ya está guardado
                             onFocus={() => setFocusedRow(startIndex + index)} // 👈 fila en foco
                        />
                        
                    </td>
                    <td className='RTotal'>
                        <div id='RTotalD'>{newRecordInputProducts[startIndex + index].cantidad && newRecordInputProducts[startIndex + index].precioUnitario
                        ? Number(newRecordInputProducts[startIndex + index].total).toFixed(2)
                        : '-'}</div>
                    </td>

                    <td style={{ position: "relative" }}>
  
                        <input
                        type="text"
                        value={newRecordInputProduct.observacion || ""}
                        // placeholder="Observación"
                        onFocus={() => {
                          // marcar fila activa siempre
                          setFocusedRow(startIndex + index);

                          // además tu lógica existente
                          if (!newRecordInputProduct.isSaved) {
                            setEditingIndex(startIndex + index);
                            setTempText(newRecordInputProduct.observacion || "");
                          }
                        }}

                        onChange={() => {}} // 👈 evita warnings de React, aunque no hace nada
                        disabled={newRecordInputProduct.isSaved}
                        style={{ width: "100%" }}
                      />

                        {editingIndex === startIndex + index && (
                          <div
                            ref={textareaRef}
                            style={{
                              position: "absolute",
                              top: "100%",
                              left:-5,
                              width: "200px",
                              background: "#fff",
                              border: "1px solid #ccc",
                              borderRadius: "6px",
                              padding: "8px",
                              zIndex: 20,
                            }}
                          >
                            <textarea
                              value={tempText}
                              onChange={(e) => setTempText(e.target.value)}
                              rows={4}
                              style={{ width: "100%" }}
                              autoFocus
                              onBlur={() => {
                                handleChange(startIndex + index, "observacion", tempText);
                                setEditingIndex(null);
                              }}
                            />
                          </div>
                        )}
                      </td>


                    <td>
                          <input
                          type="checkbox"
                          className="smallCheckbox"
                          // checked={newRecordInputProduct.isSelected}
                          checked={!!newRecordInputProduct.isSelected}
                          onChange={(e) => {
                              const isSelected = e.target.checked;
                              setNewRecordInputProducts((prevProducts) =>
                                prevProducts.map((p, i) =>
                                  i === startIndex + index ? { ...p, isSelected } : p
                                )
                              );
                          }}
                          disabled={!handleCheckboxState(newRecordInputProduct)} // Deshabilitar individualmente según la lógica
                        />
                    </td>
                </tr>
              ))}
            </tbody>
        </table>

      <div style={{ display: "flex", justifyContent: "space-between", marginTop: "1rem" }}>
  {/* detalle de producto (izquierda) */}
  {productDetail && (
    <div className="product-description"
         style={{
           flex: 1,
           marginRight: "1rem",
           padding: "1rem",
           border: "1px solid #ccc",
           borderRadius: "8px",
           background: "#eff9ecff"
         }}>
      <h4>Producto (fila {focusedRow + 1}):</h4>
      <p><strong>Código:</strong> {productDetail.codigo}</p>
      <p><strong>Nombre:</strong> {productDetail.nombre}</p>
      <p><strong>Descripción:</strong> {productDetail.descripcion}</p>
    </div>
  )}

  {/* detalle de proveedor (derecha) */}
  {providerDetail && (
    <div className="provider-description"
         style={{
           flex: 1,
           marginLeft: "1rem",
           padding: "1rem",
           border: "1px solid #ccc",
           borderRadius: "8px",
           background: "#eff9ecff"
         }}>
      <h4>Proveedor (fila {focusedRow + 1}):</h4>
      <p><strong>NIT:</strong> {providerDetail.nit}</p>
      <p><strong>Nombre:</strong> {providerDetail.nombre}</p>
      <p><strong>Contacto:</strong> {providerDetail.contacto}</p>
    </div>
  )}
</div>

        <div className='RSectionOptions'>
            <div className='RSectionSubOption1'>
                <div><button onClick={handleAddRow}>ADICIONAR FILA</button></div>
                <div><button onClick={handleClearAll}>LIMPIAR TODO</button></div>
                <div><button 
                  onClick={handleSaveAll}
                  disabled={!newRecordInputProducts.some(product => product.isSelected && !product.isSaved)} 
                >
                  GUARDAR INGRESOS</button></div>
            </div>
            <div className='RSectionOption2'>
                  {/* Controles de Paginación  */}
                    <>
                        <div className="pagination">
                          <button onClick={handleFirstPage} disabled={currentPage === 1}>
                            Primera
                          </button>
                          <button title='<-' onClick={handlePrevPage} disabled={currentPage === 1}>
                            Anterior
                          </button>
                          <span>
                            Página {currentPage} de {totalPages}
                          </span>
                          <button  title='->' onClick={handleNextPage} disabled={currentPage === totalPages}>
                            Siguiente
                          </button>
                          <button onClick={handleLastPage} disabled={currentPage === totalPages}>
                            Última
                          </button>
                        </div>
                    </>
            </div>
            <div className='RSectionOption3'>
              <div className='totalRegistros'>
                            REGISTROS GUARDADOS: <span className='total'>{savedCount}</span>
              </div>
            </div>
        </div>
        {/* <RejectedInputsTable/> */}
        <RejectedInputsTable onLoadToMain={handleLoadRejected} />

    </div>
    

)};
export default InputRegisterTable;