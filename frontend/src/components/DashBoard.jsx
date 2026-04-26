import { usePageTitle } from "../hooks/usePageTitle";
export default function Dashboard() {

usePageTitle("DashBoard");

  return (
    <div className="p-6">
      {/* <h2 className="text-2xl font-bold">Bienvenido al sistema</h2>
      <p>Selecciona una opción del menú para comenzar.</p> */}
    <div style={{ 
  textAlign: "center", 
  marginTop: "50px", 
  color: "#2c3e50", 
  fontFamily: "Segoe UI, sans-serif"
}}>
  <h2 style={{ fontSize: "2rem", fontWeight: "bold", marginBottom: "10px" }}>
    Bienvenido al sistema
  </h2>
  <p style={{ fontSize: "1.1rem", color: "#555" }}>
    Selecciona una opción del menú para comenzar.
  </p>
</div>


    </div>
  );
}
