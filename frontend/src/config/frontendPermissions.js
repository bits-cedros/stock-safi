// Permisos para componentes del frontend
export const frontendPermissions = {

  // Menús principales
  // Registro de productos
  productRegistrationOption: ["admin", "superadmin", "supervisor"],
  // Consolidacion de productos
  productConsolidationOption: ["admin", "superadmin", 'accountant','supervisor','user'],
  // Gestion de items
  itemManagementOption:["admin", "superadmin", "supervisor",'accountant','user'],
  // Gestion de usuarios o cambiar contraseña
  userManagementOption:["admin", "superadmin", "supervisor",'accountant','user'],
  // Trazabilidad de productos
  traceabilityProductOption:["admin", "superadmin", "supervisor"],
  // Consulta de saldos
  getQueryStockOption:["admin", "superadmin", "supervisor"],

  // Query Stock
  '/getQueryStock': ["admin", "superadmin", "supervisor"],


  // Submenús
  // Record
  // Input products
  "/inputRegisterPending": ["admin", "superadmin", "supervisor"],
  // Output products
  "/outputRegisterPending": ["admin", "superadmin", "supervisor"],
  // Consolidation
  // Input products
  "/validateInput": ["admin", "superadmin", "accountant"],
  // Output products
  "/validateOutput": ["admin", "superadmin", "supervisor",'accountant', 'user'],

  
   
  // Items
  // Products 
  "/listProducts":["admin", "superadmin", "supervisor",'accountant','user'],
  // Employees
  '/listEmployees':["admin", "superadmin", "supervisor"],
  // Suppliers
  '/listSuppliers':["admin", "superadmin", "supervisor",'accountant'],
  // Categories
  '/listCategories':["admin", "superadmin", "supervisor"],
  // Branches
  '/listBranches':["admin", "superadmin", "supervisor"],
  //'list'["admin", "superadmin", "supervisor",'accountant','user']

  // Traceability
  //Inputs
  "/getQueryInput": ["admin", "superadmin", 'supervisor','user'],
  //Outputs
  "/getQueryOutput": ["admin", "superadmin", "supervisor",'user'],
  
  // UserManagement
  '/userManagement':['superadmin','admin','supervisor','accountant','user'],

  
  
  // Reject
  // RejectInput 
  // "/rejectInput": ["admin", "superadmin", 'supervisor', "accountant"],
  // RejectOutput
  // "/rejectOutput": ["admin", "superadmin", "supervisor",'accountant', 'user'],
};
