
import { usePageTitle } from "../../hooks/usePageTitle";


import React, { useState, useEffect, useRef } from "react";
 
import '../../styles/resets.css';
import styles from './OutputRegisterTable.module.css';
import '../../styles/global.css';


import RejectedOutputsTable from "./RejectOutputTable";

import { useAuth } from "../../context/AuthContext";
import { useBroadcast } from "../../context/BroadcastProvider";//

const OutputRegisterTable=()=>{

const [focusedRow, setFocusedRow] = useState(null);

      const { sendMessage } = useBroadcast();//

      usePageTitle("Registro Salida de Productos");

      const { token } = useAuth();

      const [products,setProducts]= useState([]);
      const [employees,setEmployees]= useState([]);
      const [branchesOffice,setBranchesOffice]=useState([]);
      const [stocks,setStocks]=useState([]);
    
       //Para manejar el campo observacion
      const [editingIndex, setEditingIndex] = useState(null);
      const [tempText, setTempText] = useState("");
      const textareaRef = useRef(null);
 
      const [newRecordOutputProducts, setNewRecordOutputProducts] = useState(
          Array(10).fill().map(() => ({
            codigoProducto: '',
            nombreProducto: '',
            cantidadEnStock: '',
            cantidadRetirar: '',
            saldoEnStock: '',
            nombreReceptor: '',
            nombreSucursal: '',
            observacion: '',
            isDisable: true,
            isSelected: false,
            isSaved: false, // 👈 ¡Agregar esto!
          }))
        );
      const [codeProductsOptions, setCodeProductsOptions] = useState([]);
      const [nameProductsOptions, setNameProductsOptions] = useState([]);
      const [employeesOptions, setEmployeesOptions] = useState([]);
      const [branchesOfficeOptions, setBranchesOfficeOptions] = useState([]);
      const [selectAll, setSelectAll] = useState(false); // Estado para controlar el checkbox de la cabecera
      const [isHeaderCheckboxDisabled, setIsHeaderCheckboxDisabled] = useState(true);
      const [saved, setSaved] = useState(false);

      // Crear referencias para los campos
       const fieldCountOutput = useRef(null); // Campo Cantidad a retirar

  // Estados para la paginación
  const [currentPage, setCurrentPage] = useState(1); // Página actual
  const [rowsPerPage] = useState(20); // Número de filas por página (puedes ajustarlo)

  // Calcular los datos visibles
  const totalRows = newRecordOutputProducts.length;
  const totalPages = Math.ceil(totalRows / rowsPerPage); // Total de páginas
  const startIndex = (currentPage - 1) * rowsPerPage; // Índice de inicio
  const endIndex = startIndex + rowsPerPage; // Índice de fin
  const currentRows = newRecordOutputProducts.slice(startIndex, endIndex);

  // Manejadores de navegación
  const handlePrevPage = () => setCurrentPage((prev) => Math.max(prev - 1, 1));
  const handleNextPage = () => setCurrentPage((prev) => Math.min(prev + 1, totalPages));
  const handleFirstPage = () => setCurrentPage(1);
  const handleLastPage = () => setCurrentPage(totalPages);

const handleLoadRejectedOutputs = (rejectedRecords) => {
  setNewRecordOutputProducts((prev) => {
    let updated = [...prev];

    rejectedRecords.forEach((record) => {
      const emptyIndex = updated.findIndex(
        (r) =>
          !r.codigoProducto &&
          !r.nombreProducto &&
          !r.usuarioAsignado
      );

      const newRecord = {
        codigoProducto: record.codigoProducto || "",
        nombreProducto: record.nombreProducto || "",
        usuarioAsignado: record.usuarioAsignado || "",
        cantidad: record.cantidad || "",
        observacion: record.observacion || "",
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

  alert(`${rejectedRecords.length} registro(s) de salida cargado(s) ✅`);
};




  //Para manejar cierre al hacer clic fuera: Observaciones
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
},[products,newRecordOutputProducts]); // Dependencia para que el efecto escuche cambios en `isAdding`

//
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
                    name:product.nombre
              }));
              const nameProductsOpt=products.map(product=>({
                    value:product.nombre,
                    label:product.nombre,
                    code:product.codigo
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
  .filter(employee => employee && employee.ci && employee.nombres) // asegura que hay datos mínimos
  .map(employee => ({
    id: employee.ci,
    value: `${employee.paterno || ''} ${employee.materno || ''} ${employee.nombres || ''}`.trim()
}));
                setEmployees(employees);
                setEmployeesOptions(employeesOpt);
        } catch (error) {
            console.log('Error al obtener los empleados');
        }
    }
    fetchEmployees();
    },[token]);

    useEffect(()=>{
      const fetchBranchesOffice=async ()=>{
        try {
          const response=await fetch ('http://localhost:5000/api/getBranches', {
          headers: {
          "Authorization": `Bearer ${token}`, // 👈 aquí va el token
          "Content-Type": "application/json"
        }
    });
          const branchesOffice=await response.json();
          const branchesOfficeOpt=branchesOffice.map(brancheOffice=>({
            id:brancheOffice.id,
            value:brancheOffice.nombre_ciudad + ' ' + brancheOffice.nombre_sucursal,
          })
          )
          setBranchesOffice(branchesOffice);
          setBranchesOfficeOptions(branchesOfficeOpt);
        } catch (error) {
          console.log('Error al obtener las sucursales');
        }
      }
      fetchBranchesOffice();
    },[token]);

    useEffect(()=>{
      const fetchStock = async ()=>{
          try {
              const response=await fetch('http://localhost:5000/api/getStock', {
          headers: {
          "Authorization": `Bearer ${token}`, // 👈 aquí va el token
          "Content-Type": "application/json"
        }
    });
              const stocks=await response.json();
              setStocks(stocks);
          } catch (error) {
              console.log('Error al obtener los stock');
          }
      }

      fetchStock();
    },[saved]);


