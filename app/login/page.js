"use client";
import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { ref, get } from "firebase/database";
import { db } from "@/lib/firebase";

export default function LoginPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const { login, user, userData } = useAuth();
    const router = useRouter();
    const [isLoggingIn, setIsLoggingIn] = useState(false);

    useEffect(() => {
        if (user && userData) {
            if (userData.role === "admin") router.push("/admin");
            else if (userData.role === "worker") router.push("/worker");
        }
    }, [user, userData, router]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setIsLoggingIn(true);
        try {
            const userCredential = await login(email, password);
            const uid = userCredential.user.uid;
            const snapshot = await get(ref(db, `users/${uid}`));
            const data = snapshot.val();

            if (data && data.role) {
                document.cookie = `auth=true; path=/; max-age=${60 * 60 * 24 * 7}`;
                document.cookie = `role=${data.role}; path=/; max-age=${60 * 60 * 24 * 7}`;

                if (data.role === "admin") router.push("/admin");
                else if (data.role === "worker") router.push("/worker");
                else setError("Unknown role");
            } else {
                setError("User role not found.");
            }
        } catch (err) {
            setError("Failed to login. Check your credentials.");
            console.error(err);
        } finally {
            setIsLoggingIn(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-green-200 via-green-100 to-yellow-100 flex items-center justify-center p-4">
            <div className="w-full max-w-6xl bg-gray-800 rounded-3xl shadow-2xl overflow-hidden flex">
                {/* Left Side - Illustration */}
                <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-green-300 to-green-200 p-12 items-center justify-center relative">
                    {/* Clock */}
                    <div className="absolute top-8 left-12 w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-lg">
                        <svg className="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <circle cx="12" cy="12" r="10" strokeWidth="2"/>
                            <path strokeLinecap="round" d="M12 6v6l4 2" strokeWidth="2"/>
                        </svg>
                    </div>

                    {/* Plant pot left */}
                    <div className="absolute left-8 bottom-32 w-16 h-20 bg-white rounded-lg shadow-lg">
                        <div className="absolute -top-8 left-1/2 transform -translate-x-1/2">
                            <div className="w-3 h-16 bg-green-600 rounded-full"></div>
                            <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-8 h-12 bg-green-700 rounded-full"></div>
                        </div>
                    </div>

                    {/* Main illustration area */}
                    <div className="relative z-10">
                        {/* Desk */}
                        <div className="relative">
                            {/* Table top */}
                            <div className="w-80 h-3 bg-gray-700 rounded-lg shadow-xl mb-2"></div>
                            <div className="w-80 h-2 bg-gray-600 rounded-lg"></div>
                            
                            {/* Table legs */}
                            <div className="flex justify-between px-8">
                                <div className="w-2 h-32 bg-gray-300 rounded-b-lg"></div>
                                <div className="w-2 h-32 bg-gray-400 rounded-b-lg"></div>
                                <div className="w-2 h-32 bg-gray-300 rounded-b-lg"></div>
                                <div className="w-2 h-32 bg-gray-400 rounded-b-lg"></div>
                            </div>

                            {/* Person at desk */}
                            <div className="absolute -top-48 left-1/2 transform -translate-x-1/2">
                                {/* Head */}
                                <div className="w-16 h-20 bg-amber-100 rounded-full mx-auto relative">
                                    {/* Hair */}
                                    <div className="absolute -top-2 left-0 right-0 h-12 bg-gray-800 rounded-t-full"></div>
                                    {/* Eyes */}
                                    <div className="absolute top-8 left-3 w-2 h-2 bg-gray-800 rounded-full"></div>
                                    <div className="absolute top-8 right-3 w-2 h-2 bg-gray-800 rounded-full"></div>
                                    {/* Beard */}
                                    <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-10 h-8 bg-gray-800 rounded-b-full"></div>
                                </div>
                                
                                {/* Body */}
                                <div className="w-24 h-32 bg-green-500 rounded-lg mt-2 mx-auto relative">
                                    {/* Arms */}
                                    <div className="absolute top-4 -left-8 w-8 h-20 bg-green-500 rounded-full transform rotate-45"></div>
                                    <div className="absolute top-4 -right-8 w-8 h-20 bg-green-500 rounded-full transform -rotate-45"></div>
                                </div>

                                {/* Laptop on desk */}
                                <div className="absolute -bottom-16 left-1/2 transform -translate-x-1/2">
                                    <div className="w-24 h-16 bg-gray-400 rounded-t-lg border-4 border-gray-300"></div>
                                    <div className="w-28 h-1 bg-gray-500 rounded-b-lg"></div>
                                </div>
                            </div>
                        </div>

                        {/* Plant pot right */}
                        <div className="absolute -right-20 bottom-0 w-20 h-24 bg-gray-200 rounded-lg shadow-lg">
                            <div className="absolute -top-12 left-1/2 transform -translate-x-1/2">
                                <div className="w-4 h-24 bg-green-700 rounded-t-full"></div>
                                <div className="absolute top-4 -left-3 w-4 h-20 bg-green-600 rounded-t-full transform -rotate-30"></div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Side - Login Form */}
                <div className="w-full lg:w-1/2 bg-white p-8 lg:p-12 flex flex-col justify-center">
                    {/* Logo */}
                    <div className="mb-8">
                        <div className="flex items-center gap-2 mb-8">
                            <div className="w-6 h-6 bg-green-500 rounded"></div>
                            <span className="text-xl font-bold text-gray-800">YourBrand</span>
                        </div>
                        <h2 className="text-4xl font-bold text-gray-800 mb-2">Welcome back</h2>
                        <p className="text-gray-500">Sign in to your account</p>
                    </div>

                    {error && (
                        <div className="mb-4 p-4 bg-red-50 border-l-4 border-red-500 rounded">
                            <p className="text-red-700 text-sm">{error}</p>
                        </div>
                    )}

                    <div className="space-y-5">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Email address
                            </label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleSubmit(e)}
                                placeholder="name@company.com"
                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all text-gray-800"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Password
                            </label>
                            <div className="relative">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleSubmit(e)}
                                    placeholder="Enter your password"
                                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all text-gray-800"
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                >
                                    {showPassword ? (
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                                        </svg>
                                    ) : (
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                        </svg>
                                    )}
                                </button>
                            </div>
                        </div>

                        <button
                            onClick={handleSubmit}
                            disabled={isLoggingIn}
                            className="w-full py-3 px-4 bg-green-500 hover:bg-green-600 text-white font-semibold rounded-lg shadow-lg transform hover:scale-[1.02] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                        >
                            {isLoggingIn ? (
                                <span className="flex items-center justify-center">
                                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Signing in...
                                </span>
                            ) : "Sign in"}
                        </button>

                        <div className="relative my-6">
                            <div className="absolute inset-0 flex items-center">
                                <div className="w-full border-t border-gray-200"></div>
                            </div>
                            <div className="relative flex justify-center text-sm">
                                <span className="px-4 bg-white text-gray-500">or sign in with</span>
                            </div>
                        </div>

                        <div className="flex gap-3 justify-center">
                            <button className="w-12 h-12 flex items-center justify-center border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                                <svg className="w-5 h-5" viewBox="0 0 24 24">
                                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                                </svg>
                            </button>
                            <button className="w-12 h-12 flex items-center justify-center border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="#1877F2">
                                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                                </svg>
                            </button>
                            <button className="w-12 h-12 flex items-center justify-center border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                                    <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                                </svg>
                            </button>
                        </div>

                        <p className="text-center text-sm text-gray-500 mt-6">
                            By signing in you agree to our{" "}
                            <a href="#" className="text-green-500 hover:underline">Terms of Service</a>
                            {" "}and{" "}
                            <a href="#" className="text-green-500 hover:underline">Privacy Policy</a>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}