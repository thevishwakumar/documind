import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import {
    FileText,
    MessageSquare,
    Upload,
    Bot,
    History,
    BarChart3,
    Loader2,
    ArrowUpRight,
    Sparkles,
    Inbox
} from "lucide-react"

import api from "../api/axios"
import { useAuth } from "../context/AuthContext"

function Dashboard() {

    const navigate = useNavigate()
    const { user } = useAuth()
    
    // Check if the user is an employee and render employee-specific UI
    if (user?.role === "EMPLOYEE") {
        return (
            <div>
                <div className="mb-8">
                    <h1 className="text-3xl font-bold tracking-tight text-white mb-2">
                        Welcome, {user.name}
                    </h1>
                    <div className="flex flex-col gap-1 mt-4">
                        <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-400 w-max mb-2">
                            <span className="relative flex h-2 w-2">
                                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                            </span>
                            Role: Employee
                        </div>
                    </div>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-8 shadow-2xl mt-8">
                    <div className="flex flex-col items-center text-center">
                        <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-cyan-500/20 text-cyan-400">
                            <Bot size={32} />
                        </div>
                        <h2 className="text-2xl font-bold text-white mb-4">
                            Company Knowledge Base
                        </h2>
                        <p className="text-slate-400 mb-8 max-w-lg">
                            Access your company's secure AI assistant to quickly find answers from your organization's internal documents.
                        </p>
                        
                        <button
                            onClick={() => navigate("/chat")}
                            className="inline-flex items-center gap-2 rounded-lg bg-cyan-500 px-6 py-3 font-medium text-slate-950 hover:bg-cyan-400 transition"
                        >
                            Ask Your Knowledge Assistant
                            <ArrowUpRight size={18} />
                        </button>
                    </div>
                </div>
            </div>
        )
    }

    const [analytics, setAnalytics] = useState(null)
    const [loading, setLoading] = useState(true)


    useEffect(() => {

        const fetchDashboard = async () => {

            try {

                let endpoint = "/analytics/"
                
                if (user?.role === "NORMAL_USER") {
                    endpoint = "/normal-user/dashboard"
                }

                const response = await api.get(endpoint)

                setAnalytics(
                    response.data.data
                )

            } catch (error) {

                console.error(
                    "Failed to load dashboard:",
                    error
                )

            } finally {

                setLoading(false)
            }
        }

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
            value: analytics?.total_questions || 0,
            icon: MessageSquare,
            accent: "amber"
        }
    ]


    const quickActions = [
        {
            title: "Upload Document",
            description: "Add PDF, DOCX or TXT files.",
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
            title: "View History",
            description: "Review previous conversations.",
            icon: History,
            path: "/history",
            accent: "cyan"
        },
        {
            title: "View Analytics",
            description: "Explore usage and activity.",
            icon: BarChart3,
            path: "/analytics",
            accent: "amber"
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

                    <h1 className="text-3xl font-bold tracking-tight text-white">
                        {user?.role === "NORMAL_USER" ? `Welcome, ${user?.name || "User"}` : "Dashboard"}
                    </h1>

                    {user?.role === "NORMAL_USER" ? (
                        <>
                            <h2 className="mt-2 text-lg text-emerald-400 font-semibold">
                                Personal Knowledge Assistant
                            </h2>
                            <p className="mt-1 text-slate-400">
                                Upload your documents and ask questions about them.
                            </p>
                        </>
                    ) : (
                        <p className="mt-2 text-slate-400">
                            Welcome to your AI Knowledge Assistant.
                        </p>
                    )}

                </div>

                {/* Signature element: live assistant status */}
                <div className="flex items-center gap-2 rounded-full border border-slate-800 bg-slate-900 px-4 py-2">

                    <span className="relative flex h-2 w-2">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-400 opacity-75" />
                        <span className="relative inline-flex h-2 w-2 rounded-full bg-cyan-400" />
                    </span>

                    <span className="text-xs font-medium text-slate-300">
                        Assistant ready
                    </span>

                </div>

            </div>


            {/* Statistics */}
            <div className="mb-8 grid gap-6 md:grid-cols-2">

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


            {/* Quick Actions */}
            <div>

                <h2 className="mb-5 text-xl font-semibold text-white">
                    Quick Actions
                </h2>

                <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">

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

            </div>


            {/* Recent Activity */}
            <div className="mt-8 rounded-xl border border-slate-800 bg-slate-900">

                <div className="flex items-center justify-between border-b border-slate-800 p-6">

                    <h2 className="text-xl font-semibold text-white">
                        Recent Activity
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

                        <button
                            onClick={() => navigate("/chat")}
                            className="text-sm font-medium text-cyan-400 hover:text-cyan-300"
                        >
                            Ask your first question →
                        </button>

                    </div>

                ) : (

                    <div className="divide-y divide-slate-800">

                        {analytics.recent_conversations
                            .slice(0, 5)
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

        </div>
    )
}


export default Dashboard