// Maneja la adicion de filas
const handleAddRow = () =>{ 
      setNewRecordOutputProducts([...newRecordOutputProducts,{ codigoProducto: '', nombreProducto: '', nombreSucursal:'', cantidadEnStock: '', cantidadRetirar:'',  saldoEnStock: '', nombreReceptor:'', observacion:'', isSelected:false, isDisable:true}]);
};

const handleClearAll = () => {
  // Verificar si algún registro tiene datos en cualquier campo
  const hasData = newRecordOutputProducts.some(product =>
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
            nombreSucursal: '',
            cantidadEnStock: '',
            cantidadRetirar: '',
            saldoEnStock: '',
            nombreReceptor: '',
            observacion: '',
            sDisable: true,     // 👈 necesario
            isSelected: false,   // 👈 necesario
            isSaved: false       // 👈 necesario
      }));

      setNewRecordOutputProducts(emptyProducts);
      // Redirigir a la página 1
      setCurrentPage(1);
      // alert("Todos los registros han sido limpiados.");
    }
  } else {
    // Crear 10 registros vacíos si no hay datos directamente
    const emptyProducts = Array(10).fill().map(() => ({
            codigoProducto: '',
            nombreProducto: '',
            nombreSucursal: '',
            cantidadEnStock: '',
            cantidadRetirar: '',
            saldoEnStock: '',
            nombreReceptor: '',
            observacion: '',
            isDisable: true,     // 👈 necesario
            isSelected: false,   // 👈 necesario
            isSaved: false       // 👈 necesario
    }));

    setNewRecordOutputProducts(emptyProducts);
      // Redirigir a la página 1
      setCurrentPage(1);
  }
};


//
// Calcula el número de registros guardados
  const savedCount = newRecordOutputProducts.filter(product => product.isSaved).length;
