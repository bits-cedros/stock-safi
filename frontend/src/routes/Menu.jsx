

// src/components/Menu.jsx
import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useRoutePermissions } from "../hooks/userRoutePermissions"; 
import { useRejected } from "../context/RejectedContext"; // 👈 usamos el contexto
import menuData from "../../data/menuData";
import "../styles/menu.css";
import { LogOut } from "lucide-react";

function Menu() {
  const [activeMenus, setActiveMenus] = useState({});
  const { user, logout } = useAuth();
  const { permissions } = useRoutePermissions();
  // const { rejectedCount } = useRejected(); // 👈 ahora viene del contexto

  const { rejectedInputCount, rejectedOutputCount } = useRejected();

  function toggleSubMenu(indexPath) {
    setActiveMenus((prev) => ({
      ...prev,
      [indexPath]: !prev[indexPath],
    }));
  }

  function renderMenuItems(items, indexPath = "") {
    return items
      .filter((item) => {
        if (!user) return false;
        if (!item.permissionKey) return true;
        const allowedRoles = permissions[item.permissionKey] || [];
        return allowedRoles.includes(user.role);
      })
      .map((item, index) => {
        const currentPath = `${indexPath}-${index}`;
        const isActive = activeMenus[currentPath];

        return (
          <div key={currentPath} className="menuItem">
            {item.path ? (
              <Link to={item.path} className="menuLink">
                {item.title}
             

                {/* Badge ingresos*/}
{item.title?.toUpperCase().includes("REGISTRO INGRESO DE PRODUCTOS") &&
  rejectedInputCount > 0 && (
  <span className="badge">{rejectedInputCount}</span>
)}

{/* Badge salidas*/}
{item.title?.toUpperCase().includes("REGISTRO SALIDA DE PRODUCTOS") &&
  rejectedOutputCount > 0 && (
  <span className="badge">{rejectedOutputCount}</span>
)}
              </Link>
            ) : (
              <div onClick={() => toggleSubMenu(currentPath)}>
                {item.title}
                <span className="arrow">{isActive ? "▼" : "►"}</span>
              </div>
            )}

            {item.subMenu && isActive && (
              <div className={`subMenu ${currentPath.split("-").length}`}>
                {renderMenuItems(item.subMenu, currentPath)}
              </div>
            )}
          </div>
        );
      });
  }

  return (
    <div className="navigation">
      <div className="sectionMenu">
        <div className="menuItemsContainer">
          {renderMenuItems(menuData)}
        </div>
      </div>

      <div className="sectionLogout">
        {user && (
          <button
            onClick={logout}
            className="logoutBtn"
            data-user={`Usuario: ${user.username}`}
          >
            <LogOut size={16} />
            Cerrar sesión
          </button>
        )}
      </div>
    </div>
  );
}

export default Menu;

