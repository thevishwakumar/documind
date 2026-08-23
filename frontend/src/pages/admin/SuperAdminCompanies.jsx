import { useEffect, useState } from "react"
import { Building2, Plus, Loader2, CheckCircle2, Key } from "lucide-react"
import api from "../../api/axios"
import CreateCompanyModal from "../../components/admin/CreateCompanyModal"
import GenerateInviteModal from "../../components/admin/GenerateInviteModal"

function SuperAdminCompanies() {
    const [companies, setCompanies] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [isInviteModalOpen, setIsInviteModalOpen] = useState(false)
    const [selectedCompany, setSelectedCompany] = useState(null)
    const [successMessage, setSuccessMessage] = useState("")

    const fetchCompanies = async () => {
        try {
            const response = await api.get("/admin/companies")
            if (response.data.success) {
                setCompanies(response.data.data)
            }
        } catch (err) {
            setError("Failed to load companies.")
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchCompanies()
    }, [])

    const handleSuccess = () => {
        setIsModalOpen(false)
        setSuccessMessage("Company created successfully.")
        fetchCompanies()
        setTimeout(() => setSuccessMessage(""), 3000)
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-white">Companies</h1>
                    <p className="text-slate-400">Manage platform companies and tenants.</p>
                </div>
                <button
                    className="flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 font-medium text-slate-950 transition hover:bg-emerald-400"
                    onClick={() => setIsModalOpen(true)}
                >
                    <Plus size={18} />
                    Create Company
                </button>
            </div>

            {successMessage && (
                <div className="flex items-center gap-2 rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-4 text-emerald-400">
                    <CheckCircle2 size={18} />
                    {successMessage}
                </div>
            )}

            {loading ? (
                <div className="flex h-40 items-center justify-center">
                    <Loader2 className="h-8 w-8 animate-spin text-emerald-500" />
                </div>
            ) : error ? (
                <div className="rounded-lg border border-red-500/20 bg-red-500/10 p-4 text-red-400">
                    {error}
                </div>
            ) : companies.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-700 bg-slate-800/50 py-20 text-center">
                    <Building2 className="mb-4 h-12 w-12 text-slate-500" />
                    <h3 className="text-lg font-semibold text-white">No companies found</h3>
                    <p className="mt-2 text-slate-400">No companies have been created yet.</p>
                </div>
            ) : (
                <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
                    <table className="w-full text-left text-sm text-slate-400">
                        <thead className="border-b border-slate-800 bg-slate-900/50 text-xs uppercase text-slate-500">
                            <tr>
                                <th className="px-6 py-4 font-medium">Company Name</th>
                                <th className="px-6 py-4 font-medium">Location</th>
                                <th className="px-6 py-4 font-medium text-center">Employees</th>
                                <th className="px-6 py-4 font-medium text-center">Documents</th>
                                <th className="px-6 py-4 font-medium">Status</th>
                                <th className="px-6 py-4 font-medium">Created Date</th>
                                <th className="px-6 py-4 font-medium text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800">
                            {companies.map((company) => (
                                <tr key={company.id} className="transition hover:bg-slate-800/50">
                                    <td className="px-6 py-4 font-medium text-white">{company.name}</td>
                                    <td className="px-6 py-4 text-slate-300">{company.location || "N/A"}</td>
                                    <td className="px-6 py-4 text-center">{company.employee_count}</td>
                                    <td className="px-6 py-4 text-center">{company.document_count}</td>
                                    <td className="px-6 py-4">
                                        <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                                            company.status === 'ACTIVE' 
                                                ? 'bg-emerald-500/10 text-emerald-400'
                                                : 'bg-red-500/10 text-red-400'
                                        }`}>
                                            {company.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        {new Date(company.created_at).toLocaleDateString()}
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <button
                                            onClick={() => {
                                                setSelectedCompany(company)
                                                setIsInviteModalOpen(true)
                                            }}
                                            className="inline-flex items-center gap-1.5 rounded bg-slate-800 px-3 py-1.5 text-xs font-medium text-emerald-400 hover:bg-slate-700 transition"
                                            title="Generate Admin Invite"
                                        >
                                            <Key size={14} />
                                            Invite
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            <CreateCompanyModal 
                isOpen={isModalOpen} 
                onClose={() => setIsModalOpen(false)} 
                onSuccess={handleSuccess} 
            />

            <GenerateInviteModal
                isOpen={isInviteModalOpen}
                onClose={() => setIsInviteModalOpen(false)}
                company={selectedCompany}
            />
        </div>
    )
}

export default SuperAdminCompanies
