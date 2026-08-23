import { useEffect, useMemo, useState } from "react"
import {
    History as HistoryIcon,
    MessageSquare,
    Bot,
    Loader2,
    AlertCircle
} from "lucide-react"

import api from "../api/axios"


function formatGroupLabel(date) {

    const today = new Date()
    const yesterday = new Date()
    yesterday.setDate(today.getDate() - 1)

    const isSameDay = (a, b) =>
        a.getFullYear() === b.getFullYear() &&
        a.getMonth() === b.getMonth() &&
        a.getDate() === b.getDate()

    if (isSameDay(date, today)) {
        return "Today"
    }

    if (isSameDay(date, yesterday)) {
        return "Yesterday"
    }

    return date.toLocaleDateString(
        undefined,
        {
            month: "long",
            day: "numeric",
            year: "numeric"
        }
    )
}


function History() {

    const [conversations, setConversations] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")


    const fetchHistory = async () => {

        setLoading(true)
        setError("")

        try {

            const response = await api.get(
                "/chat/history"
            )

            setConversations(
                response.data.data || []
            )

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Failed to fetch conversation history."
            )

        } finally {

            setLoading(false)
        }
    }


    useEffect(() => {
        fetchHistory()
    }, [])


    const groupedConversations = useMemo(() => {

        const groups = []
        let currentLabel = null
        let currentGroup = null

        conversations.forEach((conversation, index) => {

            const label = conversation.created_at
                ? formatGroupLabel(new Date(conversation.created_at))
                : "Undated"

            if (label !== currentLabel) {

                currentLabel = label

                currentGroup = {
                    label,
                    items: []
                }

                groups.push(currentGroup)
            }

            currentGroup.items.push({
                conversation,
                key: conversation.id ?? index
            })

        })

        return groups

    }, [conversations])


    return (
        <div>

            {/* Heading */}
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">

                <div>

                    <h1 className="text-3xl font-bold tracking-tight text-white">
                        Conversation History
                    </h1>

                    <p className="mt-2 text-slate-400">
                        View your previous questions and AI-generated answers.
                    </p>

                </div>

                {!loading && conversations.length > 0 && (

                    <div className="flex items-center gap-2 rounded-full border border-slate-800 bg-slate-900 px-4 py-2 text-xs font-medium text-slate-400">

                        <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />

                        {conversations.length}{" "}
                        {conversations.length === 1 ? "conversation" : "conversations"}

                    </div>

                )}

            </div>


            {/* Error */}
            {error && (

                <div className="mb-6 flex items-start gap-3 rounded-lg border border-red-500/20 bg-red-500/10 p-4 text-red-400">
                    <AlertCircle size={18} className="mt-0.5 shrink-0" />
                    {error}
                </div>

            )}


            {/* Content */}
            {loading ? (

                <div className="space-y-5">

                    {[...Array(3)].map((_, i) => (

                        <div
                            key={i}
                            className="animate-pulse rounded-xl border border-slate-800 bg-slate-900 p-6"
                        >

                            <div className="flex gap-4">
                                <div className="h-10 w-10 shrink-0 rounded-full bg-slate-800" />
                                <div className="flex-1">
                                    <div className="h-3 w-16 rounded bg-slate-800" />
                                    <div className="mt-3 h-4 w-2/3 rounded bg-slate-800" />
                                </div>
                            </div>

                            <div className="mt-5 flex gap-4 border-t border-slate-800 pt-5">
                                <div className="h-10 w-10 shrink-0 rounded-full bg-slate-800" />
                                <div className="flex-1">
                                    <div className="h-3 w-20 rounded bg-slate-800" />
                                    <div className="mt-3 h-4 w-full rounded bg-slate-800" />
                                    <div className="mt-2 h-4 w-4/5 rounded bg-slate-800/70" />
                                </div>
                            </div>

                        </div>

                    ))}

                </div>

            ) : conversations.length === 0 ? (

                <div className="rounded-xl border border-slate-800 bg-slate-900 p-12 text-center">

                    <div className="mx-auto mb-4 flex w-fit rounded-full bg-cyan-500/10 p-3 text-cyan-400">
                        <HistoryIcon size={28} />
                    </div>

                    <h2 className="text-lg font-semibold text-white">
                        No conversations yet
                    </h2>

                    <p className="mt-2 text-slate-400">
                        Ask questions in AI Chat and your conversation history
                        will appear here.
                    </p>

                </div>

            ) : (

                <div className="space-y-8">

                    {groupedConversations.map((group) => (

                        <div key={group.label}>

                            {/* Date divider */}
                            <div className="mb-4 flex items-center gap-3">

                                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" />

                                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                                    {group.label}
                                </span>

                                <span className="h-px flex-1 bg-slate-800" />

                            </div>


                            <div className="space-y-5">

                                {group.items.map(({ conversation, key }) => (

                                    <div
                                        key={key}
                                        className="rounded-xl border border-slate-800 bg-slate-900 p-6"
                                    >

                                        {/* Question */}
                                        <div className="flex gap-4">

                                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-violet-500/10 text-violet-400">
                                                <MessageSquare size={19} />
                                            </div>

                                            <div className="min-w-0">

                                                <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-violet-400">
                                                    Question
                                                </p>

                                                <p className="leading-7 text-white">
                                                    {conversation.question}
                                                </p>

                                            </div>

                                        </div>


                                        {/* Answer */}
                                        <div className="mt-5 flex gap-4 border-t border-slate-800 pt-5">

                                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-400">
                                                <Bot size={19} />
                                            </div>

                                            <div className="min-w-0">

                                                <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-emerald-400">
                                                    AI Answer
                                                </p>

                                                <p className="leading-7 text-slate-300">
                                                    {conversation.answer}
                                                </p>

                                            </div>

                                        </div>


                                        {/* Timestamp */}
                                        {conversation.created_at && (

                                            <div className="mt-4 text-right text-xs text-slate-500">

                                                {new Date(
                                                    conversation.created_at
                                                ).toLocaleTimeString([], {
                                                    hour: "2-digit",
                                                    minute: "2-digit"
                                                })}

                                            </div>

                                        )}

                                    </div>

                                ))}

                            </div>

                        </div>

                    ))}

                </div>

            )}

        </div>
    )
}


export default History