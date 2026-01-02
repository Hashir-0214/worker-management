"use client";
import { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import { ref, onValue, push, runTransaction } from "firebase/database";
import { 
    UserCheck, 
    Calendar, 
    Award, 
    FileText, 
    CheckCircle2,
    AlertCircle,
    TrendingUp,
    Save,
    Target,
    Users
} from "lucide-react";

export default function AddMarks() {
    const [workers, setWorkers] = useState([]);
    const [sections, setSections] = useState([]);
    const [selectedWorkerId, setSelectedWorkerId] = useState("");
    const [marks, setMarks] = useState({});
    const [notes, setNotes] = useState("");
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [isLoaded, setIsLoaded] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        setTimeout(() => setIsLoaded(true), 100);

        const workersRef = ref(db, "workers");
        onValue(workersRef, (snapshot) => {
            const data = snapshot.val();
            if (data) {
                setWorkers(Object.entries(data).map(([key, val]) => ({ id: key, ...val })));
            }
        });

        const sectionsRef = ref(db, "marksSections");
        onValue(sectionsRef, (snapshot) => {
            const data = snapshot.val();
            if (data) {
                setSections(Object.entries(data).map(([key, val]) => ({ id: key, ...val })));
            }
        });
    }, []);

    const handleMarkChange = (sectionId, value) => {
        setMarks({ ...marks, [sectionId]: value });
        setError("");
        setSuccess("");
    };

    const calculateTotal = () => {
        return Object.values(marks).reduce((acc, curr) => acc + (Number(curr) || 0), 0);
    };

    const calculateMaxTotal = () => {
        return sections.reduce((acc, section) => acc + section.maxMarks, 0);
    };

    const getProgressPercentage = () => {
        const total = calculateTotal();
        const max = calculateMaxTotal();
        return max > 0 ? Math.round((total / max) * 100) : 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!selectedWorkerId) return;
        setError("");
        setSuccess("");
        setIsSubmitting(true);

        // Validation
        for (const section of sections) {
            const val = Number(marks[section.id] || 0);
            if (val < 0 || val > section.maxMarks) {
                setError(`Marks for ${section.name} must be between 0 and ${section.maxMarks}`);
                setIsSubmitting(false);
                return;
            }
        }

        const totalScore = calculateTotal();
        const entry = {
            date,
            sections: marks,
            totalScore,
            notes,
            createdAt: new Date().toISOString()
        };

        try {
            await push(ref(db, `performance/${selectedWorkerId}`), entry);

            await runTransaction(ref(db, `workers/${selectedWorkerId}/totalScore`), (currentScore) => {
                return (currentScore || 0) + totalScore;
            });

            setSuccess("Performance marks recorded successfully!");
            setMarks({});
            setNotes("");
            
            setTimeout(() => {
                setSuccess("");
            }, 5000);
        } catch (err) {
            console.error(err);
            setError("Failed to save marks. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const selectedWorker = workers.find(w => w.id === selectedWorkerId);
    const activeWorkers = workers.filter(w => w.status === 'active');

    return (
        <div className="space-y-6 max-w-6xl mx-auto">
            {/* Header */}
            <div className={`transition-all duration-700 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'}`}>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                    <div>
                        <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                            Performance Evaluation
                        </h1>
                        <p className="text-gray-600 mt-1 font-medium">Record and track worker performance scores</p>
                    </div>
                    <div className="flex items-center gap-3 bg-gradient-to-br from-green-50 to-emerald-50 px-4 py-3 rounded-xl border border-green-100">
                        <TrendingUp className="h-5 w-5 text-green-600" />
                        <div>
                            <p className="text-xs font-bold text-gray-600 uppercase">Active Workers</p>
                            <p className="text-xl font-bold text-gray-900">{activeWorkers.length}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Worker Selection Card */}
            <div className={`bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden transition-all duration-700 delay-100 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
                <div className="bg-gradient-to-r from-gray-50 to-slate-50 px-6 py-5 border-b border-gray-100">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-md">
                            <UserCheck className="h-5 w-5 text-white" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-gray-900">Select Employee</h2>
                            <p className="text-sm text-gray-600 font-medium">Choose a worker to evaluate</p>
                        </div>
                    </div>
                </div>

                <div className="p-6">
                    <div className="relative">
                        <Users className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 z-10" />
                        <select
                            value={selectedWorkerId}
                            onChange={e => {
                                setSelectedWorkerId(e.target.value);
                                setMarks({});
                                setNotes("");
                                setError("");
                                setSuccess("");
                            }}
                            className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 appearance-none bg-white cursor-pointer text-gray-900 font-medium"
                        >
                            <option value="">-- Select an Active Worker --</option>
                            {activeWorkers.map(w => (
                                <option key={w.id} value={w.id}>
                                    {w.name} ({w.workerId}) - {w.department || 'No Department'}
                                </option>
                            ))}
                        </select>
                    </div>

                    {selectedWorker && (
                        <div className="mt-4 p-4 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl border border-blue-100">
                            <div className="flex items-center gap-4">
                                <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg">
                                    {selectedWorker.name.charAt(0)}
                                </div>
                                <div className="flex-1">
                                    <p className="font-bold text-gray-900 text-lg">{selectedWorker.name}</p>
                                    <div className="flex items-center gap-4 mt-1 text-sm">
                                        <span className="text-gray-600 font-medium">ID: {selectedWorker.workerId}</span>
                                        {selectedWorker.department && (
                                            <>
                                                <span className="text-gray-400">•</span>
                                                <span className="text-gray-600 font-medium">{selectedWorker.department}</span>
                                            </>
                                        )}
                                        <span className="text-gray-400">•</span>
                                        <span className="flex items-center gap-1.5 text-green-600 font-semibold">
                                            <Award className="h-4 w-4" />
                                            {selectedWorker.totalScore || 0} total points
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Evaluation Form */}
            {selectedWorkerId && (
                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Date Selection */}
                    <div className={`bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden transition-all duration-700 delay-200 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
                        <div className="bg-gradient-to-r from-gray-50 to-slate-50 px-6 py-5 border-b border-gray-100">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-md">
                                    <Calendar className="h-5 w-5 text-white" />
                                </div>
                                <div>
                                    <h2 className="text-xl font-bold text-gray-900">Evaluation Date</h2>
                                    <p className="text-sm text-gray-600 font-medium">Select the performance period</p>
                                </div>
                            </div>
                        </div>
                        <div className="p-6">
                            <div className="relative max-w-xs">
                                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 z-10" />
                                <input
                                    type="date"
                                    value={date}
                                    onChange={e => setDate(e.target.value)}
                                    className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
                                    required
                                />
                            </div>
                        </div>
                    </div>

                    {/* Performance Sections */}
                    <div className={`bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden transition-all duration-700 delay-300 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
                        <div className="bg-gradient-to-r from-gray-50 to-slate-50 px-6 py-5 border-b border-gray-100">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center shadow-md">
                                        <Target className="h-5 w-5 text-white" />
                                    </div>
                                    <div>
                                        <h2 className="text-xl font-bold text-gray-900">Performance Criteria</h2>
                                        <p className="text-sm text-gray-600 font-medium">Rate performance across all sections</p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="text-xs font-bold text-gray-600 uppercase">Progress</p>
                                    <p className="text-2xl font-bold text-gray-900">{getProgressPercentage()}%</p>
                                </div>
                            </div>
                        </div>

                        <div className="p-6">
                            {sections.length === 0 ? (
                                <div className="text-center py-8">
                                    <Target className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                                    <p className="text-gray-500 font-medium">No evaluation sections defined.</p>
                                    <p className="text-sm text-gray-400 mt-1">Please create sections first in the configuration page.</p>
                                </div>
                            ) : (
                                <>
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                                        {sections.map((section, index) => (
                                            <div 
                                                key={section.id}
                                                className="group relative bg-gradient-to-br from-gray-50 to-slate-50 p-5 rounded-xl border-2 border-gray-200 hover:border-blue-300 hover:shadow-lg transition-all duration-300"
                                                style={{ animationDelay: `${index * 50}ms` }}
                                            >
                                                <div className="flex items-center justify-between mb-3">
                                                    <label className="block text-sm font-bold text-gray-900">
                                                        {section.name}
                                                    </label>
                                                    <div className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-bold">
                                                        Max: {section.maxMarks}
                                                    </div>
                                                </div>
                                                <div className="relative">
                                                    <Award className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                                                    <input
                                                        type="number"
                                                        min="0"
                                                        max={section.maxMarks}
                                                        step="0.5"
                                                        value={marks[section.id] || ""}
                                                        onChange={e => handleMarkChange(section.id, e.target.value)}
                                                        className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 font-semibold text-gray-900"
                                                        placeholder={`0 - ${section.maxMarks}`}
                                                    />
                                                </div>
                                                {marks[section.id] && (
                                                    <div className="mt-2 h-2 bg-gray-200 rounded-full overflow-hidden">
                                                        <div 
                                                            className="h-full bg-gradient-to-r from-green-500 to-emerald-600 rounded-full transition-all duration-500"
                                                            style={{ width: `${(Number(marks[section.id]) / section.maxMarks) * 100}%` }}
                                                        />
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>

                                    {/* Total Score Display */}
                                    <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-200">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
                                                    <Award className="h-6 w-6 text-white" />
                                                </div>
                                                <div>
                                                    <p className="text-sm font-bold text-gray-600 uppercase">Total Score</p>
                                                    <p className="text-sm text-gray-600 font-medium">Out of {calculateMaxTotal()} points</p>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-4xl font-bold text-gray-900">{calculateTotal()}</p>
                                                <p className="text-sm text-blue-600 font-bold mt-1">{getProgressPercentage()}% Complete</p>
                                            </div>
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>

                    {/* Notes Section */}
                    <div className={`bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden transition-all duration-700 delay-[400ms] ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
                        <div className="bg-gradient-to-r from-gray-50 to-slate-50 px-6 py-5 border-b border-gray-100">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl flex items-center justify-center shadow-md">
                                    <FileText className="h-5 w-5 text-white" />
                                </div>
                                <div>
                                    <h2 className="text-xl font-bold text-gray-900">Additional Notes</h2>
                                    <p className="text-sm text-gray-600 font-medium">Add comments or observations (optional)</p>
                                </div>
                            </div>
                        </div>
                        <div className="p-6">
                            <textarea
                                value={notes}
                                onChange={e => setNotes(e.target.value)}
                                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all duration-200 resize-none"
                                rows="4"
                                placeholder="Enter any additional comments, feedback, or observations about the worker's performance..."
                            ></textarea>
                        </div>
                    </div>

                    {/* Messages */}
                    {error && (
                        <div className="flex items-center gap-3 p-4 bg-red-50 border-2 border-red-200 rounded-xl animate-fade-in">
                            <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0" />
                            <p className="text-sm text-red-800 font-semibold">{error}</p>
                        </div>
                    )}

                    {success && (
                        <div className="flex items-center gap-3 p-4 bg-green-50 border-2 border-green-200 rounded-xl animate-fade-in">
                            <CheckCircle2 className="h-5 w-5 text-green-600 flex-shrink-0" />
                            <p className="text-sm text-green-800 font-semibold">{success}</p>
                        </div>
                    )}

                    {/* Submit Button */}
                    <div className={`flex justify-end transition-all duration-700 delay-500 ${isLoaded ? 'opacity-100' : 'opacity-0'}`}>
                        <button 
                            type="submit" 
                            disabled={isSubmitting || sections.length === 0}
                            className="group flex items-center gap-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white px-8 py-4 rounded-xl hover:from-green-700 hover:to-emerald-700 font-bold text-lg shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                        >
                            {isSubmitting ? (
                                <>
                                    <div className="w-5 h-5 border-3 border-white border-t-transparent rounded-full animate-spin" />
                                    <span>Submitting...</span>
                                </>
                            ) : (
                                <>
                                    <Save className="h-6 w-6 group-hover:scale-110 transition-transform duration-200" />
                                    <span>Submit Evaluation</span>
                                </>
                            )}
                        </button>
                    </div>
                </form>
            )}

            <style jsx>{`
                @keyframes fade-in {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }
                .animate-fade-in {
                    animation: fade-in 0.3s ease-out;
                }
            `}</style>
        </div>
    );
}