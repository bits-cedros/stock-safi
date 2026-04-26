// server.js
const express = require('express');
const cors = require('cors');
const app = express();
const db = require('./db/db');

/* Autenticación y autorización */
// const authRoutes = require("./routes/aauthRoutes");
const permissionsRoutes = require("./routes/permissionsRoutes"); // ✅ Nuevo

const getUsersRoute = require('./routes/users/users');
const getRolesRoute = require('./routes/users/roles');
const authRoutes = require('./routes/users/authRoutes');


/* Importar rutas */
const getProductsRoute = require('./routes/products/getProducts');
const addProductsRoute = require('./routes/products/addProducts');
const updateProductsRoute = require('./routes/products/updateProducts');
const deleteProductsRoute = require('./routes/products/deleteProducts');
const uploadProductsExcelRoute = require('./routes/products/uploadProductsExcel');

const getCategoriesRoute = require('./routes/categories/getCategories');
const addCategoriesRoute = require('./routes/categories/addCategories');
const updateCategoriesRoute = require('./routes/categories/updateCategories');
const deleteCategoriesRoute = require('./routes/categories/deleteCategories');

const getSuppliersRoute = require('./routes/suppliers/getSuppliers');
const addSuppliersRoute = require('./routes/suppliers/addSuppliers');
const updateSuppliersRoute = require('./routes/suppliers/updateSuppliers');
const deleteSuppliersRoute = require('./routes/suppliers/deleteSuppliers');

const getEmployeesRoute = require('./routes/employees/getEmployees');
const addEmployeesRoute = require('./routes/employees/addEmployees');
const updateEmployeesRoute = require('./routes/employees/updateEmployees');
const deleteEmployeesRoute = require('./routes/employees/deleteEmployees');

const getBranchesRoute = require('./routes/branches/getBranches');
const addBranchesRoute = require('./routes/branches/addBranches');
const updateBranchesRoute = require('./routes/branches/updateBranches');
const deleteBranchesRoute = require('./routes/branches/deleteBranches');


const inputRegisterPendingRoute = require('./routes/inputRegister/inputRegisterPending');
const archiveRejectedRoute = require("./routes/inputRegister/archiveRejected");
const getRejectedInputCountRoute = require('./routes/inputRegister/getRejectedInputCount');
const getPendingInputCountRoute = require('./routes/inputRegister/getPendingInputCount');
const getRejectedInputsRoute = require('./routes/inputRegister/getRejectedInputs');
const getPendingInputRoute = require('./routes/inputRegister/getPendingInput');
const validateInputRoute = require('./routes/inputRegister/validateInput');
const getInputStateRoute = require('./routes/inputRegister/getInputState');


const outputRegisterPendingRoute = require('./routes/outputRegister/outputRegisterPending');
const getPendingOutputRoute = require('./routes/outputRegister/getPendingOutput');
const validateOutputRoute = require('./routes/outputRegister/validateOutput');
const getRejectedOutputsRoute = require('./routes/outputRegister/getRejectedOutputs');
const archiveRejectedOutputRoute = require("./routes/outputRegister/archiveRejectedOutput");
const getRejectedOutputCountRoute = require('./routes/outputRegister/getRejectedOutputCount');
const getPendingOutputCountRoute = require('./routes/outputRegister/getPendingOutputCount');
const getOutputStateRoute = require('./routes/outputRegister/getOutputState');

const getQueryInputRoute = require('./routes/queryInput/getQueryInput');
const getInvoicesRoute = require('./routes/queryInput/getInvoices');
const getQueryOutputRoute = require('./routes/queryOutput/getQueryOutput');
const getStockProductsRoute = require('./routes/stockManage/getStockProducts');
const getStockRoute = require('./routes/stockManage/getStock');


/* Configuración global */
// app.use(cors());
const corsOptions = {
  origin: "http://localhost:3000",
  credentials: true,
  allowedHeaders: ["Content-Type", "Authorization"]
};

app.use(cors(corsOptions));

app.use(express.json());

/* Rutas públicas */
app.get('/', (req, res) => res.send('Servidor Backend en funcionamiento'));


