import { useEffect, useRef, useState } from "react"
import {
    Send,
    Bot,
    User,
    FileText,
    FileType,
    File,
    Loader2,
    MessageSquare,
    ChevronDown,
    ChevronUp
} from "lucide-react"

import api from "../api/axios"


const typeStyles = {
    pdf: {
        icon: FileText,
        text: "text-rose-400",
        bg: "bg-rose-500/10"
    },
    docx: {
        icon: FileType,
        text: "text-cyan-400",
        bg: "bg-cyan-500/10"
    },
    txt: {
        icon: File,
        text: "text-slate-400",
        bg: "bg-slate-500/10"
    }
}


function getSourceStyle(filename) {
    const extension = (filename || "")
        .split(".")
        .pop()
        ?.toLowerCase()

    return typeStyles[extension] || typeStyles.txt
}


function SourceDisplay({ sources, isUnknownAnswer }) {
    const [expanded, setExpanded] = useState(false)

    if (isUnknownAnswer || !sources || sources.length === 0) {
        return (
            <div className="mt-4 border-t border-slate-700/60 pt-3">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-400">
                    <span>📚</span> Sources
                </p>
                <p className="mt-1 text-xs text-slate-500 italic">
                    No relevant source found.
                </p>
            </div>
        )
    }

    const visibleSources = expanded ? sources : sources.slice(0, 3)
    const hasMore = sources.length > 3

    return (
        <div className="mt-4 border-t border-slate-700/60 pt-3">
            <p className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">
                <span>📚</span> {sources.length === 1 ? "Source" : "Sources"}
            </p>

            <div className="flex flex-wrap gap-2">
                {visibleSources.map((source, sourceIndex) => {
                    const style = getSourceStyle(source.filename)
                    const Icon = style.icon

                    return (
                        <div
                            key={sourceIndex}
                            className="flex items-center gap-2 rounded-lg border border-slate-700/80 bg-slate-900/90 px-3 py-1.5 text-xs text-slate-200 shadow-sm"
                        >
                            <span className={`rounded-md ${style.bg} p-1 ${style.text}`}>
                                <Icon size={13} />
                            </span>

                            <span className="font-medium text-slate-200">
                                {source.filename}
                            </span>

                            <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-indigo-300 font-mono border border-indigo-900/50">
                                Page {source.page || 1}
                            </span>
                        </div>
                    )
                })}
            </div>

            {hasMore && (
                <button
                    onClick={() => setExpanded(!expanded)}
                    className="mt-2.5 flex items-center gap-1 text-xs font-medium text-indigo-400 hover:text-indigo-300 transition-colors"
                >
                    {expanded ? (
                        <>
                            <span>Show less</span>
                            <ChevronUp size={14} />
                        </>
                    ) : (
                        <>
                            <span>+ View {sources.length - 3} more sources</span>
                            <ChevronDown size={14} />
                        </>
                    )}
                </button>
            )}
        </div>
    )
}


