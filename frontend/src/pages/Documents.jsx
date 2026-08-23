import { useEffect, useMemo, useRef, useState } from "react"
import {
    FileText,
    FileType,
    File,
    Upload,
    Trash2,
    Loader2,
    CheckCircle2,
    AlertCircle,
    CloudUpload
} from "lucide-react"

import api from "../api/axios"


const ALLOWED_TYPES = [
    "pdf",
    "docx",
    "txt"
]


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


function getTypeStyle(extension) {

    const key = (extension || "")
        .toLowerCase()
        .replace(".", "")

    return typeStyles[key] || typeStyles.txt
}


function Documents() {

    const fileInputRef = useRef(null)

    const [documents, setDocuments] = useState([])
    const [selectedFile, setSelectedFile] = useState(null)
    const [dragActive, setDragActive] = useState(false)

    const [loading, setLoading] = useState(true)
    const [uploading, setUploading] = useState(false)
    const [deletingId, setDeletingId] = useState(null)

    const [error, setError] = useState("")
    const [success, setSuccess] = useState("")


    const fetchDocuments = async () => {

        setLoading(true)
        setError("")

        try {

            const response = await api.get(
                "/documents/"
            )

            setDocuments(
                response.data.data || []
            )

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Failed to fetch documents."
            )

        } finally {

            setLoading(false)
        }
    }


    useEffect(() => {
        fetchDocuments()
    }, [])


    const validateAndSetFile = (file) => {

        if (!file) {
            return
        }

        const extension = file.name
            .split(".")
            .pop()
            .toLowerCase()

        if (!ALLOWED_TYPES.includes(extension)) {

            setError(
                "Only PDF, DOCX and TXT files are allowed."
            )

            setSelectedFile(null)

            if (fileInputRef.current) {
                fileInputRef.current.value = ""
            }

            return
        }

        setError("")
        setSuccess("")
        setSelectedFile(file)
    }


    const handleFileChange = (event) => {
        validateAndSetFile(event.target.files[0])
    }


    const handleDrop = (event) => {

        event.preventDefault()
        setDragActive(false)

        validateAndSetFile(
            event.dataTransfer.files[0]
        )
    }


    const handleUpload = async () => {

        if (!selectedFile) {
            setError(
                "Please select a document first."
            )
            return
        }

        setUploading(true)
        setError("")
        setSuccess("")

        const formData = new FormData()

        formData.append(
            "file",
            selectedFile
        )

        try {

            await api.post(
                "/documents/upload",
                formData,
                {
                    headers: {
                        "Content-Type": "multipart/form-data"
                    }
                }
            )

            setSuccess(
                "Document uploaded successfully."
            )

            setSelectedFile(null)

            if (fileInputRef.current) {
                fileInputRef.current.value = ""
            }

            await fetchDocuments()

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Document upload failed."
            )

        } finally {

            setUploading(false)
        }
    }


    const handleDelete = async (
        documentId
    ) => {

        const confirmed = window.confirm(
            "Are you sure you want to delete this document?"
        )

        if (!confirmed) {
            return
        }

        setDeletingId(documentId)
        setError("")
        setSuccess("")

        try {

            await api.delete(
                `/documents/${documentId}`
            )

            setDocuments((previous) =>
                previous.filter(
                    (document) =>
                        document.id !== documentId
                )
            )

            setSuccess(
                "Document deleted successfully."
            )

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Failed to delete document."
            )

        } finally {

            setDeletingId(null)
        }
    }


    const typeCounts = useMemo(() => {

        const counts = { pdf: 0, docx: 0, txt: 0 }

        documents.forEach((document) => {

            const key = (document.file_type || "")
                .toLowerCase()
                .replace(".", "")

            if (counts[key] !== undefined) {
                counts[key] += 1
            }

        })

        return counts

    }, [documents])


    return (
        <div>

            {/* Page Heading */}
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">

                <div>

                    <h1 className="text-3xl font-bold tracking-tight text-white">
                        Documents
                    </h1>

                    <p className="mt-2 text-slate-400">
                        Upload and manage documents for your AI knowledge base.
                    </p>

                </div>

                {!loading && documents.length > 0 && (

                    <div className="flex items-center gap-4 rounded-full border border-slate-800 bg-slate-900 px-4 py-2 text-xs font-medium text-slate-400">

                        <span className="flex items-center gap-1.5">
                            <span className="h-1.5 w-1.5 rounded-full bg-rose-400" />
                            {typeCounts.pdf} PDF
                        </span>

                        <span className="flex items-center gap-1.5">
                            <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
                            {typeCounts.docx} DOCX
                        </span>

                        <span className="flex items-center gap-1.5">
                            <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
                            {typeCounts.txt} TXT
                        </span>

                    </div>

                )}

            </div>


            {/* Messages */}
            {error && (
                <div className="mb-6 flex items-start gap-3 rounded-lg border border-red-500/20 bg-red-500/10 p-4 text-red-400">
                    <AlertCircle size={18} className="mt-0.5 shrink-0" />
                    {error}
                </div>
            )}

            {success && (
                <div className="mb-6 flex items-start gap-3 rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-4 text-emerald-400">
                    <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
                    {success}
                </div>
            )}


            {/* Upload Section */}
            <div className="mb-8 rounded-xl border border-slate-800 bg-slate-900 p-6">

                <div className="mb-5 flex items-center gap-3">

                    <Upload
                        size={22}
                        className="text-cyan-400"
                    />

                    <h2 className="text-xl font-semibold text-white">
                        Upload Document
                    </h2>

                </div>


                <label
                    onDragOver={(event) => {
                        event.preventDefault()
                        setDragActive(true)
                    }}
                    onDragLeave={() => setDragActive(false)}
                    onDrop={handleDrop}
                    className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed px-6 py-10 text-center transition ${
                        dragActive
                            ? "border-cyan-400 bg-cyan-500/5"
                            : "border-slate-700 bg-slate-800/40 hover:border-slate-600"
                    }`}
                >

                    <CloudUpload
                        size={28}
                        className={dragActive ? "text-cyan-400" : "text-slate-500"}
                    />

                    <p className="text-sm text-slate-300">
                        <span className="font-medium text-cyan-400">
                            Click to browse
                        </span>
                        {" "}or drag a file here
                    </p>

                    <p className="text-xs text-slate-500">
                        PDF, DOCX or TXT
                    </p>

                    <input
                        ref={fileInputRef}
                        type="file"
                        accept=".pdf,.docx,.txt"
                        onChange={handleFileChange}
                        className="hidden"
                    />

                </label>


                {selectedFile && (

                    <div className="mt-4 flex flex-col gap-3 rounded-lg border border-slate-800 bg-slate-800/50 p-4 sm:flex-row sm:items-center sm:justify-between">

                        <div className="flex items-center gap-3">

                            {(() => {
                                const style = getTypeStyle(
                                    selectedFile.name.split(".").pop()
                                )
                                const Icon = style.icon
                                return (
                                    <span className={`rounded-md ${style.bg} p-2 ${style.text}`}>
                                        <Icon size={18} />
                                    </span>
                                )
                            })()}

                            <span className="truncate text-sm text-slate-300">
                                {selectedFile.name}
                            </span>

                        </div>

                        <button
                            onClick={handleUpload}
                            disabled={uploading}
                            className="flex items-center justify-center gap-2 rounded-lg bg-cyan-500 px-5 py-2.5 text-sm font-medium text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-50"
                        >

                            {uploading ? (
                                <>
                                    <Loader2 size={16} className="animate-spin" />
                                    Uploading...
                                </>
                            ) : (
                                <>
                                    <Upload size={16} />
                                    Upload
                                </>
                            )}

                        </button>

                    </div>

                )}

            </div>


            {/* Documents List */}
            <div className="rounded-xl border border-slate-800 bg-slate-900">

                <div className="border-b border-slate-800 p-6">

                    <h2 className="text-xl font-semibold text-white">
                        Your Documents
                    </h2>

                </div>


                {loading ? (

                    <div className="divide-y divide-slate-800">

                        {[...Array(3)].map((_, i) => (

                            <div key={i} className="flex animate-pulse items-center gap-4 p-5">
                                <div className="h-11 w-11 rounded-lg bg-slate-800" />
                                <div className="flex-1">
                                    <div className="h-4 w-1/3 rounded bg-slate-800" />
                                    <div className="mt-2 h-3 w-1/4 rounded bg-slate-800/70" />
                                </div>
                            </div>

                        ))}

                    </div>

                ) : documents.length === 0 ? (

                    <div className="flex flex-col items-center gap-3 p-10 text-center">

                        <div className="rounded-full bg-slate-800 p-3 text-slate-500">
                            <FileText size={22} />
                        </div>

                        <p className="text-slate-400">
                            No documents uploaded yet.
                        </p>

                        <p className="text-sm text-slate-600">
                            Upload a PDF, DOCX or TXT file to start building your knowledge base.
                        </p>

                    </div>

                ) : (

                    <div className="divide-y divide-slate-800">

                        {documents.map(
                            (document) => {

                                const style = getTypeStyle(document.file_type)
                                const Icon = style.icon

                                return (

                                    <div
                                        key={document.id}
                                        className="flex items-center justify-between p-5 transition hover:bg-slate-800/40"
                                    >

                                        <div className="flex min-w-0 items-center gap-4">

                                            <div className={`rounded-lg ${style.bg} p-3 ${style.text}`}>
                                                <Icon size={22} />
                                            </div>

                                            <div className="min-w-0">

                                                <p className="truncate font-medium text-white">
                                                    {document.filename}
                                                </p>

                                                <p className="mt-1 text-sm text-slate-500">
                                                    {document.file_type}
                                                    {" • "}
                                                    {new Date(
                                                        document.created_at
                                                    ).toLocaleString()}
                                                </p>

                                            </div>

                                        </div>


                                        <button
                                            onClick={() =>
                                                handleDelete(
                                                    document.id
                                                )
                                            }
                                            disabled={
                                                deletingId ===
                                                document.id
                                            }
                                            className="shrink-0 rounded-lg p-2 text-slate-400 transition hover:bg-red-500/10 hover:text-red-400 disabled:opacity-50"
                                            title="Delete document"
                                        >

                                            {deletingId ===
                                                document.id ? (

                                                <Loader2
                                                    size={20}
                                                    className="animate-spin"
                                                />

                                            ) : (

                                                <Trash2
                                                    size={20}
                                                />

                                            )}

                                        </button>

                                    </div>

                                )
                            }
                        )}

                    </div>

                )}

            </div>

        </div>
    )
}


export default Documents