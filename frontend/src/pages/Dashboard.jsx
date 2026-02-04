import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const Dashboard = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    // Data States
    const [items, setItems] = useState([]);

    // UI States
    const [showModal, setShowModal] = useState(false);
    const [currentItem, setCurrentItem] = useState(null);
    const [error, setError] = useState(null);

    // Form Data
    const [clienteForm, setClienteForm] = useState({ nombre: '', cedula: '', correo: '', estado: '' });

    const isAdmin = user?.role === 'ADMIN';

    useEffect(() => {
        fetchItems();
    }, []);

    const fetchItems = async () => {
        try {
            const { data } = await api.get('/clientes');
            setItems(data);
        } catch (err) {
            console.error(`Error cargando clientes`, err);
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const openModal = (item = null) => {
        setCurrentItem(item);
        setError(null);
        if (item) setClienteForm({ nombre: item.nombre, cedula: item.cedula, correo: item.correo, estado: item.estado });
        else setClienteForm({ nombre: '', cedula: '', correo: '', estado: 'Activo' });

        setShowModal(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        try {
            if (currentItem) {
                await api.put(`/clientes/${currentItem.id}`, clienteForm);
            } else {
                await api.post('/clientes', clienteForm);
            }
            setShowModal(false);
            fetchItems();
        } catch (err) {
            let msg = 'Error al guardar';
            if (err.response?.data) {
                if (typeof err.response.data === 'object') {
                    if (err.response.data.message) msg = err.response.data.message;
                    else if (err.response.data.error) msg = err.response.data.error;
                    else {
                        msg = Object.values(err.response.data).join(', ');
                    }
                } else {
                    msg = err.response.data;
                }
            }
            setError(msg);
        }
    };

    const handleDelete = async (id) => {
        if (confirm('¿Estás seguro de eliminar este cliente?')) {
            try {
                await api.delete(`/clientes/${id}`);
                fetchItems();
            } catch (err) {
                alert('Error al eliminar: ' + (err.response?.data?.message || 'Error desconocido'));
            }
        }
    };

    const getStatusClass = (status) => {
        if (['Activo'].includes(status)) return 'status-success';
        if (['Inactivo', 'Bloqueado'].includes(status)) return 'status-error';
        return 'status-neutral';
    };

    return (
        <div >
            <nav>
                <div className="nav-brand">Examen System</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                    <span style={{ fontSize: '0.9rem' }}>
                        Usuario: <strong>{user?.username}</strong> <span className="status-badge status-neutral">{user?.role}</span>
                    </span>
                    <button onClick={handleLogout} className="secondary" style={{ padding: '0.4rem 1rem', fontSize: '0.9rem' }}>
                        Cerrar Sesión
                    </button>
                </div>
            </nav>

            <div className="container">
                <div className="card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                        <h2 style={{ margin: 0, color: 'var(--primary-color)' }}>
                            Gestión de Clientes
                        </h2>
                        <button onClick={() => openModal()}>
                            + Nuevo Cliente
                        </button>
                    </div>

                    <div className="table-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Nombre</th>
                                    <th>Cédula/RUC</th>
                                    <th>Correo</th>
                                    <th>Estado</th>
                                    {isAdmin && <th style={{ textAlign: 'center' }}>Acciones</th>}
                                </tr>
                            </thead>
                            <tbody>
                                {items.map(item => (
                                    <tr key={item.id}>
                                        <td>{item.id}</td>
                                        <td><strong>{item.nombre}</strong></td>
                                        <td>{item.cedula}</td>
                                        <td>{item.correo}</td>
                                        <td>
                                            <span className={`status-badge ${getStatusClass(item.estado)}`}>
                                                {item.estado}
                                            </span>
                                        </td>

                                        {isAdmin && (
                                            <td style={{ textAlign: 'center' }}>
                                                <button
                                                    className="secondary"
                                                    style={{ marginRight: '0.5rem', padding: '0.3rem 0.8rem', fontSize: '0.85rem' }}
                                                    onClick={() => openModal(item)}
                                                >
                                                    Editar
                                                </button>
                                                <button
                                                    style={{ padding: '0.3rem 0.8rem', fontSize: '0.85rem', background: '#d32f2f' }}
                                                    onClick={() => handleDelete(item.id)}
                                                >
                                                    Eliminar
                                                </button>
                                            </td>
                                        )}
                                    </tr>
                                ))}
                                {items.length === 0 && (
                                    <tr>
                                        <td colSpan="6" style={{ textAlign: 'center', padding: '2rem', color: '#999' }}>
                                            No hay clientes registrados.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Modal Overlay */}
            {showModal && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <div className="modal-header">
                            {currentItem ? 'Editar' : 'Crear'} Cliente
                        </div>

                        {error && (
                            <div style={{
                                background: '#ffebee',
                                color: '#c62828',
                                padding: '1rem',
                                borderRadius: '6px',
                                marginBottom: '1.5rem',
                                border: '1px solid #ffcdd2',
                                fontSize: '0.9rem'
                            }}>
                                <strong>Error:</strong> {error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit}>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>Nombre Completo</label>
                            <input
                                placeholder="Ej. Juan Pérez"
                                value={clienteForm.nombre}
                                onChange={e => setClienteForm({ ...clienteForm, nombre: e.target.value })}
                                required
                            />

                            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>Cédula o RUC</label>
                            <input
                                placeholder="Ingrese 10 dígitos"
                                value={clienteForm.cedula}
                                onChange={e => {
                                    const val = e.target.value.replace(/\D/g, ''); // Solo números
                                    if (val.length <= 10) setClienteForm({ ...clienteForm, cedula: val });
                                }}
                                required
                            />

                            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>Correo Electrónico</label>
                            <input
                                type="email"
                                placeholder="ejemplo@correo.com"
                                value={clienteForm.correo}
                                onChange={e => setClienteForm({ ...clienteForm, correo: e.target.value })}
                                required
                            />

                            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>Estado</label>
                            <select
                                value={clienteForm.estado}
                                onChange={e => setClienteForm({ ...clienteForm, estado: e.target.value })}
                                required
                            >
                                <option value="Activo">Activo</option>
                                <option value="Inactivo">Inactivo</option>
                                <option value="Bloqueado">Bloqueado</option>
                            </select>

                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1.5rem' }}>
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="secondary"
                                >
                                    Cancelar
                                </button>
                                <button type="submit">
                                    Guardar Cambios
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Dashboard;
