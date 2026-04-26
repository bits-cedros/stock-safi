import React, { createContext, useContext, useEffect, useRef } from "react";

const BroadcastContext = createContext();

export const BroadcastProvider = ({ children }) => {
  const channelRef = useRef(null);

  useEffect(() => {
    channelRef.current = new BroadcastChannel("productsChannel");

    return () => {
      channelRef.current.close();
    };
  }, []);

  // 📡 Para enviar mensajes
  const sendMessage = (msg) => {
    if (channelRef.current) {
      channelRef.current.postMessage(msg);
    }
  };

  // 📡 Para escuchar mensajes
  const onMessage = (callback) => {
    if (channelRef.current) {
      channelRef.current.onmessage = (event) => callback(event.data);
    }
  };

  return (
    <BroadcastContext.Provider value={{ sendMessage, onMessage }}>
      {children}
    </BroadcastContext.Provider>
  );
};

export const useBroadcast = () => useContext(BroadcastContext);
