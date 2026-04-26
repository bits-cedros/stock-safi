import { usePageTitle } from "../../hooks/usePageTitle";

import React, { useState, useEffect, useRef } from 'react';
import styles from './QueryOutputTable.module.css';

import QueryOutputReport from './QueryOutputReport';
import { PDFViewer } from '@react-pdf/renderer';
import ReactDOM from 'react-dom/client';



import { useAuth } from "../../context/AuthContext";
import { useBroadcast } from "../../context/BroadcastProvider";

const QueryOutputTable = () => {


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

usePageTitle("Consulta de Salidas");

const { token } = useAuth();

  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedProduct, setSelectedProduct] = useState('TODOS');
  const [selectedReceiver, setSelectedReceiver] = useState('TODOS');
  const [selectedBranche, setSelectedBranche] = useState('TODOS');

  const [selectedProductCode, setSelectedProductCode] = useState(null);
  const [selectedReceiverCode, setSelectedReceiverCode] = useState(null);
  const [selectedBrancheCode, setSelectedBrancheCode] = useState(null);

  const [products, setProducts] = useState([]);
  const [receivers, setReceivers] = useState([]);
  const [branchesOffice, setBranchesOffice] = useState([]);
  const [resultados, setResultados] = useState([]);
  const [error, setError] = useState('');
  const [filasColapsadas, setFilasColapsadas] = useState(new Set());

  const [nameProductsOptions, setNameProductsOptions] = useState([]);
  const [nameReceiversOptions, setNameReceiversOptions] = useState([]);
  const [nameBranchesOptions, setNameBranchesOptions] = useState([]);

  const consultRef = useRef(null); // Referencia para el campo codigo del primer registro
  const startDateRef = useRef(null); // Referencia para el campo codigo del primer registro
  const endDateRef = useRef(null); // Referencia para el campo codigo del primer registro
  const productRef =useRef(null); 
  const branchRef=useRef(null);
  const employeeRef=useRef(null);

 // Estados para la paginación
  const [currentPage, setCurrentPage] = useState(1); // Página actual
  const [rowsPerPage] = useState(20); // Número de filas por página (puedes ajustarlo)

  /*Manejador de la vista de reportes*/
  const handleViewPdf = (e) => {
  // e.preventDefault(); // Evita el envío del formulario
  const newWindow = window.open();
  newWindow.document.write('<html><head><title>REPORTE DE SALIDA DE PRODUCTOS</title></head><body>');
  newWindow.document.write('<div id="pdf-root"></div></body></html>');
  newWindow.document.close();

  const pdfRoot = newWindow.document.getElementById('pdf-root');
  if (pdfRoot) {
    const pdfApp = (
      <PDFViewer style={{ width: '100%', height: '100vh' }}>
        <QueryOutputReport data={resultadosFinales} totalGeneral={totalGeneral} indicesConDetalles={indicesConDetalles}/>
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
        
        const nameProductsOpt=products.map(product=>({
                    codigo:product.id,
                    value:product.nombre,
        }));

        setProducts(products);
        setNameProductsOptions(nameProductsOpt);
      } catch (error) {
        console.error('Error al obtener productos:', error);
      }
    };

  const getEmployees = async () => {
  try {
    const response = await fetch('http://localhost:5000/api/getEmployees', {
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json"
      }
    });

    const receivers = await response.json();

    const nameReceiversOpt = receivers
      .filter(receiver => receiver && receiver.id && receiver.nombres) // Validación básica
      .map(receiver => ({
        codigo: receiver.id,
        value: `${receiver.paterno || ''} ${receiver.materno || ''} ${receiver.nombres || ''}`.trim()
      }));

    // console.log(nameReceiversOpt);
    setReceivers(receivers);
    setNameReceiversOptions(nameReceiversOpt);

  } catch (error) {
    console.error('Error al obtener receptores:', error);
  }
};


    const getBranchesOffice = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/getBranches', {
          headers: {
          "Authorization": `Bearer ${token}`, // 👈 aquí va el token
          "Content-Type": "application/json"
        }
    });
        const branchesOffice = await response.json();

        const nameBranchesOfficeOpt=branchesOffice.map(brancheOffice =>({
            codigo:brancheOffice.id,
            value:brancheOffice.nombre_ciudad + ' ' + brancheOffice.nombre_sucursal,
        }));
        setBranchesOffice(branchesOffice);
        setNameBranchesOptions(nameBranchesOfficeOpt);
      } catch (error) {
        console.error('Error al obtener sucursales:', error);
      }
    };

    getProducts();
    getEmployees();
    getBranchesOffice();
  }, []);

  const handleConsulta = async () => {
    if (!startDate || !endDate) {
      setError('Por favor ingresa ambas fechas.');
      return;
    }
    setError('');

    try {
      const response = await fetch('http://localhost:5000/api/getQueryOutput', {
        method: 'POST',
        headers: {
          "Authorization": `Bearer ${token}`, // 👈 aquí va el token
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          startDate,
          endDate,
          selectedProductCode,
          selectedReceiverCode: selectedReceiverCode === 'SELECCIONAR RECEPTOR' ? 'NINGUNO' : selectedReceiverCode,
          selectedBrancheCode: selectedBrancheCode === 'SELECCIONAR SUCURSAL' ? 'NINGUNO' : selectedBrancheCode,
        }),
      });
      if (response.ok) {
        const data = await response.json();
        console.log('Registros de la consulta salida',data);
        setResultados(data);
        // console.log(data);
      } else {
        throw new Error('Error en la consulta');
      }
    } catch (error) {
      console.error('Error al realizar la consulta:', error);
      setError('Error al realizar la consulta.');
    }
  };

  const toggleFila = (index) => {
    const nuevasFilasColapsadas = new Set(filasColapsadas);
    if (nuevasFilasColapsadas.has(index)) {
      nuevasFilasColapsadas.delete(index);
    } else {
      nuevasFilasColapsadas.add(index);
    }
    setFilasColapsadas(nuevasFilasColapsadas);
  };


  const resultadosAgrupados = resultados.reduce((acc, curr) => {
    // const key = `${curr.fecha_salida}-${curr.codigo_producto}`;
    const key = `${curr.codigo_salida}`;
    if (!acc[key]) {
        acc[key] = {
            fecha_salida: curr.fecha_salida,
            codigo_salida: curr.codigo_salida,
            codigo_producto: curr.codigo_producto,
            nombre_producto: curr.nombre_producto,
            receptor_producto: curr.receptor_producto,
            sucursal: curr.sucursal,
            totalCantidad: 0,
            total: 0,
            totalSinIva: 0, // Inicializamos la propiedad
            // nombre_usuario: curr.nombre_usuario,   // 👈 aquí
            usuario_salida: curr.usuario_salida,   // 👈 aquí
            observacion: curr.observacion,   // 👈 NUEVO CAMPO
            detalles: [],
        };
    }
    // Sumar cantidades y detalles
    acc[key].totalCantidad += curr.cantidad_detalle;
    acc[key].detalles.push({
        codigo_ingreso: curr.codigo_ingreso,
        num_factura:curr.num_factura,
        fecha_ingreso: curr.fecha_ingreso,
        cantidad: curr.cantidad_detalle,
        precio_unitario: parseFloat(curr.precio_unitario) || 0,
        total: curr.cantidad_detalle * (parseFloat(curr.precio_unitario) || 0),
        usuario_ingreso: curr.usuario_ingreso,   // 👈 aquí
    });

    // Sumar el total
    const subtotal = curr.cantidad_detalle * (parseFloat(curr.precio_unitario) || 0);
    acc[key].total += subtotal;

    // Calcular total sin IVA
    acc[key].totalSinIva = acc[key].detalles.reduce((sum, detalle) => {
    // return sum + parseFloat(detalle.total / (1 + 0.13));
    return sum + parseFloat(detalle.total - (detalle.total* 0.13));
    }, 0);


    return acc;
}, {});


  const resultadosFinales = Object.values(resultadosAgrupados);
