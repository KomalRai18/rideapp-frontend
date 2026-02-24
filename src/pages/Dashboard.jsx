import React, { useState, useEffect } from "react";
import api from "../api";
import { useNavigate } from "react-router-dom";
import {
    LayoutDashboard,
    LogOut,
    User,
    Car,
    MapPin,
    Filter,
    Loader2,
    AlertCircle,
    Clock,
    CheckCircle2,
    CircleDot,
    PlusCircle,
    TrendingUp,
    UserPlus,
    X,
    Mail
} from "lucide-react";

const Dashboard = () => {
    const [rides, setRides] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [filterStatus, setFilterStatus] = useState("All");
    const [isDriverModalOpen, setIsDriverModalOpen] = useState(false);
    const [isCreatingDriver, setIsCreatingDriver] = useState(false);
    const [driverForm, setDriverForm] = useState({ name: "", email: "" });
    const navigate = useNavigate();

    useEffect(() => {
        fetchRides();
    }, []);

    const fetchRides = async () => {
        setLoading(true);
        try {
            const response = await api.get("/rides");
            setRides(response.data);
        } catch (err) {
            console.error(err);
            setError("Failed to fetch rides. Please try again later.");
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem("token");
        navigate("/login");
    };

    const handleCreateDriver = async (e) => {
        e.preventDefault();
        setIsCreatingDriver(true);
        setError("");
        try {
            await api.post("/driver", driverForm);
            setIsDriverModalOpen(false);
            setDriverForm({ name: "", email: "" });
            // Optionally refresh a driver list if we had one on this page
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.message || "Failed to create driver.");
        } finally {
            setIsCreatingDriver(false);
        }
    };

    const getRideStatus = (ride) => {
        if (ride.endedAt) return "Completed";
        if (ride.startedAt) return "Started";
        return "Created";
    };

    const filteredRides = rides.filter(ride => {
        if (filterStatus === "All") return true;
        return getRideStatus(ride) === filterStatus;
    });

    const getStatusColor = (status) => {
        switch (status) {
            case "Completed": return "text-green-400 bg-green-500/10 border-green-500/20";
            case "Started": return "text-blue-400 bg-blue-500/10 border-blue-500/20";
            default: return "text-purple-400 bg-purple-500/10 border-purple-500/20";
        }
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case "Completed": return <CheckCircle2 size={16} />;
            case "Started": return <Clock size={16} />;
            default: return <CircleDot size={16} />;
        }
    };

    return (
        <div className="min-h-screen bg-[#0a0a0a] text-white">
            {/* Navbar */}
            <nav className="border-b border-white/10 bg-black/50 backdrop-blur-md sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        <div className="flex items-center gap-2">
                            <div className="p-2 bg-purple-600 rounded-lg shadow-lg shadow-purple-500/20">
                                <LayoutDashboard size={24} />
                            </div>
                            <span className="text-xl font-bold bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
                                RideFlow Admin
                            </span>
                        </div>
                        <div className="flex items-center gap-6">
                            <button
                                onClick={() => navigate("/earnings")}
                                className="hidden md:flex items-center gap-2 px-4 py-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition-all text-sm font-medium"
                            >
                                <TrendingUp size={18} />
                                <span>Earnings</span>
                            </button>
                            <button
                                onClick={handleLogout}
                                className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 rounded-lg transition-all text-sm font-medium border border-white/10 active:scale-95"
                            >
                                <LogOut size={18} />
                                <span>Logout</span>
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
                <div className="space-y-8">
                    {/* Header */}
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
                        <div>
                            <h2 className="text-4xl font-bold tracking-tight">Analytics</h2>
                            <p className="text-gray-400 mt-2">Real-time overview of your ride network.</p>
                        </div>

                        <div className="flex flex-col sm:flex-row items-center gap-4">
                            <button
                                onClick={() => setIsDriverModalOpen(true)}
                                className="flex items-center gap-2 px-5 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-sm font-bold transition-all active:scale-95"
                            >
                                <UserPlus size={18} />
                                <span>Create Driver</span>
                            </button>

                            <button
                                onClick={() => navigate("/rides/create")}
                                className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 rounded-xl text-sm font-bold shadow-lg shadow-purple-500/20 transition-all active:scale-95"
                            >
                                <PlusCircle size={18} />
                                <span>Create New Ride</span>
                            </button>

                            {/* Filter Tabs */}
                            <div className="flex p-1 bg-white/5 rounded-xl border border-white/10">
                                {["All", "Created", "Started", "Completed"].map((status) => (
                                    <button
                                        key={status}
                                        onClick={() => setFilterStatus(status)}
                                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${filterStatus === status
                                            ? "bg-purple-600 text-white shadow-lg shadow-purple-500/20"
                                            : "text-gray-400 hover:text-white hover:bg-white/5"
                                            }`}
                                    >
                                        {status}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {error && (
                        <div className="flex items-center gap-3 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-400">
                            <AlertCircle size={20} />
                            <p>{error}</p>
                        </div>
                    )}

                    {/* Table Container */}
                    <div className="bg-white/5 border border-white/10 rounded-3xl overflow-hidden backdrop-blur-sm">
                        {loading ? (
                            <div className="flex flex-col items-center justify-center py-24 gap-4">
                                <Loader2 className="animate-spin text-purple-500" size={48} />
                                <p className="text-gray-400 animate-pulse">Fetching ride data...</p>
                            </div>
                        ) : filteredRides.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="bg-white/5 border-b border-white/10">
                                            <th className="px-6 py-4 text-sm font-semibold text-gray-400">Driver</th>
                                            <th className="px-6 py-4 text-sm font-semibold text-gray-400">Fare Type</th>
                                            <th className="px-6 py-4 text-sm font-semibold text-gray-400">Status</th>
                                            <th className="px-6 py-4 text-sm font-semibold text-gray-400 text-right">Total Amount</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/5">
                                        {filteredRides.map((ride) => {
                                            const status = getRideStatus(ride);
                                            return (
                                                <tr
                                                    key={ride.id}
                                                    onClick={() => navigate(`/rides/${ride.id}`)}
                                                    className="hover:bg-white/5 transition-colors group cursor-pointer"
                                                >
                                                    <td className="px-6 py-4">
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500/20 to-blue-500/20 flex items-center justify-center text-purple-400 border border-purple-500/10 font-bold">
                                                                {ride.driver?.name?.charAt(0) || "D"}
                                                            </div>
                                                            <div>
                                                                <p className="font-semibold text-white group-hover:text-purple-400 transition-colors">
                                                                    {ride.driver?.name || "Unknown Driver"}
                                                                </p>
                                                                <p className="text-xs text-gray-500">{ride.driver?.email}</p>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <span className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-xs font-medium text-gray-300">
                                                            {ride.fareType}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-bold w-fit ${getStatusColor(status)}`}>
                                                            {getStatusIcon(status)}
                                                            {status}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 text-right">
                                                        <span className="text-lg font-mono font-bold text-white">
                                                            {ride.totalAmount ? `$${Number(ride.totalAmount).toFixed(2)}` : "-"}
                                                        </span>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center py-24 text-gray-500 gap-2">
                                <Car size={48} className="opacity-20" />
                                <p className="text-lg font-medium">No rides found</p>
                                <p className="text-sm">Try adjusting your filters or check back later.</p>
                            </div>
                        )}
                    </div>
                </div>
            </main>

            {/* Create Driver Modal */}
            {isDriverModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <div
                        className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300"
                        onClick={() => setIsDriverModalOpen(false)}
                    />
                    <div className="relative w-full max-w-md bg-neutral-900 border border-white/10 rounded-3xl shadow-2xl p-8 animate-in zoom-in-95 duration-300">
                        <div className="flex justify-between items-start mb-6">
                            <div>
                                <h3 className="text-2xl font-bold text-white">New Driver</h3>
                                <p className="text-gray-400 text-sm mt-1">Register a new driver to the network.</p>
                            </div>
                            <button
                                onClick={() => setIsDriverModalOpen(false)}
                                className="p-2 hover:bg-white/5 rounded-lg transition-colors text-gray-500 hover:text-white"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleCreateDriver} className="space-y-6">
                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-gray-400">Full Name</label>
                                    <div className="relative group">
                                        <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-purple-400 transition-colors" size={18} />
                                        <input
                                            type="text"
                                            required
                                            value={driverForm.name}
                                            onChange={(e) => setDriverForm({ ...driverForm, name: e.target.value })}
                                            className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:ring-2 focus:ring-purple-500/50 transition-all"
                                            placeholder="John Doe"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-gray-400">Email Address</label>
                                    <div className="relative group">
                                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-blue-400 transition-colors" size={18} />
                                        <input
                                            type="email"
                                            required
                                            value={driverForm.email}
                                            onChange={(e) => setDriverForm({ ...driverForm, email: e.target.value })}
                                            className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
                                            placeholder="john@example.com"
                                        />
                                    </div>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={isCreatingDriver}
                                className="w-full flex items-center justify-center gap-2 py-4 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-bold rounded-2xl transition-all active:scale-95 disabled:opacity-50"
                            >
                                {isCreatingDriver ? <Loader2 className="animate-spin" size={20} /> : <UserPlus size={20} />}
                                <span>Register Driver</span>
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Dashboard;
