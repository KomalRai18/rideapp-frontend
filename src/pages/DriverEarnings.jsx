import React, { useState, useEffect } from "react";
import api from "../api";
import { useNavigate } from "react-router-dom";
import {
    ArrowLeft,
    User,
    DollarSign,
    Car,
    TrendingUp,
    Calendar,
    Loader2,
    AlertCircle,
    ChevronRight,
    Wallet
} from "lucide-react";

const DriverEarnings = () => {
    const [drivers, setDrivers] = useState([]);
    const [allRides, setAllRides] = useState([]);
    const [selectedDriverId, setSelectedDriverId] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const navigate = useNavigate();

    useEffect(() => {
        fetchInitialData();
    }, []);

    const fetchInitialData = async () => {
        setLoading(true);
        try {
            const [driversRes, ridesRes] = await Promise.all([
                api.get("/driver"),
                api.get("/rides")
            ]);
            setDrivers(driversRes.data);
            setAllRides(ridesRes.data);
        } catch (err) {
            console.error(err);
            setError("Unable to sync financial data. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const selectedDriver = drivers.find(d => d.id === parseInt(selectedDriverId));

    const driverRides = allRides.filter(ride =>
        ride.driver?.id === parseInt(selectedDriverId) && ride.endedAt
    );

    const totalEarnings = driverRides.reduce((sum, ride) => sum + (parseFloat(ride.totalAmount) || 0), 0);
    const totalDistance = driverRides.reduce((sum, ride) => sum + (parseFloat(ride.distance) || 0), 0);
    const totalHours = driverRides.reduce((sum, ride) => sum + (parseFloat(ride.hours) || 0), 0);

    if (loading) {
        return (
            <div className="min-h-screen bg-[#0a0a0a] flex flex-col items-center justify-center gap-4 text-white">
                <Loader2 className="animate-spin text-purple-500" size={48} />
                <p className="text-gray-400 animate-pulse text-lg">Accessing financial ledger...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#0a0a0a] text-white p-4 sm:p-8">
            <div className="max-w-6xl mx-auto space-y-10">
                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                    <div className="space-y-4">
                        <button
                            onClick={() => navigate("/dashboard")}
                            className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors group"
                        >
                            <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
                            <span>Dashboard</span>
                        </button>
                        <h1 className="text-5xl font-black tracking-tight flex items-center gap-4">
                            <Wallet className="text-purple-500" size={40} />
                            Earnings Hub
                        </h1>
                    </div>

                    <div className="relative w-full md:w-72">
                        <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" size={18} />
                        <select
                            value={selectedDriverId}
                            onChange={(e) => setSelectedDriverId(e.target.value)}
                            className="w-full pl-12 pr-10 py-4 bg-white/5 border border-white/10 rounded-2xl text-white appearance-none focus:ring-2 focus:ring-purple-500/50 outline-none transition-all font-bold"
                        >
                            <option value="" className="bg-neutral-900">Select Driver Profile</option>
                            {drivers.map(d => (
                                <option key={d.id} value={d.id} className="bg-neutral-900">{d.name}</option>
                            ))}
                        </select>
                        <ChevronRight className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 rotate-90" size={18} />
                    </div>
                </div>

                {error && (
                    <div className="flex items-center gap-3 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-400">
                        <AlertCircle size={20} />
                        <p>{error}</p>
                    </div>
                )}

                {!selectedDriverId ? (
                    <div className="bg-white/5 border border-white/10 rounded-3xl p-24 text-center space-y-4">
                        <div className="w-20 h-20 bg-purple-500/10 rounded-full flex items-center justify-center mx-auto text-purple-400">
                            <TrendingUp size={40} />
                        </div>
                        <h3 className="text-2xl font-bold text-white">Financial Insights Await</h3>
                        <p className="text-gray-500 max-w-sm mx-auto">Select a driver from the dropdown above to analyze their performance and total revenue contribution.</p>
                    </div>
                ) : (
                    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        {/* Earnings Hero */}
                        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                            <div className="lg:col-span-2 p-10 bg-gradient-to-br from-purple-600 to-blue-600 rounded-[2.5rem] shadow-2xl shadow-purple-900/30 relative overflow-hidden group">
                                <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform">
                                    <DollarSign size={160} />
                                </div>
                                <p className="text-purple-200 font-bold uppercase tracking-widest text-xs mb-2">Aggregate Earnings</p>
                                <p className="text-7xl font-black text-white tracking-tighter mb-8">
                                    ${totalEarnings.toFixed(2)}
                                </p>
                                <div className="flex items-center gap-2 text-white/80 font-medium">
                                    <TrendingUp size={18} />
                                    <span>Calculated from {driverRides.length} completed rides</span>
                                </div>
                            </div>

                            <div className="p-10 bg-white/5 border border-white/10 rounded-[2.5rem] space-y-2 flex flex-col justify-center">
                                <p className="text-gray-500 font-bold uppercase tracking-widest text-xs">Distance Logged</p>
                                <p className="text-4xl font-black text-white tracking-tight">{totalDistance.toFixed(1)} <span className="text-xl text-gray-500">mi</span></p>
                            </div>

                            <div className="p-10 bg-white/5 border border-white/10 rounded-[2.5rem] space-y-2 flex flex-col justify-center">
                                <p className="text-gray-500 font-bold uppercase tracking-widest text-xs">Active Hours</p>
                                <p className="text-4xl font-black text-white tracking-tight">{totalHours.toFixed(1)} <span className="text-xl text-gray-500">hrs</span></p>
                            </div>
                        </div>

                        {/* Performance Ledger */}
                        <div className="space-y-6">
                            <div className="flex items-center justify-between">
                                <h3 className="text-2xl font-bold text-white flex items-center gap-3">
                                    <Calendar className="text-purple-400" size={24} />
                                    Settlement History
                                </h3>
                            </div>

                            <div className="grid grid-cols-1 gap-4">
                                {driverRides.length > 0 ? (
                                    driverRides.map(ride => (
                                        <div
                                            key={ride.id}
                                            onClick={() => navigate(`/rides/${ride.id}`)}
                                            className="p-6 bg-white/5 border border-white/5 hover:border-white/20 transition-all rounded-2xl flex flex-col sm:flex-row justify-between items-center gap-6 group cursor-pointer"
                                        >
                                            <div className="flex items-center gap-5">
                                                <div className="w-12 h-12 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-400 border border-purple-500/10 font-bold group-hover:bg-purple-600 group-hover:text-white transition-all">
                                                    #{ride.id}
                                                </div>
                                                <div>
                                                    <p className="font-bold text-white">Ride Completion</p>
                                                    <p className="text-sm text-gray-500">{new Date(ride.endedAt).toLocaleDateString()} at {new Date(ride.endedAt).toLocaleTimeString()}</p>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-10">
                                                <div className="text-right hidden sm:block">
                                                    <p className="text-xs font-bold text-gray-500 uppercase tracking-widest leading-none mb-1">Fare Model</p>
                                                    <p className="text-sm text-gray-300 font-medium">{ride.fareType}</p>
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-xs font-bold text-gray-500 uppercase tracking-widest leading-none mb-1">Revenue</p>
                                                    <p className="text-xl font-black text-green-400">+${Number(ride.totalAmount).toFixed(2)}</p>
                                                </div>
                                                <ChevronRight className="text-gray-700 group-hover:text-white group-hover:translate-x-1 transition-all" size={20} />
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="text-center py-20 bg-white/5 rounded-3xl border border-dashed border-white/10">
                                        <p className="text-gray-500">No completed transactions found for this driver.</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default DriverEarnings;
