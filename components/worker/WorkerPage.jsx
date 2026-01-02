"use client";
import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/lib/firebase";
import { ref, onValue } from "firebase/database";
import { Award, TrendingUp, Calendar, FileText, Target, Star, ChevronRight, BarChart3, User} from "lucide-react";

export default function WorkerDashboard() {
    const { userData } = useAuth();
    const [workerData, setWorkerData] = useState(null);
    const [performance, setPerformance] = useState([]);
    const [sections, setSections] = useState({});
    const [loading, setLoading] = useState(true);
    const [isLoaded, setIsLoaded] = useState(false);

    useEffect(() => {
        setTimeout(() => setIsLoaded(true), 100);

        if (!userData || !userData.workerId) return;

        const workerRef = ref(db, `workers/${userData.workerId}`);
        const unsubscribeWorker = onValue(workerRef, (snapshot) => {
            setWorkerData(snapshot.val());
        });

        const perfRef = ref(db, `performance/${userData.workerId}`);
        const unsubscribePerf = onValue(perfRef, (snapshot) => {
            const data = snapshot.val();
            if (data) {
                const list = Object.entries(data)
                    .map(([key, val]) => ({ id: key, ...val }))
                    .sort((a, b) => new Date(b.date) - new Date(a.date));
                setPerformance(list);
            } else {
                setPerformance([]);
            }
        });

        const sectionsRef = ref(db, "marksSections");
        const unsubscribeSections = onValue(sectionsRef, (snapshot) => {
            const data = snapshot.val();
            if (data) {
                const map = {};
                Object.entries(data).forEach(([key, val]) => {
                    map[key] = val;
                });
                setSections(map);
            }
            setLoading(false);
        });

        return () => {
            unsubscribeWorker();
            unsubscribePerf();
            unsubscribeSections();
        };
    }, [userData]);

    if (loading) {
        return (
            <div className="flex items-center justify-center py-12">
                <div className="text-center">
                    <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-600 font-medium">Loading your data...</p>
                </div>
            </div>
        );
    }

    if (!workerData) {
        return (
            <div className="text-center py-12">
                <User className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600 font-medium">Worker profile not found.</p>
            </div>
        );
    }

    const recentEvaluations = performance.slice(0, 5);
    const avgScore = performance.length > 0 
        ? Math.round(performance.reduce((acc, p) => acc + p.totalScore, 0) / performance.length)
        : 0;

    return (
        <div className="space-y-6">
            {/* Welcome Section */}
            <div className={`bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden transition-all duration-700 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'}`}>
                <div className="bg-gradient-to-r from-blue-600 to-indigo-700 px-8 py-8">
                    <div className="flex items-start justify-between">
                        <div className="flex items-center gap-4">
                            <div className="w-20 h-20 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center text-white font-bold text-3xl shadow-xl border-2 border-white/30">
                                {workerData.name.charAt(0)}
                            </div>
                            <div>
                                <h1 className="text-3xl font-bold text-white mb-2">
                                    Welcome back, {workerData.name}
                                </h1>
                                <div className="flex items-center gap-4 text-blue-100">
                                    <span className="flex items-center gap-1.5 font-medium">
                                        <Target className="h-4 w-4" />
                                        ID: {workerData.workerId}
                                    </span>
                                    {workerData.department && (
                                        <>
                                            <span>•</span>
                                            <span className="flex items-center gap-1.5 font-medium">
                                                <FileText className="h-4 w-4" />
                                                {workerData.department}
                                            </span>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className={`bg-white rounded-2xl shadow-xl border border-gray-100 p-6 hover:shadow-2xl transition-all duration-300 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`} style={{ transitionDelay: '100ms' }}>
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-sm font-bold text-gray-600 uppercase tracking-wider">Total Score</h3>
                        <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-md">
                            <Award className="h-6 w-6 text-white" />
                        </div>
                    </div>
                    <p className="text-4xl font-bold text-gray-900">{workerData.totalScore || 0}</p>
                    <p className="text-sm text-gray-600 mt-2 font-medium">Cumulative points earned</p>
                </div>

                <div className={`bg-white rounded-2xl shadow-xl border border-gray-100 p-6 hover:shadow-2xl transition-all duration-300 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`} style={{ transitionDelay: '200ms' }}>
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-sm font-bold text-gray-600 uppercase tracking-wider">Evaluations</h3>
                        <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center shadow-md">
                            <BarChart3 className="h-6 w-6 text-white" />
                        </div>
                    </div>
                    <p className="text-4xl font-bold text-gray-900">{performance.length}</p>
                    <p className="text-sm text-gray-600 mt-2 font-medium">Performance reviews received</p>
                </div>

                <div className={`bg-white rounded-2xl shadow-xl border border-gray-100 p-6 hover:shadow-2xl transition-all duration-300 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`} style={{ transitionDelay: '300ms' }}>
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-sm font-bold text-gray-600 uppercase tracking-wider">Average Score</h3>
                        <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center shadow-md">
                            <TrendingUp className="h-6 w-6 text-white" />
                        </div>
                    </div>
                    <p className="text-4xl font-bold text-gray-900">{avgScore}</p>
                    <p className="text-sm text-gray-600 mt-2 font-medium">Per evaluation average</p>
                </div>
            </div>

            {/* Performance History */}
            <div className={`bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden transition-all duration-700 delay-[400ms] ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
                <div className="bg-gradient-to-r from-gray-50 to-slate-50 px-8 py-6 border-b border-gray-100">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-md">
                                <Calendar className="h-5 w-5 text-white" />
                            </div>
                            <div>
                                <h2 className="text-2xl font-bold text-gray-900">Performance History</h2>
                                <p className="text-sm text-gray-600 font-medium">Your recent evaluations and scores</p>
                            </div>
                        </div>
                        {performance.length > 0 && (
                            <div className="px-4 py-2 bg-blue-100 text-blue-700 rounded-full font-bold text-sm">
                                {performance.length} Total
                            </div>
                        )}
                    </div>
                </div>

                <div className="p-6">
                    {performance.length === 0 ? (
                        <div className="text-center py-12">
                            <Calendar className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                            <p className="text-gray-500 font-medium text-lg">No evaluations yet</p>
                            <p className="text-sm text-gray-400 mt-2">Your performance reviews will appear here</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {recentEvaluations.map((entry, index) => (
                                <div 
                                    key={entry.id} 
                                    className="group border-2 border-gray-100 rounded-xl overflow-hidden hover:border-blue-200 hover:shadow-lg transition-all duration-300"
                                    style={{ animationDelay: `${index * 50}ms` }}
                                >
                                    <div className="bg-gradient-to-r from-gray-50 to-slate-50 px-6 py-4 flex justify-between items-center">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-md">
                                                <Calendar className="h-6 w-6 text-white" />
                                            </div>
                                            <div>
                                                <span className="font-bold text-gray-900 text-lg block">
                                                    {new Date(entry.date).toLocaleDateString('en-US', { 
                                                        weekday: 'long', 
                                                        year: 'numeric', 
                                                        month: 'long', 
                                                        day: 'numeric' 
                                                    })}
                                                </span>
                                                {entry.notes && (
                                                    <p className="text-sm text-gray-600 mt-1 font-medium flex items-center gap-1.5">
                                                        <FileText className="h-3.5 w-3.5" />
                                                        {entry.notes}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <div className="text-right">
                                                <p className="text-xs text-gray-600 font-bold uppercase">Score</p>
                                                <p className="text-3xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                                                    +{entry.totalScore}
                                                </p>
                                            </div>
                                            <Star className="h-6 w-6 text-amber-500 fill-amber-500" />
                                        </div>
                                    </div>
                                    
                                    <div className="p-6 bg-white">
                                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                            {entry.sections && Object.entries(entry.sections).map(([sectId, score]) => {
                                                const sectionInfo = sections[sectId];
                                                const max = sectionInfo ? sectionInfo.maxMarks : 100;
                                                const name = sectionInfo ? sectionInfo.name : "Unknown Section";
                                                const percentage = (score / max) * 100;

                                                return (
                                                    <div key={sectId} className="bg-gradient-to-br from-gray-50 to-slate-50 p-4 rounded-xl border border-gray-200">
                                                        <div className="flex justify-between items-center mb-2">
                                                            <span className="font-bold text-gray-900 text-sm">{name}</span>
                                                            <span className="text-sm font-bold text-gray-600">
                                                                {score}/{max}
                                                            </span>
                                                        </div>
                                                        <div className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden">
                                                            <div
                                                                className="bg-gradient-to-r from-blue-500 to-indigo-600 h-2.5 rounded-full transition-all duration-500"
                                                                style={{ width: `${percentage}%` }}
                                                            ></div>
                                                        </div>
                                                        <p className="text-xs text-gray-600 font-medium mt-1">
                                                            {Math.round(percentage)}% Achievement
                                                        </p>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                </div>
                            ))}
                            
                            {performance.length > 5 && (
                                <button className="w-full flex items-center justify-center gap-2 py-4 border-2 border-gray-200 rounded-xl text-gray-700 font-semibold hover:bg-gray-50 hover:border-gray-300 transition-all duration-300 group">
                                    <span>View All {performance.length} Evaluations</span>
                                    <ChevronRight className="h-5 w-5 group-hover:translate-x-1 transition-transform duration-200" />
                                </button>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}