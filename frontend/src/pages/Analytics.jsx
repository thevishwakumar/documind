import { useEffect, useMemo, useState } from "react"
import {
    FileText,
    MessageSquare,
    Users,
    Activity,
    Loader2,
    AlertCircle,
    Trophy
} from "lucide-react"

import api from "../api/axios"


const rankStyles = [
    { bg: "bg-amber-500/10", text: "text-amber-400", bar: "bg-amber-400" },
    { bg: "bg-slate-500/10", text: "text-slate-300", bar: "bg-slate-400" },
    { bg: "bg-orange-500/10", text: "text-orange-400", bar: "bg-orange-400" }
]

const defaultRankStyle = {
    bg: "bg-slate-800",
    text: "text-slate-500",
    bar: "bg-slate-600"
}


function Analytics() {

    const [analytics, setAnalytics] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")


    const fetchAnalytics = async () => {

        setLoading(true)
        setError("")

        try {

            const response = await api.get(
                "/analytics/"
            )

            setAnalytics(
                response.data.data
            )

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Failed to fetch analytics."
            )

        } finally {

            setLoading(false)
        }
    }


    useEffect(() => {
        fetchAnalytics()
    }, [])


    const maxQuestions = useMemo(() => {

        const counts = analytics?.most_active_users?.map(
            (user) => user.questions || 0
        ) || []

        return Math.max(1, ...counts)

    }, [analytics])


    return (
        <div>

            {/* Heading */}
            <div className="mb-8">

                <h1 className="text-3xl font-bold tracking-tight text-white">
                    Analytics
                </h1>

                <p className="mt-2 text-slate-400">
                    Overview of your AI Knowledge Assistant activity.
                </p>

            </div>


            {/* Error */}
            {error && (

                <div className="mb-6 flex items-start gap-3 rounded-lg border border-red-500/20 bg-red-500/10 p-4 text-red-400">
                    <AlertCircle size={18} className="mt-0.5 shrink-0" />
                    {error}
                </div>

            )}


            {/* Stats */}
            <div className="mb-8 grid gap-6 md:grid-cols-2">

                <div className="relative overflow-hidden rounded-xl border border-slate-800 bg-slate-900 p-6">

                    <span className="absolute inset-x-0 top-0 h-0.5 bg-cyan-400" />

                    <div className="flex items-center justify-between">

                        <div>
                            <p className="text-sm text-slate-400">
                                Total Documents
                            </p>

                            {loading ? (
                                <Loader2 className="mt-3 animate-spin text-cyan-400" size={22} />
                            ) : (
                                <p className="mt-2 font-mono text-3xl font-bold text-white tabular-nums">
                                    {(analytics?.total_documents || 0).toLocaleString()}
                                </p>
                            )}
                        </div>

                        <div className="rounded-lg bg-cyan-500/10 p-3 text-cyan-400">
                            <FileText size={26} />
                        </div>

                    </div>

                </div>


                <div className="relative overflow-hidden rounded-xl border border-slate-800 bg-slate-900 p-6">

                    <span className="absolute inset-x-0 top-0 h-0.5 bg-amber-400" />

                    <div className="flex items-center justify-between">

                        <div>
                            <p className="text-sm text-slate-400">
                                Total Questions
                            </p>

                            {loading ? (
                                <Loader2 className="mt-3 animate-spin text-amber-400" size={22} />
                            ) : (
                                <p className="mt-2 font-mono text-3xl font-bold text-white tabular-nums">
                                    {(analytics?.total_questions || 0).toLocaleString()}
                                </p>
                            )}
                        </div>

                        <div className="rounded-lg bg-amber-500/10 p-3 text-amber-400">
                            <MessageSquare size={26} />
                        </div>

                    </div>

                </div>

            </div>


            <div className="grid gap-6 lg:grid-cols-2">

                {/* Recent Conversations */}
                <div className="rounded-xl border border-slate-800 bg-slate-900">

                    <div className="flex items-center gap-3 border-b border-slate-800 p-6">

                        <Activity
                            size={21}
                            className="text-cyan-400"
                        />

                        <h2 className="text-xl font-semibold text-white">
                            Recent Conversations
                        </h2>

                    </div>


                    {loading ? (

                        <div className="divide-y divide-slate-800">
                            {[...Array(3)].map((_, i) => (
                                <div key={i} className="animate-pulse p-5">
                                    <div className="h-4 w-2/3 rounded bg-slate-800" />
                                    <div className="mt-3 h-3 w-full rounded bg-slate-800/70" />
                                </div>
                            ))}
                        </div>

                    ) : (

                        <div className="divide-y divide-slate-800">

                            {analytics?.recent_conversations?.length > 0 ? (

                                analytics.recent_conversations.map(
                                    (conversation, index) => (

                                        <div
                                            key={index}
                                            className="p-5"
                                        >

                                            <p className="font-medium text-white">
                                                {conversation.question}
                                            </p>

                                            <p className="mt-2 line-clamp-2 text-sm text-slate-400">
                                                {conversation.answer}
                                            </p>

                                            {conversation.created_at && (

                                                <p className="mt-3 text-xs text-slate-600">
                                                    {new Date(
                                                        conversation.created_at
                                                    ).toLocaleString()}
                                                </p>

                                            )}

                                        </div>

                                    )
                                )

                            ) : (

                                <div className="p-8 text-center text-slate-500">
                                    No recent conversations.
                                </div>

                            )}

                        </div>

                    )}

                </div>


                {/* Most Active Users */}
                <div className="rounded-xl border border-slate-800 bg-slate-900">

                    <div className="flex items-center gap-3 border-b border-slate-800 p-6">

                        <Users
                            size={21}
                            className="text-violet-400"
                        />

                        <h2 className="text-xl font-semibold text-white">
                            Most Active Users
                        </h2>

                    </div>


                    {loading ? (

                        <div className="divide-y divide-slate-800">
                            {[...Array(3)].map((_, i) => (
                                <div key={i} className="flex animate-pulse items-center gap-3 p-5">
                                    <div className="h-10 w-10 rounded-full bg-slate-800" />
                                    <div className="h-4 w-1/3 rounded bg-slate-800" />
                                </div>
                            ))}
                        </div>

                    ) : (

                        <div className="divide-y divide-slate-800">

                            {analytics?.most_active_users?.length > 0 ? (

                                analytics.most_active_users.map(
                                    (user, index) => {

                                        const style = rankStyles[index] || defaultRankStyle
                                        const questions = user.questions || 0
                                        const widthPercent = Math.max(
                                            6,
                                            Math.round((questions / maxQuestions) * 100)
                                        )

                                        return (

                                            <div
                                                key={index}
                                                className="p-5"
                                            >

                                                <div className="flex items-center justify-between gap-3">

                                                    <div className="flex min-w-0 items-center gap-3">

                                                        <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${style.bg} text-sm font-semibold ${style.text}`}>

                                                            {index < 3 ? (
                                                                <Trophy size={16} />
                                                            ) : (
                                                                index + 1
                                                            )}

                                                        </div>

                                                        <p className="truncate font-medium text-white">
                                                            {user.name}
                                                        </p>

                                                    </div>

                                                    <span className="shrink-0 rounded-full bg-slate-800 px-3 py-1 text-sm text-slate-300">
                                                        {questions} {questions === 1 ? "question" : "questions"}
                                                    </span>

                                                </div>

                                                <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                                                    <div
                                                        className={`h-full rounded-full ${style.bar}`}
                                                        style={{ width: `${widthPercent}%` }}
                                                    />
                                                </div>

                                            </div>

                                        )
                                    }
                                )

                            ) : (

                                <div className="p-8 text-center text-slate-500">
                                    No user activity yet.
                                </div>

                            )}

                        </div>

                    )}

                </div>

            </div>

        </div>
    )
}


export default Analytics