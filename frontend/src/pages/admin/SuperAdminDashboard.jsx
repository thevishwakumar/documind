import { useEffect, useState } from "react"
import { Building2, Users, FileText, Database, ShieldAlert, Loader2 } from "lucide-react"
import api from "../../api/axios"

function StatCard({ title, value, icon: Icon, colorClass }) {
    return (
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
            <div className="flex items-center gap-4">
                <div className={`flex h-12 w-12 items-center justify-center rounded-lg ${colorClass}`}>
                    <Icon size={24} />
                </div>
                <div>
                    <p className="text-sm text-slate-400">{title}</p>
                    <p className="text-2xl font-bold text-white">{value}</p>
                </div>
            </div>
        </div>
    )
}

function SuperAdminDashboard() {
    const [stats, setStats] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const response = await api.get("/admin/dashboard")
                if (response.data.success) {
                    setStats(response.data.data)
                }
            } catch (err) {
                setError(err.response?.data?.message || "Failed to load dashboard statistics.")
            } finally {
                setLoading(false)
            }
        }
        fetchStats()
    }, [])

    if (loading) {
        return (
            <div className="flex h-[60vh] items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-emerald-500" />
            </div>
        )
    }

    if (error) {
        return (
            <div className="flex flex-col items-center justify-center rounded-xl border border-red-500/20 bg-red-500/10 p-8 text-center">
                <ShieldAlert className="mb-4 h-12 w-12 text-red-400" />
                <h3 className="text-lg font-semibold text-white">Access Denied</h3>
                <p className="mt-2 text-slate-400">{error}</p>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-white">Super Admin Dashboard</h1>
                <p className="text-slate-400">Platform-wide statistics and overview.</p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                <StatCard 
                    title="Total Companies" 
                    value={stats?.total_companies || 0} 
                    icon={Building2} 
                    colorClass="bg-blue-500/10 text-blue-400" 
                />
                <StatCard 
                    title="Total Users" 
                    value={stats?.total_users || 0} 
                    icon={Users} 
                    colorClass="bg-emerald-500/10 text-emerald-400" 
                />
                <StatCard 
                    title="Company Employees" 
                    value={stats?.company_employees || 0} 
                    icon={Users} 
                    colorClass="bg-purple-500/10 text-purple-400" 
                />
                <StatCard 
                    title="Total Documents" 
                    value={stats?.total_documents || 0} 
                    icon={FileText} 
                    colorClass="bg-orange-500/10 text-orange-400" 
                />
                <StatCard 
                    title="Active Knowledge Bases" 
                    value={stats?.active_knowledge_bases || 0} 
                    icon={Database} 
                    colorClass="bg-pink-500/10 text-pink-400" 
                />
            </div>
        </div>
    )
}

export default SuperAdminDashboard
