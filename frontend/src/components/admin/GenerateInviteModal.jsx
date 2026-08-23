import { useState } from "react"
import { X, Loader2, Key, Copy, CheckCircle2, AlertCircle } from "lucide-react"
import api from "../../api/axios"

export default function GenerateInviteModal({ isOpen, onClose, company }) {
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState("")
    const [inviteCode, setInviteCode] = useState("")
    const [copied, setCopied] = useState(false)

    if (!isOpen || !company) return null

    const handleGenerate = async () => {
        setLoading(true)
        setError("")
        setInviteCode("")
        try {
            const response = await api.post(`/admin/companies/${company.id}/invites`, {
                usage_limit: 1,
                expiration_days: 7
            })
            if (response.data.success) {
                setInviteCode(response.data.data.code)
            }
        } catch (err) {
            setError(err.response?.data?.message || "Failed to generate invite.")
        } finally {
            setLoading(false)
        }
    }

    const copyToClipboard = () => {
        navigator.clipboard.writeText(inviteCode)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
    }

    const handleClose = () => {
        setInviteCode("")
        setError("")
        onClose()
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4 backdrop-blur-sm">
            <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
                <div className="mb-6 flex items-center justify-between">
                    <h2 className="text-xl font-bold text-white flex items-center gap-2">
                        <Key size={20} className="text-emerald-500" />
                        Admin Invite
                    </h2>
                    <button
                        onClick={handleClose}
                        className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="mb-6">
                    <p className="text-slate-300 mb-2">
                        Generate a <strong>Company Admin</strong> invite for:
                    </p>
                    <div className="bg-slate-800/50 border border-slate-700 p-3 rounded-lg text-white font-medium">
                        {company.name}
                    </div>
                </div>

                {error && (
                    <div className="mb-6 flex items-start gap-3 rounded-lg border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
                        <AlertCircle size={18} className="shrink-0" />
                        <p>{error}</p>
                    </div>
                )}

                {!inviteCode ? (
                    <button
                        onClick={handleGenerate}
                        disabled={loading}
                        className="flex w-full justify-center items-center gap-2 rounded-lg bg-emerald-500 px-6 py-3 font-medium text-slate-950 hover:bg-emerald-400 disabled:opacity-50 transition"
                    >
                        {loading ? <Loader2 size={18} className="animate-spin" /> : "Generate Invite"}
                    </button>
                ) : (
                    <div className="space-y-4">
                        <label className="text-sm text-slate-400">Secure Invite Code</label>
                        <div className="flex items-center justify-between bg-slate-950 border border-slate-700 p-4 rounded-lg">
                            <span className="text-emerald-400 font-mono tracking-wider break-all mr-3">
                                {inviteCode}
                            </span>
                            <button
                                onClick={copyToClipboard}
                                className="p-2 text-slate-400 hover:text-white rounded transition"
                                title="Copy to clipboard"
                            >
                                {copied ? <CheckCircle2 size={20} className="text-emerald-500" /> : <Copy size={20} />}
                            </button>
                        </div>
                        <p className="text-xs text-slate-500">
                            This code can only be used once. Share it securely with the new Company Admin.
                        </p>
                    </div>
                )}
            </div>
        </div>
    )
}
