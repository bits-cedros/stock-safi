

// menuData.js
const menuData = [
  {
    title:'REGISTRO DE PRODUCTOS',
    permissions:'productRegistrationOption',
    subMenu:[
      {
        title: "INGRESO DE PRODUCTOS",
        path: "/inputRegisterPending",
        permissionKey: "/inputRegisterPending",
      },
      {
        title: "SALIDA DE PRODUCTOS",
        path: "/outputRegisterPending",
        permissionKey: "/outputRegisterPending",
      },
    ],
  },
  {
    title:'CONSOLIDACION DE PRODUCTOS',
    permissions:'productConsolidationOption',
    subMenu:[
        {
              title: "CONFIRMAR INGRESOS",
              path: "/validateInput",
              permissionKey: "/validateInput",
        },
        {
              title: "CONFIRMAR RECEPCION",
              path: "/validateOutput",
              permissionKey: "/validateOutput",
        },
    ]
  },
  { 
    title: "GESTION DE ITEMS",
    permissions:'itemManagementOption',
    subMenu: [
      {
        title: "PRODUCTOS",
        path: "/ListProducts",
        permissionKey: "/listProducts",
      },
      {
        title: "PROVEEDORES",
        path: "/ListSuppliers",
        permissionKey: "/listSuppliers",
      },
      {
        title: "PERSONAL",
        path: "/ListEmployees",
        permissionKey: "/listEmployees",
      },
      {
        title: "CATEGORIAS",
        path: "/ListCategories",
        permissionKey: "/listCategories",
      },
      {
        title: "SUCURSALES",
        path: "/ListBranches",
        permissionKey: "/listBranches",
      },
    ]
  },
  {
    title: "GESTION DE USUARIOS",
    permissions:'userManagementOption',
    subMenu: [
      {
        title: "USUARIOS",
        path: "/UserManagement",
        permissions:'/userManagement',
       
      },
    ],
  },
  {
    title: "TRAZABILIDAD DE PRODUCTOS",
    permissions:'traceabilityProductOption',
    subMenu: [
      
      {
        title: "INGRESOS DE PRODUCTOS",
        path: "/GetQueryInput",
        permissionKey: "/getQueryInput",
      },
      {
        title: "SALIDAS DE PRODUCTOS",
        path: "/GetQueryOutput",
        permissionKey: "/getQueryOutput",
      },
      
    ],
  },
  {
    title: "CONSULTA DE SALDOS",
    path: "/GetQueryStock",
    permissions: "getQueryStockOption",
  },
  
];

export default menuData;

