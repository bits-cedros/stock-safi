import { usePageTitle } from "../../hooks/usePageTitle";
import { Fragment, useEffect, useState } from "react";
import '../../styles/resets.css';
import styles from './QueryStock.module.css';
import '../../styles/global.css';

import { useAuth } from "../../context/AuthContext";
import { useBroadcast } from "../../context/BroadcastProvider";

function ProductRow({ product, num, isExpanded, toggleExpand, indicesConDetalles }) {



    const name = product.totalCantidad
        ? product.nombre_producto
        : <span id={styles.QSTDNameWithOutStock} >{product.nombre_producto}</span>;

    const isStockAvailable = product.totalCantidad > 0;

    return (
        <>
            <tr
                onClick={isStockAvailable ? () => toggleExpand(num) : null}
                style={{
                    cursor: isStockAvailable ? 'pointer' : 'not-allowed',
                    backgroundColor: isStockAvailable ? 'inherit' : '#f9f9f9',
                }}
            >
                <td>{num}</td>
                <td id={styles.QSTDName}>{name}</td>
                <td id={styles.QSTDQuantity}>{product.totalCantidad}</td>
                <td id={styles.QSTDTotalInStock}>{product.total.toFixed(2)}</td>
                <td id={styles.QSTDTotalWithOutIva}>{product.totalSinIva.toFixed(2)}</td>
                {indicesConDetalles.includes(num-1)?
                <td id={styles.QSTDSimbolWithOut}>{isStockAvailable ? (isExpanded ? '-' : '+') : ' '}</td>:
                <td id={styles.QSTDSimbolWith}>{isStockAvailable ? (isExpanded ? '-' : '+') : ' '}</td>
                }
            </tr>
            {isStockAvailable && isExpanded && (
                <tr>
                    <td colSpan="6">
                        <table id={styles.QSTDDetalle} >
                            <thead>                    
                                <tr>
                                    <th id={styles.QSTDCodIngreso}>Código Ingreso</th>
                                    <th id={styles.QSTDUsuario}>Usuario</th>
                                    <th id={styles.QSTDFechaIngreso}>Fecha Ingreso</th>
                                    <th id={styles.QSTDCantidad}>Cantidad</th>
                                    <th id={styles.QSTDPrecioUnitario}>Precio Unitario</th>
                                    <th id={styles.QSTDTotal}>Total</th>
                                </tr>
                            </thead>
                            <tbody>
                                {product.detalles
                                 .slice() // Para no mutar el array original
                                .sort((a, b) => new Date(a.fecha_ingreso) - new Date(b.fecha_ingreso)) // Ascendente
    // .sort((a, b) => new Date(b.fecha_ingreso) - new Date(a.fecha_ingreso)) // Descendente (más reciente primero)
                                .map((detalle, index) => (
                                    <tr key={index}>
                                        <td>{detalle.codigo_ingreso}</td>
                                        <td>{detalle.nombre_usuario}</td>
                                        <td>{new Date(detalle.fecha_ingreso).toLocaleString()}</td>
                                        <td>{detalle.cantidad}</td>
                                        <td>{detalle.precio_unitario.toFixed(2)}</td>
                                        <td>{detalle.total.toFixed(2)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </td>
                </tr>
            )}
        </>
    );
}

function ProductCategoryRow({ category }) {
    return (
        <tr>
            <th colSpan="6" className={styles.titleCategory}>{category}</th>
        </tr>
    );
}

function ProductTable({ productosFiltrados, filterText, inStockOnly, indicesConDetalles, currentPage, pageSize }) {
    const [expandedRows, setExpandedRows] = useState({}); // Estado para controlar qué filas están expandidas.

    const toggleExpand = (num) => {
        setExpandedRows(prev => ({ ...prev, [num]: !prev[num] }));
    };

    const rows = [];
    let lastCategory = null;
    // let num = 0;
     let num = (currentPage - 1) * pageSize; // Calcula el número inicial para la página actual.


    productosFiltrados.forEach((product,index)=> {
        if (product.nombre_producto.toLowerCase().indexOf(filterText.toLowerCase()) === -1) {
            return;
        }
        if (inStockOnly && !product.totalCantidad) {
            return;
        }

        if (product.nombre_categoria !== lastCategory) {
            rows.push(<ProductCategoryRow key={`cat-${product.nombre_categoria}`} category={product.nombre_categoria}  />);
        }
        rows.push(
            <ProductRow
                key={num}
                product={product}
                num={++num}
                isExpanded={!!expandedRows[num]}
                indicesConDetalles={indicesConDetalles}
                toggleExpand={toggleExpand}
                
            />
        );
        lastCategory = product.nombre_categoria;
    });

    const totalGeneral = productosFiltrados.reduce(
  (acumulador, resultado) => {
    acumulador.total += resultado.total;
    acumulador.totalSinIva += resultado.totalSinIva;
    return acumulador;
  },
  { total:0, totalSinIva:0}
);

    return (
        <table className={styles.tableMain}>
            <thead>
                <tr>
                    <th id={styles.QSTNum}>#</th>
                    <th id={styles.QSTName}>NOMBRE DE PRODUCTO</th>
                    <th id={styles.QSTQuantity}>CANTIDAD EN STOCK</th>
                    <th id={styles.QSTTotalInStock}>TOTAL EN STOCK</th>
                    <th id={styles.QSTTotalWithOutIva}>TOTAL SIN IVA</th>
                    <th id={styles.QSTSimbol}></th>
                </tr>
            </thead>
            <tbody>
                {rows}
            </tbody>

 <tfoot>
         <tr>
          <td colSpan={3} style={{ textAlign: "right", fontWeight: "bold",  paddingRight:'10px'}}>
            TOTAL GENERAL:
          </td>  
          
          <td style={{fontWeight:'bold',textAlign:'right', paddingRight:'9px', fontSize:'16px'}}>{totalGeneral.total.toFixed(2)}</td>
          <td style={{fontWeight:'bold',textAlign:'right', paddingRight:'9px', fontSize:'16px'}}>{totalGeneral.totalSinIva.toFixed(2)}</td> 
          <td></td>
        </tr>
      </tfoot>

        </table>
    );
}

function SearchBar({ filterText, inStockOnly, onFilterTextChange, onInStockOnlyChange,onConsultButtonClick }) {
    return (
        <form>
            <h2 className={styles.title}>STOCK DE PRODUCTOS</h2>
            <div className={styles.containerSearch}>
                <label id={styles.productsWithStock}>
                    <input
                        type="checkbox"
                        checked={inStockOnly}
                        onChange={e => onInStockOnlyChange(e.target.checked)}
                        id={styles.SelectProductsWithStock}
                    />
                MOSTRAR PRODUCTOS CON STOCK
                </label>
                <input
                    type="text"
                    placeholder="Buscar producto..."
                    value={filterText}
                    onChange={e => onFilterTextChange(e.target.value)}
                    className={styles.input}
                />
                <div>
                    <button type="button" onClick={onConsultButtonClick} >CONSULTAR</button>
                </div>
            </div>
        </form>
    );
}

// export default QueryStock;
function QueryStock() {

    const { onMessage } = useBroadcast();

    const [searchTriggered, setSearchTriggered] = useState(false); // Nuevo estado para controlar el clic

    const handleConsultButtonClick = () => {
        setSearchTriggered(true); // Activamos el filtro
        setCurrentPage(1); // Opcional: reiniciamos la página a la primera
    };

    usePageTitle("Stock de Productos");
    const { token } = useAuth();

    const [products, setProducts] = useState([]);
    const [filterText, setFilterText] = useState('');
    const [inStockOnly, setInStockOnly] = useState(false);
    const [currentPage, setCurrentPage] = useState(1); // Estado para la página actual
    const rowsPerPage = 20; // Número de filas por página

    useEffect(() => {
        fetch('http://localhost:5000/api/getStockProducts', {
          headers: {
          "Authorization": `Bearer ${token}`, // 👈 aquí va el token
          "Content-Type": "application/json"
        }
    })
            .then(response => {
                if (!response.ok) {
                    console.log("Error en la solicitud. Verifica la respuesta o el estado del servidor.");
                    return;
                }
                return response.json();
            })
            .then(products => {
                setProducts(products);
                 setSearchTriggered(false); // Desactivamos el estado de búsqueda cuando se obtienen los datos
                 onMessage((msg) => {
      if (msg.type === "newInput") {
        handleConsultButtonClick(); // 🔄 actualizar stock cuando hay nuevo ingreso
      }
    });
            })
            .catch(error => {
                console.log("No se pudo establecer conexión con el servidor. Detalle del error:", error);
            });
    }, [searchTriggered]);

    const resultadosAgrupados = products.reduce((acc, curr) => {
        const key = `${curr.id_producto}`;
        if (!acc[key]) {
            acc[key] = {
                nombre_producto: curr.nombre_producto,
                nombre_categoria: curr.nombre_categoria,
                totalCantidad: 0,
                total: 0,
                totalSinIva: 0,
                detalles: [],
            };
        }
        acc[key].totalCantidad += curr.cantidad;
        acc[key].detalles.push({
            codigo_ingreso: curr.id_ingreso,
            fecha_ingreso: curr.fecha_ingreso,
            cantidad: curr.cantidad,
            precio_unitario: parseFloat(curr.precio_unitario) || 0,
            total: curr.cantidad * (parseFloat(curr.precio_unitario) || 0),
            nombre_usuario: curr.nombre_usuario || 'Sin Usuario', // 👈 aquí agregamos el usuario
        });

        const subtotal = curr.cantidad * (parseFloat(curr.precio_unitario) || 0);
        acc[key].total += subtotal;
        acc[key].totalSinIva = acc[key].detalles.reduce((sum, detalle) => {
            // return sum + parseFloat(detalle.total / (1 + 0.13));
            return sum + parseFloat(detalle.total - (detalle.total * 0.13));
        }, 0);

        return acc;
    }, {});

    const resultadosFinales = Object.values(resultadosAgrupados);

    resultadosFinales.sort((a, b) => {
        if (a.nombre_categoria < b.nombre_categoria) return -1;
        if (a.nombre_categoria > b.nombre_categoria) return 1;
        return 0;
    });

    // Filtrar los productos según el texto de búsqueda y si están en stock
    const productosFiltrados = resultadosFinales.filter(product => {
        if (product.nombre_producto.toLowerCase().indexOf(filterText.toLowerCase()) === -1) {
            return false;
        }
        if (inStockOnly && !product.totalCantidad) {
            return false;
        }
        return true;
    });

    // Calcular los datos visibles
    const totalRows = productosFiltrados.length;
    const totalPages = Math.ceil(totalRows / rowsPerPage);
    const startIndex = (currentPage - 1) * rowsPerPage;
    const endIndex = startIndex + rowsPerPage;
    const productosVisibles = productosFiltrados.slice(startIndex, endIndex);

    // Manejo de índices con detalles
    const indicesConDetalles = productosFiltrados.reduce((acc, resultado, index) => {
        if (resultado.detalles && resultado.detalles.length > 1) {
            acc.push(index);
        }
        return acc;
    }, []);

    // Manejo de cambios de página
    const handleFirstPage = () => setCurrentPage(1);
    const handleLastPage = () => setCurrentPage(totalPages);
    const handlePrevPage = () => setCurrentPage(prev => Math.max(prev - 1, 1));
    const handleNextPage = () => setCurrentPage(prev => Math.min(prev + 1, totalPages));

    return (
        <div className={styles.sectionPanel}>

            <SearchBar
                filterText={filterText}
                inStockOnly={inStockOnly}
                onFilterTextChange={setFilterText}
                onInStockOnlyChange={setInStockOnly}
                 onConsultButtonClick={handleConsultButtonClick}  // Aquí pasamos la función
            />
            <ProductTable
                productosFiltrados={productosVisibles} // Mostrar solo los productos visibles en la página actual
                filterText={filterText}
                inStockOnly={inStockOnly}
                indicesConDetalles={indicesConDetalles}
                currentPage={currentPage}
                pageSize={productosVisibles.length}
            />
            <div className="sectionFooter">
                <div className="pagination">
                    <button onClick={handleFirstPage} disabled={currentPage === 1}>Primera</button>
                    <button title="<-" onClick={handlePrevPage} disabled={currentPage === 1}>Anterior</button>
                    <span>Página {currentPage} de {totalPages}</span>
                    <button title="->" onClick={handleNextPage} disabled={currentPage === totalPages}>Siguiente</button>
                    <button onClick={handleLastPage} disabled={currentPage === totalPages}>Última</button>
                </div>
                <div className="totalRegistrosQI">
                    <div><span className="detalle">+ </span> VARIOS  INGRESOS {/*: {indicesConDetalles.length}*/}</div>
                    <div><span className="sinDetalle">+ </span> SOLO UN INGRESO {/*indicesConDetalles.length}*/}</div> 
                    {/* <div>&nbsp; &nbsp; TOTAL DE REGISTROS: &nbsp; <span className="total">{resultadosFinales.length}</span></div> */}
                </div>
            </div>
        </div>
    );

}

export default QueryStock;



    
   



