import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom"
import {
    LayoutDashboard,
    FileText,
    MessageSquare,
    History,
    BarChart3,
    LogOut,
    Bot
} from "lucide-react"

import { useAuth } from "../context/AuthContext"
import { Building2, Users } from "lucide-react"


const allMenuItems = [
    {
        name: "Dashboard",
        path: "/admin/dashboard",
        icon: LayoutDashboard,
        description: "Overview of platform",
        roles: ["SUPER_ADMIN"]
    },
    {
        name: "Dashboard",
        path: "/dashboard",
        icon: LayoutDashboard,
        description: "Overview of your knowledge base",
        roles: ["COMPANY_ADMIN", "EMPLOYEE", "NORMAL_USER"]
    },
    {
        name: "Companies",
        path: "/companies",
        icon: Building2,
        description: "Manage platform companies",
        roles: ["SUPER_ADMIN"]
    },
    {
        name: "Users",
        path: "/users",
        icon: Users,
        description: "Manage platform users",
        roles: ["SUPER_ADMIN"]
    },
    {
        name: "Employees",
        path: "/employees",
        icon: Users,
        description: "Manage company employees",
        roles: ["COMPANY_ADMIN"]
    },
    {
        name: "Documents",
        path: "/documents",
        icon: FileText,
        description: "Upload and manage your documents",
        roles: ["SUPER_ADMIN", "COMPANY_ADMIN", "NORMAL_USER"]
    },
    {
        name: "AI Chat",
        path: "/chat",
        icon: MessageSquare,
        description: "Ask questions and explore your documents",
        roles: ["SUPER_ADMIN", "COMPANY_ADMIN", "EMPLOYEE", "NORMAL_USER"]
    },
    {
        name: "History",
        path: "/history",
        icon: History,
        description: "Review your past conversations",
        roles: ["SUPER_ADMIN", "COMPANY_ADMIN", "EMPLOYEE", "NORMAL_USER"]
    },
    {
        name: "Analytics",
        path: "/analytics",
        icon: BarChart3,
        description: "Track usage and activity",
        roles: ["SUPER_ADMIN"]
    }
]


function DashboardLayout() {

    const { logout, user } = useAuth()
    const navigate = useNavigate()
    const location = useLocation()

    const handleLogout = () => {
        logout()
        navigate("/login")
    }

    const menuItems = allMenuItems.filter(item => 
        !user || item.roles.includes(user.role)
    )

    const activeItem = menuItems.find((item) =>
        location.pathname.startsWith(item.path)
    )


    return (
        <div className="flex min-h-screen bg-slate-950 text-white">

            {/* Sidebar */}
            <aside className="flex w-64 flex-col border-r border-slate-800 bg-slate-900">

                {/* Logo */}
                <div className="flex h-20 items-center gap-3 border-b border-slate-800 px-6">

                    <div className="relative shrink-0 rounded-lg bg-emerald-500/10 p-2 text-emerald-400">
                        <Bot size={24} />

                        <span className="absolute -right-1 -top-1 flex h-2.5 w-2.5">
                            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                            <span className="relative inline-flex h-2.5 w-2.5 rounded-full border-2 border-slate-900 bg-emerald-400" />
                        </span>
                    </div>

                    <div>
                        <h1 className="font-bold text-white">
                            DocuMind AI
                        </h1>

                        <p className="text-xs text-slate-400">
                            Intelligent Knowledge Assistant
                        </p>
                    </div>

                </div>


                {/* Navigation */}
                <nav className="flex-1 space-y-2 p-4">

                    {menuItems.map((item) => {

                        const Icon = item.icon

                        return (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                className={({ isActive }) =>
                                    `flex items-center gap-3 rounded-lg px-4 py-3 transition ${isActive
                                        ? "bg-emerald-500/10 text-emerald-400"
                                        : "text-slate-400 hover:bg-slate-800 hover:text-white"
                                    }`
                                }
                            >
                                <Icon size={20} />

                                <span>
                                    {item.name}
                                </span>
                            </NavLink>
                        )
                    })}

                </nav>


                {/* Logout */}
                <div className="border-t border-slate-800 p-4">

                    <button
                        onClick={handleLogout}
                        className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-slate-400 transition hover:bg-red-500/10 hover:text-red-400"
                    >
                        <LogOut size={20} />

                        Logout
                    </button>

                </div>

            </aside>


            {/* Main Content */}
            <main className="flex-1 overflow-auto">

                {/* Navbar */}
                <header className="flex h-20 items-center justify-between border-b border-slate-800 bg-slate-900/50 px-8">

                    <div>
                        <h2 className="text-xl font-semibold text-white">
                            {activeItem?.name || "DocuMind AI"}
                        </h2>

                        <p className="text-sm text-slate-400">
                            {activeItem?.description || "Ask questions and explore your documents"}
                        </p>
                    </div>

                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500/10 font-semibold text-emerald-400" title={user?.role}>
                        {user?.name?.charAt(0).toUpperCase() || "U"}
                    </div>

                </header>


                {/* Page Content */}
                <div className="p-8">
                    <Outlet />
                </div>

            </main>

        </div>
    )
}


export default DashboardLayout