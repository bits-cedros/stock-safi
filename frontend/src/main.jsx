import { StrictMode } from "react";
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from "react-router-dom";

import App from './App.jsx'
import { AuthProvider } from "./context/AuthContext"; // 👈 importar
import { BroadcastProvider } from "./context/BroadcastProvider.jsx";
import { RejectedProvider } from "./context/RejectedContext.jsx";


ReactDOM.createRoot(document.getElementById('root')).render(
    // <StrictMode>
        <BrowserRouter>
            <AuthProvider>   {/* 👈 envolver toda la app */}
                <BroadcastProvider>
                    <RejectedProvider>
                        <App/>
                    </RejectedProvider>
                </BroadcastProvider>
            </AuthProvider>
        </BrowserRouter>
    // </StrictMode>
);