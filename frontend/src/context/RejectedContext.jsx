
import React, { createContext, useContext, useState, useEffect } from "react";
import { useAuth } from "./AuthContext";

const RejectedContext = createContext();

export const RejectedProvider = ({ children }) => {
  const { token, user } = useAuth();

  const [rejectedInputCount, setRejectedInputCount] = useState(0);
  const [rejectedOutputCount, setRejectedOutputCount] = useState(0);

  // 🆕 Nuevos estados para consolidados pendientes
  const [pendingInputCount, setPendingInputCount] = useState(0);
  const [pendingOutputCount, setPendingOutputCount] = useState(0);


  useEffect(() => {
    const fetchCounts = async () => {
      if (!token || !user) return;

      try {
        // 🚫 Rechazados (ya existentes)
        const [resRejectedInputs, resRejectedOutputs] = await Promise.all([
          fetch("http://localhost:5000/api/getRejectedInputCount", {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch("http://localhost:5000/api/getRejectedOutputCount", {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

        const dataRejectedInputs = await resRejectedInputs.json();
        const dataRejectedOutputs = await resRejectedOutputs.json();

        setRejectedInputCount(dataRejectedInputs.count || 0);
        setRejectedOutputCount(dataRejectedOutputs.count || 0);
        console.log("🚀 rejectedInputCount fetched:", dataRejectedInputs.count);
        console.log("🚀 rejectedOutputCount fetched:", dataRejectedOutputs.count);

        // 🆕 Pendientes por confirmar o validar
        const [resPendingInputs, resPendingOutputs] = await Promise.all([
          fetch("http://localhost:5000/api/getPendingInputCount", {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch("http://localhost:5000/api/getPendingOutputCount", {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

        const dataPendingInputs = await resPendingInputs.json();
        const dataPendingOutputs = await resPendingOutputs.json();

        setPendingInputCount(dataPendingInputs.count || 0);
        setPendingOutputCount(dataPendingOutputs.count || 0);
        console.log("🚀 pendingInputCount fetched:", dataPendingInputs.count);
        console.log("🚀 pendingOutputCount fetched:", dataPendingOutputs.count);

      } catch (error) {
        console.error("❌ Error al obtener counts:", error);
      }
    };

    fetchCounts();
  }, [token, user]);

  return (
    <RejectedContext.Provider
      value={{
        rejectedInputCount,
        // setRejectedInputCount,
        rejectedOutputCount,
        // setRejectedOutputCount,
        pendingInputCount,
        pendingOutputCount,
      }}
    >
      {children}
    </RejectedContext.Provider>
  );
};

export const useRejected = () => useContext(RejectedContext);

