import { usePageTitle } from "../../hooks/usePageTitle";

import React, { useState, useEffect, useRef } from 'react';
import styles from './QueryInputTable.module.css';

import QueryInputReport from './QueryInputReport';

import { PDFViewer } from '@react-pdf/renderer';
import ReactDOM from 'react-dom/client';




import { useAuth } from "../../context/AuthContext";
import { useBroadcast } from "../../context/BroadcastProvider";

const QueryInputTable = () => {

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
    x: e.clientX + 10, // pequeño offset a la derecha del cursor
    y: e.clientY + 10, // pequeño offset abajo del cursor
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





const [isProductValid, setIsProductValid] = useState(false);

const { onMessage } = useBroadcast();//

usePageTitle("Consulta de Ingresos");

const { token } = useAuth();

  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedProduct, setSelectedProduct] = useState('TODOS');
  const [selectedSupplier, setSelectedSupplier] = useState('TODOS');
  const [selectedInvoice, setSelectedInvoice] = useState('TODOS');

  const [selectedProductCode, setSelectedProductCode] = useState(null);
  const [selectedSupplierNit, setSelectedSupplierNit] = useState(null);

  const [products, setProducts] = useState([]);
  const [suppliers, setSuppliers] = useState([]);

  const [resultados, setResultados] = useState([]);
  const [error, setError] = useState('');
  const [filasColapsadas, setFilasColapsadas] = useState(new Set());

  const [productsOptions, setProductsOptions] = useState([]);
  const [suppliersOptions, setSuppliersOptions] = useState([]);
  
  const consultRef = useRef(null); // Referencia para el campo codigo del primer registro
  const startDateRef = useRef(null); // Referencia para el campo codigo del primer registro
  const endDateRef = useRef(null); // Referencia para el campo codigo del primer registro
  const productRef =useRef(null); 
  const nitRef=useRef(null);
  const invoiceRef=useRef(null);


 // Estados para la paginación
  const [currentPage, setCurrentPage] = useState(1); // Página actual
  const [rowsPerPage] = useState(20); // Número de filas por página (puedes ajustarlo)

/*Manejador de la vista de reportes*/
const handleViewPdf = (e) => {
  // e.preventDefault(); // Evita el envío del formulario
  const newWindow = window.open();
  newWindow.document.write('<html><head><title>REPORTE DE INGRESO DE PRODUCTOS</title></head><body>');
  newWindow.document.write('<div id="pdf-root"></div></body></html>');
  newWindow.document.close();

  const pdfRoot = newWindow.document.getElementById('pdf-root');
  if (pdfRoot) {
    const pdfApp = (
      <PDFViewer style={{ width: '100%', height: '100vh' }}>
        <QueryInputReport data={resultadosFinales} totalGeneral={totalGeneral} indicesConDetalles={indicesConDetalles}/>
      </PDFViewer>
    );
    ReactDOM.createRoot(pdfRoot).render(pdfApp);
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
 

  useEffect(() => {
    const getProducts = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/getProducts', {
          headers: {
          "Authorization": `Bearer ${token}`, // 👈 aquí va el token
          "Content-Type": "application/json"
        }
    });
        const products = await response.json();
        
        const productsOpt=products.map(product=>({
                    code:product.id,
                    value:product.nombre,
        }));

        setProducts(products);
        setProductsOptions(productsOpt);
      } catch (error) {
        console.error('Error al obtener productos:', error);
      }
    };

    const getSuppliers = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/getSuppliers', {
         headers: {
         "Authorization": `Bearer ${token}`, // 👈 aquí va el token
         "Content-Type": "application/json"
        }
    });
        const suppliers = await response.json();

        const suppliersOpt = suppliers.map(supplier => ({
          code:supplier.id,
          value:supplier.nit,
          name:supplier.nombre,
        }));
        setSuppliers(suppliers);
        setSuppliersOptions(suppliersOpt);
      } catch (error) {
        console.error('Error al obtener proveedores:', error);
      }
    };

     getProducts();
     getSuppliers();
   }, []);


  const handleConsulta = async () => {
    
    if (!startDate || !endDate) {
      setError('Por favor ingresa ambas fechas.');
      
      return;
    }
    setError('');

    try {
      // const formattedStartDate = `${startDate}T00:00:00`;
      // const formattedEndDate = `${endDate}T23:59:59`;
      const response = await fetch('http://localhost:5000/api/getQueryInput', {
        method: 'POST',
        headers: {
          "Authorization": `Bearer ${token}`, // 👈 aquí va el token
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          startDate,
          endDate,
          selectedProductCode,
          selectedSupplierNit,
          selectedInvoice,
        }),
      });
      if (response.ok) {
        const data = await response.json();
        setResultados(data);
        console.log('Registros de la consulta ingresos: ',data);
      } else {
        throw new Error('Error en la consulta');
      }
    } catch (error) {
      console.error('Error al realizar la consulta:', error);
      setError('Error al realizar la consulta.');
    }
  };

