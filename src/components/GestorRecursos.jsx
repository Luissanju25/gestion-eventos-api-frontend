import { useState, useEffect } from 'react';
import axios from 'axios';

const GestorRecursos = () => {
    const [eventoId, setEventoId] = useState('');
    const [equipoId, setEquipoId] = useState('');
    const [cantidad, setCantidad] = useState(1);

    const [mensaje, setMensaje] = useState(null);
    const [cargando, setCargando] = useState(false);

    // Nuevos estados para almacenar las listas de los desplegables
    const [misEventos, setMisEventos] = useState([]);
    const [catalogoEquipos, setCatalogoEquipos] = useState([]);

    useEffect(() => {
        cargarDatosDesplegables();
    }, []);

    const cargarDatosDesplegables = async () => {
        const token = localStorage.getItem('token');
        const headers = { Authorization: `Bearer ${token}`, Accept: 'application/json' };

        try {
            // 1. Pedimos los eventos (Laravel filtrará automáticamente los de esta empresa)
            const resEventos = await axios.get('http://localhost/api/eventos', { headers });
            setMisEventos(resEventos.data.data || []);

            // 2. Pedimos el catálogo de materiales
            const resEquipos = await axios.get('http://localhost/api/equipos', { headers });
            setCatalogoEquipos(resEquipos.data || []);

        } catch (error) {
            console.error("Error al cargar los datos para los desplegables", error);
        }
    };

    const asignarMaterial = async (e) => {
        e.preventDefault();
        setCargando(true);
        setMensaje(null);
        const token = localStorage.getItem('token');

        try {
            const respuesta = await axios.post(`http://localhost/api/eventos/${eventoId}/asignar-equipo`, {
                equipo_id: equipoId,
                cantidad: parseInt(cantidad)
            }, {
                headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' }
            });

            setMensaje({
                tipo: 'exito',
                texto: `✅ ${respuesta.data.message} Se han añadido ${respuesta.data.unidades} unidades de ${respuesta.data.equipo_añadido}.`
            });

            // Reseteamos campos
            setEquipoId('');
            setCantidad(1);

        } catch (error) {
            const errorMsg = error.response?.data?.message || 'Error de conexión o datos inválidos.';
            setMensaje({ tipo: 'error', texto: `❌ ${errorMsg}` });
        } finally {
            setCargando(false);
        }
    };

    return (
        <div className="p-6 max-w-4xl mx-auto">
            <div className="mb-8">
                <h2 className="text-2xl font-bold text-gray-900">Gestor de Recursos y Almacén</h2>
                <p className="text-gray-500 text-sm mt-1">Asigna material audiovisual a tus eventos mediante el catálogo.</p>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-8 border border-gray-200">

                {mensaje && (
                    <div className={`p-4 mb-6 rounded-lg text-sm font-medium ${
                        mensaje.tipo === 'exito' ? 'bg-green-50 text-green-800 border border-green-200' : 'bg-red-50 text-red-800 border border-red-200'
                    }`}>
                        {mensaje.texto}
                    </div>
                )}

                <form onSubmit={asignarMaterial} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

                        {/* DESPLEGABLE: Mis Eventos */}
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Selecciona el Evento</label>
                            <select
                                required
                                value={eventoId}
                                onChange={(e) => setEventoId(e.target.value)}
                                className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                            >
                                <option value="">-- Elige un evento --</option>
                                {misEventos.map(ev => (
                                    <option key={ev.id} value={ev.id}>
                                        {ev.nombre} ({new Date(ev.fecha_inicio).toLocaleDateString()})
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* DESPLEGABLE: Catálogo de Material */}
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Material a asignar</label>
                            <select
                                required
                                value={equipoId}
                                onChange={(e) => setEquipoId(e.target.value)}
                                className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                            >
                                <option value="">-- Catálogo de equipos --</option>
                                {catalogoEquipos.map(eq => (
                                    <option key={eq.id} value={eq.id}>
                                        {eq.nombre} (Stock: {eq.stock_total})
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Campo: Cantidad (Se mantiene numérico) */}
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Cantidad requerida</label>
                            <input
                                type="number"
                                required
                                min="1"
                                value={cantidad}
                                onChange={(e) => setCantidad(e.target.value)}
                                className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                            />
                        </div>
                    </div>

                    <div className="pt-4 border-t border-gray-100 flex justify-end">
                        <button
                            type="submit"
                            disabled={cargando}
                            className={`px-6 py-2.5 text-white font-medium rounded-lg shadow-sm transition-all ${
                                cargando ? 'bg-blue-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 hover:shadow-md'
                            }`}
                        >
                            {cargando ? 'Procesando...' : 'Añadir al Evento'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default GestorRecursos;