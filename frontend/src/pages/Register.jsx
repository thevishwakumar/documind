import { useMemo, useState } from "react"
import { useNavigate } from "react-router-dom"
import {
    Bot,
    User,
    Mail,
    Lock,
    Eye,
    EyeOff,
    Loader2,
    AlertCircle,
    Key
} from "lucide-react"

import api from "../api/axios"


function getPasswordStrength(password) {

    if (!password) {
        return { score: 0, label: "" }
    }

    let score = 0

    if (password.length >= 8) score += 1
    if (password.length >= 12) score += 1
    if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1
    if (/[0-9]/.test(password)) score += 1
    if (/[^A-Za-z0-9]/.test(password)) score += 1

    if (score <= 1) return { score: 1, label: "Weak", color: "bg-rose-400", text: "text-rose-400" }
    if (score <= 3) return { score: 2, label: "Okay", color: "bg-amber-400", text: "text-amber-400" }
    return { score: 3, label: "Strong", color: "bg-emerald-400", text: "text-emerald-400" }
}


function Register() {

    const navigate = useNavigate()

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        invite_code: ""
    })

    const [showPassword, setShowPassword] = useState(false)
    const [error, setError] = useState("")
    const [loading, setLoading] = useState(false)

    const strength = useMemo(
        () => getPasswordStrength(formData.password),
        [formData.password]
    )


    const handleChange = (event) => {

        const { name, value } = event.target

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }))
    }


    const handleSubmit = async (event) => {

        event.preventDefault()

        setError("")
        setLoading(true)

        try {

            await api.post(
                "/auth/register",
                formData
            )

            navigate("/login")

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Registration failed. Please try again."
            )

        } finally {

            setLoading(false)
        }
    }


    return (
        <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4">

            <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-8 shadow-xl">

                <div className="mb-8 flex flex-col items-center text-center">

                    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-400">
                        <Bot size={28} />
                    </div>

                    <h1 className="text-2xl font-bold tracking-tight text-white">
                        Create Account
                    </h1>

                    <p className="mt-2 text-slate-400">
                        Join DocuMind AI
                    </p>

                </div>


                {error && (
                    <div className="mb-5 flex items-start gap-3 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
                        <AlertCircle size={16} className="mt-0.5 shrink-0" />
                        {error}
                    </div>
                )}


                <form
                    onSubmit={handleSubmit}
                    className="space-y-5"
                >

                    <div>

                        <label className="mb-2 block text-sm text-slate-300">
                            Name
                        </label>

                        <div className="relative">

                            <User
                                size={18}
                                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
                            />

                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                required
                                placeholder="Enter your name"
                                className="w-full rounded-lg border border-slate-700 bg-slate-800 py-3 pl-11 pr-4 text-white outline-none placeholder:text-slate-500 focus:border-emerald-500"
                            />

                        </div>

                    </div>


                    <div>

                        <label className="mb-2 block text-sm text-slate-300">
                            Email
                        </label>

                        <div className="relative">

                            <Mail
                                size={18}
                                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
                            />

                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                required
                                placeholder="you@example.com"
                                className="w-full rounded-lg border border-slate-700 bg-slate-800 py-3 pl-11 pr-4 text-white outline-none placeholder:text-slate-500 focus:border-emerald-500"
                            />

                        </div>

                    </div>


                    <div>

                        <label className="mb-2 block text-sm text-slate-300">
                            Password
                        </label>

                        <div className="relative">

                            <Lock
                                size={18}
                                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
                            />

                            <input
                                type={showPassword ? "text" : "password"}
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                required
                                placeholder="Create a password"
                                className="w-full rounded-lg border border-slate-700 bg-slate-800 py-3 pl-11 pr-11 text-white outline-none placeholder:text-slate-500 focus:border-emerald-500"
                            />

                            <button
                                type="button"
                                onClick={() => setShowPassword((previous) => !previous)}
                                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                                tabIndex={-1}
                                aria-label={showPassword ? "Hide password" : "Show password"}
                            >
                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>

                        </div>

                        {formData.password && (

                            <div className="mt-2">

                                <div className="flex gap-1.5">

                                    {[1, 2, 3].map((segment) => (

                                        <span
                                            key={segment}
                                            className={`h-1 flex-1 rounded-full ${
                                                segment <= strength.score
                                                    ? strength.color
                                                    : "bg-slate-800"
                                            }`}
                                        />

                                    ))}

                                </div>

                                <p className={`mt-1.5 text-xs ${strength.text}`}>
                                    {strength.label} password
                                </p>

                            </div>

                        )}

                    </div>

                    <div>
                        <label className="mb-2 block text-sm text-slate-300 flex items-center justify-between">
                            Invite Code <span className="text-xs text-slate-500">(Optional)</span>
                        </label>
                        <div className="relative">
                            <Key
                                size={18}
                                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
                            />
                            <input
                                type="text"
                                name="invite_code"
                                value={formData.invite_code}
                                onChange={handleChange}
                                placeholder="Enter company invite code"
                                className="w-full rounded-lg border border-slate-700 bg-slate-800 py-3 pl-11 pr-4 text-white outline-none placeholder:text-slate-500 focus:border-emerald-500"
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-500 py-3 font-medium text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
                    >

                        {loading ? (
                            <>
                                <Loader2 size={18} className="animate-spin" />
                                Creating account...
                            </>
                        ) : (
                            "Create Account"
                        )}

                    </button>

                </form>


                <p className="mt-6 text-center text-sm text-slate-400">
                    Already have an account?{" "}

                    <button
                        type="button"
                        onClick={() => navigate("/login")}
                        className="text-emerald-400 hover:text-emerald-300"
                    >
                        Sign In
                    </button>
                </p>

            </div>

        </div>
    )
}


export default Register