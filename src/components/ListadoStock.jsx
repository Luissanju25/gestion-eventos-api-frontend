import { useState, useEffect } from 'react';
import axios from 'axios';

// Componente Modal interno para dar de alta nuevo material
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

            // Actualizamos la lista del padre
            onEquipoCreado(respuesta.data.equipo);

            // Reiniciamos formulario y cerramos modal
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

// Componente principal de listado
const ListadoStock = () => {
    const [equipos, setEquipos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [modalAbierto, setModalAbierto] = useState(false);

    const rol = localStorage.getItem('userRol');

    useEffect(() => {
        cargarStock();
    }, []);

    const cargarStock = async () => {
        const token = localStorage.getItem('token');
        try {
            const respuesta = await axios.get('http://localhost/api/equipos', {
                headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' }
            });
            // Soporta respuesta directa o respuesta envuelta en .data
            const lista = Array.isArray(respuesta.data) ? respuesta.data : (respuesta.data.data || []);
            setEquipos(lista);
        } catch (error) {
            console.error("Error al cargar el stock de material", error);
        } finally {
            setCargando(false);
        }
    };

    // Añade el nuevo equipo creado en la primera posición de la tabla
    const agregarEquipo = (nuevoEquipo) => {
        setEquipos(prev => [nuevoEquipo, ...prev]);
    };

    if (cargando) return <div className="p-8 text-center text-gray-500 font-medium">Cargando almacén...</div>;

    return (
        <div className="p-6 max-w-6xl mx-auto">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">Control de Almacén</h2>
                    <p className="text-gray-500 text-sm mt-1">Inventario global de material audiovisual y stock disponible.</p>
                </div>

                {rol === 'admin' && (
                    <button
                        onClick={() => setModalAbierto(true)}
                        className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg shadow-xs transition-colors flex items-center gap-2 cursor-pointer"
                    >
                        <span>+</span> Añadir Material
                    </button>
                )}
            </div>

            <div className="bg-white rounded-xl shadow-xs border border-gray-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                        <tr className="bg-gray-50 border-b border-gray-200 text-xs uppercase tracking-wider text-gray-500">
                            <th className="px-6 py-4 font-semibold">ID</th>
                            <th className="px-6 py-4 font-semibold">Nombre del Equipo</th>
                            <th className="px-6 py-4 font-semibold">Categoría</th>
                            <th className="px-6 py-4 font-semibold text-right">Precio Alquiler</th>
                            <th className="px-6 py-4 font-semibold text-center">Unidades</th>
                            <th className="px-6 py-4 font-semibold text-right">Estado</th>
                        </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                        {equipos.map((equipo) => {
                            const stock = equipo.stock_total !== undefined ? equipo.stock_total : equipo.stock;
                            const sinStock = Number(stock) === 0;

                            return (
                                <tr key={equipo.id} className="hover:bg-gray-50/60 transition-colors">
                                    <td className="px-6 py-4 text-sm text-gray-400 font-mono">#{equipo.id}</td>
                                    <td className="px-6 py-4 text-sm font-medium text-gray-900">
                                        {equipo.nombre}
                                        {equipo.descripcion && (
                                            <p className="text-xs text-gray-400 font-normal line-clamp-1 mt-0.5">{equipo.descripcion}</p>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 text-xs font-semibold text-gray-600 capitalize">
                                            <span className="px-2 py-0.5 rounded-md bg-gray-100 border border-gray-200">
                                                {equipo.categoria || 'General'}
                                            </span>
                                    </td>
                                    <td className="px-6 py-4 text-sm font-semibold text-gray-700 text-right">
                                        {equipo.precio_alquiler ? `${equipo.precio_alquiler} €` : '—'}
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                            <span className={`text-base font-bold ${sinStock ? 'text-red-500' : 'text-gray-800'}`}>
                                                {stock}
                                            </span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        {sinStock ? (
                                            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-red-50 text-red-700 border border-red-200">
                                                    🔴 Agotado
                                                </span>
                                        ) : (
                                            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-green-50 text-green-700 border border-green-200">
                                                    🟢 Disponible
                                                </span>
                                        )}
                                    </td>
                                </tr>
                            );
                        })}

                        {equipos.length === 0 && (
                            <tr>
                                <td colSpan="6" className="px-6 py-8 text-center text-gray-500 italic text-sm">
                                    No hay material registrado en el almacén.
                                </td>
                            </tr>
                        )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal para alta de equipo */}
            <CrearEquipoModal
                isOpen={modalAbierto}
                onClose={() => setModalAbierto(false)}
                onEquipoCreado={agregarEquipo}
            />
        </div>
    );
};

export default ListadoStock;