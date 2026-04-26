
import { Routes, Route, Navigate } from 'react-router-dom';
import LoginForm from "./components/LoginForm.jsx";
import ChangePassword from "./components/ChangePassword";
import ForcedChangePassword from "./components/ForcedChangePassword";
import { ProtectedRoute } from "./routes/ProtectedRoute";
import Dashboard from './components/DashBoard.jsx';
import './styles/app.css';

import { useAuth } from "./context/AuthContext.jsx";
// import { useRoutePermissions } from "./hooks/userRoutePermissions.js";

import { frontendPermissions } from "../src/config/frontendPermissions.js";

import Menu from './components/Menu.jsx';

import ListProductsTable from './components/products/ListProductsTable.jsx';
import ListCategoriesTable from './components/categories/ListCategoriesTable';
import ListSuppliersTable from './components/suppliers/ListSuppliersTable';
import ListBranchesTable from './components/branches/ListBranchesTable';
import ListEmployeesTable from './components/employees/ListEmployeesTable';
import ValidateInputTable from './components/inputRegister/ValidateInputTable.jsx';
import InputRegisterTable from './components/inputRegister/InputRegisterTable';


import ValidateOutputTable from './components/outputRegister/ValidateOutputTable';
// import RejectInputTable from './components/inputRegister/RejectInputTable';
import OutputRegisterTable from './components/outputRegister/OutputRegisterTable';
import QueryInputTable from './components/queryInput/QueryInputTable';
import QueryOutputTable from './components/queryOutput/QueryOutputTable';
import QueryStockProducts from './components/queryStocks/QueryStockProducts';
import UserManagement from './components/users/UserManagement.jsx';

function App() {
  const { user } = useAuth();
  // const { permissions, loading } = useRoutePermissions();

  // 👮‍♂️ Si no hay usuario, redirige a login
  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<LoginForm />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  // 🔹 Rutas públicas sin menú (Login, ChangePassword)
  if (window.location.pathname === "/login" || window.location.pathname === "/forcedChangePassword") {
    return (
      <Routes>
        <Route path="/login" element={<LoginForm />} />
        {/* <Route path="/changePassword" element={<ChangePassword />} /> */}
        <Route path="/ForcedChangePassword" element={<ForcedChangePassword />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  // 🔹 Rutas protegidas con menú
  return (
    <div className="sectionMain">
      <div className="sectionMenu">
        <Menu />
      </div>
      <div className="sectionDashboard">
        <Routes>

        <Route path="/changePassword" element={<ChangePassword />} />

          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />


          <Route path="/ListProducts" element={
            <ProtectedRoute allowedRoles={frontendPermissions["/listProducts"] || []}>
              <ListProductsTable />
            </ProtectedRoute>
          } />

          <Route path="/ListCategories" element={
            <ProtectedRoute allowedRoles={frontendPermissions["/listCategories"] || []}>
              <ListCategoriesTable />
            </ProtectedRoute>
          } />

          <Route path="/ListSuppliers" element={
            <ProtectedRoute allowedRoles={frontendPermissions["/listSuppliers"] || []}>
              <ListSuppliersTable />
            </ProtectedRoute>
          } />

          <Route path="/ListBranches" element={
            <ProtectedRoute allowedRoles={frontendPermissions["/listBranches"] || []}>
              <ListBranchesTable />
            </ProtectedRoute>
          } />

          <Route path="/ListEmployees" element={
            <ProtectedRoute allowedRoles={frontendPermissions["/listEmployees"] || []}>
              <ListEmployeesTable />
            </ProtectedRoute>
          } />

          
          <Route path="/ValidateInput" element={
            <ProtectedRoute allowedRoles={frontendPermissions["/validateInput"] || []}>
              <ValidateInputTable />
            </ProtectedRoute>
          } />


          {/* <Route path="/rejectInput" element={
            <ProtectedRoute allowedRoles={frontendPermissions["/rejectInput"] || []}>
              <RejectInputTable />
            </ProtectedRoute>
          } /> */}
          
          <Route path="/ValidateOutput" element={
            <ProtectedRoute allowedRoles={frontendPermissions["/validateOutput"] || []}>
              <ValidateOutputTable />
            </ProtectedRoute>
          } />

          <Route path="/InputRegisterPending" element={
            <ProtectedRoute allowedRoles={frontendPermissions["/inputRegisterPending"] || []}>
              <InputRegisterTable />
            </ProtectedRoute>
          } />

          <Route path="/OutputRegisterPending" element={
            <ProtectedRoute allowedRoles={frontendPermissions["/outputRegisterPending"] || []}>
              <OutputRegisterTable />
            </ProtectedRoute>
          } />



          <Route path="/GetQueryInput" element={
            <ProtectedRoute allowedRoles={frontendPermissions["/getQueryInput"] || []}>
              <QueryInputTable />
            </ProtectedRoute>
          } />

          <Route path="/GetQueryOutput" element={
            <ProtectedRoute allowedRoles={frontendPermissions["/getQueryOutput"] || []}>
              <QueryOutputTable />
            </ProtectedRoute>
          } />

          <Route path="/GetQueryStock" element={
            <ProtectedRoute allowedRoles={frontendPermissions["/getQueryStock"] || []}>
              <QueryStockProducts />
            </ProtectedRoute>
          } />

          <Route path="/userManagement" element={
            <ProtectedRoute allowedRoles={frontendPermissions["/userManagement"] || []}>
              <UserManagement />
            </ProtectedRoute>
          } />

          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </div>
    </div>
  );
}

export default App;
