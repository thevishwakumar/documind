import { useEffect, useState } from "react"
import { Users, Loader2 } from "lucide-react"
import api from "../../api/axios"

function SuperAdminUsers() {
    const [users, setUsers] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")

    useEffect(() => {
        const fetchUsers = async () => {
            try {
                const response = await api.get("/admin/users")
                if (response.data.success) {
                    setUsers(response.data.data)
                }
            } catch (err) {
                setError("Failed to load users.")
            } finally {
                setLoading(false)
            }
        }
        fetchUsers()
    }, [])

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-white">Platform Users</h1>
                <p className="text-slate-400">View all users across the platform.</p>
            </div>

            {loading ? (
                <div className="flex h-40 items-center justify-center">
                    <Loader2 className="h-8 w-8 animate-spin text-emerald-500" />
                </div>
            ) : error ? (
                <div className="rounded-lg border border-red-500/20 bg-red-500/10 p-4 text-red-400">
                    {error}
                </div>
            ) : users.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-700 bg-slate-800/50 py-20 text-center">
                    <Users className="mb-4 h-12 w-12 text-slate-500" />
                    <h3 className="text-lg font-semibold text-white">No users found</h3>
                </div>
            ) : (
                <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
                    <table className="w-full text-left text-sm text-slate-400">
                        <thead className="border-b border-slate-800 bg-slate-900/50 text-xs uppercase text-slate-500">
                            <tr>
                                <th className="px-6 py-4 font-medium">Name</th>
                                <th className="px-6 py-4 font-medium">Email</th>
                                <th className="px-6 py-4 font-medium">Role</th>
                                <th className="px-6 py-4 font-medium">Company ID</th>
                                <th className="px-6 py-4 font-medium">Created Date</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800">
                            {users.map((user) => (
                                <tr key={user.id} className="transition hover:bg-slate-800/50">
                                    <td className="px-6 py-4 font-medium text-white">{user.name}</td>
                                    <td className="px-6 py-4">{user.email}</td>
                                    <td className="px-6 py-4">
                                        <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                                            user.role === 'SUPER_ADMIN' ? 'bg-red-500/10 text-red-400' :
                                            user.role === 'COMPANY_ADMIN' ? 'bg-purple-500/10 text-purple-400' :
                                            user.role === 'EMPLOYEE' ? 'bg-blue-500/10 text-blue-400' :
                                            'bg-slate-500/10 text-slate-400'
                                        }`}>
                                            {user.role.replace('_', ' ')}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">{user.company_id || "None"}</td>
                                    <td className="px-6 py-4">
                                        {new Date(user.created_at).toLocaleDateString()}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    )
}

export default SuperAdminUsers
