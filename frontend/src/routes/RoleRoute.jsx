import { Navigate } from "react-router-dom"
import { useAuth } from "../context/AuthContext"

function RoleRoute({ children, allowedRoles }) {
    const { isAuthenticated, user, loading } = useAuth()

    if (loading) {
        return (
            <div className="flex h-screen w-full items-center justify-center">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-emerald-500 border-t-transparent"></div>
            </div>
        )
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />
    }

    if (user && allowedRoles && !allowedRoles.includes(user.role)) {
        return (
            <div className="flex h-screen w-full flex-col items-center justify-center bg-slate-900 px-4 text-center">
                <h1 className="text-4xl font-bold text-white">
                    403 - Access Denied
                </h1>
                <p className="mt-4 max-w-md text-lg text-slate-400">
                    You do not have the required permissions to view this page.
                </p>
                <a
                    href="/dashboard"
                    className="mt-8 rounded-lg bg-emerald-500 px-6 py-3 font-semibold text-white hover:bg-emerald-600 transition-colors"
                >
                    Return to Dashboard
                </a>
            </div>
        )
    }

    return children
}

export default RoleRoute
