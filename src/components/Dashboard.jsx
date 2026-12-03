import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Link } from 'react-router-dom';
import axios from 'axios';

const Dashboard = () => {
    const [eventos, setEventos] = useState([]);
    const [cargando, setCargando] = useState(true);
    // Control de filtro: 'activos', 'expirados', 'finalizados', 'todos'
    const [filtroVista, setFiltroVista] = useState('activos');

    const navigate = useNavigate();

    useEffect(() => {
        const token = localStorage.getItem('token');

        if (!token) {
            navigate('/');
            return;
        }

        const cargarEventos = async () => {
            try {
                const respuesta = await axios.get('http://localhost/api/eventos', {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        Accept: 'application/json'
                    }
                });

                setEventos(respuesta.data.data);
                setCargando(false);

            } catch (error) {
                console.error('Error al cargar datos:', error);
                if (error.response && error.response.status === 401) {
                    localStorage.removeItem('token');
                    navigate('/');
                }
            }
        };

        cargarEventos();
    }, [navigate]);

    // Función auxiliar para determinar si un evento pasó de fecha sin cerrarse
    const verificarExpirado = (evento) => {
        if (evento.estado === 'finalizado') return false;
        if (typeof evento.esta_expirado !== 'undefined') return Boolean(evento.esta_expirado);

        const hoy = new Date().setHours(0, 0, 0, 0);
        const fechaEvento = new Date(evento.fecha_inicio).setHours(0, 0, 0, 0);
        return fechaEvento < hoy;
    };

    // LÓGICA DE FILTRADO
    const eventosFiltrados = eventos.filter(evento => {
        const expirado = verificarExpirado(evento);

        if (filtroVista === 'activos') {
            return evento.estado !== 'finalizado' && !expirado;
        }
        if (filtroVista === 'expirados') {
            return evento.estado !== 'finalizado' && expirado;
        }
        if (filtroVista === 'finalizados') {
            return evento.estado === 'finalizado';
        }
        return true; // 'todos'
    });

    const cerrarSesion = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('userRol');
        navigate('/');
    };

    return (
        <div className="min-h-screen bg-gray-100">
            <main className="p-6 max-w-7xl mx-auto">

                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
                    <h2 className="text-xl font-semibold text-gray-800">Mis Eventos</h2>

                    {/* BOTONERA DE FILTROS */}
                    {!cargando && (
                        <div className="flex flex-wrap gap-2">
                            <button
                                onClick={() => setFiltroVista('activos')}
                                className={`px-4 py-2 text-sm font-semibold rounded-lg transition-colors cursor-pointer ${
                                    filtroVista === 'activos' ? 'bg-blue-600 text-white shadow' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
                                }`}
                            >
                                🟢 Próximos
                            </button>
                            <button
                                onClick={() => setFiltroVista('expirados')}
                                className={`px-4 py-2 text-sm font-semibold rounded-lg transition-colors cursor-pointer ${
                                    filtroVista === 'expirados' ? 'bg-amber-600 text-white shadow' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
                                }`}
                            >
                                ⚠️ Expirados
                            </button>
                            <button
                                onClick={() => setFiltroVista('finalizados')}
                                className={`px-4 py-2 text-sm font-semibold rounded-lg transition-colors cursor-pointer ${
                                    filtroVista === 'finalizados' ? 'bg-gray-800 text-white shadow' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
                                }`}
                            >
                                🔒 Finalizados
                            </button>
                            <button
                                onClick={() => setFiltroVista('todos')}
                                className={`px-4 py-2 text-sm font-semibold rounded-lg transition-colors cursor-pointer ${
                                    filtroVista === 'todos' ? 'bg-indigo-600 text-white shadow' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
                                }`}
                            >
                                Todos
                            </button>
                        </div>
                    )}
                </div>

                {cargando ? (
                    <p className="text-gray-500">Cargando información del servidor...</p>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

                        {eventosFiltrados.length === 0 ? (
                            <p className="text-gray-500 col-span-full bg-white p-6 rounded-lg border border-gray-200 text-center">
                                No hay eventos en esta categoría.
                            </p>
                        ) : (
                            eventosFiltrados.map((evento) => {
                                const expirado = verificarExpirado(evento);

                                return (
                                    <div key={evento.id} className="relative bg-white rounded-lg shadow-sm p-6 border border-gray-200 transition hover:shadow-md">

                                        {/* ETIQUETA VISUAL DE ESTADO */}
                                        <div className="absolute top-4 right-4">
                                            {evento.estado === 'finalizado' ? (
                                                <span className="bg-gray-100 text-gray-700 text-[10px] uppercase font-bold px-2 py-1 rounded-full border border-gray-300 tracking-wider">
                                                    🔒 Finalizado
                                                </span>
                                            ) : expirado ? (
                                                <span className="bg-amber-50 text-amber-700 text-[10px] uppercase font-bold px-2 py-1 rounded-full border border-amber-300 tracking-wider">
                                                    ⚠️ Expirado
                                                </span>
                                            ) : (
                                                <span className="bg-green-50 text-green-700 text-[10px] uppercase font-bold px-2 py-1 rounded-full border border-green-200 tracking-wider">
                                                    🟢 Activo
                                                </span>
                                            )}
                                        </div>

                                        <h3 className="text-lg font-bold text-gray-900 mb-3 pr-28 line-clamp-2">{evento.nombre}</h3>

                                        <div className="text-sm text-gray-600 space-y-1.5">
                                            <p>📅 <span className="font-medium">Inicio:</span> {new Date(evento.fecha_inicio).toLocaleDateString()}</p>
                                            <p className="line-clamp-1">📍 <span className="font-medium">Lugar:</span> {evento.direccion}</p>
                                            {evento.cliente && (
                                                <p className="line-clamp-1">🏢 <span className="font-medium">Cliente:</span> {evento.cliente.nombre}</p>
                                            )}
                                        </div>

                                        <div className="mt-4 pt-4 border-t border-gray-100 flex justify-end">
                                            <Link
                                                to={`/eventos/${evento.id}`}
                                                state={{ evento }}
                                                className="text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center gap-1"
                                            >
                                                Ver detalles <span aria-hidden="true">&rarr;</span>
                                            </Link>
                                        </div>
                                    </div>
                                );
                            })
                        )}

                    </div>
                )}
            </main>
        </div>
    );
};

export default Dashboard;