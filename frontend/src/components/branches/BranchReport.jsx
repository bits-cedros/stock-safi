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

const BranchReport = ({ data, filtros, usuario, notas }) => {
  const totalesPorSucursal = data.reduce((acc, branch) => {
    acc[branch.nombre_ciudad] = (acc[branch.nombre_ciudad] || 0) + 1;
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

        <Text style={pdfStyles.headerTitle}>REPORTE DE SUCURSALES</Text>
        {/* Filtros aplicados */}
        {/* <View style={pdfStyles.filters}> */}
          {/* <Text style={pdfStyles.filtersTitle}>Filtros aplicados:</Text>
          <Text>{filtros || 'No se aplicaron filtros específicos.'}</Text> */}
        {/* </View> */}

        {/* Tabla de datos */}
        <View style={pdfStyles.table}>
          <View style={[pdfStyles.tableRow, pdfStyles.tableHeader]}>
            <Text style={[pdfStyles.tableCell, pdfStyles.tableCellBNum]}>#</Text>
            <Text style={[pdfStyles.tableCell, pdfStyles.tableCellBNombreCiudad]}> NOMBRE DE CIUDAD</Text>
            <Text style={[pdfStyles.tableCell, pdfStyles.tableCellBNombreSucursal]}>NOMBRE DE SUCURSAL</Text>
            {/* <Text style={[pdfStyles.tableCell, pdfStyles.tableCellCategoria]}>CATEGORIA</Text> */}
          </View>
          {data.map((branch, index) => (
            <View key={index} style={pdfStyles.tableRow}>
              <Text style={[pdfStyles.tableCell, pdfStyles.tableCellBNum]}>{index + 1}</Text>
              <Text style={[pdfStyles.tableCell, pdfStyles.tableCellBNombreCiudad]}>{branch.nombre_ciudad}</Text>
              <Text style={[pdfStyles.tableCell, pdfStyles.tableCellBNombreSucursal]}>{branch.nombre_sucursal}</Text>
              {/* <Text style={[pdfStyles.tableCell, pdfStyles.tableCellCategoria]}>{product.categoria_nombre}</Text> */}
            </View>
          ))}
        </View>

      <View style={pdfStyles.totals}>
          <Text style={pdfStyles.totalsTitle}>TOTALES POR CIUDAD</Text>
          <View style={pdfStyles.totalsRow}>
            <View style={pdfStyles.column}>
              {Object.entries(totalesPorSucursal)
                .slice(0, Math.ceil(Object.entries(totalesPorSucursal).length / 2))
                .map(([branch, total], index) => (
                  <Text key={index} style={pdfStyles.totalRow}>
                    {branch}: <Text style={pdfStyles.totalValue}>{total}</Text>
                  </Text>
                ))}
            </View>
          <View style={pdfStyles.column}>
          {Object.entries(totalesPorSucursal)
          .slice(Math.ceil(Object.entries(totalesPorSucursal).length / 2))
          .map(([categoria, total], index) => (
          <Text key={index} style={pdfStyles.totalRow}>
            {categoria}: <Text style={pdfStyles.totalValue}>{total}</Text>
          </Text>
        ))}
    </View>
  </View>

  {/* Total general al final de todo */}
  <Text style={pdfStyles.totalRowGeneral}>
    TOTAL DE SUCURSALES: <Text style={pdfStyles.totalValueGeneral}>
      {Object.values(totalesPorSucursal).reduce((acc, curr) => acc + curr, 0)}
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

export default BranchReport;
