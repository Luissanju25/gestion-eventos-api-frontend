import { useState, useEffect } from 'react';
import axios from 'axios';

const DirectorioTecnicos = () => {
    const [tecnicos, setTecnicos] = useState([]);
    const [misEventos, setMisEventos] = useState([]);
    const [cargando, setCargando] = useState(true);

    // Estados para el Modal/Formulario de Oferta
    const [tecnicoSeleccionado, setTecnicoSeleccionado] = useState(null);
    const [eventoId, setEventoId] = useState('');
    const [precioOfrecido, setPrecioOfrecido] = useState('');
    const [mensaje, setMensaje] = useState(null);
    const [enviando, setEnviando] = useState(false);

    useEffect(() => {
        cargarDatos();
    }, []);

    const cargarDatos = async () => {
        const token = localStorage.getItem('token');
        const headers = { Authorization: `Bearer ${token}`, Accept: 'application/json' };

        try {
            // Pedimos el listado de técnicos
            const resTecnicos = await axios.get('http://localhost/api/tecnicos', { headers });
            setTecnicos(resTecnicos.data);

            // Pedimos los eventos de la empresa para el desplegable
            const resEventos = await axios.get('http://localhost/api/eventos', { headers });
            setMisEventos(resEventos.data.data || []);

        } catch (error) {
            console.error("Error al cargar el directorio", error);
        } finally {
            setCargando(false);
        }
    };

    const enviarOferta = async (e) => {
        e.preventDefault();
        setEnviando(true);
        setMensaje(null);
        const token = localStorage.getItem('token');

        try {
            await axios.post(`http://localhost/api/eventos/${eventoId}/solicitar-tecnico`, {
                tecnico_id: tecnicoSeleccionado.id,
                precio_ofrecido: parseFloat(precioOfrecido.replace(',', '.'))
            }, {
                headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' }
            });

            setMensaje({ tipo: 'exito', texto: `¡Oferta enviada a ${tecnicoSeleccionado.name} con éxito!` });

            // Limpiamos el formulario después de 3 segundos
            setTimeout(() => {
                setMensaje(null);
                setTecnicoSeleccionado(null);
                setEventoId('');
                setPrecioOfrecido('');
            }, 3000);

        } catch (error) {
            const msg = error.response?.data?.message || 'Error al enviar la oferta.';
            setMensaje({ tipo: 'error', texto: msg });
        } finally {
            setEnviando(false);
        }
    };

    if (cargando) return <div className="p-8 text-center text-gray-500">Cargando directorio de profesionales...</div>;

    return (
        <div className="p-6 max-w-6xl mx-auto">
            <div className="mb-8">
                <h2 className="text-2xl font-bold text-gray-900">Directorio de Profesionales</h2>
                <p className="text-gray-500 text-sm mt-1">Encuentra y contrata al personal técnico especializado que necesitas para tus eventos.</p>
            </div>

            {mensaje && (
                <div className={`p-4 mb-6 rounded-lg text-sm font-medium border ${
                    mensaje.tipo === 'exito' ? 'bg-green-50 text-green-800 border-green-200' : 'bg-red-50 text-red-800 border-red-200'
                }`}>
                    {mensaje.texto}
                </div>
            )}

            {/* Formulario de Contratación (Solo visible si se ha seleccionado a un técnico) */}
            {tecnicoSeleccionado && (
                <div className="bg-blue-50 rounded-xl p-6 border border-blue-200 mb-8 shadow-sm">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="font-bold text-blue-900">
                            Redactando oferta para: <span className="text-blue-600">{tecnicoSeleccionado.name}</span> ({tecnicoSeleccionado.especialidad || 'General'})
                        </h3>
                        <button onClick={() => setTecnicoSeleccionado(null)} className="text-blue-400 hover:text-blue-800 font-bold text-xl">&times;</button>
                    </div>

                    <form onSubmit={enviarOferta} className="flex flex-col md:flex-row gap-4 items-end">
                        <div className="flex-1 w-full">
                            <label className="block text-xs font-semibold text-blue-800 mb-1">Selecciona tu Evento</label>
                            <select required value={eventoId} onChange={(e) => setEventoId(e.target.value)} className="w-full px-3 py-2 bg-white border border-blue-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 text-sm">
                                <option value="">-- Elige el proyecto --</option>
                                {misEventos.map(ev => <option key={ev.id} value={ev.id}>{ev.nombre}</option>)}
                            </select>
                        </div>
                        <div className="w-full md:w-48">
                            <label className="block text-xs font-semibold text-blue-800 mb-1">Presupuesto (€)</label>
                            <input type="number" step="0.01" required min="1" placeholder="Ej: 150" value={precioOfrecido} onChange={(e) => setPrecioOfrecido(e.target.value)} className="w-full px-3 py-2 bg-white border border-blue-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 text-sm" />
                        </div>
                        <button type="submit" disabled={enviando} className={`w-full md:w-auto px-6 py-2 text-white text-sm font-bold rounded-lg shadow transition-colors ${enviando ? 'bg-blue-400' : 'bg-blue-600 hover:bg-blue-700'}`}>
                            {enviando ? 'Enviando...' : 'Lanzar Oferta'}
                        </button>
                    </form>
                </div>
            )}

            {/* Grid de Técnicos */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {tecnicos.map(tecnico => (
                    <div key={tecnico.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
                        <div className="p-6">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center text-xl">
                                    {tecnico.especialidad?.includes('Sonido') ? '🔊' : tecnico.especialidad?.includes('Luces') || tecnico.especialidad?.includes('Iluminación') ? '💡' : tecnico.especialidad?.includes('Vídeo') ? '📺' : '⚙️'}
                                </div>
                                <div>
                                    <h3 className="font-bold text-gray-900">{tecnico.name}</h3>
                                    <p className="text-xs text-gray-500">{tecnico.email}</p>
                                </div>
                            </div>
                            <div className="mb-6">
                <span className="inline-block px-3 py-1 bg-gray-50 text-gray-600 border border-gray-200 rounded-full text-xs font-semibold tracking-wide">
                  {tecnico.especialidad || 'Técnico General'}
                </span>
                            </div>
                            <button
                                onClick={() => {
                                    setTecnicoSeleccionado(tecnico);
                                    window.scrollTo({ top: 0, behavior: 'smooth' }); // Sube arriba para ver el formulario
                                }}
                                className="w-full py-2 bg-gray-50 hover:bg-blue-50 border border-gray-200 hover:border-blue-200 text-gray-700 hover:text-blue-700 font-medium text-sm rounded-lg transition-colors"
                            >
                                Hacer Oferta
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default DirectorioTecnicos;