// console.log('Resultados finales',resultadosFinales);
  // Determina el índice del registro que tiene mas de un detalle
  const indicesConDetalles = resultadosFinales.reduce((acc, resultado, index) => {
    if (resultado.detalles && resultado.detalles.length > 1) {
      acc.push(index);
    }
    
    return acc;
  }, []);

    console.log(indicesConDetalles);
  // Filtra productos 
   const filterOptions = (options, inputValue) => {
    return options.filter(option =>
      option.value.toLowerCase().includes(inputValue.toLowerCase())
    );
  };

   const handleProductChange = (e) => {
    const inputValue = e.target.value.toUpperCase();
    setSelectedProduct(inputValue);

    // Busca el producto correspondiente al nombre seleccionado
    const selected = nameProductsOptions.find(product => product.value === inputValue);
    
    if (selected) {
      setSelectedProductCode(selected.codigo); // Guarda el código del producto
       setIsProductValid(true); // ✅ válido solo si coincide
    } else {
      setSelectedProductCode(null); // Si no hay coincidencia, limpia el código
       setIsProductValid(false); // ✅ válido solo si coincide
    }
  };
  
  const handleReceiverChange = (e) => {
    const inputValue = e.target.value.toUpperCase();
     setSelectedReceiver(inputValue);

    // Busca el receptor correspondiente al nombre seleccionado
    const selected = nameReceiversOptions.find(receiver => receiver.value === inputValue);
    
    if (selected) {
      setSelectedReceiverCode(selected.codigo); // Guarda el código del receptor
    } else {
      setSelectedReceiverCode(null); // Si no hay coincidencia, limpia el código
    }
  };  

  const handleBrancheChange = (e) => {
    const inputValue = e.target.value.toUpperCase();
     setSelectedBranche(inputValue);

    // Busca el receptor correspondiente al nombre seleccionado
    const selected = nameBranchesOptions.find(branche => branche.value === inputValue);
    
    if (selected) {
      setSelectedBrancheCode(selected.codigo); // Guarda el código del receptor
    } else {
      setSelectedBrancheCode(null); // Si no hay coincidencia, limpia el código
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
  ? resultadosFinales.reduce((acc, resultado) => acc + parseFloat(resultado.totalCantidad || 0), 0)
  : null;


const handleBlur = (value, setValue, options, allowAnyValue = false) => {
  if (!value) {
    setValue("TODOS");
  } else if (!allowAnyValue) {
    const isValidOption = options.some((option) => option.value === value);
    if (!isValidOption) {
      setValue("TODOS");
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
        case "KeyL": // Shift + L
          event.preventDefault(); // Prevenir comportamiento por defecto
          if (branchRef.current) {
            branchRef.current.focus(); // Colocar el foco en el campo de búsqueda
          }
          break;
        case "KeyR": // Shift + R
          event.preventDefault(); // Prevenir comportamiento por defecto
          if (employeeRef.current) {
            employeeRef.current.focus(); // Colocar el foco en el campo de búsqueda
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

  return (
    <div className={styles.sectionPanel}>
      <h2 className='title'>LISTA DE SALIDA DE PRODUCTOS</h2>
      <div className='navigationQ'>
          <div className='sectionNavigationQDate'>
            <div>
              <label htmlFor="startDate">FECHA INICIO : </label>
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
            onBlur={() => handleBlur(selectedProduct, setSelectedProduct, nameProductsOptions)}
            ref={productRef}
          />
          <datalist
            id='products'>
            {filterOptions(nameProductsOptions, selectedProduct)
                .slice(0,6)
                .map((product)=>(
                    <option 
                        key={product.codigo} 
                        value={product.value}
                    />
                ))
            }
            </datalist>
          </div>
          <div className='sectionQSupplierInvoice'>
                <div>
                    <label htmlFor='branche'>SUCURSAL : </label>
                    <input
                      id='branche'
                      list='branchesOffice'
                      value={selectedBranche}
                      onChange={handleBrancheChange}
                      onBlur={() => handleBlur(selectedBranche, setSelectedBranche, nameBranchesOptions)}
                      ref={branchRef}
                    />
                    <datalist
                      id='branchesOffice'
                    >
                    {filterOptions(nameBranchesOptions,selectedBranche)
                        .slice(0,6)
                        .map((branche)=>(
                          <option 
                            key={branche.codigo}
                            value={branche.value}
                          />
                        ))
                    } 
                    </datalist>
                </div>
                <div>
                      <label htmlFor='receiver'> RECEPTOR : </label>
                      <input
                        id='receiver'
                        list='receivers'
                        value={selectedReceiver}
                        onChange={handleReceiverChange}
                        onBlur={() => handleBlur(selectedReceiver, setSelectedReceiver, nameReceiversOptions)}
                        ref={employeeRef}
                      />
                      <datalist
                        id='receivers'>
                        {filterOptions(nameReceiversOptions,selectedReceiver)
                          .slice(0,6)
                          .map((receiver)=>(
                              <option
                                  key={receiver.codigo}
                                  value={receiver.value}
                              />
                          ))
                        }
                      </datalist>
                 </div>
              </div>
        </div>
          <div className='sectionNavigationQSearchReport'>  {/*Section Search report*/}
            <div>
              <button type="button" onClick={handleConsulta} ref={consultRef}>CONSULTAR</button>
            </div>
                {/*Ver reporte*/}
                <div>
                    <button
                        type='button'
                        title={"Acceso directo: Shift + V"}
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
            <th id={styles.QSNum}>#</th>
            <th id={styles.QSUsuario}>USUARIO SALIDA</th>
            <th id={styles.QSFechaSalida}>FECHA DE SALIDA</th>
            <th id={styles.QSNumSalida}> COD. SAL.</th>
            <th id={styles.QSNombreProducto}>NOMBRE DE PRODUCTO</th>
            <th id={styles.QSSucursal}>SUCURSAL</th>
            <th id={styles.QSReceptorProducto}>RECEPTOR DE PRODUCTO</th>
            <th id={styles.QSCantidadRetirada}>CANT.</th>
            <th id={styles.QSTotal}>TOTAL BS.</th>
            <th id={styles.QSTotalSinIva}>SIN IVA</th>
            <th id={styles.QSObservacion}>OBSERVACIÓN</th> 
            <th id={styles.QSSimbolo}></th>
          </tr>
        </thead>
        <tbody>
          {resultadosFinales.length > 0 ? (
            // resultadosFinales.map((resultado, index) => {
            currentRows.map((resultado, index) => {
              const tieneDetalles = resultado.detalles && Array.isArray(resultado.detalles) && resultado.detalles.length > 0;

              return (
                <React.Fragment key={`${resultado.codigo_salida}`}>
                  <tr 
                    onClick={() => tieneDetalles && toggleFila(index)} 
                    style={{ cursor: tieneDetalles ? 'pointer' : 'default' }} 
                    key={index}
                  >
                    <td>{startIndex + index + 1}</td>
                     <td>{resultado.usuario_salida}</td>
                    <td>{new Date(resultado.fecha_salida).toLocaleString()}</td>
                    <td>{resultado.codigo_salida}</td>
                    <td>{resultado.nombre_producto}</td>
                    <td>{resultado.sucursal}</td>
                    <td>{resultado.receptor_producto}</td>
                    <td>{resultado.totalCantidad}</td>
                    <td className={styles.QSTotalData}>{resultado.total.toFixed(2)}</td>
                    <td className={styles.QSTotalData}>{resultado.totalSinIva.toFixed(2)}</td>
                    {/* <td className={styles.QSObservacion}>{resultado.observacion || ''}</td>  */}


<td>
  <div
    className={styles.QSObservacion}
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
                      <td colSpan={6}>
                        <table id={styles.QSTablaDetalle}>
                          <thead>
                            <tr>
                              <th id={styles.QSCodigoDeIngreso}>Codigo de ingreso</th>
                              <th id={styles.QSNumFactura}>Num. factura</th>
                              <th id={styles.QSFechaDeIngreso}>Fecha de ingreso</th>
                              <th id={styles.QSCantidadSalidaDetalle}>Cantidad retirada</th>
                              <th id={styles.QSPrecioUnitario}>Precio Unitario</th>
                              <th id={styles.QSTotalSalidaDetalle}>Total</th>
                               <th id={styles.QSUsuarioIngreso}>Usuario ingreso</th> 
                            </tr>
                          </thead>
                          <tbody>
                            {resultado.detalles.map((detalle, detalleIndex) => (
                              <tr key={detalleIndex}>
                                <td>{detalle.codigo_ingreso}</td>
                                <td>{detalle.num_factura}</td>
                                <td>{new Date(detalle.fecha_ingreso).toLocaleString()}</td>
                                <td>{detalle.cantidad}</td>
                                <td>{detalle.precio_unitario.toFixed(2)}</td>
                                <td>{detalle.total.toFixed(2)}</td>
                                <td>{detalle.usuario_ingreso}</td> 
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
      className={styles.QSTotalGeneral}
      colSpan={isProductValid ? 7 : 8} // 
    >
      TOTAL GENERAL:
    </td>

    {isProductValid && (
      <td className={styles.QSTotalSum}>{formatNumber(totalCantidad)}</td>
    )}

    <td className={styles.QSTotalSum}>{totalGeneral.total.toFixed(2)}</td>
    <td className={styles.QSTotalSum}>{totalGeneral.totalSinIva.toFixed(2)}</td>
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
                          <div> <span className='detalle'>+</span> SALIDAS DE DIFERENTES INGRESOS: {indicesConDetalles.length} </div>
                          <div> <span className='sinDetalle'>-</span> SALIDAS DE UN SOLO INGRESO: {resultadosFinales.length-indicesConDetalles.length} </div>
                          <div> &nbsp; &nbsp; TOTAL DE REGISTROS: &nbsp;  <span className='total'> {resultadosFinales.length}</span></div>
                        </div>
                    </>

          </div>
    </div>
  );
};

export default QueryOutputTable;
