import { useEffect, useState } from "react"
import { Users, Loader2, Key, Trash2 } from "lucide-react"
import api from "../../api/axios"
import GenerateEmployeeInviteModal from "../../components/company-admin/GenerateEmployeeInviteModal"

function CompanyEmployees() {
    const [employees, setEmployees] = useState([])
    const [invites, setInvites] = useState([])
    const [loading, setLoading] = useState(true)
    const [isInviteModalOpen, setIsInviteModalOpen] = useState(false)
    const [isRevoking, setIsRevoking] = useState(null)

    const fetchData = async () => {
        try {
            setLoading(true)
            const [empRes, dashRes] = await Promise.all([
                api.get("/company-admin/employees"),
                api.get("/company-admin/dashboard") // Dash has invites
            ])
            setEmployees(empRes.data.data || [])
            setInvites(dashRes.data.data.invites || [])
        } catch (error) {
            console.error("Failed to load employee data:", error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchData()
    }, [])

    const handleRevoke = async (inviteId) => {
        try {
            setIsRevoking(inviteId)
            await api.delete(`/company-admin/invites/${inviteId}`)
            fetchData()
        } catch (error) {
            console.error("Failed to revoke invite", error)
        } finally {
            setIsRevoking(null)
        }
    }

    return (
        <div>
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-white mb-2">
                        Employee Management
                    </h1>
                    <p className="text-slate-400">
                        View active employees and manage invitations.
                    </p>
                </div>
                <button
                    onClick={() => setIsInviteModalOpen(true)}
                    className="inline-flex items-center gap-2 rounded-lg bg-cyan-500 px-4 py-2 font-medium text-slate-950 hover:bg-cyan-400 transition"
                >
                    <Key size={18} />
                    Generate Invite
                </button>
            </div>

            {/* Employees List */}
            <div className="mb-8 rounded-xl border border-slate-800 bg-slate-900 overflow-hidden">
                <div className="border-b border-slate-800 p-6 flex items-center gap-3">
                    <Users size={20} className="text-cyan-500" />
                    <h2 className="text-xl font-semibold text-white">Active Employees</h2>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-slate-300">
                        <thead className="bg-slate-950/50 text-xs uppercase text-slate-400">
                            <tr>
                                <th className="px-6 py-4 font-medium">Name</th>
                                <th className="px-6 py-4 font-medium">Email</th>
                                <th className="px-6 py-4 font-medium">Role</th>
                                <th className="px-6 py-4 font-medium">Joined Date</th>
                                <th className="px-6 py-4 font-medium">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800">
                            {loading ? (
                                <tr>
                                    <td colSpan="5" className="px-6 py-8 text-center text-slate-500">
                                        <Loader2 size={24} className="animate-spin mx-auto mb-2" />
                                        Loading employees...
                                    </td>
                                </tr>
                            ) : employees.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="px-6 py-8 text-center text-slate-500">
                                        No active employees found.
                                    </td>
                                </tr>
                            ) : (
                                employees.map((emp) => (
                                    <tr key={emp.id} className="hover:bg-slate-800/40 transition">
                                        <td className="px-6 py-4 font-medium text-white">{emp.name}</td>
                                        <td className="px-6 py-4">{emp.email}</td>
                                        <td className="px-6 py-4">
                                            <span className="inline-flex items-center rounded-full bg-cyan-500/10 px-2 py-0.5 text-xs font-medium text-cyan-400">
                                                {emp.role}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            {new Date(emp.created_at).toLocaleDateString("en-GB", {
                                                day: "numeric", month: "short", year: "numeric"
                                            })}
                                        </td>
                                        <td className="px-6 py-4 text-emerald-400 font-medium">ACTIVE</td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Invitations List */}
            <div className="rounded-xl border border-slate-800 bg-slate-900 overflow-hidden">
                <div className="border-b border-slate-800 p-6 flex items-center gap-3">
                    <Key size={20} className="text-violet-500" />
                    <h2 className="text-xl font-semibold text-white">Invitations</h2>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-slate-300">
                        <thead className="bg-slate-950/50 text-xs uppercase text-slate-400">
                            <tr>
                                <th className="px-6 py-4 font-medium">Invite Code</th>
                                <th className="px-6 py-4 font-medium">Status</th>
                                <th className="px-6 py-4 font-medium">Expires</th>
                                <th className="px-6 py-4 font-medium text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800">
                            {loading ? (
                                <tr>
                                    <td colSpan="4" className="px-6 py-8 text-center text-slate-500">
                                        <Loader2 size={24} className="animate-spin mx-auto mb-2" />
                                        Loading invites...
                                    </td>
                                </tr>
                            ) : invites.length === 0 ? (
                                <tr>
                                    <td colSpan="4" className="px-6 py-8 text-center text-slate-500">
                                        No invitations generated yet.
                                    </td>
                                </tr>
                            ) : (
                                invites.map((invite) => (
                                    <tr key={invite.id} className="hover:bg-slate-800/40 transition">
                                        <td className="px-6 py-4 font-mono font-medium text-white">{invite.code}</td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                                                invite.status === "Active" ? "bg-emerald-500/10 text-emerald-400" :
                                                invite.status === "Used" ? "bg-slate-500/10 text-slate-400" :
                                                "bg-red-500/10 text-red-400"
                                            }`}>
                                                {invite.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            {invite.expiration ? new Date(invite.expiration).toLocaleDateString("en-GB", {
                                                day: "numeric", month: "short", year: "numeric"
                                            }) : "Never"}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            {invite.status === "Active" && (
                                                <button
                                                    onClick={() => handleRevoke(invite.id)}
                                                    disabled={isRevoking === invite.id}
                                                    className="inline-flex items-center justify-center rounded p-1.5 text-slate-400 hover:bg-slate-800 hover:text-red-400 transition"
                                                    title="Revoke Invite"
                                                >
                                                    {isRevoking === invite.id ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <GenerateEmployeeInviteModal
                isOpen={isInviteModalOpen}
                onClose={() => setIsInviteModalOpen(false)}
                onSuccess={fetchData}
            />
        </div>
    )
}

export default CompanyEmployees
