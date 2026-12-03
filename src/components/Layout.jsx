import { Outlet, Link, useNavigate } from 'react-router-dom';

const Layout = () => {
    const navigate = useNavigate();
    // Recuperamos el rol para poder mostrar menús diferentes en el futuro
    const rol = localStorage.getItem('userRol') || 'Usuario';

    const cerrarSesion = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('userRol');
        navigate('/');
    };

    return (
        <div className="flex h-screen bg-gray-100 font-sans">

            {/* 1. SIDEBAR (Barra Lateral Izquierda) */}
            <aside className="w-64 bg-gray-900 text-white flex flex-col shadow-xl z-10">
                <div className="p-6 border-b border-gray-800">
                    <h2 className="text-2xl font-bold text-blue-500">Eventify<span className="text-white">Pro</span></h2>
                    <p className="text-xs text-gray-400 mt-1 uppercase tracking-wider">Panel de {rol}</p>
                </div>

                {/* Enlaces de navegación condicionales */}
                <nav className="flex-1 px-4 py-6 space-y-2">

                    {/* BOTÓN GENERAL PARA TODOS */}
                    <Link
                        to="/dashboard"
                        className="block px-4 py-2.5 rounded-lg bg-gray-800 text-white hover:bg-blue-600 transition-colors font-medium"
                    >
                        📊 {rol === 'admin' ? 'Todos los Eventos' : 'Mis Eventos'}
                    </Link>

                    {/* BOTONES EXCLUSIVOS DEL TÉCNICO */}
                    {rol === 'tecnico' && (
                        <Link
                            to="/peticiones"
                            className="block px-4 py-2.5 rounded-lg text-gray-300 hover:bg-gray-800 transition-colors font-medium"
                        >
                            📥 Bandeja de Peticiones
                        </Link>
                    )}

                    {/* BOTÓN EXCLUSIVO DE LA EMPRESA (CLIENTE) */}
                    {rol === 'cliente' && (
                        <Link
                            to="/crear-evento"
                            className="block px-4 py-2.5 rounded-lg text-gray-300 hover:bg-gray-800 transition-colors font-medium"
                        >
                            ➕ Crear Evento
                        </Link>
                    )}

                    {/* BOTONES COMPARTIDOS (EMPRESA Y ADMIN) */}
                    {(rol === 'admin' || rol === 'cliente') && (
                        <>
                            <Link
                                to="/tecnicos"
                                className="block px-4 py-2.5 rounded-lg text-gray-300 hover:bg-gray-800 transition-colors font-medium"
                            >
                                👨‍🔧 Directorio de Técnicos
                            </Link>
                            <Link
                                to="/recursos"
                                className="block px-4 py-2.5 rounded-lg text-gray-300 hover:bg-gray-800 transition-colors font-medium"
                            >
                                📦 Gestor de Recursos
                            </Link>
                        </>
                    )}

                    {/* BOTONES EXCLUSIVOS DEL ADMINISTRADOR MAESTRO */}
                    {rol === 'admin' && (
                        <>
                            <Link
                                to="/admin/crear-usuario"
                                className="block px-4 py-2.5 rounded-lg text-gray-300 hover:bg-gray-800 transition-colors font-medium border-l-2 border-amber-500 bg-amber-500/5"
                            >
                                👑 Crear Usuario
                            </Link>
                            <Link
                                to="/admin/stock"
                                className="block px-4 py-2.5 rounded-lg text-gray-300 hover:bg-gray-800 transition-colors font-medium border-l-2 border-amber-500 bg-amber-500/5 mt-2"
                            >
                                📋 Inventario / Stock
                            </Link>
                        </>
                    )}

                </nav>

                {/* Footer del Sidebar con botón de salir */}
                <div className="p-4 border-t border-gray-800">
                    <button
                        onClick={cerrarSesion}
                        className="w-full flex items-center justify-center px-4 py-2 text-sm text-red-400 hover:bg-gray-800 rounded-lg transition-colors"
                    >
                        Cerrar Sesión
                    </button>
                </div>
            </aside>

            {/* 2. ÁREA CENTRAL DE CONTENIDO */}
            <div className="flex-1 flex flex-col overflow-hidden">

                {/* Navbar superior pequeño (opcional) */}
                <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-8 shadow-sm z-0">
                    <h1 className="text-xl font-semibold text-gray-800">Tablero Principal</h1>
                    <div className="flex items-center space-x-4">
                        <span className="text-sm text-gray-500">Sesión iniciada</span>
                        <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-bold">
                            {rol.charAt(0).toUpperCase()}
                        </div>
                    </div>
                </header>

                {/* ¡LA MAGIA SUCEDE AQUÍ!
          <Outlet /> es el "agujero" por donde React inyectará el Dashboard,
          los Detalles o la configuración sin tocar la barra lateral.
        */}
                <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50">
                    <Outlet />
                </main>

            </div>
        </div>
    );
};

export default Layout;