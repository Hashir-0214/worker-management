"use client";
import { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import { ref, onValue, push, remove, update } from "firebase/database";
import { 
    Plus, 
    Edit2, 
    Trash2, 
    Save, 
    X, 
    Settings, 
    Award,
    FileText,
    Target,
    CheckCircle2
} from "lucide-react";

export default function MarksSections() {
    const [sections, setSections] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isLoaded, setIsLoaded] = useState(false);
    const [formData, setFormData] = useState({ name: "", maxMarks: "" });
    const [editingId, setEditingId] = useState(null);

    useEffect(() => {
        setTimeout(() => setIsLoaded(true), 100);
        
        const sectionsRef = ref(db, "marksSections");
        const unsubscribe = onValue(sectionsRef, (snapshot) => {
            const data = snapshot.val();
            if (data) {
                setSections(Object.entries(data).map(([key, val]) => ({ id: key, ...val })));
            } else {
                setSections([]);
            }
            setLoading(false);
        });
        return () => unsubscribe();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.name || !formData.maxMarks) return;

        try {
            if (editingId) {
                await update(ref(db, `marksSections/${editingId}`), {
                    name: formData.name,
                    maxMarks: Number(formData.maxMarks)
                });
                setEditingId(null);
            } else {
                await push(ref(db, "marksSections"), {
                    name: formData.name,
                    maxMarks: Number(formData.maxMarks)
                });
            }
            setFormData({ name: "", maxMarks: "" });
        } catch (err) {
            console.error(err);
        }
    };

    const handleEdit = (section) => {
        setEditingId(section.id);
        setFormData({ name: section.name, maxMarks: section.maxMarks });
    };

    const handleDelete = async (id) => {
        if (confirm("Are you sure you want to delete this section? This action cannot be undone.")) {
            await remove(ref(db, `marksSections/${id}`));
        }
    };

    const handleCancel = () => {
        setEditingId(null);
        setFormData({ name: "", maxMarks: "" });
    };

    const totalMaxMarks = sections.reduce((sum, section) => sum + (section.maxMarks || 0), 0);

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className={`transition-all duration-700 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'}`}>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                    <div>
                        <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                            Evaluation Sections
                        </h1>
                        <p className="text-gray-600 mt-1 font-medium">Configure performance evaluation categories and scoring</p>
                    </div>
                    <div className="flex items-center gap-3 bg-gradient-to-br from-purple-50 to-indigo-50 px-4 py-3 rounded-xl border border-purple-100">
                        <Target className="h-5 w-5 text-purple-600" />
                        <div>
                            <p className="text-xs font-bold text-gray-600 uppercase">Total Points</p>
                            <p className="text-xl font-bold text-gray-900">{totalMaxMarks}</p>
                        </div>
                    </div>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                    <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100 hover:shadow-lg transition-shadow duration-300">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-bold text-gray-600 uppercase tracking-wide">Total Sections</p>
                                <p className="text-3xl font-bold text-gray-900 mt-2">{sections.length}</p>
                            </div>
                            <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-md">
                                <FileText className="h-7 w-7 text-white" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-6 border border-green-100 hover:shadow-lg transition-shadow duration-300">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-bold text-gray-600 uppercase tracking-wide">Active Categories</p>
                                <p className="text-3xl font-bold text-gray-900 mt-2">{sections.length}</p>
                            </div>
                            <div className="w-14 h-14 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center shadow-md">
                                <CheckCircle2 className="h-7 w-7 text-white" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-xl p-6 border border-purple-100 hover:shadow-lg transition-shadow duration-300">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-bold text-gray-600 uppercase tracking-wide">Max Score</p>
                                <p className="text-3xl font-bold text-gray-900 mt-2">{totalMaxMarks}</p>
                            </div>
                            <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-md">
                                <Award className="h-7 w-7 text-white" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Form Card */}
            <div className={`bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden transition-all duration-700 delay-200 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
                <div className="bg-gradient-to-r from-gray-50 to-slate-50 px-6 py-5 border-b border-gray-100">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-md">
                            {editingId ? <Edit2 className="h-5 w-5 text-white" /> : <Plus className="h-5 w-5 text-white" />}
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-gray-900">
                                {editingId ? "Edit Section" : "Add New Section"}
                            </h2>
                            <p className="text-sm text-gray-600 font-medium">
                                {editingId ? "Update section details" : "Create a new evaluation category"}
                            </p>
                        </div>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="md:col-span-1">
                            <label className="block text-sm font-bold text-gray-700 mb-2">
                                Section Name
                            </label>
                            <div className="relative">
                                <FileText className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                                <input
                                    value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                                    placeholder="e.g. Customer Service, Teamwork"
                                    required
                                />
                            </div>
                        </div>

                        <div className="md:col-span-1">
                            <label className="block text-sm font-bold text-gray-700 mb-2">
                                Maximum Points
                            </label>
                            <div className="relative">
                                <Award className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                                <input
                                    type="number"
                                    min="1"
                                    value={formData.maxMarks}
                                    onChange={e => setFormData({ ...formData, maxMarks: e.target.value })}
                                    className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                                    placeholder="e.g. 100"
                                    required
                                />
                            </div>
                        </div>
                    </div>

                    <div className="flex gap-3 mt-6">
                        <button 
                            type="submit" 
                            className="group flex items-center justify-center gap-2 flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-3 rounded-lg hover:from-blue-700 hover:to-indigo-700 font-semibold shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105"
                        >
                            {editingId ? (
                                <>
                                    <Save className="h-5 w-5 group-hover:scale-110 transition-transform duration-200" />
                                    <span>Update Section</span>
                                </>
                            ) : (
                                <>
                                    <Plus className="h-5 w-5 group-hover:rotate-90 transition-transform duration-200" />
                                    <span>Add Section</span>
                                </>
                            )}
                        </button>

                        {editingId && (
                            <button
                                type="button"
                                onClick={handleCancel}
                                className="group flex items-center justify-center gap-2 px-6 py-3 border-2 border-gray-300 rounded-lg text-gray-700 font-semibold hover:bg-gray-50 hover:border-gray-400 transition-all duration-200"
                            >
                                <X className="h-5 w-5 group-hover:rotate-90 transition-transform duration-200" />
                                <span>Cancel</span>
                            </button>
                        )}
                    </div>
                </form>
            </div>

            {/* Sections List */}
            <div className={`bg-white shadow-xl rounded-2xl overflow-hidden border border-gray-100 transition-all duration-700 delay-300 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
                <div className="bg-gradient-to-r from-gray-50 to-slate-50 px-6 py-5 border-b border-gray-100">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-md">
                            <Settings className="h-5 w-5 text-white" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-gray-900">Configured Sections</h2>
                            <p className="text-sm text-gray-600 font-medium">Manage your evaluation categories</p>
                        </div>
                    </div>
                </div>

                {loading ? (
                    <div className="flex items-center justify-center py-12">
                        <div className="text-center">
                            <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>
                            <p className="text-gray-600 font-medium">Loading sections...</p>
                        </div>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gradient-to-r from-gray-50 to-slate-50">
                                <tr>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                                        Section Name
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                                        Maximum Points
                                    </th>
                                    <th className="px-6 py-4 text-right text-xs font-bold text-gray-700 uppercase tracking-wider">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-100">
                                {sections.map((section, index) => (
                                    <tr 
                                        key={section.id} 
                                        className="hover:bg-gray-50 transition-colors duration-200"
                                        style={{ animationDelay: `${index * 50}ms` }}
                                    >
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center text-white font-bold shadow-md">
                                                    {section.name.charAt(0)}
                                                </div>
                                                <div>
                                                    <div className="text-sm font-bold text-gray-900">{section.name}</div>
                                                    <div className="text-xs text-gray-500 font-medium">Evaluation Category</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center gap-2">
                                                <div className="px-4 py-2 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border border-green-200">
                                                    <div className="flex items-center gap-2">
                                                        <Award className="h-4 w-4 text-green-600" />
                                                        <span className="text-lg font-bold text-gray-900">{section.maxMarks}</span>
                                                        <span className="text-xs text-gray-600 font-medium">points</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <button 
                                                onClick={() => handleEdit(section)} 
                                                className="group inline-flex items-center gap-1.5 text-blue-600 hover:text-blue-800 mr-4 transition-colors duration-200"
                                            >
                                                <Edit2 className="h-4 w-4 group-hover:scale-110 transition-transform duration-200" />
                                                <span className="font-semibold">Edit</span>
                                            </button>
                                            <button 
                                                onClick={() => handleDelete(section.id)} 
                                                className="group inline-flex items-center gap-1.5 text-red-600 hover:text-red-800 transition-colors duration-200"
                                            >
                                                <Trash2 className="h-4 w-4 group-hover:scale-110 transition-transform duration-200" />
                                                <span className="font-semibold">Delete</span>
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                                {sections.length === 0 && (
                                    <tr>
                                        <td colSpan="3" className="px-6 py-12 text-center">
                                            <Settings className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                                            <p className="text-gray-500 font-medium">No sections configured yet.</p>
                                            <p className="text-sm text-gray-400 mt-1">Create your first evaluation section above.</p>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Info Card */}
            {sections.length > 0 && (
                <div className={`bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100 transition-all duration-700 delay-[400ms] ${isLoaded ? 'opacity-100' : 'opacity-0'}`}>
                    <div className="flex items-start gap-4">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center flex-shrink-0 shadow-md">
                            <Target className="h-5 w-5 text-white" />
                        </div>
                        <div className="flex-1">
                            <h3 className="font-bold text-gray-900 mb-1">Evaluation Framework</h3>
                            <p className="text-sm text-gray-700">
                                You have configured <span className="font-bold text-blue-700">{sections.length}</span> evaluation {sections.length === 1 ? 'section' : 'sections'} with a total maximum score of <span className="font-bold text-blue-700">{totalMaxMarks}</span> points. Workers will be assessed across these categories.
                            </p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}