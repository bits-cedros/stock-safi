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

const QueryOutputReport = ({ data, totalGeneral, indicesConDetalles, filtros, usuario, notas }) => {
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

        <Text style={pdfStyles.headerTitle}>REPORTE SALIDA DE PRODUCTOS</Text>
        {/* Filtros aplicados */}
        {/* <View style={pdfStyles.filters}> */}
          {/* <Text style={pdfStyles.filtersTitle}>Filtros aplicados:</Text>
          <Text>{filtros || 'No se aplicaron filtros específicos.'}</Text> */}
        {/* </View> */}

  {/* Cálculo y renderizado de totales generales */}
  <View style={pdfStyles.tableRow}>
    <Text style={[pdfStyles.tableCell, pdfStyles.tableCellONum]}></Text>
    <Text style={[pdfStyles.tableCell, pdfStyles.tableCellQOFecha]}></Text>
    <Text style={[pdfStyles.tableCell, pdfStyles.tableCellQOProducto]}></Text>
    <Text style={[pdfStyles.tableCell, pdfStyles.tableCellQOSucursal]}></Text>
    <Text style={[pdfStyles.tableCell, pdfStyles.tableCellQOReceptor]}></Text>
    <Text style={[pdfStyles.tableCell, pdfStyles.tableCellQOCantidad]}>Totales:</Text>
    <Text style={[pdfStyles.tableCell, pdfStyles.tableCellQOTotal]}>
      {data.reduce((acc, item) => acc + item.total, 0).toFixed(2)}
    </Text>
    <Text style={[pdfStyles.tableCell, pdfStyles.tableCellQOTotalSinIva]}>
      {data.reduce((acc, item) => acc + item.totalSinIva, 0).toFixed(2)}
    </Text>
  </View>
{/*</Page></View> */}

<View style={pdfStyles.table}>
  <View style={[pdfStyles.tableRow, pdfStyles.tableHeader]}>
    <Text style={[pdfStyles.tableCell, pdfStyles.tableCellONum]}>#</Text>
    <Text style={[pdfStyles.tableCell, pdfStyles.tableCellQOFecha]}>FECHA</Text>
    <Text style={[pdfStyles.tableCell, pdfStyles.tableCellQOProducto]}>PRODUCTO</Text>
    <Text style={[pdfStyles.tableCell, pdfStyles.tableCellQOSucursal]}>SUCURSAL</Text>
    <Text style={[pdfStyles.tableCell, pdfStyles.tableCellQOReceptor]}>RECEPTOR</Text>
    <Text style={[pdfStyles.tableCell, pdfStyles.tableCellQOCantidad]}>CANT</Text>
    <Text style={[pdfStyles.tableCell, pdfStyles.tableCellQOTotal]}>TOTAL</Text>
    <Text style={[pdfStyles.tableCell, pdfStyles.tableCellQOTotalSinIva]}>SIN IVA</Text>
  </View>
  
  {data.map((output, index) => (
    <View key={index} style={pdfStyles.tableRow}>
      <Text style={[pdfStyles.tableCell, pdfStyles.tableCellQONum]}>{index + 1}</Text>
      <Text style={[pdfStyles.tableCell, pdfStyles.tableCellQOFecha]}>{new Date(output.fecha_salida).toISOString().split('T')[0]}</Text>
      <Text style={[pdfStyles.tableCell, pdfStyles.tableCellQOProducto]}>{output.nombre_producto}</Text>
      <Text style={[pdfStyles.tableCell, pdfStyles.tableCellQOSucursal]}>{output.sucursal}</Text>
      <Text style={[pdfStyles.tableCell, pdfStyles.tableCellQOReceptor]}>{output.receptor_producto}</Text>
      <Text style={[pdfStyles.tableCell, pdfStyles.tableCellQOCantidad]}>{output.totalCantidad}</Text>
      <Text style={[pdfStyles.tableCell, pdfStyles.tableCellQOTotal]}>{output.total.toFixed(2)}</Text>
      <Text style={[pdfStyles.tableCell, pdfStyles.tableCellQOTotalSinIva]}>{output.totalSinIva.toFixed(2)}</Text>
      <Text style={[pdfStyles.tableCell, pdfStyles.tableCellQOSimbolo]}>
        {indicesConDetalles.includes(index) ? <span className='detalle'><Text> +</Text></span> : <span className='sinDetalle'><Text>-</Text></span>}
      </Text>
    </View>
  ))}

  {/* Cálculo y renderizado de totales generales */}
  <View style={pdfStyles.tableRow}>
    {/* Columna extendida para Totales */}
    <Text style={[pdfStyles.tableCell, pdfStyles.tableCellTotales]} colSpan={6}>Totales:</Text>
    <Text style={[pdfStyles.tableCell, pdfStyles.tableCellQOTotal]}>
      {data.reduce((acc, item) => acc + item.total, 0).toFixed(2)}
    </Text>
    <Text style={[pdfStyles.tableCell, pdfStyles.tableCellQOTotalSinIva]}>
      {data.reduce((acc, item) => acc + item.totalSinIva, 0).toFixed(2)}
    </Text>
  </View>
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
              + SALIDAS DE DIFERENTES INGRESOS : <Text style={pdfStyles.conDetalles}> {indicesConDetalles.length} </Text>
            </Text>
            <Text style={pdfStyles.totalGeneral}>
              - SALIDAS DE UN SOLO INGRESO: <Text style={pdfStyles.sinDetalles}> {data.length - indicesConDetalles.length} </Text>
            </Text>
            <Text style={pdfStyles.totalGeneral}>
              TOTAL DE SALIDAS: <Text style={pdfStyles.totalGeneral}> {data.length} </Text>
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
export default QueryOutputReport;