//  
  const toggleFila = (index) => {
    const nuevasFilasColapsadas = new Set(filasColapsadas);
    if (nuevasFilasColapsadas.has(index)) {
      nuevasFilasColapsadas.delete(index);
    } else {
      nuevasFilasColapsadas.add(index);
    }
    setFilasColapsadas(nuevasFilasColapsadas);
  };

  // Una forma de agrupar por codigo de ingreso y los detalles adicionar en una propiedad  array 
  const resultadosAgrupados = resultados.reduce((acc, curr) => {
    const key = `${curr.codigo_ingreso}`;
    if (!acc[key]) {
      const total = parseFloat(curr.cantidad_ingreso) * (parseFloat(curr.precio_unitario) || 0);
      const totalSinIva = parseFloat(total - (total *0.13)); // Correcto
      acc[key] = {
        fecha_ingreso: curr.fecha_ingreso,
        codigo_ingreso: curr.codigo_ingreso,
        nit_proveedor: curr.nit_proveedor,
        nombre_proveedor: curr.nombre_proveedor,
        nombre_producto:curr.nombre_producto,
        num_factura:curr.num_factura,
        cantidad_ingreso:curr.cantidad_ingreso,
        precio_unitario:curr.precio_unitario,
        total: total,
        totalSinIva:totalSinIva,
        nombre_usuario: curr.nombre_usuario,   // 👈 aquí
        observacion: curr.observacion,   // 👈 NUEVO CAMPO
        detalles: [],
      };
    }
     // Solo agrega a 'detalles' si 'codigo_salida' tiene datos
        if (curr.codigo_salida) {
            acc[key].detalles.push({
            codigo_salida: curr.codigo_salida,
            fecha_salida: curr.fecha_salida,
            cantidad_detalle: curr.cantidad_detalle,
            sucursal: curr.sucursal,            // 👈 nuevo campo
            receptor_producto: curr.receptor_producto,   // 👈 
            // aquí
            saldo: curr.saldo                   // 👈 nuevo campo
            });
        }
    return acc;
  }, {});

  const resultadosFinales = Object.values(resultadosAgrupados);

  // Determina el índice del registro que tiene mas de un detalle
  const indicesConDetalles = resultadosFinales.reduce((acc, resultado, index) => {
    if (resultado.detalles && resultado.detalles.length >= 1) {
      acc.push(index);
    }
    return acc;
  }, []);

    console.log(indicesConDetalles);

  // Filtra productos 
   const filterOptions = (options, inputValue) => {
    return options.filter(option =>{
        return option.value.toLowerCase().includes(inputValue.toLowerCase())
    });
  };

   const handleProductChange = (e) => {
    const inputValue = e.target.value.toUpperCase();
    setSelectedProduct(inputValue);

    // Busca el producto correspondiente al nombre seleccionado
    const selected = productsOptions.find(product => product.value === inputValue);
    
    if (selected) {
      // setSelectedProductCode(selected.code); // Guarda el código del producto
      setSelectedProductCode(selected.code); // Guarda el código del producto
       setIsProductValid(true); // ✅ válido solo si coincide
    } else {
      // setSelectedProductCode(null); // Si no hay coincidencia, limpia el código
      setSelectedProductCode(inputValue); // Si no hay coincidencia, limpia el código
      setIsProductValid(false);
    }
  };
  
    const handleSupplierChange = (e) => {
    const inputValue = e.target.value;
    // Verificar si el valor contiene solo números
    if (/^\d*$/.test(inputValue)) {
        setSelectedSupplier(inputValue);

        // Busca el proveedor correspondiente al NIT seleccionado
        const selected = suppliersOptions.find(supplier => supplier.value === inputValue);

        if (selected) {
            setSelectedSupplierNit(selected.code); // Guarda el código del receptor
        } else {
            // setSelectedSupplierNit(null); // Si no hay coincidencia, limpia el código
            setSelectedSupplierNit(inputValue); // Si no hay coincidencia, limpia el código
        }
    } else {
        // Si el valor no es numérico, limpia los campos y maneja el error
        setSelectedSupplier(''); // Limpia el valor
    }
};

  const handleInvoiceChange = (e) => {
  const inputValue = e.target.value;
  // Verificar si el valor contiene solo números
  if (/^\d*$/.test(inputValue)) {
    setSelectedInvoice(inputValue); // Establece el valor ingresado si es numérico
  } else {
    // Si el valor no es numérico, limpia el estado o maneja el error
    setSelectedInvoice('');
  }
};
function formatNumber(value) {
    const number = parseFloat(value); // Aseguramos que sea un número
    if (Number.isNaN(number)) return value; // Si no es un número válido, retornamos el valor original
    return Number.isInteger(number) ? number : number.toFixed(2);
};

