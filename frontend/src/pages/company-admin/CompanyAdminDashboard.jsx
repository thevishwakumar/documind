import { useEffect, useState } from "react"
import {
    FileText,
    MessageSquare,
    Users,
    Upload,
    Bot,
    History,
    Loader2,
    ArrowUpRight,
    Sparkles,
    Inbox,
    Building2,
    MapPin,
    Key,
    Plus
} from "lucide-react"

import api from "../../api/axios"
import GenerateEmployeeInviteModal from "../../components/company-admin/GenerateEmployeeInviteModal"


function CompanyAdminDashboard() {

    const navigate = useNavigate()

    const [analytics, setAnalytics] = useState(null)
    const [loading, setLoading] = useState(true)
    const [isInviteModalOpen, setIsInviteModalOpen] = useState(false)

    const fetchDashboard = async () => {
        try {
            const response = await api.get("/company-admin/dashboard")
            setAnalytics(response.data.data)
        } catch (error) {
            console.error("Failed to load company admin dashboard:", error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchDashboard()
    }, [])


    const stats = [
        {
            label: "Total Documents",
            value: analytics?.total_documents || 0,
            icon: FileText,
            accent: "cyan"
        },
        {
            label: "Total Questions",
            value: analytics?.total_conversations || 0,
            icon: MessageSquare,
            accent: "amber"
        },
        {
            label: "Active Users",
            value: analytics?.total_users || 0,
            icon: Users,
            accent: "violet"
        }
    ]


    const quickActions = [
        {
            title: "Upload Document",
            description: "Add files to your company's knowledge base.",
            icon: Upload,
            path: "/documents",
            accent: "violet"
        },
        {
            title: "Ask AI",
            description: "Ask questions about your documents.",
            icon: Bot,
            path: "/chat",
            accent: "emerald"
        },
        {
            title: "Manage Employees",
            description: "Invite and manage company users.",
            icon: Users,
            path: "/employees",
            accent: "cyan"
        }
    ]


    const accentMap = {
        cyan: {
            text: "text-cyan-400",
            bg: "bg-cyan-500/10",
            border: "group-hover:border-cyan-500/40",
            bar: "bg-cyan-400",
            ring: "focus-visible:ring-cyan-400"
        },
        amber: {
            text: "text-amber-400",
            bg: "bg-amber-500/10",
            border: "group-hover:border-amber-500/40",
            bar: "bg-amber-400",
            ring: "focus-visible:ring-amber-400"
        },
        violet: {
            text: "text-violet-400",
            bg: "bg-violet-500/10",
            border: "group-hover:border-violet-500/40",
            bar: "bg-violet-400",
            ring: "focus-visible:ring-violet-400"
        },
        emerald: {
            text: "text-emerald-400",
            bg: "bg-emerald-500/10",
            border: "group-hover:border-emerald-500/40",
            bar: "bg-emerald-400",
            ring: "focus-visible:ring-emerald-400"
        }
    }


    return (
        <div>

            {/* Heading */}
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">

                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-white mb-2">
                        Company Admin Dashboard
                    </h1>
                    {analytics?.company && (
                        <div className="flex flex-col gap-1 mt-4">
                            <div className="flex items-center gap-2 text-slate-300">
                                <Building2 size={16} className="text-cyan-500" />
                                <span className="font-semibold">Company:</span> {analytics.company.name}
                            </div>
                            <div className="flex items-center gap-2 text-slate-400">
                                <MapPin size={16} className="text-cyan-500" />
                                <span className="font-semibold">Location:</span> {analytics.company.location}
                            </div>
                        </div>
                    )}
                </div>

                {/* Signature element: live assistant status */}
                <div className="flex items-center gap-2 rounded-full border border-slate-800 bg-slate-900 px-4 py-2">

                    <span className="relative flex h-2 w-2">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-400 opacity-75" />
                        <span className="relative inline-flex h-2 w-2 rounded-full bg-cyan-400" />
                    </span>

                    <span className="text-xs font-medium text-slate-300">
                        Company active
                    </span>

                </div>

            </div>


            {/* Statistics */}
            <div className="mb-8 grid gap-6 md:grid-cols-3">

                {stats.map((stat) => {

                    const Icon = stat.icon
                    const accent = accentMap[stat.accent]

                    return (

                        <div
                            key={stat.label}
                            className="relative overflow-hidden rounded-xl border border-slate-800 bg-slate-900 p-6"
                        >

                            <span
                                className={`absolute inset-x-0 top-0 h-0.5 ${accent.bar}`}
                            />

                            <div className="flex items-center justify-between">

                                <div>

                                    <p className="text-sm text-slate-400">
                                        {stat.label}
                                    </p>

                                    {loading ? (

                                        <Loader2
                                            className={`mt-3 animate-spin ${accent.text}`}
                                            size={25}
                                        />

                                    ) : (

                                        <p className="mt-2 font-mono text-3xl font-bold text-white tabular-nums">
                                            {stat.value.toLocaleString()}
                                        </p>

                                    )}

                                </div>

                                <div className={`rounded-lg ${accent.bg} p-3 ${accent.text}`}>
                                    <Icon size={28} />
                                </div>

                            </div>

                        </div>

                    )

                })}

            </div>


            <hr className="my-8 border-slate-800" />

            {/* Employee Management Section */}
            <div className="mb-8">
                <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                    <h2 className="text-xl font-semibold text-white">
                        Employee Management
                    </h2>
                    
                    <button
                        onClick={() => setIsInviteModalOpen(true)}
                        className="inline-flex items-center gap-2 rounded-lg bg-cyan-500 px-4 py-2 font-medium text-slate-950 hover:bg-cyan-400 transition"
                    >
                        <Plus size={18} />
                        Invite Employee
                    </button>
                </div>
                
                <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
                    <div className="flex items-center gap-3 text-slate-300">
                        <Users size={20} className="text-cyan-500" />
                        <span className="font-semibold">Active Employees:</span> {analytics?.total_users || 0}
                    </div>
                </div>
            </div>

            {/* Quick Actions */}
            <div className="grid gap-5 md:grid-cols-3">

                {quickActions.map((action) => {

                    const Icon = action.icon
                    const accent = accentMap[action.accent]

                    return (

                        <button
                            key={action.title}
                            onClick={() =>
                                navigate(action.path)
                            }
                            className={`group relative rounded-xl border border-slate-800 bg-slate-900 p-6 text-left transition hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 ${accent.ring} ${accent.border}`}
                        >

                            <div className={`mb-4 inline-flex rounded-lg ${accent.bg} p-3 ${accent.text}`}>
                                <Icon size={24} />
                            </div>

                            <div className="flex items-center justify-between">

                                <h3 className="font-semibold text-white">
                                    {action.title}
                                </h3>

                                <ArrowUpRight
                                    size={16}
                                    className="text-slate-600 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-slate-300"
                                />

                            </div>

                            <p className="mt-2 text-sm leading-6 text-slate-400">
                                {action.description}
                            </p>

                        </button>

                    )

                })}

            </div>

            {/* Recent Activity */}
            <div className="mt-8 rounded-xl border border-slate-800 bg-slate-900">

                <div className="flex items-center justify-between border-b border-slate-800 p-6">

                    <h2 className="text-xl font-semibold text-white">
                        Recent Company Activity
                    </h2>

                    <Sparkles size={18} className="text-slate-600" />

                </div>

                {loading ? (

                    <div className="divide-y divide-slate-800">

                        {[...Array(3)].map((_, i) => (

                            <div key={i} className="animate-pulse p-5">
                                <div className="h-4 w-2/3 rounded bg-slate-800" />
                                <div className="mt-3 h-3 w-full rounded bg-slate-800/70" />
                                <div className="mt-2 h-3 w-1/4 rounded bg-slate-800/50" />
                            </div>

                        ))}

                    </div>

                ) : !analytics?.recent_conversations?.length ? (

                    <div className="flex flex-col items-center gap-3 p-10 text-center">

                        <div className="rounded-full bg-slate-800 p-3 text-slate-500">
                            <Inbox size={22} />
                        </div>

                        <p className="text-slate-400">
                            No conversations yet.
                        </p>

                    </div>

                ) : (

                    <div className="divide-y divide-slate-800">

                        {analytics.recent_conversations
                            .map((conversation, index) => (

                                <div
                                    key={index}
                                    className="flex gap-4 p-5 transition hover:bg-slate-800/40"
                                >

                                    <div className="flex shrink-0 flex-col items-center gap-2">

                                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-violet-500/10 text-xs font-semibold text-violet-400">
                                            Q
                                        </span>

                                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-500/10 text-xs font-semibold text-emerald-400">
                                            A
                                        </span>

                                    </div>

                                    <div className="min-w-0 flex-1">

                                        <p className="font-medium text-white">
                                            {conversation.question}
                                        </p>

                                        <p className="mt-2 line-clamp-2 text-sm text-slate-400">
                                            {conversation.answer}
                                        </p>

                                        {conversation.created_at && (

                                            <p className="mt-2 text-xs text-slate-600">

                                                {new Date(
                                                    conversation.created_at
                                                ).toLocaleString()}

                                            </p>

                                        )}

                                    </div>

                                </div>

                            ))}

                    </div>

                )}

            </div>

            <GenerateEmployeeInviteModal
                isOpen={isInviteModalOpen}
                onClose={() => setIsInviteModalOpen(false)}
                onSuccess={() => {
                    fetchDashboard()
                }}
            />
        </div>
    )
}


export default CompanyAdminDashboard
