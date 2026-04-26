import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useRejected } from "../context/RejectedContext";
import { frontendPermissions } from "../config/frontendPermissions";
import menuData from "../../data/menuData";
import "../styles/menu.css";
import { LogOut } from "lucide-react";

function Menu() {
  const [activeMenus, setActiveMenus] = useState({});
  const { user, logout } = useAuth();
  const {
    rejectedInputCount,
    rejectedOutputCount,
    pendingInputCount,
    pendingOutputCount,
} = useRejected();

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

        if (item.permissionKey) {
          return frontendPermissions[item.permissionKey]?.includes(user.role);
        }

        if (item.permissions) {
          return frontendPermissions[item.permissions]?.includes(user.role);
        }

        return true;
      })
      .map((item, index) => {
        const currentPath = `${indexPath}-${index}`;
        const isActive = activeMenus[currentPath];

        const isParent = !item.path && item.subMenu;

        return (
          <div key={currentPath} className="menuItem">

{item.path ? (
  <Link to={item.path} className="menuLink">
    {item.title}

    {/* Mostrar conteos SOLO en hijos */}
    {item.path === "/inputRegisterPending" && rejectedInputCount > 0 && (
      <span className="badge">{rejectedInputCount}</span>
    )}

    {item.path === "/outputRegisterPending" && rejectedOutputCount > 0 && (
      <span className="badge">{rejectedOutputCount}</span>
    )}

    {item.path === "/validateInput" && pendingInputCount > 0 && (
      <span className="badge2">{pendingInputCount}</span>
    )}

    {item.path === "/validateOutput" && pendingOutputCount > 0 && (
      <span className="badge2">{pendingOutputCount}</span>
    )}
  </Link>
         
  ) : (

<div onClick={() => toggleSubMenu(currentPath)} className="menuLink">
  {item.title}

  {/* 🎯 Mostrar símbolo de alerta según tipo de registros */}
  {(() => {
    const title = item.title?.toUpperCase();

    // Rechazados (para REGISTRO DE PRODUCTOS)
    if (
      title.includes("REGISTRO DE PRODUCTOS") &&
      (rejectedInputCount > 0 || rejectedOutputCount > 0)
    ) {
      return (
        // <span className="alertSymbol" title="Registros rechazados">❗</span>
        // <span className="alertSymbol" title="Hay registros rechazados">❗</span>
        <span className="alertPulse" title="Hay registros rechazados"></span>

      );
    }

   
    // Pendientes (para CONSOLIDACION DE PRODUCTOS)
if (
  title.includes("CONSOLIDACION DE PRODUCTOS") &&
  (
    (user.role === "accountant" && pendingInputCount > 0) ||
    pendingOutputCount > 0
  )
) {
  return (
    <span className='alertPulse2' title="Hay registros pendientes"></span>
  );
}

    return null; // Sin símbolo
  })()}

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

  // Crear menú dinámico según el rol
  let customMenuData = menuData.map((item) => ({ ...item }));

  // Adaptar GESTION DE USUARIOS
  customMenuData = customMenuData.map((item) => {
    if (item.title === "GESTION DE USUARIOS") {
      if (user?.role === "admin" || user?.role === "superadmin") {
        return {
          ...item,
          subMenu: item.subMenu || [],
        };
      } else {
        return {
          title: "CAMBIAR CONTRASEÑA",
          path: "/changePassword",
        };
      }
    }
    return item;
  });

  // Renombrar GESTION DE ITEMS → ITEMS
  customMenuData = customMenuData.map((item) => {
    if (
      item.title === "GESTION DE ITEMS" &&
      user?.role !== "admin" &&
      user?.role !== "supervisor" &&
      user?.role !== "superadmin"
    ) {
      return {
        ...item,
        title: "ITEMS",
      };
    }
    return item;
  });

  return (
    <div className="navigation">
      <div className="sectionMenu">
        <div className="menuItemsContainer">{renderMenuItems(customMenuData)}</div>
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
