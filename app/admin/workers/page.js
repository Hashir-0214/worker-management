"use client";
import { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import { ref, onValue, set, remove, update } from "firebase/database";
import { initializeApp, getApp, getApps } from "firebase/app";
import { getAuth, createUserWithEmailAndPassword } from "firebase/auth";
import { 
    UserPlus, 
    Edit2, 
    Trash2, 
    Search, 
    Filter,
    X,
    Users,
    Award,
    Building2,
    CheckCircle2,
    XCircle,
    Save,
    AlertCircle
} from "lucide-react";

export default function ManageWorkers() {
    const [workers, setWorkers] = useState([]);
    const [filteredWorkers, setFilteredWorkers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [isLoaded, setIsLoaded] = useState(false);
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        workerId: "",
        status: "active",
        department: "",
    });
    const [editingId, setEditingId] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {
        setTimeout(() => setIsLoaded(true), 100);
        
        const workersRef = ref(db, "workers");
        const unsubscribe = onValue(workersRef, (snapshot) => {
            const data = snapshot.val();
            if (data) {
                setWorkers(Object.entries(data).map(([key, val]) => ({ id: key, ...val })));
            } else {
                setWorkers([]);
            }
            setLoading(false);
        });
        return () => unsubscribe();
    }, []);

    useEffect(() => {
        let filtered = workers;

        if (searchTerm) {
            filtered = filtered.filter(w => 
                w.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                w.workerId.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (w.department && w.department.toLowerCase().includes(searchTerm.toLowerCase()))
            );
        }

        if (statusFilter !== "all") {
            filtered = filtered.filter(w => w.status === statusFilter);
        }

        setFilteredWorkers(filtered);
    }, [workers, searchTerm, statusFilter]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        try {
            if (editingId) {
                const updates = {
                    name: formData.name,
                    status: formData.status,
                    department: formData.department,
                    updatedAt: new Date().toISOString()
                };
                await update(ref(db, `workers/${editingId}`), updates);
            } else {
                const mainApp = getApp();
                const config = mainApp.options;
                let secondaryApp;
                try {
                    secondaryApp = getApp("Secondary");
                } catch (e) {
                    secondaryApp = initializeApp(config, "Secondary");
                }

                const secondaryAuth = getAuth(secondaryApp);
                const userCredential = await createUserWithEmailAndPassword(secondaryAuth, formData.email, formData.password);
                const uid = userCredential.user.uid;

                const workerId = formData.workerId || uid;
                const newWorker = {
                    name: formData.name,
                    email: formData.email,
                    workerId: workerId,
                    uid: uid,
                    status: formData.status,
                    department: formData.department,
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString(),
                    totalScore: 0
                };

                await set(ref(db, `workers/${workerId}`), newWorker);
                await set(ref(db, `users/${uid}`), {
                    email: formData.email,
                    role: "worker",
                    workerId: workerId
                });
            }
            closeModal();
        } catch (err) {
            console.error(err);
            setError(err.message);
        }
    };

    const handleEdit = (worker) => {
        setEditingId(worker.id);
        setFormData({
            name: worker.name,
            email: worker.email,
            password: "",
            workerId: worker.workerId,
            status: worker.status,
            department: worker.department || ""
        });
        setShowModal(true);
    };

    const handleDelete = async (workerId) => {
        if (confirm("Are you sure you want to delete this worker? This action cannot be undone.")) {
            await remove(ref(db, `workers/${workerId}`));
            const worker = workers.find(w => w.id === workerId);
            if (worker && worker.uid) {
                await remove(ref(db, `users/${worker.uid}`));
            }
        }
    };

    const closeModal = () => {
        setShowModal(false);
        setEditingId(null);
        setFormData({ name: "", email: "", password: "", workerId: "", status: "active", department: "" });
        setError("");
    };

    const stats = {
        total: workers.length,
        active: workers.filter(w => w.status === "active").length,
        inactive: workers.filter(w => w.status === "inactive").length,
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className={`transition-all duration-700 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'}`}>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                    <div>
                        <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                            Worker Management
                        </h1>
                        <p className="text-gray-600 mt-1 font-medium">Manage your workforce and employee records</p>
                    </div>
                    <button
                        onClick={() => setShowModal(true)}
                        className="group flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-3 rounded-xl hover:from-blue-700 hover:to-indigo-700 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
                    >
                        <UserPlus className="h-5 w-5 group-hover:rotate-12 transition-transform duration-300" />
                        <span className="font-semibold">Add Worker</span>
                    </button>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                    <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100 hover:shadow-lg transition-shadow duration-300">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-bold text-gray-600 uppercase tracking-wide">Total Workers</p>
                                <p className="text-3xl font-bold text-gray-900 mt-2">{stats.total}</p>
                            </div>
                            <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-md">
                                <Users className="h-7 w-7 text-white" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-6 border border-green-100 hover:shadow-lg transition-shadow duration-300">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-bold text-gray-600 uppercase tracking-wide">Active</p>
                                <p className="text-3xl font-bold text-gray-900 mt-2">{stats.active}</p>
                            </div>
                            <div className="w-14 h-14 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center shadow-md">
                                <CheckCircle2 className="h-7 w-7 text-white" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-gradient-to-br from-red-50 to-rose-50 rounded-xl p-6 border border-red-100 hover:shadow-lg transition-shadow duration-300">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-bold text-gray-600 uppercase tracking-wide">Inactive</p>
                                <p className="text-3xl font-bold text-gray-900 mt-2">{stats.inactive}</p>
                            </div>
                            <div className="w-14 h-14 bg-gradient-to-br from-red-500 to-rose-600 rounded-xl flex items-center justify-center shadow-md">
                                <XCircle className="h-7 w-7 text-white" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Search and Filter */}
            <div className={`bg-white rounded-xl shadow-lg border border-gray-100 p-6 transition-all duration-700 delay-200 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
                <div className="flex flex-col md:flex-row gap-4">
                    <div className="flex-1 relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search by name, ID, or department..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                        />
                    </div>
                    <div className="relative">
                        <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="pl-10 pr-8 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 appearance-none bg-white cursor-pointer"
                        >
                            <option value="all">All Status</option>
                            <option value="active">Active</option>
                            <option value="inactive">Inactive</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Workers Table */}
            {loading ? (
                <div className="flex items-center justify-center py-12">
                    <div className="text-center">
                        <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>
                        <p className="text-gray-600 font-medium">Loading workers...</p>
                    </div>
                </div>
            ) : (
                <div className={`bg-white shadow-xl rounded-xl overflow-hidden border border-gray-100 transition-all duration-700 delay-300 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gradient-to-r from-gray-50 to-slate-50">
                                <tr>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                                        Worker Details
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                                        Status
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                                        Department
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                                        Performance
                                    </th>
                                    <th className="px-6 py-4 text-right text-xs font-bold text-gray-700 uppercase tracking-wider">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-100">
                                {filteredWorkers.map((worker, index) => (
                                    <tr 
                                        key={worker.id} 
                                        className="hover:bg-gray-50 transition-colors duration-200"
                                        style={{ animationDelay: `${index * 50}ms` }}
                                    >
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center text-white font-bold shadow-md">
                                                    {worker.name.charAt(0)}
                                                </div>
                                                <div>
                                                    <div className="text-sm font-bold text-gray-900">{worker.name}</div>
                                                    <div className="text-sm text-gray-500 font-medium">ID: {worker.workerId}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold ${
                                                worker.status === 'active' 
                                                    ? 'bg-green-100 text-green-800' 
                                                    : 'bg-red-100 text-red-800'
                                            }`}>
                                                {worker.status === 'active' ? (
                                                    <CheckCircle2 className="h-3.5 w-3.5" />
                                                ) : (
                                                    <XCircle className="h-3.5 w-3.5" />
                                                )}
                                                {worker.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center gap-2 text-sm text-gray-700">
                                                <Building2 className="h-4 w-4 text-gray-400" />
                                                <span className="font-medium">{worker.department || "-"}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center gap-2">
                                                <Award className="h-4 w-4 text-amber-500" />
                                                <span className="text-sm font-bold text-gray-900">{worker.totalScore || 0}</span>
                                                <span className="text-xs text-gray-500 font-medium">points</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <button 
                                                onClick={() => handleEdit(worker)} 
                                                className="group inline-flex items-center gap-1.5 text-blue-600 hover:text-blue-800 mr-4 transition-colors duration-200"
                                            >
                                                <Edit2 className="h-4 w-4 group-hover:scale-110 transition-transform duration-200" />
                                                <span className="font-semibold">Edit</span>
                                            </button>
                                            <button 
                                                onClick={() => handleDelete(worker.id)} 
                                                className="group inline-flex items-center gap-1.5 text-red-600 hover:text-red-800 transition-colors duration-200"
                                            >
                                                <Trash2 className="h-4 w-4 group-hover:scale-110 transition-transform duration-200" />
                                                <span className="font-semibold">Delete</span>
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                                {filteredWorkers.length === 0 && (
                                    <tr>
                                        <td colSpan="5" className="px-6 py-12 text-center">
                                            <Users className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                                            <p className="text-gray-500 font-medium">No workers found.</p>
                                            <p className="text-sm text-gray-400 mt-1">Try adjusting your search or filters.</p>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md transform transition-all duration-300 animate-scale-in">
                        {/* Modal Header */}
                        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-5 rounded-t-2xl flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                                    {editingId ? <Edit2 className="h-5 w-5 text-white" /> : <UserPlus className="h-5 w-5 text-white" />}
                                </div>
                                <h2 className="text-xl font-bold text-white">
                                    {editingId ? "Edit Worker" : "Add New Worker"}
                                </h2>
                            </div>
                            <button
                                onClick={closeModal}
                                className="text-white/80 hover:text-white hover:bg-white/20 rounded-lg p-2 transition-all duration-200"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        {/* Modal Body */}
                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            {error && (
                                <div className="flex items-center gap-2 p-4 bg-red-50 border border-red-200 rounded-lg">
                                    <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0" />
                                    <p className="text-sm text-red-800 font-medium">{error}</p>
                                </div>
                            )}

                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">Full Name</label>
                                <input 
                                    name="name" 
                                    value={formData.name} 
                                    onChange={handleChange} 
                                    required 
                                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200" 
                                    placeholder="Enter worker name"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">Worker ID</label>
                                <input 
                                    name="workerId" 
                                    value={formData.workerId} 
                                    onChange={handleChange} 
                                    disabled={!!editingId} 
                                    required 
                                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-50 disabled:text-gray-500 transition-all duration-200" 
                                    placeholder="e.g., EMP001"
                                />
                            </div>

                            {!editingId && (
                                <>
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2">Email Address</label>
                                        <input 
                                            type="email" 
                                            name="email" 
                                            value={formData.email} 
                                            onChange={handleChange} 
                                            required 
                                            className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200" 
                                            placeholder="worker@company.com"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2">Password</label>
                                        <input 
                                            type="password" 
                                            name="password" 
                                            value={formData.password} 
                                            onChange={handleChange} 
                                            required 
                                            className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200" 
                                            placeholder="••••••••"
                                        />
                                    </div>
                                </>
                            )}

                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">Department</label>
                                <input 
                                    name="department" 
                                    value={formData.department} 
                                    onChange={handleChange} 
                                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200" 
                                    placeholder="e.g., Sales, IT, HR"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">Status</label>
                                <select 
                                    name="status" 
                                    value={formData.status} 
                                    onChange={handleChange} 
                                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                                >
                                    <option value="active">Active</option>
                                    <option value="inactive">Inactive</option>
                                </select>
                            </div>

                            <div className="flex gap-3 pt-4">
                                <button 
                                    type="button" 
                                    onClick={closeModal} 
                                    className="flex-1 px-4 py-3 border-2 border-gray-300 rounded-lg text-gray-700 font-semibold hover:bg-gray-50 hover:border-gray-400 transition-all duration-200"
                                >
                                    Cancel
                                </button>
                                <button 
                                    type="submit" 
                                    className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-lg hover:from-blue-700 hover:to-indigo-700 shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105"
                                >
                                    <Save className="h-4 w-4" />
                                    <span>{editingId ? "Update" : "Create"}</span>
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <style jsx>{`
                @keyframes fade-in {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }
                @keyframes scale-in {
                    from { 
                        opacity: 0;
                        transform: scale(0.9);
                    }
                    to { 
                        opacity: 1;
                        transform: scale(1);
                    }
                }
                .animate-fade-in {
                    animation: fade-in 0.2s ease-out;
                }
                .animate-scale-in {
                    animation: scale-in 0.3s ease-out;
                }
            `}</style>
        </div>
    );
}