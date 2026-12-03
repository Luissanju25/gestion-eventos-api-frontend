import { useState } from 'react';
import axios from 'axios';

const CrearEvento = () => {
    const [formData, setFormData] = useState({
        nombre: '',
        direccion: '',
        fecha_inicio: '',
        nombre_ciudad: '',
        codigo_postal: '',
        sonido: '',
        iluminacion: '',
        estructuras: '',
        observaciones: ''
    });

    const [mensaje, setMensaje] = useState(null);
    const [cargando, setCargando] = useState(false);

    const manejarCambio = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    // Obtenemos la fecha de hoy en formato YYYY-MM-DD
    const hoy = new Date().toISOString().split('T')[0];

    const enviarFormulario = async (e) => {
        e.preventDefault();
        setCargando(true);
        setMensaje(null);
        const token = localStorage.getItem('token');

        try {
            const respuesta = await axios.post('http://localhost/api/eventos', formData, {
                headers: { Authorization: `Bearer ${token}` }
            });

            setMensaje({ tipo: 'exito', texto: respuesta.data.message || '✅ Evento registrado con éxito.' });

            // Limpiamos TODO el formulario (incluyendo ciudad y cp)
            setFormData({
                nombre: '',
                direccion: '',
                fecha_inicio: '',
                nombre_ciudad: '',
                codigo_postal: '',
                sonido: '',
                iluminacion: '',
                estructuras: '',
                observaciones: ''
            });

        } catch (error) {
            setMensaje({
                tipo: 'error',
                texto: error.response?.data?.message || '❌ Ocurrió un error al registrar el evento.'
            });
        } finally {
            setCargando(false);
        }
    };

    return (
        <div className="p-6 max-w-4xl mx-auto">
            <div className="mb-8">
                <h2 className="text-2xl font-bold text-gray-900">Programar Nuevo Evento</h2>
                <p className="text-gray-500 text-sm mt-1">Registra los datos logísticos y las especificaciones técnicas.</p>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-8 border border-gray-200">
                {mensaje && (
                    <div className={`p-4 mb-6 rounded-lg text-sm font-medium ${mensaje.tipo === 'exito' ? 'bg-green-50 text-green-800 border border-green-200' : 'bg-red-50 text-red-800 border border-red-200'}`}>
                        {mensaje.texto}
                    </div>
                )}

                <form onSubmit={enviarFormulario} className="space-y-6">
                    {/* SECCIÓN 1: Datos Generales */}
                    <div>
                        <h3 className="text-sm font-bold text-gray-800 border-b border-gray-100 pb-2 mb-4">Información Logística</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="md:col-span-2">
                                <label className="block text-xs font-semibold text-gray-600 mb-1">Nombre del Proyecto</label>
                                <input type="text" name="nombre" required value={formData.nombre} onChange={manejarCambio} placeholder="Ej: Final de curso baile Villena" className="w-full px-4 py-2 bg-gray-50 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500" />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-gray-600 mb-1">Fecha de Ejecución</label>
                                <input
                                    type="date"
                                    name="fecha_inicio"
                                    required
                                    min={hoy} // 👈 AQUÍ: bloquea cualquier día previo a hoy en el selector
                                    value={formData.fecha_inicio}
                                    onChange={manejarCambio}
                                    className="w-full px-4 py-2 bg-gray-50 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                                <div>
                                    <label className="block text-xs font-semibold text-gray-600 mb-1">Código Postal</label>
                                    <input type="text" name="codigo_postal" required value={formData.codigo_postal} onChange={manejarCambio} placeholder="Ej: 03400" className="w-full px-4 py-2 bg-gray-50 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500" />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-gray-600 mb-1">Población / Ciudad</label>
                                    <input type="text" name="nombre_ciudad" required value={formData.nombre_ciudad} onChange={manejarCambio} placeholder="Ej: Villena" className="w-full px-4 py-2 bg-gray-50 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500" />
                                </div>
                            </div>

                            <div className="md:col-span-2">
                                <label className="block text-xs font-semibold text-gray-600 mb-1">Dirección Exacta (Calle y Número)</label>
                                <input type="text" name="direccion" required value={formData.direccion} onChange={manejarCambio} placeholder="Ej: Avenida Constitución 146A" className="w-full px-4 py-2 bg-gray-50 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500" />
                            </div>
                        </div>
                    </div>

                    {/* SECCIÓN 2: Ficha Técnica */}
                    <div>
                        <h3 className="text-sm font-bold text-gray-800 border-b border-gray-100 pb-2 mb-4 mt-6 flex items-center gap-2">
                            🎛️ Ficha Técnica de Montaje
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-semibold text-gray-600 mb-1">Requisitos de Sonido (P.A.)</label>
                                <textarea name="sonido" rows="2" value={formData.sonido} onChange={manejarCambio} placeholder="Ej: 2x Subgraves, Mesa digital 16ch..." className="w-full px-4 py-2 bg-gray-50 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500 resize-none"></textarea>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-gray-600 mb-1">Requisitos de Iluminación</label>
                                <textarea name="iluminacion" rows="2" value={formData.iluminacion} onChange={manejarCambio} placeholder="Ej: 4x Focos Wash, Controladora DMX..." className="w-full px-4 py-2 bg-gray-50 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500 resize-none"></textarea>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-gray-600 mb-1">Rigging y Estructuras</label>
                                <textarea name="estructuras" rows="2" value={formData.estructuras} onChange={manejarCambio} placeholder="Ej: Truss de 4 metros con elevadores." className="w-full px-4 py-2 bg-gray-50 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500 resize-none"></textarea>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-gray-600 mb-1">Observaciones Extra</label>
                                <textarea name="observaciones" rows="2" value={formData.observaciones} onChange={manejarCambio} placeholder="Horarios de carga/descarga, notas al técnico..." className="w-full px-4 py-2 bg-blue-50 border border-blue-100 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500 resize-none"></textarea>
                            </div>
                        </div>
                    </div>

                    <div className="pt-4 flex justify-end">
                        <button type="submit" disabled={cargando} className={`px-6 py-2.5 text-white font-medium rounded-lg shadow-sm transition-all ${cargando ? 'bg-blue-400' : 'bg-blue-600 hover:bg-blue-700 cursor-pointer'}`}>
                            {cargando ? 'Registrando...' : 'Generar Evento y Ficha Técnica'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CrearEvento;