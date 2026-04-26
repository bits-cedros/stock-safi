
// Permisos para endpoints del servidor (API)
const routePermissions = {

/* Registro de ingreso pendientes*/
  "/inputRegisterPending": ['superadmin',"admin", "supervisor"],
  "/outputRegisterPending": ['superadmin',"admin", "supervisor"],

/* Consolidacion de ingresos/salidas de productos*/
    '/validateInput':['superadmin', 'admin', 'accountant'],
    '/validateOutput':['superadmin', 'admin', 'accountant', 'supervisor', 'user'],

/* Gestion de Items */
// Products
  "/getProducts": ['superadmin', 'admin', 'supervisor', 'accountant', 'user'],
  "/addProducts": ['superadmin', 'admin', 'supervisor','accountant', 'user'],
  "/updateProducts": ['superadmin', 'admin', 'supervisor', 'accountant', 'user'],
  "/deleteProducts": ['superadmin', 'admin', 'supervisor', 'accountant', 'user'],

// Employees
  "/getEmployees": ['superadmin', 'admin', 'supervisor', 'accountant', 'user'],
  "/addEmployees": ['superadmin', 'admin', 'supervisor','accountant', 'user'],
  "/updateEmployees": ['superadmin', 'admin', 'supervisor', 'accountant', 'user'],
  "/deleteEmployees": ['superadmin', 'admin', 'supervisor', 'accountant', 'user'],
  
// Suppliers
  "/getSuppliers": ['superadmin', 'admin', 'supervisor', 'accountant', 'user'],
  "/addSuppliers": ['superadmin', 'admin', 'supervisor','accountant', 'user'],
  "/updateSuppliers": ['superadmin', 'admin', 'supervisor', 'accountant', 'user'],
  "/deleteSuppliers": ['superadmin', 'admin', 'supervisor', 'accountant', 'user'],
// Branches
  "/getBranches": ['superadmin', 'admin', 'supervisor', 'accountant', 'user'],
  "/addBranches": ['superadmin', 'admin', 'supervisor','accountant', 'user'],
  "/updateBranches": ['superadmin', 'admin', 'supervisor', 'accountant', 'user'],
  "/deleteBranches": ['superadmin', 'admin', 'supervisor', 'accountant', 'user'],
// Categories
  "/getCategories": ['superadmin', 'admin', 'supervisor', 'accountant', 'user'],
  "/addCategories": ['superadmin', 'admin', 'supervisor','accountant', 'user'],
  "/updateCategories": ['superadmin', 'admin', 'supervisor', 'accountant', 'user'],
  "/deleteCategories": ['superadmin', 'admin', 'supervisor', 'accountant', 'user'],


// Stock
  "/getStock": ['superadmin', 'admin', 'supervisor', 'accountant', 'user'],
// GetStockProducts
  "/getStockProducts": ['superadmin', 'admin', 'supervisor','accountant', 'user'],

  // "/updateEmployees": ['superadmin', 'admin', 'supervisor', 'accountant', 'user'],
  // "/deleteEmployees": ['superadmin', 'admin', 'supervisor', 'accountant', 'user'],

  // Validation, rejection, pending, archived, state of Products

  // ValidateInput
  '/validateInput':['superadmin','admin','supervisor','accountant'],
  // ValidateOutput
  '/validateOutput':['superadmin','admin','supervisor','accountant','user'],

  // ArchiveRejected
  '/archiveRejected':['superadmin','admin','supervisor'],
  // ValidateOutput
  '/archiveRejectedOutput':['superadmin','admin','supervisor'],
  
  // RejectedInputcount
  '/getRejectedInputCount':['superadmin','admin','supervisor','accountant','user'],
  // RejectedInputs
  '/getRejectedInputs':['superadmin','admin','supervisor'],

  // RejectedOutputCount
  '/getRejectedOutputCount':['superadmin','admin','supervisor','accountant','user'],
  // RejectedOutputs
  '/getRejectedOutputs':['superadmin','admin','supervisor','accountant'],

  //PendingInputCount
  '/getPendingInputCount':['superadmin','admin','supervisor','accountant','user'],
  //PendingInput
  '/getPendingInput':['superadmin','admin','supervisor','accountant'],
  //PendingOutputCount
  '/getPendingOutputCount':['superadmin','admin','supervisor','accountant','user'],
  //PendingOutput
  '/getPendingOutput':['superadmin','admin','supervisor','accountant','user'],

  //getInputState
  '/getInputState':['superadmin','admin','supervisor','accountant'],
  //getOutputState
  '/getOutputState':['superadmin','admin','supervisor','accountant','user'],


  // Trazabilidad
  // GetQueryInput
  '/getQueryInput':['superadmin','admin','supervisor'],
  // GetQueryOutput
  '/getQueryOutput':['superadmin','admin','supervisor'],


  //UsersManagement
  '/userManagement':['superadmin','admin','supervisor','accountant','user'],
};


module.exports = routePermissions;
