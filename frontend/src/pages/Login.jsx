import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const Login = () => {
    const [formData, setFormData] = useState({ username: '', password: '' });
    const [error, setError] = useState('');
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            const { data } = await api.post('/auth/login', formData);
            login(data.token, { username: data.username, role: data.role });
            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.message || 'Credenciales incorrectas. Intente nuevamente.');
        }
    };

    return (
        <div className="container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', marginTop: '-2rem' }}>
            <div className="card" style={{ width: '400px', textAlign: 'center' }}>
                <h1 style={{ color: 'var(--primary-color)', marginBottom: '0.5rem' }}>Examen System</h1>
                <h2 style={{ fontSize: '1.2rem', color: '#666', marginBottom: '2rem', fontWeight: 'normal' }}>
                    Iniciar Sesión
                </h2>

                {error && (
                    <div style={{
                        background: '#ffebee',
                        color: '#c62828',
                        padding: '10px',
                        borderRadius: '6px',
                        marginBottom: '1.5rem',
                        fontSize: '0.9rem',
                        border: '1px solid #ef9a9a'
                    }}>
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} style={{ textAlign: 'left' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold', fontSize: '0.9rem' }}>Usuario</label>
                    <input
                        type="text"
                        placeholder="Ingrese su usuario"
                        value={formData.username}
                        onChange={e => setFormData({ ...formData, username: e.target.value })}
                        required
                    />

                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold', fontSize: '0.9rem' }}>Contraseña</label>
                    <input
                        type="password"
                        placeholder="Ingrese su contraseña"
                        value={formData.password}
                        onChange={e => setFormData({ ...formData, password: e.target.value })}
                        required
                    />

                    <button type="submit" style={{ width: '100%', marginTop: '1rem', padding: '12px' }}>
                        Entrar al Sistema
                    </button>
                </form>

                <div style={{ marginTop: '2rem', fontSize: '0.75rem', color: '#999', background: '#f9f9f9', padding: '10px', borderRadius: '4px' }}>
                    <p style={{ margin: '4px 0' }}><strong>Admin:</strong> admin / admin123</p>
                    <p style={{ margin: '4px 0' }}><strong>User:</strong> user / user123</p>
                </div>
            </div>
        </div>
    );
};

export default Login;
