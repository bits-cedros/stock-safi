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

const QueryInputReport = ({ data, totalGeneral, indicesConDetalles, filtros, usuario, notas }) => {
  // const totalesPorCategoria = data.reduce((acc, input) => {
  //   acc[input.categoria_nombre] = (acc[input.categoria_nombre] || 0) + 1;
  //   return acc;
  // }, {});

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

        <Text style={pdfStyles.headerTitle}>REPORTE INGRESO DE PRODUCTOS</Text>
        {/* Filtros aplicados */}
        {/* <View style={pdfStyles.filters}> */}
          {/* <Text style={pdfStyles.filtersTitle}>Filtros aplicados:</Text>
          <Text>{filtros || 'No se aplicaron filtros específicos.'}</Text> */}
        {/* </View> */}

        {/* Tabla de datos */}
        <View style={pdfStyles.table}>
          <View style={[pdfStyles.tableRow, pdfStyles.tableHeader]}>
            <Text style={[pdfStyles.tableCell, pdfStyles.tableCellNum]}>#</Text>
            <Text style={[pdfStyles.tableCell, pdfStyles.tableCellQIFecha]}>FECHA</Text>
            <Text style={[pdfStyles.tableCell, pdfStyles.tableCellQINit]}>NIT</Text>
            <Text style={[pdfStyles.tableCell, pdfStyles.tableCellQIProveedor]}>NOMBRE PROVEEDOR</Text>
            <Text style={[pdfStyles.tableCell, pdfStyles.tableCellQIFactura]}>FACT</Text>
            <Text style={[pdfStyles.tableCell, pdfStyles.tableCellQIProducto]}>PRODUCTO</Text>
            <Text style={[pdfStyles.tableCell, pdfStyles.tableCellQIPrecio]}>PRECIO</Text>
            <Text style={[pdfStyles.tableCell, pdfStyles.tableCellQICantidad]}>CANT</Text>
            <Text style={[pdfStyles.tableCell, pdfStyles.tableCellQITotal]}>TOTAL</Text>
            <Text style={[pdfStyles.tableCell, pdfStyles.tableCellQITotalSinIva]}>SIN IVA</Text>
          </View>
          {data.map((input, index) => (
            <View key={index} style={pdfStyles.tableRow}>
              <Text style={[pdfStyles.tableCell, pdfStyles.tableCellQINum]}>{index + 1}</Text>
              <Text style={[pdfStyles.tableCell, pdfStyles.tableCellQIFecha]}> {new Date(input.fecha_ingreso).toISOString().split('T')[0]}</Text>
              <Text style={[pdfStyles.tableCell, pdfStyles.tableCellQINit]}>{input.nit_proveedor}</Text>
              <Text style={[pdfStyles.tableCell, pdfStyles.tableCellQIProveedor]}>{input.nombre_proveedor}</Text>
              <Text style={[pdfStyles.tableCell, pdfStyles.tableCellQIFactura]}>{input.num_factura}</Text>
              <Text style={[pdfStyles.tableCell, pdfStyles.tableCellQIProducto]}>{input.nombre_producto}</Text>
              <Text style={[pdfStyles.tableCell, pdfStyles.tableCellQIPrecio]}>{input.precio_unitario}</Text>
              <Text style={[pdfStyles.tableCell, pdfStyles.tableCellQICantidad]}>{input.cantidad_ingreso}</Text>
              <Text style={[pdfStyles.tableCell, pdfStyles.tableCellQITotal]}>{input.total.toFixed(2)}</Text>
              <Text style={[pdfStyles.tableCell, pdfStyles.tableCellQITotalSinIva]}>{input.totalSinIva.toFixed(2)}</Text>
              <Text style={[pdfStyles.tableCell, pdfStyles.tableCellQISimbolo]}>
                 {indicesConDetalles.includes(index) ? <span className='detalle'><Text> +</Text></span> : <span className='sinDetalle'><Text>-</Text></span>}
              </Text>
              
            </View>
          ))}
        </View>
  {/* Cálculo y renderizado de totales generales */}
  <View style={pdfStyles.tableRow}>
    {/* Columna extendida para Totales */}
    <Text style={[pdfStyles.tableCell, pdfStyles.tableCellQITotales]} colSpan={6}>Totales:</Text>
    <Text style={[pdfStyles.tableCell, pdfStyles.tableCellQITotal]}>
      {data.reduce((acc, item) => acc + item.total, 0).toFixed(2)}
    </Text>
    <Text style={[pdfStyles.tableCell, pdfStyles.tableCellQITotalSinIva]}>
      {data.reduce((acc, item) => acc + item.totalSinIva, 0).toFixed(2)}
    </Text>
  </View>

      <View style={pdfStyles.totals}>
            {/* <Text style={pdfStyles.totalsTitle}>DETALLE DE INGRESOS</Text> */}
            <View style={pdfStyles.totalsRow}>
              {/* <View style={pdfStyles.column}>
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
              </View> */}
            </View>

            {/* Total general al final de todo */}
            {/* <Text style={pdfStyles.totalRowGeneral}> */}
            <Text style={pdfStyles.totalGeneral}>
              + INGRESOS CON SALIDAS : <Text style={pdfStyles.conDetalles}> {indicesConDetalles.length} </Text>
            </Text>
            <Text style={pdfStyles.totalGeneral}>
              - INGRESOS SIN SALIDAS: <Text style={pdfStyles.sinDetalles}> {data.length - indicesConDetalles.length} </Text>
            </Text>
            <Text style={pdfStyles.totalGeneral}>
              TOTAL DE INGRESOS: <Text style={pdfStyles.totalGeneral}> {data.length} </Text>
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

export default QueryInputReport;
