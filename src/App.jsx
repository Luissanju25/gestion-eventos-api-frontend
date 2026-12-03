import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import Layout from './components/Layout';
import BandejaPeticiones from './components/BandejaPeticiones';
import DetalleEvento from './components/DetalleEvento';
import GestorRecursos from './components/GestorRecursos';
import CrearEvento from './components/CrearEvento';
import DirectorioTecnicos from './components/DirectorioTecnicos';
import CrearUsuario from './components/CrearUsuario';
import ListadoStock from './components/ListadoStock';

function App() {
    return (
        <BrowserRouter>
            <Routes>
                {/* Ruta pública sin menús */}
                <Route path="/" element={<Login />} />

                {/* RUTAS PROTEGIDAS CON EL LAYOUT */}
                <Route element={<Layout />}>
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/peticiones" element={<BandejaPeticiones />} />
                    <Route path="/eventos/:id" element={<DetalleEvento />} />
                    <Route path="/recursos" element={<GestorRecursos />} />
                    <Route path="/crear-evento" element={<CrearEvento />} /> {/* <-- Nueva ruta */}
                    <Route path="/tecnicos" element={<DirectorioTecnicos />} />

                    <Route path="/admin/crear-usuario" element={<CrearUsuario />} />
                    <Route path="/admin/stock" element={<ListadoStock />} />
                </Route>
            </Routes>
        </BrowserRouter>
    )
}

export default App;