import { useState } from 'react';
import axios from 'axios';

const CrearEquipoModal = ({ isOpen, onClose, onEquipoCreado }) => {
    const [formData, setFormData] = useState({
        nombre: '',
        categoria: 'sonido',
        stock_total: '',
        precio_alquiler: '',
        descripcion: ''
    });

    const [guardando, setGuardando] = useState(false);
    const [error, setError] = useState(null);

    if (!isOpen) return null;

    const manejarCambio = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const manejarEnvio = async (e) => {
        e.preventDefault();
        setGuardando(true);
        setError(null);
        const token = localStorage.getItem('token');

        try {
            const respuesta = await axios.post('http://localhost/api/equipos', {
                ...formData,
                stock_total: parseInt(formData.stock_total, 10),
                precio_alquiler: parseFloat(formData.precio_alquiler.toString().replace(',', '.'))
            }, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    Accept: 'application/json'
                }
            });

            if (onEquipoCreado) {
                onEquipoCreado(respuesta.data.equipo);
            }

            // Limpieza
            setFormData({
                nombre: '',
                categoria: 'sonido',
                stock_total: '',
                precio_alquiler: '',
                descripcion: ''
            });
            onClose();
        } catch (err) {
            setError(err.response?.data?.message || 'Error al guardar el equipo en inventario.');
        } finally {
            setGuardando(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-lg p-6 border border-gray-200">
                <div className="flex justify-between items-center mb-4 border-b border-gray-100 pb-3">
                    <h3 className="text-lg font-bold text-gray-900">📦 Añadir Nuevo Material al Stock</h3>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-600 font-bold text-lg cursor-pointer"
                    >
                        ✕
                    </button>
                </div>

                {error && (
                    <div className="p-3 mb-4 rounded-lg bg-red-50 text-red-700 border border-red-200 text-xs font-medium">
                        {error}
                    </div>
                )}

                <form onSubmit={manejarEnvio} className="space-y-4">
                    <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">Nombre del Equipo / Modelo</label>
                        <input
                            type="text"
                            name="nombre"
                            required
                            value={formData.nombre}
                            onChange={manejarCambio}
                            placeholder="Ej: Altavoz JBL PRX 815W"
                            className="w-full px-3 py-2 bg-gray-50 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-semibold text-gray-700 mb-1">Categoría</label>
                            <select
                                name="categoria"
                                value={formData.categoria}
                                onChange={manejarCambio}
                                className="w-full px-3 py-2 bg-gray-50 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500"
                            >
                                <option value="sonido">Sonido</option>
                                <option value="iluminacion">Iluminación</option>
                                <option value="video">Vídeo</option>
                                <option value="estructura">Estructura</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-gray-700 mb-1">Unidades (Stock)</label>
                            <input
                                type="number"
                                name="stock_total"
                                required
                                min="1"
                                value={formData.stock_total}
                                onChange={manejarCambio}
                                placeholder="Ej: 4"
                                className="w-full px-3 py-2 bg-gray-50 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">Precio Alquiler / Jornada (€)</label>
                        <input
                            type="number"
                            step="0.01"
                            min="0"
                            name="precio_alquiler"
                            required
                            value={formData.precio_alquiler}
                            onChange={manejarCambio}
                            placeholder="Ej: 35.00"
                            className="w-full px-3 py-2 bg-gray-50 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">Descripción / Observaciones</label>
                        <textarea
                            name="descripcion"
                            rows="2"
                            value={formData.descripcion}
                            onChange={manejarCambio}
                            placeholder="Notas técnicas, accesorios incluidos..."
                            className="w-full px-3 py-2 bg-gray-50 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                        />
                    </div>

                    <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 text-xs font-semibold text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors cursor-pointer"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            disabled={guardando}
                            className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs transition-colors cursor-pointer disabled:opacity-50"
                        >
                            {guardando ? 'Guardando...' : 'Dar de Alta Equipo'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CrearEquipoModal;