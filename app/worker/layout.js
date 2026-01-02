"use client";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Award, LogOut, User, Shield } from "lucide-react";

export default function WorkerLayout({ children }) {
    const { user, userData, loading, logout } = useAuth();
    const router = useRouter();
    const [isLoaded, setIsLoaded] = useState(false);

    useEffect(() => {
        if (!loading) {
            if (!user || (userData && userData.role !== 'worker')) {
                router.push("/");
            } else {
                setTimeout(() => setIsLoaded(true), 100);
            }
        }
    }, [user, userData, loading, router]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-50">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-600 font-medium">Loading Dashboard...</p>
                </div>
            </div>
        );
    }

    if (!user || (userData && userData.role !== 'worker')) return null;

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-50 flex flex-col">
            <header className={`bg-white shadow-lg border-b border-gray-100 transition-all duration-700 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'}`}>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-20">
                        <Link href="/worker" className="flex items-center gap-3 group">
                            <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                                <Award className="h-6 w-6 text-white" />
                            </div>
                            <div>
                                <h1 className="text-xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                                    Performance Portal
                                </h1>
                                <p className="text-xs text-gray-600 font-medium">Employee Dashboard</p>
                            </div>
                        </Link>
                        
                        <div className="flex items-center gap-4">
                            <div className="hidden sm:flex items-center gap-3 px-4 py-2 bg-gradient-to-br from-gray-50 to-slate-50 rounded-xl border border-gray-200">
                                <User className="h-4 w-4 text-gray-600" />
                                <span className="text-sm text-gray-700 font-medium">{userData.email}</span>
                            </div>
                            <button
                                onClick={logout}
                                className="group flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-xl border-2 border-transparent hover:border-red-200 transition-all duration-300"
                            >
                                <LogOut className="h-4 w-4 group-hover:scale-110 transition-transform duration-200" />
                                <span className="font-semibold">Logout</span>
                            </button>
                        </div>
                    </div>
                </div>
            </header>
            
            <main className={`flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full transition-all duration-700 delay-200 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
                {children}
            </main>
        </div>
    );
}