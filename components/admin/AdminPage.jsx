"use client";
import { useEffect, useState } from "react";
import { db } from "@/lib/firebase";
import { ref, onValue } from "firebase/database";
import Link from "next/link";
import { Users, UserCheck, TrendingUp, ChevronRight, Activity, Settings, Plus } from "lucide-react";

export default function AdminDashboard() {
    const [stats, setStats] = useState({
        totalWorkers: 0,
        activeWorkers: 0,
        avgPerformance: 0,
    });
    const [loading, setLoading] = useState(true);
    const [isLoaded, setIsLoaded] = useState(false);

    useEffect(() => {
        // Trigger animations after mount
        setTimeout(() => setIsLoaded(true), 100);

        const workersRef = ref(db, "workers");
        const unsubscribe = onValue(workersRef, (snapshot) => {
            const data = snapshot.val();
            if (data) {
                const workers = Object.values(data);
                const total = workers.length;
                const active = workers.filter((w) => w.status === "active").length;

                const totalScoreSum = workers.reduce((acc, w) => acc + (w.totalScore || 0), 0);
                const avg = total > 0 ? (totalScoreSum / total).toFixed(1) : 0;

                setStats({
                    totalWorkers: total,
                    activeWorkers: active,
                    avgPerformance: avg,
                });
            } else {
                setStats({ totalWorkers: 0, activeWorkers: 0, avgPerformance: 0 });
            }
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const statCards = [
        {
            title: "Total Workers",
            value: stats.totalWorkers,
            icon: Users,
            color: "from-blue-500 to-indigo-600",
            bgColor: "from-blue-50 to-indigo-50",
            delay: "delay-100"
        },
        {
            title: "Active Workers",
            value: stats.activeWorkers,
            icon: UserCheck,
            color: "from-green-500 to-emerald-600",
            bgColor: "from-green-50 to-emerald-50",
            delay: "delay-200"
        },
        {
            title: "Avg. Performance",
            value: stats.avgPerformance,
            icon: TrendingUp,
            color: "from-purple-500 to-purple-600",
            bgColor: "from-purple-50 to-purple-50",
            delay: "delay-300"
        }
    ];

    const quickActions = [
        {
            title: "Manage Workers",
            description: "View and manage worker profiles",
            href: "/admin/workers",
            icon: Users,
            color: "from-blue-600 to-blue-700",
            hoverColor: "hover:from-blue-700 hover:to-blue-800"
        },
        {
            title: "Add Marks",
            description: "Record performance scores",
            href: "/admin/add-marks",
            icon: Plus,
            color: "from-green-600 to-green-700",
            hoverColor: "hover:from-green-700 hover:to-green-800"
        },
        {
            title: "Edit Sections",
            description: "Configure evaluation categories",
            href: "/admin/marks-sections",
            icon: Settings,
            color: "from-purple-600 to-purple-700",
            hoverColor: "hover:from-purple-700 hover:to-purple-800"
        }
    ];

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 via-slate-50 to-blue-50 p-6 lg:p-8">
            <div className="max-w-7xl mx-auto space-y-8">
                {/* Header */}
                <div className={`transition-all duration-700 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'}`}>
                    <div className="flex items-center justify-between mb-2">
                        <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 via-gray-800 to-gray-700 bg-clip-text text-transparent">
                            Administration Dashboard
                        </h1>
                        <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-full shadow-md border border-gray-100">
                            <Activity className="h-5 w-5 text-green-500 animate-pulse" />
                            <span className="text-sm font-medium text-gray-700">Live Updates</span>
                        </div>
                    </div>
                    <p className="text-gray-600 text-lg font-medium">Monitor and manage your workforce performance</p>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {statCards.map((stat, index) => (
                        <StatCard
                            key={index}
                            title={stat.title}
                            value={stat.value}
                            icon={stat.icon}
                            color={stat.color}
                            bgColor={stat.bgColor}
                            loading={loading}
                            delay={stat.delay}
                            isLoaded={isLoaded}
                        />
                    ))}
                </div>

                {/* Quick Actions */}
                <div className={`transition-all duration-700 delay-[400ms] ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
                    <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
                        <div className="bg-gradient-to-r from-gray-50 to-slate-50 px-8 py-6 border-b border-gray-100">
                            <h3 className="text-2xl font-bold text-gray-900">Quick Actions</h3>
                            <p className="text-gray-600 mt-1 font-medium">Access key administrative functions</p>
                        </div>
                        
                        <div className="p-6">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                                {quickActions.map((action, index) => (
                                    <Link key={index} href={action.href}>
                                        <div className="group relative overflow-hidden bg-gradient-to-br from-white to-gray-50 rounded-xl border border-gray-200 p-6 hover:shadow-xl transition-all duration-300 cursor-pointer hover:-translate-y-1">
                                            {/* Background gradient effect */}
                                            <div className={`absolute inset-0 bg-gradient-to-br ${action.color} opacity-0 group-hover:opacity-5 transition-opacity duration-300`} />
                                            
                                            <div className="relative">
                                                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${action.color} flex items-center justify-center shadow-lg mb-4 group-hover:scale-110 transition-transform duration-300`}>
                                                    <action.icon className="h-6 w-6 text-white" />
                                                </div>
                                                
                                                <h4 className="text-lg font-bold text-gray-900 mb-2 group-hover:text-blue-700 transition-colors duration-200">
                                                    {action.title}
                                                </h4>
                                                
                                                <p className="text-sm text-gray-600 mb-4 font-medium">
                                                    {action.description}
                                                </p>
                                                
                                                <div className="flex items-center text-sm font-semibold text-gray-500 group-hover:text-blue-600 transition-colors duration-200">
                                                    <span>Access</span>
                                                    <ChevronRight className="h-4 w-4 ml-1 group-hover:translate-x-1 transition-transform duration-200" />
                                                </div>
                                            </div>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Activity Indicator */}
                <div className={`transition-all duration-700 delay-500 ${isLoaded ? 'opacity-100' : 'opacity-0'}`}>
                    <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center shadow-lg">
                                    <Activity className="h-5 w-5 text-white" />
                                </div>
                                <div>
                                    <p className="font-semibold text-gray-900">System Status</p>
                                    <p className="text-sm text-gray-600">All systems operational</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                                <span className="text-sm font-medium text-gray-700">Connected</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

function StatCard({ title, value, icon: Icon, color, bgColor, loading, delay, isLoaded }) {
    return (
        <div className={`transition-all duration-700 ${delay} ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
            <div className={`group relative overflow-hidden bg-gradient-to-br ${bgColor} rounded-2xl shadow-lg border border-gray-100 p-6 hover:shadow-2xl transition-all duration-300 hover:-translate-y-1`}>
                {/* Decorative gradient overlay */}
                <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${color} opacity-10 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500`} />
                
                <div className="relative">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-sm font-bold text-gray-600 uppercase tracking-wider">
                            {title}
                        </h3>
                        <div className={`w-12 h-12 bg-gradient-to-br ${color} rounded-xl flex items-center justify-center shadow-md group-hover:scale-110 group-hover:rotate-6 transition-all duration-300`}>
                            <Icon className="h-6 w-6 text-white" />
                        </div>
                    </div>
                    
                    <div className="mt-2 text-4xl font-bold text-gray-900 group-hover:text-blue-700 transition-colors duration-300">
                        {loading ? (
                            <div className="flex items-center gap-2">
                                <div className="w-8 h-8 border-4 border-gray-300 border-t-blue-600 rounded-full animate-spin" />
                            </div>
                        ) : (
                            <span className="tabular-nums">{value}</span>
                        )}
                    </div>
                    
                    {!loading && (
                        <div className="mt-3 flex items-center gap-2">
                            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                            <span className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
                                Live Data
                            </span>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}