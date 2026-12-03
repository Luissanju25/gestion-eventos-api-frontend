import { useState } from 'react';
import axios from 'axios';

const CrearUsuario = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        role: 'tecnico',
        especialidad: 'Sonido (P.A.)',
        nombre_empresa: '',
        cif: ''
    });

    const [mensaje, setMensaje] = useState(null);
    const [cargando, setCargando] = useState(false);

    const manejarCambio = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const guardarUsuario = async (e) => {
        e.preventDefault();
        setCargando(true);
        setMensaje(null);
        const token = localStorage.getItem('token');

        try {
            const respuesta = await axios.post('http://localhost/api/admin/usuarios', formData, {
                headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' }
            });

            setMensaje({ tipo: 'exito', texto: `✅ ${respuesta.data.message}` });

            // Limpiar formulario conservando el rol actual
            setFormData({
                name: '',
                email: '',
                password: '',
                role: formData.role,
                especialidad: 'Sonido (P.A.)',
                nombre_empresa: '',
                cif: ''
            });

        } catch (error) {
            const msg = error.response?.data?.message || 'Error al procesar la solicitud.';
            setMensaje({ tipo: 'error', texto: `❌ ${msg}` });
        } finally {
            setCargando(false);
        }
    };

    return (
        <div className="p-6 max-w-2xl mx-auto">
            <div className="mb-8">
                <h2 className="text-2xl font-bold text-gray-900">Alta de Nuevos Usuarios</h2>
                <p className="text-gray-500 text-sm mt-1">Registra técnicos o empresas asignándoles sus roles de acceso al sistema.</p>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-8 border border-gray-200">
                {mensaje && (
                    <div className={`p-4 mb-6 rounded-lg text-sm font-medium border ${
                        mensaje.tipo === 'exito' ? 'bg-green-50 text-green-800 border-green-200' : 'bg-red-50 text-red-800 border-red-200'
                    }`}>
                        {mensaje.texto}
                    </div>
                )}

                <form onSubmit={guardarUsuario} className="space-y-5">
                    {/* Selector de Rol Principal */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Tipo de Cuenta (Rol)</label>
                        <div className="grid grid-cols-2 gap-4">
                            <label className={`flex items-center justify-center p-3 border rounded-lg cursor-pointer transition-all font-medium text-sm ${formData.role === 'tecnico' ? 'border-blue-600 bg-blue-50 text-blue-700 font-bold' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
                                <input type="radio" name="role" value="tecnico" checked={formData.role === 'tecnico'} onChange={manejarCambio} className="sr-only" />
                                👨‍🔧 Personal Técnico
                            </label>
                            <label className={`flex items-center justify-center p-3 border rounded-lg cursor-pointer transition-all font-medium text-sm ${formData.role === 'cliente' ? 'border-blue-600 bg-blue-50 text-blue-700 font-bold' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
                                <input type="radio" name="role" value="cliente" checked={formData.role === 'cliente'} onChange={manejarCambio} className="sr-only" />
                                🏢 Empresa Cliente
                            </label>
                        </div>
                    </div>

                    {/* Campos Credenciales Base */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-semibold text-gray-600 mb-1">Nombre Completo del Usuario</label>
                            <input type="text" name="name" required value={formData.name} onChange={manejarCambio} placeholder="Ej: Juan Pérez" className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500" />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-gray-600 mb-1">Correo Electrónico (Login)</label>
                            <input type="email" name="email" required value={formData.email} onChange={manejarCambio} placeholder="ejemplo@correo.com" className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500" />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">Contraseña Inicial</label>
                        <input type="password" name="password" required minLength="6" value={formData.password} onChange={manejarCambio} placeholder="Mínimo 6 caracteres" className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500" />
                    </div>

                    {/* CONDICIONAL: Campos para el Técnico */}
                    {formData.role === 'tecnico' && (
                        <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                            <label className="block text-xs font-semibold text-gray-700 mb-1">Especialidad Técnica</label>
                            <select name="especialidad" value={formData.especialidad} onChange={manejarCambio} className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500">
                                <option value="Sonido (P.A.)">Sonido (P.A.)</option>
                                <option value="Iluminación">Iluminación</option>
                                <option value="Pantallas LED / Vídeo">Pantallas LED / Vídeo</option>
                                <option value="Rigging y Estructuras">Rigging y Estructuras</option>
                            </select>
                        </div>
                    )}

                    {/* CONDICIONAL: Campos para la Empresa */}
                    {formData.role === 'cliente' && (
                        <div className="p-4 bg-gray-50 rounded-lg border border-gray-200 grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-semibold text-gray-700 mb-1">Nombre Comercial de la Empresa</label>
                                <input type="text" name="nombre_empresa" required={formData.role === 'cliente'} value={formData.nombre_empresa} onChange={manejarCambio} placeholder="Ej: Sonido Sanju S.L." className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500" />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-gray-700 mb-1">CIF / Identificación Fiscal</label>
                                <input type="text" name="cif" value={formData.cif} onChange={manejarCambio} placeholder="Ej: B12345678" className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500" />
                            </div>
                        </div>
                    )}

                    <div className="pt-4 border-t border-gray-100 flex justify-end">
                        <button type="submit" disabled={cargando} className={`px-6 py-2.5 text-white font-medium rounded-lg shadow-sm transition-all ${cargando ? 'bg-blue-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'}`}>
                            {cargando ? 'Registrando...' : 'Registrar Cuenta'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CrearUsuario;