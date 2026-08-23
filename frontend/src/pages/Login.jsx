import { useState } from "react"
import { useNavigate } from "react-router-dom"
import {
    Bot,
    Mail,
    Lock,
    Eye,
    EyeOff,
    Loader2,
    AlertCircle
} from "lucide-react"

import api from "../api/axios"
import { useAuth } from "../context/AuthContext"


function Login() {

    const navigate = useNavigate()
    const { login } = useAuth()

    const [formData, setFormData] = useState({
        email: "",
        password: ""
    })

    const [showPassword, setShowPassword] = useState(false)
    const [error, setError] = useState("")
    const [loading, setLoading] = useState(false)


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

            const response = await api.post(
                "/auth/login",
                formData
            )

            const accessToken = response.data.data.access_token

            const user = await login(accessToken)

            if (user?.role === "SUPER_ADMIN") {
                navigate("/admin/dashboard")
            } else {
                navigate("/dashboard")
            }

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Login failed. Please try again."
            )

        } finally {

            setLoading(false)
        }
    }


    return (
        <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4">

            <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-8 shadow-xl">

                <div className="mb-8 flex flex-col items-center text-center">

                    <div className="relative mb-4">

                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-400">
                            <Bot size={28} />
                        </div>

                        <span className="absolute -right-1 -top-1 flex h-3.5 w-3.5">
                            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                            <span className="relative inline-flex h-3.5 w-3.5 rounded-full border-2 border-slate-900 bg-emerald-400" />
                        </span>

                    </div>

                    <h1 className="text-2xl font-bold tracking-tight text-white">
                        DocuMind AI
                    </h1>

                    <p className="mt-2 text-slate-400">
                        Sign in to your account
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
                                placeholder="Enter your password"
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

                    </div>

                    <div className="flex justify-end">

                        <button
                            type="button"
                            onClick={() =>
                                navigate("/forgot-password")
                            }
                            className="text-sm text-emerald-400 hover:text-emerald-300"
                        >
                            Forgot Password?
                        </button>

                    </div>


                    <button
                        type="submit"
                        disabled={loading}
                        className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-500 py-3 font-medium text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
                    >

                        {loading ? (
                            <>
                                <Loader2 size={18} className="animate-spin" />
                                Signing in...
                            </>
                        ) : (
                            "Sign In"
                        )}

                    </button>

                </form>


                <p className="mt-6 text-center text-sm text-slate-400">
                    Don't have an account?{" "}

                    <button
                        type="button"
                        onClick={() => navigate("/register")}
                        className="text-emerald-400 hover:text-emerald-300"
                    >
                        Register
                    </button>
                </p>

            </div>

        </div>
    )
}


export default Login