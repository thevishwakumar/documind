import {
    createContext,
    useContext,
    useState,
    useEffect
} from "react"
import api from "../api/axios"


const AuthContext = createContext(null)


export function AuthProvider({ children }) {

    const [token, setToken] = useState(
        () => localStorage.getItem("access_token")
    )
    
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)

    const fetchUser = async (accessToken) => {
        try {
            const response = await api.get('/auth/me', {
                headers: {
                    Authorization: `Bearer ${accessToken}`
                }
            });
            if (response.data.success) {
                setUser(response.data.data);
                return response.data.data;
            }
        } catch (error) {
            console.error("Failed to fetch user profile", error);
            logout();
        } finally {
            setLoading(false);
        }
        return null;
    }

    useEffect(() => {
        if (token) {
            fetchUser(token);
        } else {
            setLoading(false);
        }
    }, [token]);

    const login = async (accessToken) => {
        localStorage.setItem("access_token", accessToken)
        setToken(accessToken)
        return await fetchUser(accessToken)
    }


    const logout = () => {
        localStorage.removeItem("access_token")
        setToken(null)
        setUser(null)
    }

    const isAuthenticated = Boolean(token)

    const hasRole = (roles) => {
        if (!user) return false;
        return roles.includes(user.role);
    }

    const isSuperAdmin = () => hasRole(["SUPER_ADMIN"]);
    const isCompanyAdmin = () => hasRole(["COMPANY_ADMIN"]);
    const isEmployee = () => hasRole(["EMPLOYEE"]);
    const isNormalUser = () => hasRole(["NORMAL_USER"]);

    return (
        <AuthContext.Provider
            value={{
                token,
                user,
                loading,
                login,
                logout,
                isAuthenticated,
                hasRole,
                isSuperAdmin,
                isCompanyAdmin,
                isEmployee,
                isNormalUser
            }}
        >
            {!loading && children}
        </AuthContext.Provider>
    )
}


export function useAuth() {

    const context = useContext(AuthContext)

    if (!context) {
        throw new Error(
            "useAuth must be used inside AuthProvider"
        )
    }

    return context
}