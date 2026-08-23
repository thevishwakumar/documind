import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from "react-router-dom"

import Login from "../pages/Login"
import Register from "../pages/Register"
import ForgotPassword from "../pages/ForgotPassword"
import ResetPassword from "../pages/ResetPassword"


import RoleRoute from "./RoleRoute"
import Dashboard from "../pages/Dashboard"
import DashboardLayout from "../layouts/DashboardLayout"
import Documents from "../pages/Documents"
import Chat from "../pages/Chat"
import History from "../pages/History"
import Analytics from "../pages/Analytics"

import Landing from "../pages/Landing"
import SuperAdminDashboard from "../pages/admin/SuperAdminDashboard"
import SuperAdminCompanies from "../pages/admin/SuperAdminCompanies"
import SuperAdminUsers from "../pages/admin/SuperAdminUsers"
import CompanyAdminDashboard from "../pages/company-admin/CompanyAdminDashboard"
import JoinYourCompany from "../pages/JoinYourCompany"
import CompanyEmployees from "../pages/company-admin/CompanyEmployees"
import { useAuth } from "../context/AuthContext"

function Placeholder({ title }) {
    return (
        <div>
            <h1 className="text-3xl font-bold">
                {title}
            </h1>

            <p className="mt-2 text-slate-400">
                This page will be implemented next.
            </p>
        </div>
    )
}


function RoleBasedDashboard() {
    const { user } = useAuth()
    
    if (user?.role === "COMPANY_ADMIN") {
        return <CompanyAdminDashboard />
    }
    
    return <Dashboard />
}

function AppRoutes() {

    return (
        <BrowserRouter>

            <Routes>

                <Route
                    path="/"
                    element={<Landing />}
                />

                <Route
                    path="/login"
                    element={<Login />}
                />

                <Route
                    path="/register"
                    element={<Register />}
                />

                <Route
                    path="/forgot-password"
                    element={<ForgotPassword />}
                />

                <Route
                    path="/reset-password"
                    element={<ResetPassword />}
                />


                {/* Protected Application */}
                <Route
                    element={
                        <RoleRoute allowedRoles={["SUPER_ADMIN", "COMPANY_ADMIN", "EMPLOYEE", "NORMAL_USER"]}>
                            <DashboardLayout />
                        </RoleRoute>
                    }
                >

                    <Route
                        path="/dashboard"
                        element={<RoleBasedDashboard />}
                    />

                    <Route
                        path="/documents"
                        element={
                            <RoleRoute allowedRoles={["SUPER_ADMIN", "COMPANY_ADMIN", "NORMAL_USER"]}>
                                <Documents />
                            </RoleRoute>
                        }
                    />

                    <Route
                        path="/chat"
                        element={<Chat />}
                    />

                    <Route
                        path="/register"
                        element={<Register />}
                    />
                    <Route
                        path="/employee/register"
                        element={<JoinYourCompany />}
                    />

                    <Route
                        path="/history"
                        element={<History />}
                    />

                    <Route
                        path="/analytics"
                        element={
                            <RoleRoute allowedRoles={["SUPER_ADMIN"]}>
                                <Analytics />
                            </RoleRoute>
                        }
                    />
                    
                    <Route
                        path="/admin/dashboard"
                        element={
                            <RoleRoute allowedRoles={["SUPER_ADMIN"]}>
                                <SuperAdminDashboard />
                            </RoleRoute>
                        }
                    />

                    {/* Placeholder routes for future implementation */}
                    <Route
                        path="/companies"
                        element={
                            <RoleRoute allowedRoles={["SUPER_ADMIN"]}>
                                <SuperAdminCompanies />
                            </RoleRoute>
                        }
                    />
                    <Route
                        path="/users"
                        element={
                            <RoleRoute allowedRoles={["SUPER_ADMIN"]}>
                                <SuperAdminUsers />
                            </RoleRoute>
                        }
                    />
                    <Route
                        path="/employees"
                        element={
                            <RoleRoute allowedRoles={["COMPANY_ADMIN"]}>
                                <CompanyEmployees />
                            </RoleRoute>
                        }
                    />

                </Route>


                <Route
                    path="*"
                    element={
                        <Navigate
                            to="/login"
                            replace
                        />
                    }
                />

            </Routes>

        </BrowserRouter>
    )
}


export default AppRoutes