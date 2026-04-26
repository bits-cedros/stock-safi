import { StyleSheet } from '@react-pdf/renderer';

const pdfStyles = StyleSheet.create({
  page: {
    padding: 20,
    fontFamily: 'Helvetica',
    fontSize: 10,
  },

  headerContainer: {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#000',
    borderBottomStyle: 'solid',
    paddingBottom:7,
  },

  logo: {
    width: 140,
    height: 50,
    marginBottom: 10,
  },

  headerTitle: {
    fontSize: 14,
    marginBottom: 10,
    textAlign: 'center',
    fontWeight: 'bold',
  },

  table: {
    display: 'table',
    width: '100%',
    borderStyle: 'solid',
    borderWidth: 1,
    borderColor: '#d3d3d3',
  },

  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#3d5d45', // Texto de fondo encabezado de tabla 
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#ffffff', // Texto blanco para contraste
    // padding: 5,
  },

  tableHeaderCell: {
    fontSize: 10,
    textAlign: 'center',
    flexGrow: 1,
    padding: 5,
  },
  
  tableHeaderCellFactura: {
    fontSize: 6,
    textAlign: 'center',
    flexGrow: 1,
    padding: 5,
  },
  
  tableHeaderCellPrecio: {
    fontSize: 6,
    textAlign: 'center',
    flexGrow: 1,
    padding: 5,
  },
  
  tableHeaderCellCantIngreso: {
    fontSize: 6,
    textAlign: 'center',
    flexGrow: 1,
    padding: 5,
  },


  tableRow: {
    flexDirection: 'row',
    alignItems: 'center', // Centrado vertical
  },

  tableCell: {
    fontSize: 8,
    padding: 5,
    textAlign: 'center', // Centrado horizontal
    borderRightWidth: 1,
    borderRightColor: '#d3d3d3',
    borderStyle: 'solid',
  },



totals: {
  padding: 10, // Añadimos un poco de espacio alrededor de los totales
  backgroundColor: '#F5F5F5', // Fondo suave para la sección
},

totalsTitle: {
  // fontFamily: 'Roboto', // Fuente moderna y clara
  fontFamily: 'Helvetica', // Fuente predeterminada disponible
  fontSize: 12, // Tamaño adecuado para el título
  fontWeight: 'bold', // Negrita para resaltar el título
  textAlign: 'center', // Centrado en la página
  color: '#333', // Color oscuro para buen contraste
  marginBottom: 10, // Separación del título con el contenido
},

totalsRow: {
  flexDirection: 'row', // Disposición en fila para las dos columnas
  justifyContent: 'space-between', // Espaciado entre las dos columnas
  marginTop: 10, // Separación entre el título y las filas
},

column: {
  flex: 1, // Permite que cada columna ocupe la mitad del espacio disponible
  paddingRight: 10, // Un poco de espacio entre las columnas
},

totalRow: {
  // fontFamily: 'Roboto', // Fuente consistente
  fontFamily: 'Helvetica', // Fuente predeterminada disponible
  fontSize: 10, // Tamaño de fuente legible
  // fontWeight: 'bold', // Resalta el texto
  textAlign: 'left', // Alineación de texto a la izquierda
  color: '#333', // Color oscuro para los totales
  marginBottom: 5, // Espaciado entre los elementos de cada columna
},

totalValue: {
  // fontFamily: 'Roboto', // Fuente para los valores totales
  fontFamily: 'Helvetica', // Fuente predeterminada disponible
  fontSize: 10,
  // fontWeight: 'bold',
  color: '#4CAF50', // Color verde para resaltar los totales
  textAlign: 'left',
},

totalRowGeneral: {
  // fontFamily: 'Roboto', // Fuente consistente
  fontFamily: 'Helvetica', // Fuente predeterminada disponible
  fontSize: 11, // Tamaño de fuente legible
  fontWeight: 'bold', // Resalta el texto
  textAlign: 'left', // Alineación de texto a la izquierda
  fontStyle: 'italic',
  color: '#333', // Color oscuro para los totales
  marginBottom: 5, // Espaciado entre los elementos de cada columna
},

totalValueGeneral: {
  // fontFamily: 'Roboto', // Fuente para los valores totales
  fontFamily: 'Helvetica', // Fuente predeterminada disponible
  fontSize: 11,
  fontWeight: 'bold',
  fontStyle: 'italic',
  // color: '#c20b05', // Color verde para resaltar los totales
  textAlign: 'left',
},


signatureContainer: {
  justifyContent: 'center',
  alignItems: 'center', // Asegura que el contenedor esté centrado
  marginTop: 30,
},

signature: {
  display: 'flex',
  justifyContent: 'center', // Alinea el contenido al centro
  alignItems: 'center', // Alinea la firma al centro
  textAlign: 'center', // Asegura que el texto de la firma esté centrado
},

signatureLine: {
  fontSize: 12,
  textAlign: 'center', // Centra la línea
  marginBottom: 5,
},

signatureText: {
  fontSize: 12,
  textAlign: 'center', // Centra el texto debajo de la línea
},
//Common

  tableCellNum: {
    width:'3%',
  },

// Reporte productos

  tableCellPNum: {
    width: '8%', // Ancho fijo para la columna CÓDIGO
  },
  tableCellPCodigo: {
    width: '10%', // Ancho fijo para la columna CÓDIGO
  },

  tableCellPNombre: {
    width: '50%', // Ancho fijo para la columna NOMBRE DE PRODUCTO
  },

  tableCellPCategoria: {
    width: '32%', // Ancho fijo para la columna CATEGORÍA
  },

// Reporte Ingreso de productos

  // tableCellFIngreso: {
  //   width:'13%',
  // },

  

  // tableCellFactura: {
  //   width:'10%',
  // },

  // tableCellPrecio: {
  //   width:'10%',
  // },

  // tableCellCantIngreso: {
  //   width:'10%',
  // },

  // tableCellTotalIngreso: {
  //   width:'15%',
  // },

  // tableCellTotalSinIva: {
  //   width:'15%',
  // },


// Reporte d3e proveedores
  tableCellSNum: {
    width:'8%',
  },
  tableCellSNit: {
    width:'10%',
  },

  tableCellSNombre: {
    width:'25%',
  },
   tableCellSTelCel: {
    width:'12%',
  },

  tableCellSDireccion: {
    width:'25%',
  },

  tableCellSEmail: {
    width:'20%',
  },


  // ReporIte de empleados
  tableCellENum: {
    width:'8%',
  },
  tableCellECi:{
    width:'12%',
  },
  tableCellEPaterno:{
    width:'20%',
  },
  tableCellEMaterno:{
    width:'20%',
  },
  tableCellENombres:{
    width:'40%',
  },

  // Reporte de categorias
  tableCellCNum: {
    width:'8%',
  },
  tableCellCNombre:{
    width:'52%',
  },
  tableCellCDescripcion:{
    width:'40%',
  },
  
  // Reporte de sucursales
  tableCellBNum: {
    width:'8%',
  },
  tableCellBNombreCiudad:{
    width:'42%',
  },
  tableCellBNombreSucursal:{
    width:'50%',
  },

  // Consulta de ingresos
  tableCellQINum: {width:'3%',},
  tableCellQIFecha:{width:'10%',},
  tableCellQINit:{width:'9%',},
  tableCellQIProveedor:{fontSize:'8px', width:'19%',},
  tableCellQIFactura:{width:'6%',},
  tableCellQIProducto:{width:'21%',},
  tableCellQIPrecio:{width:'8%',},
  tableCellQICantidad:{width:'6%',},
  tableCellQITotal:{width:'8%', },
  tableCellQITotalSinIva:{width:'8%',},
  tableCellQISimbolo:{width:'3%',},
  /*  Flexibilidad con flex:
  Cambié el valor de flex en tableCellTotales para que ocupe el espacio de las primeras columnas (simulando un colspan).
  Las celdas restantes (tableCellQOTotal y tableCellQOTotalSinIva) mantienen su tamaño regular.
  Alineación del texto:
  Usé textAlign: 'right' para que "Totales:" quede alineado correctamente.
  Separación visual:
  Usé paddingRight para crear un pequeño espacio visual entre "Totales:" y los valores numéricos.
  */

   tableCellQITotales: {
    flex: 7, // Haz que abarque 6 celdas
    textAlign: 'right', // Alinea el texto a la derecha
    fontWeight: 'bold',
    paddingRight: 10, // Espaciado adicional
  },
  tableCellQITotal: {
    flex: 1, // Ajuste de ancho para las columnas de total
    textAlign: 'right',
  },
  tableCellQITotalSinIva: {
    flex: 1,
    textAlign: 'right',
  },

  // Consulta de salidas
  tableCellQONum: {width:'3%',},
  tableCellQOFecha:{width:'10%',},
  tableCellQOProducto:{fontSize:'6px', width:'20%',},
  tableCellQOSucursal:{fontSize:'6px', width:'20%'},
  tableCellQOReceptor:{fontSize:'6px', width:'22%',},
  tableCellQOCantidad:{width:'6%',},
  tableCellQOTotal:{width:'8%',},
  tableCellQOTotalSinIva:{width:'8%',},
  tableCellQOSimbolo:{ width:'3%',},
/*
Flexibilidad con flex:
Cambié el valor de flex en tableCellTotales para que ocupe el espacio de las primeras columnas (simulando un colspan).
Las celdas restantes (tableCellQOTotal y tableCellQOTotalSinIva) mantienen su tamaño regular.
Alineación del texto:
Usé textAlign: 'right' para que "Totales:" quede alineado correctamente.
Separación visual:
Usé paddingRight para crear un pequeño espacio visual entre "Totales:" y los valores numéricos.
*/

   tableCellQOTotales: {
    flex: 7, // Haz que abarque 6 celdas
    textAlign: 'right', // Alinea el texto a la derecha
    fontWeight: 'bold',
    paddingRight: 10, // Espaciado adicional
  },
  tableCellQOTotal: {
    flex: 1, // Ajuste de ancho para las columnas de total
    textAlign: 'right',
  },
  tableCellQOTotalSinIva: {
    flex: 1,
    textAlign: 'right',
  },

  // Registro de ingresos cabecera
  tableCellINum: {width:'3%',},
  tableCellINombreProducto:{width:'25%',},
  tableCellINitProveedor:{width:'10%',},
  tableCellINombreProveedor:{width:'29%'},
  tableCellINumFactura:{width:'7%',},
  tableCellICantidad:{width:'8%',},
  tableCellIPrecioUnitario:{width:'8%',},
  tableCellITotal:{width:'10%',},
  // Registro de ingresos datos
  tableCellINumD: {width:'3%',},
  tableCellINombreProductoD:{fontSize:'6px', width:'25%',},
  tableCellINitProveedorD:{width:'10%',},
  tableCellINombreProveedorD:{fontSize:'6px', width:'29%'},
  tableCellINumFacturaD:{width:'7%',},
  tableCellICantidadD:{width:'8%',},
  tableCellIPrecioUnitarioD:{width:'8%',},
  tableCellITotalD:{width:'10%',},
   
  footer: {
  display: 'flex',
  flexDirection: 'row', // Alinea los elementos en una fila
  justifyContent: 'space-between', // Distribuye los elementos
  alignItems: 'center', // Centra verticalmente
  marginTop: 10,
  padding: 10,
  borderTop: '1px solid #ccc',
  fontSize: 8,
},
footerLeft: {
  flex: 1, // Ocupa espacio a la izquierda
  textAlign: 'left',
},
footerCenter: {
  flex: 1, // Ocupa espacio en el centro
  textAlign: 'center',
},
footerRight: {
  flex: 1, // Ocupa espacio a la derecha
  textAlign: 'right',
},
pageNumber: {
  fontSize: 8,
  position: 'absolute',
  right: 10,
  bottom: 10,
},

});



export default pdfStyles;