const totalGeneral = resultadosFinales.reduce(
  (acumulador, resultado) => {
    acumulador.total += resultado.total;
    acumulador.totalSinIva += resultado.totalSinIva;
    return acumulador;
  },
  { total:0, totalSinIva:0}
);


const totalCantidad = selectedProduct !== 'TODOS'
  ? resultadosFinales.reduce((acc, resultado) => acc + parseFloat(resultado.cantidad_ingreso || 0), 0)
  : null;


const handleBlur = (value, setValue, options, allowAnyValue = false) => {
  if (!value) {
    setValue("TODOS");
     setIsProductValid(false);
  } else if (!allowAnyValue) {
    const isValidOption = options.some((option) => option.value === value);
    if (!isValidOption) {
      setValue("TODOS");
      setIsProductValid(false);
    }else{
       setIsProductValid(true);
    }
  }
};


    // Calcular los datos visibles
  const totalRows =resultadosFinales.length;
  const totalPages = Math.ceil(totalRows / rowsPerPage); // Total de páginas
  const startIndex = (currentPage - 1) * rowsPerPage; // Índice de inicio
  const endIndex = startIndex + rowsPerPage; // Índice de fin
  const currentRows = resultadosFinales.slice(startIndex, endIndex);

  // Manejadores de navegación
  const handlePrevPage = () => setCurrentPage((prev) => Math.max(prev - 1, 1));
  const handleNextPage = () => setCurrentPage((prev) => Math.min(prev + 1, totalPages));
  const handleFirstPage = () => setCurrentPage(1);
  const handleLastPage = () => setCurrentPage(totalPages);

   // Usar useEffect para enfocar el botón al cargar el componente
  useEffect(() => {
    if (startDateRef.current) {
      startDateRef.current.focus();
    }
  }, []);


  //
  // Maneja el evento de los accesos directos 
  useEffect(() => {
  const handleKeyDown = (event) => {
    // Combinaciones con Shift
    if (event.shiftKey) {
      switch (event.code) {
        case "KeyC": // Shift + C
          event.preventDefault(); // Prevenir comportamiento por defecto
         handleConsulta() ;
          break;
        case "KeyV": // Shift + V
          event.preventDefault();
          handleViewPdf();
          break;
        case "KeyS": // Shift + S
          event.preventDefault(); // Prevenir comportamiento por defecto
          if (startDateRef.current) {
            startDateRef.current.focus(); // Colocar el foco en el campo de búsqueda
          }
          break;
        case "KeyE": // Shift + E
          event.preventDefault(); // Prevenir comportamiento por defecto
          if (endDateRef.current) {
            endDateRef.current.focus(); // Colocar el foco en el campo de búsqueda
          }
          break;
        case "KeyP": // Shift + P
          event.preventDefault(); // Prevenir comportamiento por defecto
          if (productRef.current) {
            productRef.current.focus(); // Colocar el foco en el campo de búsqueda
          }
          break;
        case "KeyN": // Shift + N
          event.preventDefault(); // Prevenir comportamiento por defecto
          if (nitRef.current) {
            nitRef.current.focus(); // Colocar el foco en el campo de búsqueda
          }
          break;
        case "KeyF": // Shift + F
          event.preventDefault(); // Prevenir comportamiento por defecto
          if (invoiceRef.current) {
            invoiceRef.current.focus(); // Colocar el foco en el campo de búsqueda
          }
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
        case "Enter": // Flecha Izquierda
          event.preventDefault();
          handleConsulta();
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
},[resultadosFinales]); // Dependencia para que el efecto escuche cambios en `isAdding`

// useEffect para ejecutar la consulta automáticamente cuando cambien las dependencias
  useEffect(() => {
     // Escuchar eventos
    onMessage((msg) => {
      if (msg.type === "newInput") {
        handleConsulta(); // 🔄 refrescar automáticamente
      }
    });
    handleConsulta();
  }, [startDate]); // Dependencias

// const isProductValid = productsOptions.some(product => product.code === selectedProductCode);


  return (
    <div className={styles.sectionPanel}>
      <h2 className='title'>LISTA DE INGRESO DE PRODUCTOS</h2>
      <div className='navigationQ'>
        <div className='sectionNavigationQDate'> {/*Section Date*/}
            <div>
              <label htmlFor="startDate" >FECHA INICIO : </label>
              <input
                type="date"
                id="startDate"
                value={startDate}
                onChange={e => setStartDate(e.target.value)}
                ref={startDateRef}
              />
            </div>
            <div>
              <label htmlFor="endDate">FECHA FIN : </label>
              <input
                type="date"
                id="endDate"
                value={endDate}
                onChange={e => setEndDate(e.target.value)}
                ref={endDateRef}
              />
            </div>
        </div>
        <div className='sectionNavigationQOptions'> {/*Section Option*/}
                <div className='product'>
                  <label htmlFor='product'>PRODUCTO : </label>
                  <input
                    id='product'
                    list='products'
                    value={selectedProduct}
                    onChange={handleProductChange}
                    onBlur={() => handleBlur(selectedProduct, setSelectedProduct, selectedProduct,true)}
                    ref={productRef}
                  />
                  <datalist
                    id='products'>
                    {filterOptions(productsOptions, selectedProduct)
                        .slice(0,6)
                        .map((product)=>(
                            <option 
                                key={product.code} 
                                value={product.value}
                            />
                        ))
                    }
                  </datalist>
                </div>
                <div className='sectionQSupplierInvoice'>
                  <div>
                      <label htmlFor='supplier'>NIT PROVEEDOR : </label>
                      <input
                        id='supplier'
                        list='suppliers'
                        value={selectedSupplier}
                        onChange={handleSupplierChange}
                        onBlur={() =>handleBlur(selectedSupplier, setSelectedSupplier, selectedSupplier, true)}
                        ref={nitRef}
                      />
                      <datalist
                        id='suppliers'>
                        {filterOptions(suppliersOptions,selectedSupplier)
                          .slice(0,6)
                          .map((supplier)=>(
                              <option
                                  key={supplier.code}
                                  value={supplier.value}
                              />
                          ))
                        }
                      </datalist>
                  </div>
                  <div>
                        <label htmlFor='invoice'>FACTURA : </label>
                        <input
                          id='invoice'
                          list='invoices'
                          value={selectedInvoice}
                          onChange={handleInvoiceChange}
                          onBlur={() =>handleBlur(selectedInvoice, setSelectedInvoice, selectedInvoice, true)}
                          ref={invoiceRef}
                        />
                  </div> 
                </div>
            </div>
            <div className='sectionNavigationQSearchReport'>  {/*Section Search report*/}
                <div>
                  <button type="button" onClick={handleConsulta}>CONSULTAR</button>
                </div>
                {/*Ver reporte*/}
                <div>
                    <button
                        type='button'
                        title={"Acceso directo: Shift + P"}
                        onClick={handleViewPdf}
                    >
                        Ver PDF
                    </button>
                </div>
            </div>  
      </div>
      {error && <p>{error}</p>}
      <table>
        <thead>
          <tr>
            <th id={styles.QINum}>#</th>
             <th id={styles.QIUsuario}>USUARIO INGRESO</th>
            <th id={styles.QIFechaIngreso}>FECHA DE INGRESO</th>
            <th id={styles.QINumIngreso}> COD. ING.</th>
            <th id={styles.QINitProveedor}>NIT</th>
            <th id={styles.QINombreProveedor}>NOMBRE DE PROVEEDOR</th>
            <th id={styles.QIFactura}>FACT.</th>
            <th id={styles.QINombreProducto}>NOMBRE DE PRODUCTO</th>
            <th id={styles.QIPrecio}>PRECIO</th>
            <th id={styles.QICantidad}>CANT.</th>
            <th id={styles.QITotal}>TOTAL BS.</th>
            <th id={styles.QITotalSinIva}>SIN IVA BS.</th>
             <th id={styles.QIObservacion}>OBSERVACIÓN</th> 
            <th id={styles.QISimbolo}></th>
          </tr>
        </thead>
        <tbody>
          {resultadosFinales.length > 0 ? (
            currentRows.map((resultado, index) => {
              const tieneDetalles = resultado.detalles && Array.isArray(resultado.detalles) && resultado.detalles.length > 0;
              return (
                <React.Fragment key={`${resultado.codigo_ingreso}`}>
                  <tr 
                    onClick={() => tieneDetalles && toggleFila(index)} 
                    style={{ cursor: tieneDetalles ? 'pointer' : 'default' }} 
                    key={index}
                  >
                    <td>{startIndex + index + 1}</td>
                    <td>{resultado.nombre_usuario}</td> 
                    <td>{new Date(resultado.fecha_ingreso).toLocaleString()}</td>
                    <td>{resultado.codigo_ingreso}</td>
                    <td>{resultado.nit_proveedor}</td>
                    <td>{resultado.nombre_proveedor}</td>
                    <td>{resultado.num_factura}</td>
                    <td>{resultado.nombre_producto}</td>
                    <td>{resultado.precio_unitario}</td>
               

                    <td>{formatNumber(resultado.cantidad_ingreso)}</td>
                    <td className={styles.QITotalData}>{resultado.total.toFixed(2)}</td>
                    <td className={styles.QITotalData}>{resultado.totalSinIva.toFixed(2)}</td>
     
<td>
  <div
    className={styles.QIObservacion}
    onMouseEnter={(e) => handleMouseEnter(e, resultado.observacion || "")}
    onMouseMove={handleMouseMove}
    onMouseLeave={handleMouseLeave}
  >
    {resultado.observacion || ""}
  </div>
</td>

                    <td>
                       {indicesConDetalles.includes((currentPage-1)*rowsPerPage+index) ? <span className='detalle'>+</span> : <span className='sinDetalle'>-</span>}
                    </td>
                  </tr>
                  {filasColapsadas.has(index) && tieneDetalles && (
                    <tr>
                      <td colSpan={8}>
                        <table id={styles.QITablaDetalle}>
                          <thead>
                            <tr>
                              <th id={styles.QICodigoDeIngreso}>Codigo de salida</th>
                              <th id={styles.QIFechaDeIngreso}>Fecha de salida</th>
                              <th id={styles.QICantidadSalidaDetalle}>Cantidad retirada</th>
                              <th id={styles.QIReceptor}>Empleado receptor</th> 
                              <th id={styles.QISucursal}>Sucursal</th>            
                               <th id={styles.QISaldo}>Saldo</th>                 
                            </tr>
                          </thead>
                          <tbody>
                            {resultado.detalles.map((detalle, detalleIndex) => (
                              <tr key={detalleIndex}>
                                <td>{detalle.codigo_salida}</td>
                                <td>{new Date(detalle.fecha_salida).toLocaleString()}</td>
                                <td>{detalle.cantidad_detalle}</td>
                                 <td>{detalle.receptor_producto}</td> 
                                 <td>{detalle.sucursal}</td> 
                                 <td>{formatNumber(detalle.saldo)}</td> 
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })
          ) : (
            <tr>
              <td colSpan={6}>No hay resultados para mostrar.</td>
            </tr>
          )}
        </tbody>


<tfoot>
  <tr>
    <td
      className={styles.QITotalGeneral}
      colSpan={isProductValid ? 9 : 10} 
    >
      TOTAL GENERAL:
    </td>

    {isProductValid && (
      <td className={styles.QITotalSum}>{formatNumber(totalCantidad)}</td>
    )}

    <td className={styles.QITotalSum}>{totalGeneral.total.toFixed(2)}</td>
    <td className={styles.QITotalSum}>{totalGeneral.totalSinIva.toFixed(2)}</td>
    <td></td>
  </tr>
</tfoot>

      </table>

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
      zIndex: 99999,
      pointerEvents: "none", // 👈 evita que el tooltip interfiera con el mouse
    }}
  >
    {tooltip.text}
  </div>
)}


      
       <div className='sectionFooter'>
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
                        <div className='totalRegistrosQI'>
                          <div> <span className='detalle'>+</span> INGRESOS CON SALIDAS: {indicesConDetalles.length} </div>
                          <div> <span className='sinDetalle'>-</span> INGRESOS SIN SALIDAS: {resultadosFinales.length-indicesConDetalles.length} </div>
                          <div> &nbsp; &nbsp; TOTAL DE REGISTROS: &nbsp;  <span className='total'> {resultadosFinales.length}</span></div>
                        </div>
                    </>

          </div>
    </div>
  );
  
};
export default QueryInputTable;