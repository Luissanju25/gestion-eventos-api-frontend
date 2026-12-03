import { useLocation, useNavigate, Link } from 'react-router-dom';
import { useState } from 'react';
import axios from 'axios';

const DetalleEvento = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { evento } = location.state || {};

    const rol = localStorage.getItem('userRol');
    const [presupuesto, setPresupuesto] = useState(null);
    const [cargandoPresupuesto, setCargandoPresupuesto] = useState(false);
    const [finalizando, setFinalizando] = useState(false);
    const [estadoEvento, setEstadoEvento] = useState(evento?.estado || 'activo');

    // Estados para contratación de técnicos (Admin)
    const [tecnicoId, setTecnicoId] = useState('');
    const [precioOferta, setPrecioOferta] = useState('');
    const [mensajeOferta, setMensajeOferta] = useState(null);
    const [enviandoOferta, setEnviandoOferta] = useState(false);

    // Estados para edición de ficha técnica
    const [fichaTecnica, setFichaTecnica] = useState(evento?.ficha_tecnica || null);
    const [editandoFicha, setEditandoFicha] = useState(false);
    const [guardandoFicha, setGuardandoFicha] = useState(false);
    const [mensajeFicha, setMensajeFicha] = useState(null);
    const [datosFicha, setDatosFicha] = useState({
        sonido: evento?.ficha_tecnica?.sonido || '',
        iluminacion: evento?.ficha_tecnica?.iluminacion || '',
        estructuras: evento?.ficha_tecnica?.estructuras || '',
        observaciones: evento?.ficha_tecnica?.observaciones || ''
    });

    if (!evento) {
        return (
            <div className="p-8 max-w-md mx-auto text-center">
                <p className="text-red-500 font-medium mb-4">No se ha podido cargar la información del evento.</p>
                <Link to="/dashboard" className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium shadow-sm">
                    Volver al panel principal
                </Link>
            </div>
        );
    }

    // Cálculo dinámico de Expirado
    const hoy = new Date().setHours(0, 0, 0, 0);
    const fechaEventoObj = new Date(evento.fecha_inicio).setHours(0, 0, 0, 0);
    const estaExpirado = estadoEvento !== 'finalizado' && (
        typeof evento.esta_expirado !== 'undefined' ? Boolean(evento.esta_expirado) : fechaEventoObj < hoy
    );

    const manejarCambioFicha = (e) => {
        setDatosFicha({ ...datosFicha, [e.target.name]: e.target.value });
    };

    const guardarFichaTecnica = async (e) => {
        e.preventDefault();
        setGuardandoFicha(true);
        setMensajeFicha(null);
        const token = localStorage.getItem('token');

        try {
            const respuesta = await axios.put(
                `http://localhost/api/eventos/${evento.id}/ficha-tecnica`,
                datosFicha,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        Accept: 'application/json'
                    }
                }
            );

            setFichaTecnica(respuesta.data.data);
            setEditandoFicha(false);
            setMensajeFicha({ tipo: 'exito', texto: 'Ficha técnica actualizada correctamente.' });
            setTimeout(() => setMensajeFicha(null), 4000);
        } catch (error) {
            console.error('Error al actualizar ficha:', error);
            const msg = error.response?.data?.message || 'Error al guardar los cambios en la ficha técnica.';
            setMensajeFicha({ tipo: 'error', texto: msg });
        } finally {
            setGuardandoFicha(false);
        }
    };

    const manejarEnvioOferta = async (e) => {
        e.preventDefault();
        setEnviandoOferta(true);
        setMensajeOferta(null);
        const token = localStorage.getItem('token');

        try {
            await axios.post(`http://localhost/api/eventos/${evento.id}/solicitar-tecnico`, {
                tecnico_id: parseInt(tecnicoId),
                precio_ofrecido: parseFloat(precioOferta.replace(',', '.'))
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });

            setMensajeOferta({ tipo: 'exito', texto: '¡Oferta de trabajo enviada con éxito!' });
            setTecnicoId('');
            setPrecioOferta('');
            setTimeout(() => setMensajeOferta(null), 4000);
        } catch (error) {
            console.error(error);
            const msg = error.response?.data?.message || 'Error al enviar la oferta. Comprueba el ID.';
            setMensajeOferta({ tipo: 'error', texto: msg });
        } finally {
            setEnviandoOferta(false);
        }
    };

    const calcularPresupuesto = async () => {
        setCargandoPresupuesto(true);
        const token = localStorage.getItem('token');
        try {
            const respuesta = await axios.get(`http://localhost/api/eventos/${evento.id}/presupuesto`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setPresupuesto(respuesta.data);
        } catch (error) {
            console.error("Error al calcular presupuesto", error);
        } finally {
            setCargandoPresupuesto(false);
        }
    };

    const manejarFinalizarEvento = async () => {
        if (!window.confirm("¿Estás seguro de finalizar este evento? El material volverá al almacén y la acción no se puede deshacer.")) return;

        setFinalizando(true);
        const token = localStorage.getItem('token');

        try {
            const respuesta = await axios.post(`http://localhost/api/eventos/${evento.id}/finalizar`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            alert(respuesta.data.message);
            setEstadoEvento('finalizado');
        } catch (error) {
            alert(error.response?.data?.message || 'Error al finalizar el evento.');
        } finally {
            setFinalizando(false);
        }
    };

    return (
        <div className="p-6 max-w-6xl mx-auto">
            <button
                onClick={() => navigate(-1)}
                className="mb-6 text-sm font-medium text-gray-500 hover:text-gray-900 flex items-center gap-1 transition-colors cursor-pointer"
            >
                &larr; Volver al listado
            </button>

            {/* ENCABEZADO PRINCIPAL */}
            <div className="bg-white rounded-xl shadow-xs p-6 border border-gray-200 mb-6">
                <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
                    <div>
                        <div className="flex items-center gap-3">
                            <span className="text-xs font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
                                Ficha del Evento #{evento.id}
                            </span>

                            {/* Badge de estado con soporte para Expirado */}
                            {estadoEvento === 'finalizado' ? (
                                <span className="text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full border bg-gray-100 text-gray-600 border-gray-200">
                                    🔒 Finalizado
                                </span>
                            ) : estaExpirado ? (
                                <span className="text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full border bg-amber-50 text-amber-700 border-amber-300">
                                    ⚠️ Expirado (Pendiente de cierre)
                                </span>
                            ) : (
                                <span className="text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full border bg-green-50 text-green-600 border-green-200">
                                    🟢 Activo
                                </span>
                            )}
                        </div>

                        <h2 className="text-2xl font-extrabold text-gray-900 mt-3">{evento.nombre}</h2>
                        <p className="text-gray-500 text-sm mt-1">📍 {evento.direccion}</p>

                        {/* El admin puede finalizar tanto si está activo como si está expirado */}
                        {rol === 'admin' && estadoEvento !== 'finalizado' && (
                            <button
                                onClick={manejarFinalizarEvento}
                                disabled={finalizando}
                                className="mt-4 px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold rounded-lg shadow-sm transition-colors flex items-center gap-2 cursor-pointer"
                            >
                                {finalizando ? 'Procesando...' : '📦 Finalizar Evento y Liberar Material'}
                            </button>
                        )}
                    </div>

                    <div className="bg-gray-50 p-4 rounded-lg border border-gray-100 min-w-[180px]">
                        <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Fecha de Ejecución</p>
                        <p className="text-base font-bold text-gray-800 mt-1">
                            📅 {new Date(evento.fecha_inicio).toLocaleDateString()}
                        </p>
                    </div>
                </div>
            </div>

            {/* CUERPO EN DOS COLUMNAS */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Columna Principal: Especificaciones Técnicas */}
                <div className="lg:col-span-2 bg-white rounded-xl shadow-xs p-6 border border-gray-200">
                    <div className="flex justify-between items-center mb-5 border-b border-gray-100 pb-3">
                        <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                            🎛️ Especificaciones Técnicas de Montaje
                        </h3>
                        {/* Se permite editar solo si no está finalizado ni expirado */}
                        {(rol === 'cliente' || rol === 'admin') && estadoEvento === 'activo' && !estaExpirado && !editandoFicha && (
                            <button
                                onClick={() => setEditandoFicha(true)}
                                className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors cursor-pointer"
                            >
                                ✏️ Modificar Ficha
                            </button>
                        )}
                    </div>

                    {mensajeFicha && (
                        <div className={`p-3 mb-4 rounded-lg text-xs font-medium border ${
                            mensajeFicha.tipo === 'exito' ? 'bg-green-50 text-green-800 border-green-200' : 'bg-red-50 text-red-800 border-red-200'
                        }`}>
                            {mensajeFicha.texto}
                        </div>
                    )}

                    {editandoFicha ? (
                        <form onSubmit={guardarFichaTecnica} className="space-y-4">
                            <div>
                                <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1">
                                    Sistema de Sonido (P.A. e Infraestructura)
                                </label>
                                <textarea
                                    name="sonido"
                                    rows="2"
                                    value={datosFicha.sonido}
                                    onChange={manejarCambioFicha}
                                    className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1">
                                    Iluminación Estructural y Efectos Visuales
                                </label>
                                <textarea
                                    name="iluminacion"
                                    rows="2"
                                    value={datosFicha.iluminacion}
                                    onChange={manejarCambioFicha}
                                    className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1">
                                    Estructuras, Rigging y Escenario
                                </label>
                                <textarea
                                    name="estructuras"
                                    rows="2"
                                    value={datosFicha.estructuras}
                                    onChange={manejarCambioFicha}
                                    className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1">
                                    Observaciones y Notas de Campo
                                </label>
                                <textarea
                                    name="observaciones"
                                    rows="3"
                                    value={datosFicha.observaciones}
                                    onChange={manejarCambioFicha}
                                    className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                                />
                            </div>

                            <div className="flex justify-end gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setEditandoFicha(false)}
                                    className="px-4 py-2 text-xs font-semibold text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors cursor-pointer"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={guardandoFicha}
                                    className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs transition-colors cursor-pointer"
                                >
                                    {guardandoFicha ? 'Guardando...' : 'Guardar Cambios'}
                                </button>
                            </div>
                        </form>
                    ) : fichaTecnica ? (
                        <div className="space-y-5">
                            <div>
                                <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Sistema de Sonido (P.A. e Infraestructura)</h4>
                                <p className="text-sm font-medium text-gray-800 bg-gray-50 p-3 rounded-lg border border-gray-100 mt-1">
                                    {fichaTecnica.sonido || 'No se requiere equipamiento de sonido específico.'}
                                </p>
                            </div>
                            <div>
                                <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Iluminación Estructural y Efectos Visuales</h4>
                                <p className="text-sm font-medium text-gray-800 bg-gray-50 p-3 rounded-lg border border-gray-100 mt-1">
                                    {fichaTecnica.iluminacion || 'No se requiere iluminación profesional para este evento.'}
                                </p>
                            </div>
                            <div>
                                <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Estructuras, Rigging y Escenario</h4>
                                <p className="text-sm font-medium text-gray-800 bg-gray-50 p-3 rounded-lg border border-gray-100 mt-1">
                                    {fichaTecnica.estructuras || 'Sin requisitos de estructuras complejas.'}
                                </p>
                            </div>
                            <div>
                                <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Observaciones y Notas de Campo</h4>
                                <div className="text-sm text-gray-600 bg-blue-50/50 p-4 rounded-lg border border-blue-100/50 mt-1 italic">
                                    "{fichaTecnica.observaciones || 'Sin anotaciones adicionales por parte del administrador.'}"
                                </div>
                            </div>
                        </div>
                    ) : (
                        <p className="text-sm text-gray-500 italic bg-amber-50 border border-amber-100 p-4 rounded-lg">
                            Este evento no tiene asignada una ficha técnica descriptiva todavía. Contacta con administración.
                        </p>
                    )}
                </div>

                {/* Columna Lateral */}
                <div className="space-y-6">

                    {/* Tarjeta de la Empresa Cliente */}
                    <div className="bg-white rounded-xl shadow-xs p-6 border border-gray-200">
                        <h3 className="text-base font-bold text-gray-900 mb-4 border-b border-gray-100 pb-2">
                            🏢 Empresa Organizadora
                        </h3>
                        {evento.cliente ? (
                            <div className="space-y-3 text-sm text-gray-700">
                                <p><span className="font-semibold text-gray-400 block text-xs uppercase tracking-wider">Razón Social</span> {evento.cliente.nombre}</p>
                                <p><span className="font-semibold text-gray-400 block text-xs uppercase tracking-wider">Identificación (CIF)</span> {evento.cliente.cif}</p>
                                <p><span className="font-semibold text-gray-400 block text-xs uppercase tracking-wider">Teléfono de Contacto</span> {evento.cliente.telefono}</p>
                                <p className="truncate"><span className="font-semibold text-gray-400 block text-xs uppercase tracking-wider">Email Corporativo</span> {evento.cliente.email}</p>
                            </div>
                        ) : (
                            <p className="text-sm text-gray-500 italic">Información del cliente no disponible en este registro.</p>
                        )}
                    </div>

                    {/* Tarjeta de Localización Automática */}
                    <div className="bg-white rounded-xl shadow-xs p-6 border border-gray-200">
                        <h3 className="text-base font-bold text-gray-900 mb-4 border-b border-gray-100 pb-2">
                            🗺️ Coordenadas Satelitales
                        </h3>
                        <div className="space-y-3 text-sm text-gray-700">
                            <div className="grid grid-cols-2 gap-2 text-center">
                                <div className="bg-gray-50 p-2 rounded border border-gray-100">
                                    <span className="block text-[10px] text-gray-400 uppercase font-bold">Latitud</span>
                                    <span className="font-mono text-xs text-gray-800 font-semibold">{evento.latitud || '0.00'}</span>
                                </div>
                                <div className="bg-gray-50 p-2 rounded border border-gray-100">
                                    <span className="block text-[10px] text-gray-400 uppercase font-bold">Longitud</span>
                                    <span className="font-mono text-xs text-gray-800 font-semibold">{evento.longitud || '0.00'}</span>
                                </div>
                            </div>
                            <div className="mt-4 bg-gray-50 text-gray-500 text-xs p-3 rounded-lg border border-gray-200 text-center">
                                Geolocalización resuelta de forma transparente por el Middleware del Backend.
                            </div>
                        </div>
                    </div>

                    {/* Tarjeta de Presupuesto */}
                    {rol === 'admin' && (
                        <div className="bg-white rounded-xl shadow-xs p-6 border border-gray-200 bg-gradient-to-br from-white to-green-50">
                            <h3 className="text-base font-bold text-gray-900 mb-4 border-b border-gray-200 pb-2 flex items-center gap-2">
                                💶 Balance Económico
                            </h3>

                            {!presupuesto ? (
                                <button
                                    onClick={calcularPresupuesto}
                                    disabled={cargandoPresupuesto}
                                    className="w-full py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-lg transition-colors cursor-pointer"
                                >
                                    {cargandoPresupuesto ? 'Calculando costes...' : 'Generar Presupuesto Actual'}
                                </button>
                            ) : (
                                <div className="space-y-3">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-gray-600">Material Audiovisual:</span>
                                        <span className="font-semibold text-gray-800">{presupuesto.desglose.total_material_audiovisual} €</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-gray-600">Personal Técnico:</span>
                                        <span className="font-semibold text-gray-800">{presupuesto.desglose.total_personal_tecnico} €</span>
                                    </div>
                                    <div className="pt-3 mt-2 border-t border-green-200 flex justify-between items-center">
                                        <span className="text-sm font-bold text-gray-900 uppercase">Total Evento:</span>
                                        <span className="text-xl font-black text-green-700">{presupuesto.presupuesto_total_eur} €</span>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Tarjeta de Contratación (Solo si no está finalizado ni expirado) */}
                    {rol === 'admin' && estadoEvento === 'activo' && !estaExpirado && (
                        <div className="bg-white rounded-xl shadow-xs p-6 border border-gray-200">
                            <h3 className="text-base font-bold text-gray-900 mb-4 border-b border-gray-100 pb-2 flex items-center gap-2">
                                👨‍🔧 Contratar Personal Técnico
                            </h3>

                            {mensajeOferta && (
                                <div className={`p-3 mb-4 rounded-lg text-xs font-medium border ${
                                    mensajeOferta.tipo === 'exito' ? 'bg-green-50 text-green-800 border-green-200' : 'bg-red-50 text-red-800 border-red-200'
                                }`}>
                                    {mensajeOferta.texto}
                                </div>
                            )}

                            <form onSubmit={manejarEnvioOferta} className="space-y-4">
                                <div>
                                    <label className="block text-xs font-semibold text-gray-700 mb-1">ID del Técnico</label>
                                    <input
                                        type="number"
                                        required
                                        min="1"
                                        value={tecnicoId}
                                        onChange={(e) => setTecnicoId(e.target.value)}
                                        className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm transition-all"
                                        placeholder="Ej: 2"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-gray-700 mb-1">Oferta Económica (€)</label>
                                    <input
                                        type="number"
                                        required
                                        min="1"
                                        step="0.01"
                                        value={precioOferta}
                                        onChange={(e) => setPrecioOferta(e.target.value)}
                                        className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm transition-all"
                                        placeholder="Ej: 150"
                                    />
                                </div>
                                <button
                                    type="submit"
                                    disabled={enviandoOferta}
                                    className={`w-full py-2.5 text-white text-sm font-medium rounded-lg transition-all shadow-sm ${
                                        enviandoOferta ? 'bg-blue-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 hover:shadow-md cursor-pointer'
                                    }`}
                                >
                                    {enviandoOferta ? 'Enviando...' : 'Enviar Oferta al Técnico'}
                                </button>
                            </form>
                        </div>
                    )}

                </div>
            </div>
        </div>
    );
};

export default DetalleEvento;