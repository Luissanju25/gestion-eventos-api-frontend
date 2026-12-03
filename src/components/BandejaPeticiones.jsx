import { useEffect, useState } from 'react';
import axios from 'axios';

const BandejaPeticiones = () => {
    const [peticiones, setPeticiones] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [mensaje, setMensaje] = useState(null);
    const [procesandoId, setProcesandoId] = useState(null); // Control de clics múltiples

    useEffect(() => {
        cargarPeticiones();
    }, []);

    const cargarPeticiones = async () => {
        const token = localStorage.getItem('token');
        try {
            const respuesta = await axios.get('http://localhost/api/mis-peticiones', {
                headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' }
            });
            setPeticiones(respuesta.data.data || respuesta.data);
            setCargando(false);
        } catch (error) {
            console.error('Error al cargar peticiones:', error);
            setCargando(false);
        }
    };

    const responderPeticion = async (eventoId, respuesta) => {
        setProcesandoId(eventoId);
        setMensaje(null);
        const token = localStorage.getItem('token');

        try {
            const res = await axios.put(
                `http://localhost/api/eventos/${eventoId}/responder-peticion`,
                { respuesta: respuesta },
                { headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' } }
            );

            // Mostramos el mensaje devuelto por Laravel (incluyendo el aviso de otras ofertas rechazadas)
            setMensaje({ tipo: 'exito', texto: res.data.message || `Evento ${respuesta} correctamente.` });

            // Recargamos la lista para actualizar los estados en tiempo real
            await cargarPeticiones();

            setTimeout(() => setMensaje(null), 4000);
        } catch (error) {
            console.error('Error al responder:', error);
            const msgError = error.response?.data?.message || 'Hubo un error al procesar tu respuesta.';
            setMensaje({ tipo: 'error', texto: msgError });
        } finally {
            setProcesandoId(null);
        }
    };

    return (
        <div className="p-6 max-w-7xl mx-auto">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Bandeja de Entrada</h2>

            {mensaje && (
                <div className={`p-4 mb-6 rounded-md ${
                    mensaje.tipo === 'exito' ? 'bg-green-50 text-green-800 border border-green-200' : 'bg-red-50 text-red-800 border border-red-200'
                }`}>
                    {mensaje.texto}
                </div>
            )}

            {cargando ? (
                <p className="text-gray-500">Cargando tus ofertas...</p>
            ) : peticiones.length === 0 ? (
                <p className="text-gray-500 bg-white p-6 rounded-lg shadow-sm border border-gray-200">No tienes peticiones nuevas.</p>
            ) : (
                <div className="space-y-4">
                    {peticiones.map((peticion) => (
                        <div key={peticion.id} className="bg-white rounded-lg shadow-sm p-6 border border-gray-200 flex flex-col md:flex-row md:items-center justify-between gap-4">

                            {/* Información del evento y la oferta */}
                            <div>
                                <div className="flex items-center gap-3 mb-2">
                                    <h3 className="text-lg font-bold text-gray-900">{peticion.nombre}</h3>
                                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                        peticion.pivot?.estado === 'pendiente' ? 'bg-yellow-100 text-yellow-800' :
                                            peticion.pivot?.estado === 'confirmado' ? 'bg-green-100 text-green-800' :
                                                'bg-red-100 text-red-800'
                                    }`}>
                                        {(peticion.pivot?.estado || 'DESCONOCIDO').toUpperCase()}
                                    </span>
                                </div>
                                <p className="text-sm text-gray-600 mb-1">🏢 {peticion.cliente?.nombre || 'Cliente Desconocido'}</p>
                                <p className="text-sm text-gray-600 mb-2">📅 {new Date(peticion.fecha_inicio).toLocaleDateString()}</p>
                                <p className="text-lg font-semibold text-blue-600">
                                    Oferta: {peticion.pivot?.precio_jornada} €
                                </p>
                            </div>

                            {/* Botones de acción (Solo se muestran si está pendiente) */}
                            {peticion.pivot?.estado === 'pendiente' && (
                                <div className="flex gap-3 mt-4 md:mt-0">
                                    <button
                                        onClick={() => responderPeticion(peticion.id, 'rechazado')}
                                        disabled={procesandoId === peticion.id}
                                        className="px-4 py-2 border border-red-200 text-red-600 bg-red-50 hover:bg-red-100 font-medium rounded-md transition-colors disabled:opacity-50 cursor-pointer"
                                    >
                                        Rechazar
                                    </button>
                                    <button
                                        onClick={() => responderPeticion(peticion.id, 'confirmado')}
                                        disabled={procesandoId === peticion.id}
                                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-md transition-colors disabled:opacity-50 cursor-pointer"
                                    >
                                        {procesandoId === peticion.id ? 'Aceptando...' : 'Aceptar Oferta'}
                                    </button>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default BandejaPeticiones;