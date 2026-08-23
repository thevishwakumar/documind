import { useMemo, useState } from "react"
import {
    useNavigate,
    useSearchParams
} from "react-router-dom"

import {
    KeyRound,
    Lock,
    Eye,
    EyeOff,
    Check,
    X,
    Loader2,
    AlertCircle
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


function ResetPassword() {

    const navigate = useNavigate()

    const [searchParams] =
        useSearchParams()

    const token =
        searchParams.get("token")

    const [newPassword, setNewPassword] =
        useState("")

    const [
        confirmPassword,
        setConfirmPassword
    ] = useState("")

    const [showPassword, setShowPassword] = useState(false)

    const [error, setError] =
        useState("")

    const [loading, setLoading] =
        useState(false)

    const strength = useMemo(
        () => getPasswordStrength(newPassword),
        [newPassword]
    )

    const passwordsMatch =
        confirmPassword.length > 0 && newPassword === confirmPassword

    const passwordsMismatch =
        confirmPassword.length > 0 && newPassword !== confirmPassword


    const handleSubmit = async (event) => {

        event.preventDefault()

        setError("")

        if (!token) {

            setError(
                "Password reset token is missing."
            )

            return
        }


        if (
            newPassword !==
            confirmPassword
        ) {

            setError(
                "Passwords do not match."
            )

            return
        }


        if (
            newPassword.length < 8
        ) {

            setError(
                "Password must contain at least 8 characters."
            )

            return
        }


        setLoading(true)

        try {

            await api.post(
                "/auth/reset-password",
                {
                    token: token,
                    new_password: newPassword
                }
            )

            navigate(
                "/login",
                {
                    state: {
                        passwordReset: true
                    }
                }
            )

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Unable to reset password."
            )

        } finally {

            setLoading(false)
        }
    }


    return (
        <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4">

            <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-8 shadow-xl">

                <div className="mb-8 text-center">

                    <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-400">
                        <KeyRound size={28} />
                    </div>

                    <h1 className="text-2xl font-bold tracking-tight text-white">
                        Reset Password
                    </h1>

                    <p className="mt-2 text-slate-400">
                        Create a new password for your account.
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
                            New Password
                        </label>

                        <div className="relative">

                            <Lock
                                size={18}
                                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
                            />

                            <input
                                type={showPassword ? "text" : "password"}
                                value={newPassword}
                                onChange={(event) =>
                                    setNewPassword(
                                        event.target.value
                                    )
                                }
                                required
                                minLength={8}
                                maxLength={72}
                                placeholder="Enter new password"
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

                        {newPassword && (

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

                        <label className="mb-2 block text-sm text-slate-300">
                            Confirm Password
                        </label>

                        <div className="relative">

                            <Lock
                                size={18}
                                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
                            />

                            <input
                                type={showPassword ? "text" : "password"}
                                value={confirmPassword}
                                onChange={(event) =>
                                    setConfirmPassword(
                                        event.target.value
                                    )
                                }
                                required
                                minLength={8}
                                maxLength={72}
                                placeholder="Confirm new password"
                                className={`w-full rounded-lg border bg-slate-800 py-3 pl-11 pr-11 text-white outline-none placeholder:text-slate-500 ${
                                    passwordsMismatch
                                        ? "border-rose-500/50 focus:border-rose-500"
                                        : "border-slate-700 focus:border-emerald-500"
                                }`}
                            />

                            {passwordsMatch && (
                                <Check
                                    size={18}
                                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-emerald-400"
                                />
                            )}

                            {passwordsMismatch && (
                                <X
                                    size={18}
                                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-rose-400"
                                />
                            )}

                        </div>

                        {passwordsMismatch && (
                            <p className="mt-1.5 text-xs text-rose-400">
                                Passwords do not match
                            </p>
                        )}

                    </div>


                    <button
                        type="submit"
                        disabled={loading}
                        className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-500 py-3 font-medium text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
                    >

                        {loading ? (
                            <>
                                <Loader2
                                    size={18}
                                    className="animate-spin"
                                />

                                Resetting...
                            </>
                        ) : (
                            "Reset Password"
                        )}

                    </button>

                </form>

            </div>

        </div>
    )
}


export default ResetPassword