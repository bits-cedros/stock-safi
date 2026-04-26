import React from 'react';
import { Page, Text, View, Document, Image } from '@react-pdf/renderer';
import pdfStyles from '../common/styles/pdfStyles'; // Importar los estilos

const obtenerFechaYHora = () => {
  const ahora = new Date();
  const dia = String(ahora.getDate()).padStart(2, '0');
  const mes = String(ahora.getMonth() + 1).padStart(2, '0'); // Los meses empiezan desde 0
  const anio = ahora.getFullYear();
  const horas = String(ahora.getHours()).padStart(2, '0');
  const minutos = String(ahora.getMinutes()).padStart(2, '0');

  return `${dia}/${mes}/${anio} - ${horas}:${minutos}`;
};

const ProductReport = ({ data, filtros, usuario, notas }) => {
  const totalesPorCategoria = data.reduce((acc, product) => {
    acc[product.categoria_nombre] = (acc[product.categoria_nombre] || 0) + 1;
    return acc;
  }, {});

  return (
    <Document>
      <Page style={pdfStyles.page}>
        {/* Encabezado con logotipo e información */}
        <View style={pdfStyles.headerContainer}>
          <Image src="/safi_logo.png" style={pdfStyles.logo} />
          <View>
            <Text style={pdfStyles.headerInfo}>S.A.F.I. Mercantil Santa Cruz</Text>
            <Text style={pdfStyles.headerInfo}>Dirección: Av. Principal, La Paz, Bolivia</Text>
            <Text style={pdfStyles.headerInfo}>Tel: +591 70012345 | Email: contacto@safi.com</Text>
          </View>
        </View>

        <Text style={pdfStyles.headerTitle}>INGRESO DE PRODUCTOS</Text>
        {/* Filtros aplicados */}
        {/* <View style={pdfStyles.filters}> */}
          {/* <Text style={pdfStyles.filtersTitle}>Filtros aplicados:</Text>
          <Text>{filtros || 'No se aplicaron filtros específicos.'}</Text> */}
        {/* </View> */}

        {/* Tabla de datos */}
        <View style={pdfStyles.table}>
          <View style={[pdfStyles.tableRow, pdfStyles.tableHeader]}>
            <Text style={[pdfStyles.tableCell, pdfStyles.tableCellINum]}>#</Text>
            <Text style={[pdfStyles.tableCell, pdfStyles.tableCellINombreProducto]}>NOMBRE PRODUCTO</Text>
            <Text style={[pdfStyles.tableCell, pdfStyles.tableCellINitProveedor]}>N.I.T.</Text>
            <Text style={[pdfStyles.tableCell, pdfStyles.tableCellINombreProveedor]}>NOMBRE PROVEEDOR</Text>
            <Text style={[pdfStyles.tableCell, pdfStyles.tableCellINumFactura]}>FACT.</Text>
            <Text style={[pdfStyles.tableCell, pdfStyles.tableCellICantidad]}>CANT.</Text>
            <Text style={[pdfStyles.tableCell, pdfStyles.tableCellIPrecioUnitario]}>PRECIO</Text>
            <Text style={[pdfStyles.tableCell, pdfStyles.tableCellITotal]}>TOTAL</Text>
          </View>
          {data.map((ingresoP, index) => (
            <View key={index} style={pdfStyles.tableRow}>
              <Text style={[pdfStyles.tableCell, pdfStyles.tableCellINumD]}>{index + 1}</Text>
              <Text style={[pdfStyles.tableCell, pdfStyles.tableCellINombreProductoD]}>{ingresoP.nombreProducto}</Text>
              <Text style={[pdfStyles.tableCell, pdfStyles.tableCellINitProveedorD]}>{ingresoP.nitProveedor}</Text>
              <Text style={[pdfStyles.tableCell, pdfStyles.tableCellINombreProveedorD]}>{ingresoP.nombreProveedor}</Text>
              <Text style={[pdfStyles.tableCell, pdfStyles.tableCellINumFacturaD]}>{ingresoP.numFactura}</Text>
              <Text style={[pdfStyles.tableCell, pdfStyles.tableCellICantidadD]}>{ingresoP.cantidad}</Text>
              <Text style={[pdfStyles.tableCell, pdfStyles.tableCellIPrecioUnitarioD]}>{ingresoP.precioUnitario}</Text>
              {/* <Text style={[pdfStyles.tableCell, pdfStyles.tableCellITotalD]}>{ingresoP.total.toFixed(2)}</Text> */}
              <Text style={[pdfStyles.tableCell, pdfStyles.tableCellITotalD]}>
                {(ingresoP.cantidad * ingresoP.precioUnitario).toFixed(2)}
              </Text>
            </View>
          ))}
        </View>

        <View style={pdfStyles.totals}>
  <Text style={pdfStyles.totalsTitle}>TOTALES POR CATEGORÍA</Text>
  <View style={pdfStyles.totalsRow}>
    <View style={pdfStyles.column}>
      {Object.entries(totalesPorCategoria)
        .slice(0, Math.ceil(Object.entries(totalesPorCategoria).length / 2))
        .map(([categoria, total], index) => (
          <Text key={index} style={pdfStyles.totalRow}>
            {categoria}: <Text style={pdfStyles.totalValue}>{total}</Text>
          </Text>
        ))}
    </View>

    <View style={pdfStyles.column}>
      {Object.entries(totalesPorCategoria)
        .slice(Math.ceil(Object.entries(totalesPorCategoria).length / 2))
        .map(([categoria, total], index) => (
          <Text key={index} style={pdfStyles.totalRow}>
            {categoria}: <Text style={pdfStyles.totalValue}>{total}</Text>
          </Text>
        ))}
    </View>
  </View>

  {/* Total general al final de todo */}
  <Text style={pdfStyles.totalRowGeneral}>
    TOTAL DE PRODUCTOS: <Text style={pdfStyles.totalValueGeneral}>
      {Object.values(totalesPorCategoria).reduce((acc, curr) => acc + curr, 0)}
    </Text>
  </Text>
</View>

        {/* Notas o comentarios */}
        {notas && (
          <View style={pdfStyles.notes}>
            <Text style={pdfStyles.notesTitle}>Notas o comentarios:</Text>
            <Text>{notas}</Text>
          </View>
        )}
        <View style={pdfStyles.signatureContainer}>
          <View style={pdfStyles.signature}>
            <Text style={pdfStyles.signatureLine}>_________________________</Text>
            <Text style={pdfStyles.signatureText}>Firma de aprobación</Text>
          </View>
        </View>

        {/* Pie de página */}
        <View fixed style={pdfStyles.footer}>
          <View style={pdfStyles.footerLeft}>
            <Text>Reporte generado el: {obtenerFechaYHora()}</Text>
            <Text>Por: {usuario || '[Nombre del usuario]'}</Text>
          </View>
          <View style={pdfStyles.footerCenter}>
            <Text>Contacto: soporte@safi.com | Tel: +591 70012345</Text>
            <Text>© Derechos Reservados 2024. S.A.F.I.</Text>
          </View>
          <View style={pdfStyles.footerRight}>
            <Text render={({ pageNumber, totalPages }) => `Página ${pageNumber} de ${totalPages}`} />
          </View>
        </View>
      </Page>
    </Document>
  );
};

export default ProductReport;