function Chat() {
    const [question, setQuestion] = useState("")
    const [messages, setMessages] = useState([])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState("")

    const scrollRef = useRef(null)

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight
        }
    }, [messages, loading])

    const handleSubmit = async (event) => {
        if (event) event.preventDefault()

        const cleanQuestion = question.trim()

        if (!cleanQuestion || loading) {
            return
        }

        setError("")

        setMessages((previous) => [
            ...previous,
            {
                type: "user",
                content: cleanQuestion
            }
        ])

        setQuestion("")
        setLoading(true)

        try {
            const response = await api.post(
                "/chat/ask",
                {
                    question: cleanQuestion
                }
            )

            const data = response.data.data

            setMessages((previous) => [
                ...previous,
                {
                    type: "assistant",
                    content: data.answer,
                    sources: data.sources || []
                }
            ])

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Failed to generate an answer."
            )
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="flex h-[calc(100vh-10rem)] flex-col">
            {/* Heading */}
            <div className="mb-6">
                <h1 className="text-3xl font-bold tracking-tight text-white">
                    DocuMind AI Chat
                </h1>
                <p className="mt-2 text-slate-400">
                    Ask questions grounded in your uploaded documents.
                </p>
            </div>

            {/* Chat Container */}
            <div className="flex flex-1 flex-col overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
                {/* Messages */}
                <div
                    ref={scrollRef}
                    className="flex-1 overflow-y-auto p-6"
                >
                    {messages.length === 0 ? (
                        <div className="flex h-full flex-col items-center justify-center text-center">
                            <div className="mb-4 rounded-full bg-emerald-500/10 p-4 text-emerald-400">
                                <MessageSquare size={36} />
                            </div>

                            <h2 className="text-xl font-semibold text-white">
                                Ask your documents
                            </h2>

                            <p className="mt-2 max-w-md text-slate-400">
                                Upload your documents and ask questions.
                                DocuMind AI retrieves verified information grounded in your knowledge base.
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {messages.map((message, index) => {
                                const isUnknownAnswer = message.content?.startsWith(
                                    "I couldn't find this information"
                                )

                                return (
                                    <div
                                        key={index}
                                        className={`flex gap-4 ${message.type === "user"
                                                ? "justify-end"
                                                : "justify-start"
                                            }`}
                                    >
                                        {/* AI Icon */}
                                        {message.type === "assistant" && (
                                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-400">
                                                <Bot size={20} />
                                            </div>
                                        )}

                                        <div
                                            className={`max-w-2xl rounded-xl p-4 ${message.type === "user"
                                                    ? "bg-indigo-600 text-white"
                                                    : "border border-slate-700 border-l-2 border-l-emerald-500/50 bg-slate-800"
                                                }`}
                                        >
                                            <p className="whitespace-pre-wrap leading-7">
                                                {message.content}
                                            </p>

                                            {/* Sources component */}
                                            {message.type === "assistant" && (
                                                <SourceDisplay
                                                    sources={message.sources}
                                                    isUnknownAnswer={isUnknownAnswer}
                                                />
                                            )}
                                        </div>

                                        {/* User Icon */}
                                        {message.type === "user" && (
                                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-700">
                                                <User size={20} />
                                            </div>
                                        )}
                                    </div>
                                )
                            })}

                            {/* Loading */}
                            {loading && (
                                <div className="flex gap-4">
                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-400">
                                        <Bot size={20} />
                                    </div>

                                    <div className="flex items-center gap-2 rounded-xl border border-slate-700 border-l-2 border-l-emerald-500/50 bg-slate-800 px-4 py-4">
                                        <span className="flex gap-1">
                                            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-emerald-400 [animation-delay:-0.3s]" />
                                            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-emerald-400 [animation-delay:-0.15s]" />
                                            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-emerald-400" />
                                        </span>

                                        <span className="text-sm text-slate-400">
                                            Searching documents...
                                        </span>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Error */}
                {error && (
                    <div className="mx-6 mb-3 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
                        {error}
                    </div>
                )}

                {/* Input */}
                <form
                    onSubmit={handleSubmit}
                    className="border-t border-slate-800 p-4"
                >
                    <div className="flex gap-3">
                        <input
                            type="text"
                            value={question}
                            onChange={(event) =>
                                setQuestion(
                                    event.target.value
                                )
                            }
                            disabled={loading}
                            placeholder="Ask a question about your documents..."
                            className="flex-1 rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none placeholder:text-slate-500 focus:border-indigo-500 disabled:opacity-50"
                        />

                        <button
                            type="submit"
                            disabled={
                                loading ||
                                !question.trim()
                            }
                            className="flex items-center justify-center rounded-lg bg-indigo-600 px-5 text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50 shadow-md shadow-indigo-500/20"
                        >
                            {loading ? (
                                <Loader2
                                    size={20}
                                    className="animate-spin"
                                />
                            ) : (
                                <Send size={20} />
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}

export default Chat