app.use("/api/login", authRoutes);             // login y registro
app.use('/api/forced-change-password',authRoutes)
app.use('/api/change-password',authRoutes)
app.use('/api/reset-password', authRoutes)
app.use("/api/permissions", permissionsRoutes);      // ✅ nueva ruta para obtener los permisos


/* Productos */
app.use("/api/getProducts", getProductsRoute);
app.use("/api/addProducts", addProductsRoute);
app.use("/api/updateProducts", updateProductsRoute);
app.use("/api/deleteProducts", deleteProductsRoute);
app.use("/api/uploadProductsExcel", uploadProductsExcelRoute);

/* Categorías */
app.use("/api/getCategories", getCategoriesRoute);
app.use("/api/addCategories", addCategoriesRoute);
app.use("/api/updateCategories", updateCategoriesRoute);
app.use("/api/deleteCategories", deleteCategoriesRoute);

/* Proveedores */
app.use("/api/getSuppliers", getSuppliersRoute);
app.use("/api/addSuppliers", addSuppliersRoute);
app.use("/api/updateSuppliers", updateSuppliersRoute);
app.use("/api/deleteSuppliers", deleteSuppliersRoute);

/* Empleados */
app.use("/api/getEmployees", getEmployeesRoute);
app.use("/api/addEmployees", addEmployeesRoute);
app.use("/api/updateEmployees", updateEmployeesRoute);
app.use("/api/deleteEmployees", deleteEmployeesRoute);

/* Sucursales */
app.use("/api/getBranches", getBranchesRoute);
app.use("/api/addBranches", addBranchesRoute);
app.use("/api/updateBranches", updateBranchesRoute);
app.use("/api/deleteBranches", deleteBranchesRoute);


//InputRegsiter
/* Registro de ingresos pendiente */
app.use("/api/inputRegisterPending", inputRegisterPendingRoute);
/* Cambiar estado de ingresos rechazado a archivado */
app.use("/api/archiveRejected", archiveRejectedRoute);
/* Obtener numero ingresos rechazados */
app.use("/api/getRejectedInputCount", getRejectedInputCountRoute);
/* Obtener numero ingresos pendientes */
app.use("/api/getPendingInputCount", getPendingInputCountRoute);
/* Obtener los ingresos de rechazados */
app.use("/api/getRejectedInputs", getRejectedInputsRoute);
/* Obtener registros pendientes */
app.use("/api/getPendingInput", getPendingInputRoute);
/* Validacion de registros pendientes */
app.use("/api/validateInput", validateInputRoute);
/* Registro de ingresos */
// app.use("/api/inputRegister", inputRegisterRoute);
/* estado de ingresos */
app.use("/api/getInputState", getInputStateRoute);


//OuputRegister
/* Registro de salidas  pendientes*/
app.use("/api/outputRegisterPending", outputRegisterPendingRoute);
/* Obtener salidas  pendientes*/
app.use("/api/getPendingOutput", getPendingOutputRoute);
/* Validacion de salidas  pendientes*/
app.use("/api/validateOutput", validateOutputRoute);
/* Obtener salidas rechazadas */
app.use("/api/getRejectedOutputs", getRejectedOutputsRoute);
/* Cambiar estado de salidas rechazado a archivado */
app.use("/api/archiveRejectedOutput", archiveRejectedOutputRoute);
/* Obtener numero de salidas rechazadas */
app.use("/api/getRejectedOutputCount", getRejectedOutputCountRoute);
/* Obtener numero de salidas pendientes */
app.use("/api/getPendingOutputCount", getPendingOutputCountRoute);
/* Registro de salidas */
// app.use("/api/outputRegister", outputRegisterRoute);
/* estado de output */
app.use("/api/getOutputState", getOutputStateRoute);


/* Consultas  ingreso de productos*/
app.use("/api/getQueryInput", getQueryInputRoute);
app.use("/api/getInvoices", getInvoicesRoute);

/* Consultas  salida de productos*/
app.use("/api/getQueryOutput", getQueryOutputRoute);

/* Consulta de stock de productos */
app.use("/api/getStockProducts", getStockProductsRoute);
app.use("/api/getStock", getStockRoute);

/* Consulta de usuarios */
app.use("/api/users", getUsersRoute);

/* Consulta de roles */
app.use("/api/roles", getRolesRoute);

/* Configurar puerto */
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Servidor corriendo en el puerto ${PORT}`));
