import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const Login = () => {
    const navigate = useNavigate();

    // Estado para alternar entre login y registro
    const [modoRegistro, setModoRegistro] = useState(false);

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        rol: 'cliente',
        especialidad: 'Sonido (P.A.)',
        cif: ''
    });
    const [error, setError] = useState('');

    const manejarCambio = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const enviarFormulario = async (e) => {
        e.preventDefault();
        setError('');

        try {
            const endpoint = modoRegistro ? 'http://localhost/api/register' : 'http://localhost/api/login';

            // Si es login, solo mandamos email y password
            const datosAEnviar = modoRegistro ? formData : { email: formData.email, password: formData.password };

            const respuesta = await axios.post(endpoint, datosAEnviar);

            // Guardamos token y rol
            localStorage.setItem('token', respuesta.data.access_token);
            localStorage.setItem('userRol', respuesta.data.rol);

            // Redirigimos al dashboard
            navigate('/dashboard');

        } catch (error) {
            console.error('Error de autenticación:', error);
            setError(error.response?.data?.message || 'Error al conectar con el servidor.');
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100">
            <div className="bg-white p-8 rounded-xl shadow-md w-full max-w-md">
                <h2 className="text-2xl font-bold text-center text-gray-800 mb-6">
                    {modoRegistro ? 'Únete a EventifyPro' : 'Bienvenido de nuevo'}
                </h2>

                {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm mb-4">{error}</div>}

                <form onSubmit={enviarFormulario} className="space-y-4">

                    {/* Campo Nombre (Solo en Registro) */}
                    {modoRegistro && (
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Nombre Completo o Empresa</label>
                            <input type="text" name="name" required value={formData.name} onChange={manejarCambio} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                        </div>
                    )}

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Correo Electrónico</label>
                        <input type="email" name="email" required value={formData.email} onChange={manejarCambio} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Contraseña</label>
                        <input type="password" name="password" required value={formData.password} onChange={manejarCambio} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                    </div>

                    {/* Selector de Rol */}
                    {modoRegistro && (
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">¿Qué tipo de cuenta necesitas?</label>
                            <select name="rol" value={formData.rol} onChange={manejarCambio} className="w-full px-4 py-2 border rounded-lg bg-white focus:ring-2 focus:ring-blue-500 outline-none">
                                <option value="cliente">Soy Empresa (Organizo eventos)</option>
                                <option value="tecnico">Soy Técnico (Busco trabajo)</option>
                            </select>
                        </div>
                    )}

                    {/* Selector de Especialidad (SOLO APARECE SI ES TÉCNICO) */}
                    {modoRegistro && formData.rol === 'tecnico' && (
                        <div className="animate-fade-in-down">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Tu Especialidad Principal</label>
                            <select name="especialidad" value={formData.especialidad} onChange={manejarCambio} className="w-full px-4 py-2 border rounded-lg bg-white focus:ring-2 focus:ring-blue-500 outline-none">
                                <option value="Sonido (P.A.)">Sonido (P.A.)</option>
                                <option value="Iluminación">Iluminación</option>
                                <option value="Pantallas LED">Pantallas LED y Vídeo</option>
                                <option value="Rigging y Estructuras">Rigging y Estructuras</option>
                            </select>
                        </div>
                    )}

                    {/* Campo CIF (SOLO APARECE SI ES EMPRESA) */}
                    {modoRegistro && formData.rol === 'cliente' && (
                        <div className="animate-fade-in-down">
                            <label className="block text-sm font-medium text-gray-700 mb-1">CIF / NIF de la Empresa</label>
                            <input
                                type="text"
                                name="cif"
                                required
                                value={formData.cif}
                                onChange={manejarCambio}
                                placeholder="Ej: B12345678"
                                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                            />
                        </div>
                    )}

                    <button type="submit" className="w-full bg-blue-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-blue-700 transition">
                        {modoRegistro ? 'Crear Cuenta' : 'Iniciar Sesión'}
                    </button>
                </form>

                {/* Botón para alternar modos */}
                <div className="mt-6 text-center text-sm text-gray-600">
                    {modoRegistro ? '¿Ya tienes una cuenta?' : '¿No tienes cuenta?'}
                    <button
                        onClick={() => setModoRegistro(!modoRegistro)}
                        className="ml-1 text-blue-600 font-semibold hover:underline"
                    >
                        {modoRegistro ? 'Inicia Sesión aquí' : 'Regístrate gratis'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Login;