//
// Maneja las salidas de varios registros de productos 
const handleSaveAll = async () => {
  try {
    // Filtrar registros seleccionados y no guardados
    const selectedProducts = newRecordOutputProducts.filter(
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
  
    // Buscar el codigo del receptor en funcion al nombre concatenado
    const employeeSelected=employeesOptions.find(employee=>employee.value===product.nombreReceptor);
    const brancheOfficeSelected=branchesOfficeOptions.find(brancheOffice=>brancheOffice.value===product.nombreSucursal);

  return {
    codigo: product.codigoProducto,
    ci_receptor: employeeSelected.id,
    id_sucursal: brancheOfficeSelected.id,
    cantidadRetirar: product.cantidadRetirar,
    fecha: formattedDate, // Fecha en formato MySQL
    observacion: product.observacion,
   };
  });    

    // Enviar los registros al servidor
    // const response = await fetch("http://localhost:5000/api/outputRegister", {
    const response = await fetch("http://localhost:5000/api/outputRegisterPending", {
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
      setSaved(true);
      // Actualizar estado para para marcar registros guardados
      setNewRecordOutputProducts((prevProducts) =>
        prevProducts.map((product) =>
          selectedProducts.some((selected) => selected.codigoProducto === product.codigoProducto)
            ? { ...product, isSaved: true} // Marcar como guardado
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

// Manejar los cambios en los campos de la tabla 
const handleChange = (index, field, value) => {
  // Crear una copia profunda del estado actual
  const updateNewRecordOutputProducts = newRecordOutputProducts.map(record => ({ ...record }));

  if (field === "cantidadRetirar") {
    if (/^[\.\-]/.test(value)) {
      return; // Salir si el valor no es válido
    }
    const cantidadRetirar = parseFloat(value) || 0;
    const cantidadEnStock = parseFloat(updateNewRecordOutputProducts[index].cantidadEnStock) || 0;

    if (cantidadRetirar > cantidadEnStock) {
      return; // Salir si la cantidad a retirar supera el stock disponible
    }

    updateNewRecordOutputProducts[index][field] = value;
    const saldoEnStock = cantidadEnStock - cantidadRetirar;
    updateNewRecordOutputProducts[index].saldoEnStock = parseFloat(saldoEnStock.toFixed(2));

    // Actualizar registros posteriores
    const currentCode = updateNewRecordOutputProducts[index].codigoProducto;
    const currentName = updateNewRecordOutputProducts[index].nombreProducto;
    let updatedStock = saldoEnStock;

    for (let i = index + 1; i < updateNewRecordOutputProducts.length; i++) {
      if (
        updateNewRecordOutputProducts[i].codigoProducto === currentCode ||
        updateNewRecordOutputProducts[i].nombreProducto === currentName
      ) {
        updatedStock = Math.max(updatedStock, 0);
        updateNewRecordOutputProducts[i].cantidadEnStock = parseFloat(updatedStock.toFixed(2));

        const nextCantidadRetirar = parseFloat(updateNewRecordOutputProducts[i].cantidadRetirar) || 0;
        updatedStock -= nextCantidadRetirar;

        updateNewRecordOutputProducts[i].saldoEnStock = Math.max(parseFloat(updatedStock.toFixed(2)), 0);
        updateNewRecordOutputProducts[i].isDisable = nextCantidadRetirar > updateNewRecordOutputProducts[i].cantidadEnStock;
      }
    }

  } else if (field === "codigoProducto") {
    updateNewRecordOutputProducts[index][field] = value.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 3);
    const selectedProduct = codeProductsOptions.find((product) => product.value === value.toUpperCase());
    // const selectedStock = stocks.find((stock) => stock.codigo === value.toUpperCase()) || { total_stock: 0 };
    if (selectedProduct) {
    const selectedStock = stocks.find((stock) => stock.codigo === value.toUpperCase()) || { total_stock: 0 };
      const previousEntries = updateNewRecordOutputProducts.slice(0, index).filter(
        (item) => item.codigoProducto === value.toUpperCase()
      );
      let saldoAnterior = selectedStock.total_stock;
      if (previousEntries.length > 0) {
        //Encuentro el ultimo  registro con saldoEnStock o el ultimo sin cantidadRetirar
        const lastEntryWithSaldoEnStock = previousEntries.findLast((item) => item.saldoEnStock || !item.cantidadRetirar);
        saldoAnterior = lastEntryWithSaldoEnStock.saldoEnStock|| lastEntryWithSaldoEnStock.cantidadEnStock;
      }
      updateNewRecordOutputProducts[index]["nombreProducto"] = selectedProduct.name.toUpperCase();
      updateNewRecordOutputProducts[index]["cantidadEnStock"] = saldoAnterior;
      updateNewRecordOutputProducts[index].isDisable = saldoAnterior <= 0;
    } else {
      updateNewRecordOutputProducts[index]["nombreProducto"] = "";
      updateNewRecordOutputProducts[index]["cantidadEnStock"] = "";
      updateNewRecordOutputProducts[index]["cantidadRetirar"] = "";
      updateNewRecordOutputProducts[index]["saldoEnStock"] = "";
    }
  } else if (field === "nombreProducto") {
    updateNewRecordOutputProducts[index][field] = value.toUpperCase();

    const selectedProduct = nameProductsOptions.find((product) => product.value === value.toUpperCase());
    const selectedStock = stocks.find((stock) => stock.nombre === value.toUpperCase()) || { total_stock: 0 };
    if (selectedProduct) {
      const previousEntries = updateNewRecordOutputProducts.slice(0, index).filter(
        (item) => item.nombreProducto === value.toUpperCase()
      );
      let saldoAnterior = selectedStock.total_stock;
      if (previousEntries.length > 0) {
        //Encuentro el ultimo  registro con saldoEnStock o el ultimo sin cantidadRetirar
        const lastEntryWithSaldoEnStock = previousEntries.findLast((item) => item.saldoEnStock || !item.cantidadRetirar);
        saldoAnterior = lastEntryWithSaldoEnStock.saldoEnStock|| lastEntryWithSaldoEnStock.cantidadEnStock;
      }
      updateNewRecordOutputProducts[index]["codigoProducto"] = selectedProduct.code.toUpperCase();
      updateNewRecordOutputProducts[index]["cantidadEnStock"] = saldoAnterior;
      updateNewRecordOutputProducts[index].isDisable = saldoAnterior <= 0;
    } else {
      updateNewRecordOutputProducts[index]["codigoProducto"] = "";
      updateNewRecordOutputProducts[index]["cantidadEnStock"] = "";
      updateNewRecordOutputProducts[index]["cantidadRetirar"] = "";
      updateNewRecordOutputProducts[index]["saldoEnStock"] = "";
    }
  } else if (field === "nombreReceptor") {
    updateNewRecordOutputProducts[index][field] = value.toUpperCase();
    const selectedEmployee = employeesOptions.find((employee) => employee.value === value.toUpperCase());
    if (selectedEmployee) {
      updateNewRecordOutputProducts[index]["nombreReceptor"] = selectedEmployee.value.toUpperCase();
    }
  } else if (field === "nombreSucursal") {
    updateNewRecordOutputProducts[index][field] = value.toUpperCase();
    const selectedBrancheOffice = branchesOfficeOptions.find((brancheOffice) => brancheOffice.value === value.toUpperCase());
    if (selectedBrancheOffice) {
      updateNewRecordOutputProducts[index]["nombreSucursal"] = selectedBrancheOffice.value.toUpperCase();
    }
  } else if (field === "observacion") {
    updateNewRecordOutputProducts[index][field] = value.toUpperCase();
  }
  setNewRecordOutputProducts(updateNewRecordOutputProducts);
};


//
// Filtrado comun para codigo, nombre de productos y nit, nombre de proveedor 
  const filterOptions = (options, inputValue) => {
    return options.filter(option =>
      option.value.toLowerCase().includes(inputValue.toLowerCase())
    )
  };
  //
  // Actualizar el estado de habilitación del checkbox de la cabecera
  useEffect(() => {
    const hasEnabledCheckboxes = newRecordOutputProducts.some(handleCheckboxState);
    setIsHeaderCheckboxDisabled(!hasEnabledCheckboxes);
  }, [newRecordOutputProducts]);
  //
  // Manejar la selección/deselección masiva
  const handleSelectAllChange = () => {
    setSelectAll((prevSelectAll) => {
      const newSelectAllState = !prevSelectAll;

      setNewRecordOutputProducts((prevProducts) =>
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
  const handleCheckboxState = (newRecordOutputProduct) => {
  const requiredFieldsFilled =
    newRecordOutputProduct.codigoProducto &&
    newRecordOutputProduct.nombreProducto &&
    // newRecordOutputProduct.nitProveedor &&
    newRecordOutputProduct.cantidadRetirar > 0 &&
    newRecordOutputProduct.nombreReceptor &&
    newRecordOutputProduct.nombreSucursal;
  return !newRecordOutputProduct.isSaved && requiredFieldsFilled;
};


const activeProduct = focusedRow !== null ? newRecordOutputProducts[focusedRow] : null;

const productDetail = activeProduct
  ? products.find(p => p.codigo === activeProduct.codigoProducto)
  : null;

      
return(
    <div className={styles.sectionPanel}>
       <div className='sectionHead'>
        <div className='RTitulo1'>
          <h2 className='title'>REGISTRO </h2>
          <h2 className='title'>SALIDA DE PRODUCTOS</h2>
        </div>
        <div className='RTitulo2'>
                <span className="asterisk-note">
                    Los campos marcados con asterisco (*) son obligatorios
                </span>
        </div>
      </div>
       <table>
            <thead>
                <tr>
                    <th id={styles.SNum}>#</th>
                    <th id={styles.SCodigoProducto}>CÓDIGO</th>
                    <th id={styles.SNombreProducto}>NOMBRE DE PRODUCTO</th>
                    <th id={styles.SCantidadEnStock}>CANTIDAD EN STOCK</th>
                    <th id={styles.SCantidadRetirar}>CANTIDAD  A RETIRAR</th>
                    <th id={styles.SSaldoEnStock}>SALDO EN STOCK</th>
                    <th id={styles.SReceptor}>RECEPTOR</th>
                    <th id={styles.SSucursal}>SUCURSAL</th>
                    <th id={styles.SObservacion}>OBSERVACION</th>
                    <th id={styles.SCheck}>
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
              {/* {newRecordOutputProducts.map((newRecordOutputProduct,index)=>( */}
              {currentRows.map((newRecordOutputProduct,index)=>(
                <tr key={index} className="RRow">
                    <td key={index}>{index + 1}</td>
                    <td>
                        <input
                          type="text"
                          value={newRecordOutputProduct.codigoProducto}
                          placeholder="*"
                          onChange={(e) => handleChange(startIndex + index, 'codigoProducto', e.target.value)}
                          list={`codigoProducto-${startIndex + index}`}
                          disabled={newRecordOutputProduct.isSaved} // Deshabilita si el registro ya está guardado
                            onFocus={() => setFocusedRow(startIndex + index)}   // 👈 fila en foco
                        />
                        <datalist 
                           id={`codigoProducto-${startIndex + index}`}>
                            {filterOptions(codeProductsOptions, newRecordOutputProduct.codigoProducto)
                                .slice(0, 6)
                                .map((product,i) => ( 
                            <option 
                            // key={product.label} 
                            // key={product.codigo}
                            key={`product-${i}-${startIndex + index}`} 
                            value={product.value} 
                            />
                        ))} 
                        </datalist>
                    </td>
                    <td>
                        <input
                          type="text"
                          value={newRecordOutputProduct.nombreProducto}
                          placeholder="*"
                          onChange={(e) => handleChange(startIndex + index, 'nombreProducto', e.target.value)}
                          list={`nombreProducto-${startIndex + index}`}
                          disabled={newRecordOutputProduct.isSaved} // Deshabilita si el registro ya está guardado
                            onFocus={() => setFocusedRow(startIndex + index)}   // 👈 fila en foco
                        />
                        <datalist 
                           id={`nombreProducto-${startIndex + index}`}>
                            {filterOptions(nameProductsOptions, newRecordOutputProduct.nombreProducto)
                                .slice(0, 6)
                                .map((product,i) => ( 
                            <option 
                            // key={product.nombre} 
                             key={`product-${i}-${startIndex + index}`} 
                            value={product.value} 
                            />
                        ))} 
                        </datalist>
                    </td>
                    <td>
                        <div>{newRecordOutputProducts[startIndex + index].cantidadEnStock}</div>
                    </td>
                    <td>
                        <input
                          id="cantidadRetirar"
                          type="number"
                          min={0}
                          value={newRecordOutputProduct.cantidadRetirar??''}
                          placeholder="*"
                          onChange={(e) => handleChange(startIndex + index, 'cantidadRetirar', e.target.value)}
                          ref={fieldCountOutput}
                          disabled={newRecordOutputProduct.isSaved || newRecordOutputProduct.isDisable} // Deshabilita si el registro ya está guardado
                            onFocus={() => setFocusedRow(startIndex + index)}   // 👈 fila en foco
                        />
                    </td>
                    <td 
                        >
                        <div>{newRecordOutputProducts[startIndex + index].saldoEnStock}</div>
                    </td>
                    <td>
                        <input 
                          type="text" 
                          value={newRecordOutputProduct.nombreReceptor} 
                          placeholder="*"
                          onChange={(e) => handleChange(startIndex + index, 'nombreReceptor', e.target.value)} 
                          list={`nombreReceptor-${startIndex + index}`}
                          disabled={newRecordOutputProduct.isSaved || newRecordOutputProduct.isDisable} // Deshabilita si el registro ya está guardado
                            onFocus={() => setFocusedRow(startIndex + index)}   // 👈 fila en foco
                        />
                        <datalist 
                           id={`nombreReceptor-${startIndex + index}`}>

                           {filterOptions(employeesOptions, newRecordOutputProduct.nombreReceptor)
                                .slice(0, 6)
                                .map((employee,i) => ( 
                            <option 
                            // key={employee.ci} 
                             key={`employee-${i}-${startIndex + index}`} 
                            value={employee.value} 
                            />
                        ))} 
                        </datalist>
                    </td>
                  <td>
                        <input 
                          type="text" 
                          value={newRecordOutputProduct.nombreSucursal} 
                          placeholder="*"
                          onChange={(e) => handleChange(startIndex + index, 'nombreSucursal', e.target.value)} 
                          list={`nombreSucursal-${startIndex + index}`}
                          disabled={newRecordOutputProduct.isSaved || newRecordOutputProduct.isDisable} // Deshabilita si el registro ya está guardado
                            onFocus={() => setFocusedRow(startIndex + index)}   // 👈 fila en foco
                        />
                        <datalist 
                           id={`nombreSucursal-${startIndex + index}`}>
                           {filterOptions(branchesOfficeOptions, newRecordOutputProduct.nombreSucursal)
                                .slice(0, 6)
                                .map((brancheOffice,i) => ( 
                            <option 
                            // key={brancheOffice.ci} 
                            key={`brancheOffice-${i}-${startIndex + index}`} 
                            value={brancheOffice.value} 
                            />
                        ))} 
                        </datalist>
                    </td>

<td style={{ position: "relative" }}>
  
                        <input
                        type="text"
                        value={newRecordOutputProduct.observacion || ""}
                        placeholder=""

                        onFocus={() => {
  // marcar fila activa siempre
  setFocusedRow(startIndex + index);

  // además tu lógica existente
  if (!newRecordOutputProduct.isSaved) {
    setEditingIndex(startIndex + index);
    setTempText(newRecordOutputProduct.observacion || "");
  }
}}
                        onChange={() => {}} // 👈 evita warnings de React, aunque no hace nada
                        disabled={newRecordOutputProduct.isSaved}
                        style={{ width: "100%" }}
                      />

                        {editingIndex === startIndex + index && (
                          <div
                            ref={textareaRef}
                            style={{
                              position: "absolute",
                              top: "100%",
                              left: -5,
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
                          checked={newRecordOutputProduct.isSelected}
                          // onChange={(e)=>handleCheckboxChange(index)}
                           onChange={(e) => {
                              const isSelected = e.target.checked;
                              setNewRecordOutputProducts((prevProducts) =>
                                prevProducts.map((p, i) =>
                                  i ===startIndex + index ? { ...p, isSelected } : p
                                )
                              );
                          }}

                          disabled={!handleCheckboxState(newRecordOutputProduct)} // Deshabilitar individualmente según la lógica
                        />
              
                    </td>
                </tr>
              ))}
            </tbody>
        </table>
         

{productDetail && (
  <div
    className="product-description"
    style={{
      marginTop: "1rem",
      padding: "1rem",
      border: "1px solid #ccc",
      borderRadius: "8px",
      background: "#eff9ecff"
    }}
  >
    <h4>Producto (fila {focusedRow + 1}):</h4>
    <p><strong>Código:</strong> {productDetail.codigo}</p>
    <p><strong>Nombre:</strong> {productDetail.nombre}</p>
    <p><strong>Descripción:</strong> {productDetail.descripcion}</p>
  </div>
)}
            <div className='RSectionOptions'>
            <div className='RSectionSubOption1'>
                <div><button onClick={handleAddRow}>ADICIONAR FILA</button></div>
                {/* <div><button onClick={handleRemoveCheckedRows}>ELIMINAR FILA</button></div> */}
                <div><button onClick={handleClearAll}>LIMPIAR TODO</button></div>
                <div><button 
                  onClick={handleSaveAll}
                  disabled={!newRecordOutputProducts.some(product => product.isSelected && !product.isSaved)} 
                >
                  GUARDAR SALIDAS</button></div>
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
        <RejectedOutputsTable onLoadToMain={handleLoadRejectedOutputs} />


    </div>


)};
export default OutputRegisterTable;