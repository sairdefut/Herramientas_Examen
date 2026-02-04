import { createContext, useContext, useState, useEffect } from 'react';
import { jwtDecode } from 'jwt-decode';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            try {
                const decoded = jwtDecode(token);
                // Check expiry
                if (decoded.exp * 1000 < Date.now()) {
                    logout();
                } else {
                    setUser({ username: decoded.sub, role: decoded.role || (decoded.authorities && decoded.authorities[0].replace('ROLE_', '')) });
                    // Note: Backend sends role in specific way. My JwtService puts role in authorities usually, or I added 'role' in AuthResponse.
                    // Let's rely on what I decode.
                    // My backend AuthResponse has 'role' field. But decoding the token might be safer if I persist it.
                    // My GenerateToken doesn't put role in claims explicitly in the simple method, but 'getAuthorities' does.
                    // Ideally I should store the user info from login response too.
                    setIsAuthenticated(true);
                }
            } catch (error) {
                logout();
            }
        }
        setLoading(false);
    }, []);

    const login = (token, userData) => {
        localStorage.setItem('token', token);
        const decoded = jwtDecode(token);
        // Map role correctly. My backend sends "ROLE_ADMIN" in authorities or I might need to check how I implemented generatedToken.
        // In JwtService: generateToken(userDetails). extractAllClaims.
        // UserDetails.getAuthorities() returns "ROLE_ADMIN".
        // Usually these are not in default claims unless I add them.
        // But my AuthResponse HAS the role. I can use that.
        // Let's use the userData passed from login.

        // Wait, if I reload page, I only have token. I need to decode role from token OR store user in localStorage.
        // Storing user in localStorage is easier.
        localStorage.setItem('user', JSON.stringify(userData));
        setUser(userData);
        setIsAuthenticated(true);
    };

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
        setIsAuthenticated(false);
    };

    // Restore user from localstorage on load if token is valid
    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser && isAuthenticated) {
            setUser(JSON.parse(storedUser));
        }
    }, [isAuthenticated]);

    return (
        <AuthContext.Provider value={{ user, isAuthenticated, login, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
};
