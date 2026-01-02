"use client";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
    LayoutDashboard, 
    Users, 
    Settings, 
    PlusCircle, 
    LogOut, 
    Menu, 
    X,
    ChevronRight,
    Shield
} from "lucide-react";

export default function AdminLayout({ children }) {
    const { user, userData, loading, logout } = useAuth();
    const router = useRouter();
    const pathname = usePathname();
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [isLoaded, setIsLoaded] = useState(false);

    useEffect(() => {
        if (!loading) {
            if (!user || (userData && userData.role !== 'admin')) {
                router.push("/");
            } else {
                setTimeout(() => setIsLoaded(true), 100);
            }
        }
    }, [user, userData, loading, router]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 via-slate-50 to-blue-50">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-600 font-medium">Loading Administration Panel...</p>
                </div>
            </div>
        );
    }
    
    if (!user || (userData && userData.role !== 'admin')) return null;

    const navItems = [
        { 
            name: "Dashboard", 
            href: "/admin", 
            icon: LayoutDashboard,
            description: "Overview & Statistics"
        },
        { 
            name: "Manage Workers", 
            href: "/admin/workers", 
            icon: Users,
            description: "Employee Management"
        },
        { 
            name: "Marks Sections", 
            href: "/admin/marks-sections", 
            icon: Settings,
            description: "Configure Categories"
        },
        { 
            name: "Add Marks", 
            href: "/admin/add-marks", 
            icon: PlusCircle,
            description: "Record Performance"
        },
    ];

    const handleLogout = async () => {
        await logout();
        router.push("/");
    };

    return (
        <div className="flex min-h-screen bg-gradient-to-br from-gray-50 via-slate-50 to-blue-50">
            {/* Desktop Sidebar */}
            <aside className={`w-72 bg-white shadow-2xl flex-shrink-0 hidden md:flex flex-col border-r border-gray-100 transition-all duration-500 ${isLoaded ? 'translate-x-0 opacity-100' : '-translate-x-full opacity-0'}`}>
                {/* Sidebar Header */}
                <div className="p-6 border-b border-gray-100 bg-gradient-to-r from-blue-600 to-indigo-700">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-lg">
                            <Shield className="h-7 w-7 text-blue-600" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-white">Admin Panel</h2>
                            <p className="text-xs text-blue-100 font-medium mt-0.5">Management Suite</p>
                        </div>
                    </div>
                </div>

                {/* User Info */}
                <div className="p-6 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-slate-50">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white font-bold shadow-md">
                            {userData?.displayName?.charAt(0) || 'A'}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-bold text-gray-900 truncate">
                                {userData?.displayName || 'Administrator'}
                            </p>
                            <p className="text-xs text-gray-600 font-medium">System Administrator</p>
                        </div>
                    </div>
                </div>

                {/* Navigation */}
                <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
                    {navItems.map((item, index) => {
                        const Icon = item.icon;
                        const isActive = pathname === item.href;
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`group relative block rounded-xl transition-all duration-300 ${
                                    isActive
                                        ? "bg-gradient-to-r from-blue-500 to-indigo-600 shadow-lg shadow-blue-200 scale-105"
                                        : "hover:bg-gray-50 hover:shadow-md hover:scale-102"
                                }`}
                                style={{
                                    transitionDelay: `${index * 50}ms`
                                }}
                            >
                                <div className="flex items-center gap-3 p-4">
                                    <div className={`flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center transition-all duration-300 ${
                                        isActive 
                                            ? "bg-white/20 shadow-md" 
                                            : "bg-gray-100 group-hover:bg-blue-50 group-hover:scale-110"
                                    }`}>
                                        <Icon className={`h-5 w-5 transition-colors duration-300 ${
                                            isActive ? "text-white" : "text-gray-600 group-hover:text-blue-600"
                                        }`} />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className={`text-sm font-bold transition-colors duration-300 ${
                                            isActive ? "text-white" : "text-gray-900 group-hover:text-blue-700"
                                        }`}>
                                            {item.name}
                                        </p>
                                        <p className={`text-xs font-medium transition-colors duration-300 ${
                                            isActive ? "text-blue-100" : "text-gray-500"
                                        }`}>
                                            {item.description}
                                        </p>
                                    </div>
                                    <ChevronRight className={`h-4 w-4 transition-all duration-300 ${
                                        isActive 
                                            ? "text-white opacity-100 translate-x-0" 
                                            : "text-gray-400 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0"
                                    }`} />
                                </div>
                            </Link>
                        );
                    })}
                </nav>

                {/* Logout Button */}
                <div className="p-4 border-t border-gray-100">
                    <button
                        onClick={handleLogout}
                        className="group w-full flex items-center gap-3 p-4 rounded-xl text-red-600 hover:bg-red-50 hover:shadow-md transition-all duration-300 hover:scale-102"
                    >
                        <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center group-hover:bg-red-200 group-hover:scale-110 transition-all duration-300">
                            <LogOut className="h-5 w-5" />
                        </div>
                        <div className="flex-1 text-left">
                            <p className="text-sm font-bold">Logout</p>
                            <p className="text-xs text-red-500 font-medium">End Session</p>
                        </div>
                    </button>
                </div>
            </aside>

            {/* Mobile Navigation */}
            <div className="md:hidden fixed top-0 left-0 right-0 z-50">
                <div className={`bg-white shadow-lg border-b border-gray-100 transition-all duration-500 ${isLoaded ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0'}`}>
                    <div className="flex items-center justify-between p-4">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center shadow-md">
                                <Shield className="h-6 w-6 text-white" />
                            </div>
                            <div>
                                <h2 className="font-bold text-gray-900">Admin Panel</h2>
                                <p className="text-xs text-gray-600">Management Suite</p>
                            </div>
                        </div>
                        <button
                            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                            className="p-2 rounded-lg hover:bg-gray-100 transition-colors duration-200"
                        >
                            {isSidebarOpen ? (
                                <X className="h-6 w-6 text-gray-700" />
                            ) : (
                                <Menu className="h-6 w-6 text-gray-700" />
                            )}
                        </button>
                    </div>
                </div>

                {/* Mobile Menu Overlay */}
                {isSidebarOpen && (
                    <>
                        <div 
                            className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity duration-300"
                            onClick={() => setIsSidebarOpen(false)}
                        />
                        <div className="fixed top-[73px] left-0 right-0 bottom-0 bg-white shadow-2xl overflow-y-auto animate-slide-down">
                            <div className="p-4 space-y-2">
                                {navItems.map((item) => {
                                    const Icon = item.icon;
                                    const isActive = pathname === item.href;
                                    return (
                                        <Link
                                            key={item.href}
                                            href={item.href}
                                            onClick={() => setIsSidebarOpen(false)}
                                            className={`block rounded-xl transition-all duration-300 ${
                                                isActive
                                                    ? "bg-gradient-to-r from-blue-500 to-indigo-600 shadow-lg"
                                                    : "hover:bg-gray-50"
                                            }`}
                                        >
                                            <div className="flex items-center gap-3 p-4">
                                                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                                                    isActive ? "bg-white/20" : "bg-gray-100"
                                                }`}>
                                                    <Icon className={`h-5 w-5 ${
                                                        isActive ? "text-white" : "text-gray-600"
                                                    }`} />
                                                </div>
                                                <div className="flex-1">
                                                    <p className={`text-sm font-bold ${
                                                        isActive ? "text-white" : "text-gray-900"
                                                    }`}>
                                                        {item.name}
                                                    </p>
                                                    <p className={`text-xs font-medium ${
                                                        isActive ? "text-blue-100" : "text-gray-500"
                                                    }`}>
                                                        {item.description}
                                                    </p>
                                                </div>
                                            </div>
                                        </Link>
                                    );
                                })}
                                <button
                                    onClick={handleLogout}
                                    className="w-full flex items-center gap-3 p-4 rounded-xl text-red-600 hover:bg-red-50 transition-all duration-300"
                                >
                                    <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                                        <LogOut className="h-5 w-5" />
                                    </div>
                                    <div className="flex-1 text-left">
                                        <p className="text-sm font-bold">Logout</p>
                                        <p className="text-xs text-red-500 font-medium">End Session</p>
                                    </div>
                                </button>
                            </div>
                        </div>
                    </>
                )}
            </div>

            {/* Main Content */}
            <main className={`flex-1 p-6 md:p-8 md:pt-8 pt-24 overflow-auto transition-all duration-700 delay-200 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
                {children}
            </main>
        </div>
    );
}