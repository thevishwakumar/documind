import { useState } from "react"
import { useNavigate, Link } from "react-router-dom"
import {
    Mail,
    Lock,
    User,
    ArrowRight,
    Loader2,
    CheckCircle2,
    Building2,
    MapPin,
    Key,
    AlertCircle
} from "lucide-react"

import api from "../api/axios"

function JoinYourCompany() {
    const navigate = useNavigate()

    const [step, setStep] = useState(1) // 1: Invite Code, 2: Registration
    
    // Step 1: Invite Code
    const [inviteCode, setInviteCode] = useState("")
    const [verifyingCode, setVerifyingCode] = useState(false)
    const [inviteError, setInviteError] = useState("")
    const [companyDetails, setCompanyDetails] = useState(null)

    // Step 2: Registration
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        confirmPassword: ""
    })
    const [registering, setRegistering] = useState(false)
    const [registerError, setRegisterError] = useState("")
    const [success, setSuccess] = useState(false)

    const handleVerifyCode = async (e) => {
        e.preventDefault()
        if (!inviteCode.trim()) return

        setVerifyingCode(true)
        setInviteError("")

        try {
            const response = await api.get(`/invites/${inviteCode}`)
            
            if (response.data.success && response.data.data.role === "EMPLOYEE") {
                setCompanyDetails(response.data.data)
                setStep(2)
            } else {
                setInviteError("Invalid invite code for employee registration.")
            }
        } catch (error) {
            setInviteError(
                error.response?.data?.detail || 
                error.response?.data?.message || 
                "Invalid or expired invite code."
            )
        } finally {
            setVerifyingCode(false)
        }
    }

    const handleChange = (e) => {
        const { name, value } = e.target
        setFormData((prev) => ({
            ...prev,
            [name]: value
        }))
        setRegisterError("")
    }

    const handleRegister = async (e) => {
        e.preventDefault()

        if (formData.password !== formData.confirmPassword) {
            setRegisterError("Passwords do not match.")
            return
        }

        if (formData.password.length < 8) {
            setRegisterError("Password must be at least 8 characters long.")
            return
        }

        setRegistering(true)
        setRegisterError("")

        try {
            const response = await api.post("/auth/register", {
                name: formData.name,
                email: formData.email,
                password: formData.password,
                invite_code: inviteCode
            })

            if (response.data.success) {
                setSuccess(true)
                setTimeout(() => {
                    navigate("/login")
                }, 2000)
            }
        } catch (error) {
            setRegisterError(
                error.response?.data?.message ||
                "Registration failed. Please try again."
            )
        } finally {
            setRegistering(false)
        }
    }

    if (success) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4 font-sans relative overflow-hidden">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-emerald-500/10 blur-[120px] rounded-full pointer-events-none" />
                <div className="w-full max-w-md text-center relative z-10">
                    <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
                        <CheckCircle2 size={32} />
                    </div>
                    <h2 className="mb-2 text-2xl font-bold text-white">
                        Account created successfully!
                    </h2>
                    <p className="text-slate-400">
                        Redirecting to login...
                    </p>
                </div>
            </div>
        )
    }

    return (
        <div className="flex min-h-screen bg-slate-950 font-sans relative overflow-hidden">
            {/* Background elements */}
            <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-cyan-500/5 blur-[120px] rounded-full pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-blue-500/5 blur-[100px] rounded-full pointer-events-none" />

            <div className="w-full max-w-md m-auto px-4 relative z-10 py-12">
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold tracking-tight text-white mb-2">
                        Join Your Company
                    </h1>
                    <p className="text-slate-400">
                        {step === 1 ? "Enter your invite code to get started." : "Complete your profile to join."}
                    </p>
                </div>

                {step === 1 ? (
                    <div className="rounded-2xl border border-slate-800 bg-slate-900/50 backdrop-blur-xl p-8 shadow-2xl">
                        <form onSubmit={handleVerifyCode} className="space-y-6">
                            {inviteError && (
                                <div className="flex items-start gap-3 rounded-lg border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
                                    <AlertCircle size={18} className="shrink-0 mt-0.5" />
                                    <p>{inviteError}</p>
                                </div>
                            )}

                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-300">
                                    Employee Invite Code
                                </label>
                                <div className="relative">
                                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                                        <Key size={18} />
                                    </div>
                                    <input
                                        type="text"
                                        required
                                        value={inviteCode}
                                        onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                                        className="block w-full rounded-lg border border-slate-700 bg-slate-950 p-3 pl-10 text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500 uppercase font-mono tracking-wider"
                                        placeholder="EMP-XXXX-XXXX-XXXX"
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={verifyingCode || !inviteCode.trim()}
                                className="group flex w-full items-center justify-center gap-2 rounded-lg bg-cyan-500 px-4 py-3 font-medium text-slate-950 transition hover:bg-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:ring-offset-2 focus:ring-offset-slate-900 disabled:opacity-50"
                            >
                                {verifyingCode ? (
                                    <Loader2 size={18} className="animate-spin" />
                                ) : (
                                    <>
                                        Continue
                                        <ArrowRight size={18} className="transition group-hover:translate-x-1" />
                                    </>
                                )}
                            </button>
                        </form>
                    </div>
                ) : (
                    <div className="rounded-2xl border border-slate-800 bg-slate-900/50 backdrop-blur-xl p-8 shadow-2xl">
                        
                        {/* Company Info Banner */}
                        <div className="mb-6 rounded-xl bg-slate-800/50 p-5 border border-slate-700">
                            <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-3">You are joining</h3>
                            
                            <div className="flex items-center gap-3 mb-2">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-cyan-500/20 text-cyan-400">
                                    <Building2 size={20} />
                                </div>
                                <div>
                                    <p className="font-semibold text-white text-lg">{companyDetails?.company_name}</p>
                                    <div className="flex items-center gap-1 text-sm text-slate-400">
                                        <MapPin size={14} />
                                        <span>{companyDetails?.company_location}</span>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-slate-950 border border-slate-700 px-3 py-1 text-xs font-medium text-slate-300">
                                <span className="relative flex h-2 w-2">
                                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                                    <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                                </span>
                                Role: Employee
                            </div>
                        </div>

                        <form onSubmit={handleRegister} className="space-y-4">
                            {registerError && (
                                <div className="flex items-start gap-3 rounded-lg border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
                                    <AlertCircle size={18} className="shrink-0 mt-0.5" />
                                    <p>{registerError}</p>
                                </div>
                            )}

                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-300">
                                    Full Name
                                </label>
                                <div className="relative">
                                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                                        <User size={18} />
                                    </div>
                                    <input
                                        type="text"
                                        name="name"
                                        required
                                        value={formData.name}
                                        onChange={handleChange}
                                        className="block w-full rounded-lg border border-slate-700 bg-slate-950 p-3 pl-10 text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                                        placeholder="John Doe"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-300">
                                    Email Address
                                </label>
                                <div className="relative">
                                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                                        <Mail size={18} />
                                    </div>
                                    <input
                                        type="email"
                                        name="email"
                                        required
                                        value={formData.email}
                                        onChange={handleChange}
                                        className="block w-full rounded-lg border border-slate-700 bg-slate-950 p-3 pl-10 text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                                        placeholder="john@example.com"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-300">
                                    Password
                                </label>
                                <div className="relative">
                                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                                        <Lock size={18} />
                                    </div>
                                    <input
                                        type="password"
                                        name="password"
                                        required
                                        value={formData.password}
                                        onChange={handleChange}
                                        className="block w-full rounded-lg border border-slate-700 bg-slate-950 p-3 pl-10 text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                                        placeholder="••••••••"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-300">
                                    Confirm Password
                                </label>
                                <div className="relative">
                                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                                        <Lock size={18} />
                                    </div>
                                    <input
                                        type="password"
                                        name="confirmPassword"
                                        required
                                        value={formData.confirmPassword}
                                        onChange={handleChange}
                                        className="block w-full rounded-lg border border-slate-700 bg-slate-950 p-3 pl-10 text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                                        placeholder="••••••••"
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={registering}
                                className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-cyan-500 px-4 py-3 font-medium text-slate-950 transition hover:bg-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:ring-offset-2 focus:ring-offset-slate-900 disabled:opacity-50"
                            >
                                {registering ? (
                                    <Loader2 size={18} className="animate-spin" />
                                ) : (
                                    "Create Account"
                                )}
                            </button>
                            
                            <button
                                type="button"
                                onClick={() => setStep(1)}
                                className="w-full mt-4 text-sm text-slate-400 hover:text-white transition"
                            >
                                Use a different invite code
                            </button>
                        </form>
                    </div>
                )}
                
                <p className="mt-8 text-center text-sm text-slate-500">
                    Already have an account?{" "}
                    <Link to="/login" className="text-cyan-400 hover:text-cyan-300 hover:underline">
                        Log in
                    </Link>
                </p>
            </div>
        </div>
    )
}

export default JoinYourCompany
