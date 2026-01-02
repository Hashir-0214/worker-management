"use client";
import { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import { ref, onValue } from "firebase/database";
import {Trophy, Medal, Award, TrendingUp, Calendar, Clock, Users, Crown, Star, BarChart3} from "lucide-react";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export default function LeaderboardPage() {
    const [workers, setWorkers] = useState([]);
    const [performance, setPerformance] = useState({});
    const [activeTab, setActiveTab] = useState('daily');
    const [loading, setLoading] = useState(true);
    const [isLoaded, setIsLoaded] = useState(false);

    useEffect(() => {
        setTimeout(() => setIsLoaded(true), 100);

        const workersRef = ref(db, "workers");
        const unsubWorkers = onValue(workersRef, (snapshot) => {
            const data = snapshot.val();
            if (data) {
                setWorkers(Object.entries(data).map(([key, val]) => ({ id: key, ...val })));
            }
        });

        const perfRef = ref(db, "performance");
        const unsubPerf = onValue(perfRef, (snapshot) => {
            const data = snapshot.val();
            setPerformance(data || {});
            setLoading(false);
        });

        return () => {
            unsubWorkers();
            unsubPerf();
        };
    }, []);

    const getDateRange = (type) => {
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        
        if (type === 'daily') {
            return { start: today, end: new Date(today.getTime() + 86400000) };
        } else if (type === 'weekly') {
            const startOfWeek = new Date(today);
            startOfWeek.setDate(today.getDate() - today.getDay());
            return { start: startOfWeek, end: new Date(startOfWeek.getTime() + 7 * 86400000) };
        } else {
            const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
            const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
            return { start: startOfMonth, end: endOfMonth };
        }
    };

    const calculateLeaderboard = (type) => {
        const { start, end } = getDateRange(type);
        const workerScores = {};

        workers.forEach(worker => {
            workerScores[worker.id] = {
                ...worker,
                score: 0,
                evaluations: 0
            };
        });

        Object.entries(performance).forEach(([workerId, entries]) => {
            if (!workerScores[workerId]) return;
            
            Object.values(entries).forEach(entry => {
                const entryDate = new Date(entry.date);
                if (entryDate >= start && entryDate < end) {
                    workerScores[workerId].score += entry.totalScore || 0;
                    workerScores[workerId].evaluations += 1;
                }
            });
        });

        return Object.values(workerScores)
            .filter(w => w.status === 'active')
            .sort((a, b) => b.score - a.score)
            .slice(0, 10);
    };

    const leaderboard = calculateLeaderboard(activeTab);
    const topThree = leaderboard.slice(0, 3);
    const chartData = leaderboard.slice(0, 8).map(w => ({
        name: w.name.split(' ')[0],
        score: w.score,
        evaluations: w.evaluations
    }));

    const getRankIcon = (rank) => {
        if (rank === 1) return <Crown className="h-6 w-6 text-amber-500 fill-amber-500" />;
        if (rank === 2) return <Medal className="h-6 w-6 text-gray-400 fill-gray-400" />;
        if (rank === 3) return <Medal className="h-6 w-6 text-orange-600 fill-orange-600" />;
        return <span className="text-gray-600 font-bold">#{rank}</span>;
    };

    const getRankBadgeColor = (rank) => {
        if (rank === 1) return "from-amber-400 to-yellow-500";
        if (rank === 2) return "from-gray-300 to-gray-400";
        if (rank === 3) return "from-orange-400 to-amber-500";
        return "from-blue-400 to-indigo-500";
    };

    const tabs = [
        { id: 'daily', label: 'Daily', icon: Clock, description: 'Today\'s Rankings' },
        { id: 'weekly', label: 'Weekly', icon: Calendar, description: 'This Week' },
        { id: 'monthly', label: 'Monthly', icon: TrendingUp, description: 'This Month' }
    ];

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-50">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-600 font-medium">Loading leaderboard...</p>
                </div>
            </div>
        );
    }

    return (
        <main className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-50 p-6 lg:p-12">
            <div className="max-w-7xl mx-auto space-y-8">
                {/* Header */}
                <div className={`text-center transition-all duration-700 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'}`}>
                    <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-amber-400 to-yellow-500 rounded-2xl shadow-2xl mb-6">
                        <Trophy className="h-10 w-10 text-white" />
                    </div>
                    <h1 className="text-5xl font-bold bg-gradient-to-r from-gray-900 via-gray-800 to-gray-700 bg-clip-text text-transparent mb-3">
                        Performance Leaderboard
                    </h1>
                    <p className="text-gray-600 text-lg font-medium">Track top performers across different time periods</p>
                </div>

                {/* Tab Navigation */}
                <div className={`bg-white rounded-2xl shadow-xl border border-gray-100 p-2 transition-all duration-700 delay-100 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
                    <div className="grid grid-cols-3 gap-2">
                        {tabs.map((tab, index) => {
                            const Icon = tab.icon;
                            return (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`relative px-6 py-4 rounded-xl font-bold transition-all duration-300 ${
                                        activeTab === tab.id
                                            ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg scale-105'
                                            : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                                    }`}
                                >
                                    <div className="flex items-center justify-center gap-2 mb-1">
                                        <Icon className="h-5 w-5" />
                                        <span className="text-lg">{tab.label}</span>
                                    </div>
                                    <p className={`text-xs font-medium ${activeTab === tab.id ? 'text-blue-100' : 'text-gray-500'}`}>
                                        {tab.description}
                                    </p>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Top 3 Podium */}
                <div className={`transition-all duration-700 delay-200 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
                    <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
                        <div className="flex items-center justify-center gap-3 mb-8">
                            <Star className="h-6 w-6 text-amber-500 fill-amber-500" />
                            <h2 className="text-2xl font-bold text-gray-900">Top Performers</h2>
                            <Star className="h-6 w-6 text-amber-500 fill-amber-500" />
                        </div>
                        
                        {topThree.length === 0 ? (
                            <div className="text-center py-12">
                                <Users className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                                <p className="text-gray-500 font-medium">No data available for this period</p>
                            </div>
                        ) : (
                            <div className="flex items-end justify-center gap-4 sm:gap-8">
                                {/* Second Place */}
                                {topThree[1] && (
                                    <div className="flex flex-col items-center flex-1 max-w-xs">
                                        <div className="relative mb-4">
                                            <div className="w-20 h-20 bg-gradient-to-br from-gray-300 to-gray-400 rounded-2xl flex items-center justify-center text-white font-bold text-2xl shadow-xl border-4 border-white">
                                                {topThree[1].name.charAt(0)}
                                            </div>
                                            <div className="absolute -top-2 -right-2 w-8 h-8 bg-gradient-to-br from-gray-300 to-gray-400 rounded-full flex items-center justify-center text-white font-bold shadow-lg">
                                                2
                                            </div>
                                        </div>
                                        <h3 className="font-bold text-gray-900 text-center mb-1">{topThree[1].name}</h3>
                                        <p className="text-sm text-gray-600 font-medium mb-2">{topThree[1].department || 'Department'}</p>
                                        <div className="bg-gradient-to-r from-gray-300 to-gray-400 text-white px-4 py-2 rounded-full font-bold text-lg shadow-lg">
                                            {topThree[1].score} pts
                                        </div>
                                        <div className="w-full bg-gradient-to-r from-gray-300 to-gray-400 rounded-t-2xl mt-4 p-6 text-center shadow-xl" style={{ height: '120px' }}>
                                            <Medal className="h-8 w-8 text-white mx-auto mb-2 fill-white" />
                                            <p className="text-white font-bold text-sm">{topThree[1].evaluations} Evaluations</p>
                                        </div>
                                    </div>
                                )}

                                {/* First Place */}
                                {topThree[0] && (
                                    <div className="flex flex-col items-center flex-1 max-w-xs">
                                        <div className="relative mb-4">
                                            <div className="w-28 h-28 bg-gradient-to-br from-amber-400 to-yellow-500 rounded-2xl flex items-center justify-center text-white font-bold text-4xl shadow-2xl border-4 border-white animate-pulse-slow">
                                                {topThree[0].name.charAt(0)}
                                            </div>
                                            <div className="absolute -top-3 -right-3 w-10 h-10 bg-gradient-to-br from-amber-400 to-yellow-500 rounded-full flex items-center justify-center shadow-xl">
                                                <Crown className="h-6 w-6 text-white fill-white" />
                                            </div>
                                        </div>
                                        <h3 className="font-bold text-gray-900 text-lg text-center mb-1">{topThree[0].name}</h3>
                                        <p className="text-sm text-gray-600 font-medium mb-2">{topThree[0].department || 'Department'}</p>
                                        <div className="bg-gradient-to-r from-amber-400 to-yellow-500 text-white px-6 py-3 rounded-full font-bold text-xl shadow-xl">
                                            {topThree[0].score} pts
                                        </div>
                                        <div className="w-full bg-gradient-to-r from-amber-400 to-yellow-500 rounded-t-2xl mt-4 p-8 text-center shadow-2xl" style={{ height: '160px' }}>
                                            <Trophy className="h-10 w-10 text-white mx-auto mb-2 fill-white" />
                                            <p className="text-white font-bold">{topThree[0].evaluations} Evaluations</p>
                                        </div>
                                    </div>
                                )}

                                {/* Third Place */}
                                {topThree[2] && (
                                    <div className="flex flex-col items-center flex-1 max-w-xs">
                                        <div className="relative mb-4">
                                            <div className="w-20 h-20 bg-gradient-to-br from-orange-400 to-amber-500 rounded-2xl flex items-center justify-center text-white font-bold text-2xl shadow-xl border-4 border-white">
                                                {topThree[2].name.charAt(0)}
                                            </div>
                                            <div className="absolute -top-2 -right-2 w-8 h-8 bg-gradient-to-br from-orange-400 to-amber-500 rounded-full flex items-center justify-center text-white font-bold shadow-lg">
                                                3
                                            </div>
                                        </div>
                                        <h3 className="font-bold text-gray-900 text-center mb-1">{topThree[2].name}</h3>
                                        <p className="text-sm text-gray-600 font-medium mb-2">{topThree[2].department || 'Department'}</p>
                                        <div className="bg-gradient-to-r from-orange-400 to-amber-500 text-white px-4 py-2 rounded-full font-bold text-lg shadow-lg">
                                            {topThree[2].score} pts
                                        </div>
                                        <div className="w-full bg-gradient-to-r from-orange-400 to-amber-500 rounded-t-2xl mt-4 p-6 text-center shadow-xl" style={{ height: '120px' }}>
                                            <Medal className="h-8 w-8 text-white mx-auto mb-2 fill-white" />
                                            <p className="text-white font-bold text-sm">{topThree[2].evaluations} Evaluations</p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {/* Charts Section */}
                <div className={`grid grid-cols-1 lg:grid-cols-2 gap-6 transition-all duration-700 delay-300 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
                    {/* Bar Chart */}
                    <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-md">
                                <BarChart3 className="h-5 w-5 text-white" />
                            </div>
                            <div>
                                <h3 className="text-xl font-bold text-gray-900">Score Distribution</h3>
                                <p className="text-sm text-gray-600 font-medium">Top 8 performers comparison</p>
                            </div>
                        </div>
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={chartData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                                <XAxis dataKey="name" stroke="#6b7280" style={{ fontSize: '12px', fontWeight: 600 }} />
                                <YAxis stroke="#6b7280" style={{ fontSize: '12px', fontWeight: 600 }} />
                                <Tooltip 
                                    contentStyle={{ 
                                        backgroundColor: '#fff', 
                                        border: '2px solid #e5e7eb', 
                                        borderRadius: '12px',
                                        boxShadow: '0 10px 25px rgba(0,0,0,0.1)'
                                    }}
                                />
                                <Bar dataKey="score" fill="url(#colorScore)" radius={[8, 8, 0, 0]} />
                                <defs>
                                    <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopColor="#3b82f6" />
                                        <stop offset="100%" stopColor="#6366f1" />
                                    </linearGradient>
                                </defs>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>

                    {/* Line Chart */}
                    <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center shadow-md">
                                <TrendingUp className="h-5 w-5 text-white" />
                            </div>
                            <div>
                                <h3 className="text-xl font-bold text-gray-900">Performance Trend</h3>
                                <p className="text-sm text-gray-600 font-medium">Score progression analysis</p>
                            </div>
                        </div>
                        <ResponsiveContainer width="100%" height={300}>
                            <LineChart data={chartData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                                <XAxis dataKey="name" stroke="#6b7280" style={{ fontSize: '12px', fontWeight: 600 }} />
                                <YAxis stroke="#6b7280" style={{ fontSize: '12px', fontWeight: 600 }} />
                                <Tooltip 
                                    contentStyle={{ 
                                        backgroundColor: '#fff', 
                                        border: '2px solid #e5e7eb', 
                                        borderRadius: '12px',
                                        boxShadow: '0 10px 25px rgba(0,0,0,0.1)'
                                    }}
                                />
                                <Line 
                                    type="monotone" 
                                    dataKey="score" 
                                    stroke="#10b981" 
                                    strokeWidth={3}
                                    dot={{ fill: '#10b981', r: 6 }}
                                    activeDot={{ r: 8 }}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Full Leaderboard Table */}
                <div className={`bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden transition-all duration-700 delay-[400ms] ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
                    <div className="bg-gradient-to-r from-gray-50 to-slate-50 px-8 py-6 border-b border-gray-100">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-md">
                                <Award className="h-5 w-5 text-white" />
                            </div>
                            <div>
                                <h2 className="text-2xl font-bold text-gray-900">Complete Rankings</h2>
                                <p className="text-sm text-gray-600 font-medium">Full leaderboard standings</p>
                            </div>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="min-w-full">
                            <thead className="bg-gradient-to-r from-gray-50 to-slate-50">
                                <tr>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Rank</th>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Worker</th>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Department</th>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Evaluations</th>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Total Score</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-100">
                                {leaderboard.map((worker, index) => (
                                    <tr 
                                        key={worker.id} 
                                        className="hover:bg-gray-50 transition-colors duration-200"
                                        style={{ animationDelay: `${index * 50}ms` }}
                                    >
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center gap-3">
                                                <div className={`w-10 h-10 bg-gradient-to-br ${getRankBadgeColor(index + 1)} rounded-xl flex items-center justify-center shadow-md`}>
                                                    {index < 3 ? (
                                                        getRankIcon(index + 1)
                                                    ) : (
                                                        <span className="text-white font-bold">#{index + 1}</span>
                                                    )}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center text-white font-bold shadow-md">
                                                    {worker.name.charAt(0)}
                                                </div>
                                                <div>
                                                    <div className="text-sm font-bold text-gray-900">{worker.name}</div>
                                                    <div className="text-xs text-gray-500 font-medium">ID: {worker.workerId}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className="text-sm font-medium text-gray-700">{worker.department || 'N/A'}</span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center gap-2">
                                                <BarChart3 className="h-4 w-4 text-blue-600" />
                                                <span className="text-sm font-bold text-gray-900">{worker.evaluations}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-green-50 to-emerald-50 rounded-full border border-green-200">
                                                <Award className="h-4 w-4 text-green-600" />
                                                <span className="text-lg font-bold text-gray-900">{worker.score}</span>
                                                <span className="text-xs text-gray-600 font-medium">pts</span>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {leaderboard.length === 0 && (
                                    <tr>
                                        <td colSpan="5" className="px-6 py-12 text-center">
                                            <Users className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                                            <p className="text-gray-500 font-medium">No performance data available</p>
                                            <p className="text-sm text-gray-400 mt-1">Rankings will appear once evaluations are recorded</p>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <style jsx>{`
                @keyframes pulse-slow {
                    0%, 100% { opacity: 1; }
                    50% { opacity: 0.8; }
                }
                .animate-pulse-slow {
                    animation: pulse-slow 3s ease-in-out infinite;
                }
            `}</style>
        </main>
    );
}