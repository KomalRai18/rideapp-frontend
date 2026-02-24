import React, { useState, useEffect } from "react";
import api from "../api";
import { useParams, useNavigate } from "react-router-dom";
import {
    ArrowLeft,
    Car,
    User,
    Clock,
    CheckCircle2,
    CircleDot,
    MapPin,
    DollarSign,
    Loader2,
    AlertCircle,
    Play,
    Flag,
    Calendar,
    CreditCard
} from "lucide-react";

const RideDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [ride, setRide] = useState(null);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [error, setError] = useState("");
    const [endForm, setEndForm] = useState({
        distance: "",
        hours: "",
    });

    useEffect(() => {
        fetchRideDetails();
    }, [id]);

    const fetchRideDetails = async () => {
        setLoading(true);
        try {
            const response = await api.get(`/rides/${id}`);
            setRide(response.data);
        } catch (err) {
            console.error(err);
            setError("Failed to load ride details. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const handleStartRide = async () => {
        setActionLoading(true);
        try {
            await api.patch(`/rides/${id}/start`);
            await fetchRideDetails();
        } catch (err) {
            setError(err.response?.data?.message || "Failed to start ride.");
        } finally {
            setActionLoading(false);
        }
    };

    const handleEndRide = async (e) => {
        e.preventDefault();
        setActionLoading(true);
        try {
            const payload = {
                distance: endForm.distance ? parseFloat(endForm.distance) : undefined,
                hours: endForm.hours ? parseFloat(endForm.hours) : undefined,
            };
            await api.patch(`/rides/${id}/end`, payload);
            await fetchRideDetails();
        } catch (err) {
            setError(err.response?.data?.message || "Failed to end ride.");
        } finally {
            setActionLoading(false);
        }
    };

    const getRideStatus = (r) => {
        if (r.endedAt) return "Completed";
        if (r.startedAt) return "Started";
        return "Created";
    };

    const getStatusStyle = (status) => {
        switch (status) {
            case "Completed": return "text-green-400 bg-green-500/10 border-green-500/20";
            case "Started": return "text-blue-400 bg-blue-500/10 border-blue-500/20";
            default: return "text-purple-400 bg-purple-500/10 border-purple-500/20";
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[#0a0a0a] flex flex-col items-center justify-center gap-4 text-white">
                <Loader2 className="animate-spin text-purple-500" size={48} />
                <p className="text-gray-400 animate-pulse text-lg">Loading ride insights...</p>
            </div>
        );
    }

    if (!ride) {
        return (
            <div className="min-h-screen bg-[#0a0a0a] flex flex-col items-center justify-center p-8 text-neutral-400 gap-4">
                <AlertCircle size={64} className="text-red-500/50" />
                <h2 className="text-2xl font-bold text-white">Ride Not Found</h2>
                <p>The ride record you're looking for doesn't exist or was removed.</p>
                <button
                    onClick={() => navigate("/dashboard")}
                    className="mt-4 px-6 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-white transition-all"
                >
                    Return to Dashboard
                </button>
            </div>
        );
    }

    const status = getRideStatus(ride);

    return (
        <div className="min-h-screen bg-[#0a0a0a] text-white p-4 sm:p-8">
            <div className="max-w-5xl mx-auto space-y-8">
                {/* Navigation & Header */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
                    <div className="space-y-4">
                        <button
                            onClick={() => navigate("/dashboard")}
                            className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors group"
                        >
                            <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
                            <span>Back to Dashboard</span>
                        </button>
                        <div className="flex items-center gap-4">
                            <h1 className="text-4xl font-black">Ride #{ride.id}</h1>
                            <div className={`flex items-center gap-2 px-4 py-1.5 rounded-full border text-xs font-bold ${getStatusStyle(status)}`}>
                                {status === "Completed" ? <CheckCircle2 size={16} /> : status === "Started" ? <Clock size={16} /> : <CircleDot size={16} />}
                                {status}
                            </div>
                        </div>
                    </div>

                    {/* Actions at top for quick access */}
                    {status === "Created" && (
                        <button
                            onClick={handleStartRide}
                            disabled={actionLoading}
                            className="flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold rounded-2xl shadow-xl shadow-blue-900/40 transition-all active:scale-95 disabled:opacity-50"
                        >
                            {actionLoading ? <Loader2 className="animate-spin" /> : <Play size={20} />}
                            <span>Start Ride Now</span>
                        </button>
                    )}
                </div>

                {error && (
                    <div className="flex items-center gap-3 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-400 animate-in fade-in slide-in-from-top-2">
                        <AlertCircle size={20} />
                        <p>{error}</p>
                    </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Main Content Column */}
                    <div className="lg:col-span-2 space-y-8">
                        {/* Driver & Ride Details */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="p-8 bg-white/5 border border-white/10 rounded-3xl space-y-6">
                                <div className="flex items-center gap-3 text-purple-400">
                                    <User size={24} />
                                    <h3 className="text-xl font-bold text-white">Driver Insights</h3>
                                </div>
                                <div className="flex items-center gap-4">
                                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500/20 to-blue-500/20 flex items-center justify-center text-2xl font-black text-purple-400 border border-purple-500/10">
                                        {ride.driver?.name?.charAt(0)}
                                    </div>
                                    <div>
                                        <p className="text-lg font-bold text-white leading-tight">{ride.driver?.name}</p>
                                        <p className="text-sm text-neutral-500">{ride.driver?.email}</p>
                                        <div className="mt-2 flex items-center gap-2 text-xs text-green-400 font-bold bg-green-400/10 w-fit px-2 py-0.5 rounded-full">
                                            <CheckCircle2 size={12} /> Verified Driver
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="p-8 bg-white/5 border border-white/10 rounded-3xl space-y-6">
                                <div className="flex items-center gap-3 text-blue-400">
                                    <CreditCard size={24} />
                                    <h3 className="text-xl font-bold text-white">Fare Model</h3>
                                </div>
                                <div className="space-y-3">
                                    <p className="text-sm text-neutral-400 flex justify-between">Mode <span className="text-white font-bold">{ride.fareType}</span></p>
                                    {ride.baseRate > 0 && <p className="text-sm text-neutral-400 flex justify-between">Base Rate <span className="text-white font-bold">${Number(ride.baseRate).toFixed(2)}</span></p>}
                                    {ride.perMileRate > 0 && <p className="text-sm text-neutral-400 flex justify-between">Per Mile <span className="text-white font-bold">${Number(ride.perMileRate).toFixed(2)}</span></p>}
                                    {ride.hourlyRate > 0 && <p className="text-sm text-neutral-400 flex justify-between">Hourly Rate <span className="text-white font-bold">${Number(ride.hourlyRate).toFixed(2)}</span></p>}
                                </div>
                            </div>
                        </div>

                        {/* Timeline */}
                        <div className="p-8 bg-white/5 border border-white/10 rounded-3xl space-y-8">
                            <div className="flex items-center gap-3 text-neutral-300">
                                <Calendar size={24} />
                                <h3 className="text-xl font-bold text-white">Lifecycle Timeline</h3>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div className="space-y-1">
                                    <p className="text-xs font-bold text-neutral-500 uppercase tracking-widest">Requested At</p>
                                    <p className="text-sm text-neutral-200">{new Date(ride.createdAt).toLocaleString()}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-xs font-bold text-neutral-500 uppercase tracking-widest">Started At</p>
                                    <p className="text-sm text-neutral-200">{ride.startedAt ? new Date(ride.startedAt).toLocaleString() : "Not started yet"}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-xs font-bold text-neutral-500 uppercase tracking-widest">Completed At</p>
                                    <p className="text-sm text-neutral-200">{ride.endedAt ? new Date(ride.endedAt).toLocaleString() : "In progress"}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Dynamic Action/Summary */}
                    <div className="space-y-8">
                        {status === "Started" && (
                            <div className="p-8 bg-gradient-to-br from-neutral-900 to-black border border-white/10 rounded-3xl space-y-6 shadow-2xl">
                                <div className="flex items-center gap-3 text-emerald-400">
                                    <Flag size={24} />
                                    <h3 className="text-xl font-bold text-white">Conclude Ride</h3>
                                </div>
                                <p className="text-sm text-neutral-400">Enter final metrics to calculate the total fare and complete the ride.</p>

                                <form onSubmit={handleEndRide} className="space-y-4">
                                    {ride.fareType === "MILEAGE" && (
                                        <label className="block space-y-2">
                                            <span className="text-sm font-medium text-neutral-300">Total Distance (Miles)</span>
                                            <div className="relative">
                                                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500" size={18} />
                                                <input
                                                    type="number"
                                                    step="0.1"
                                                    required
                                                    value={endForm.distance}
                                                    onChange={(e) => setEndForm({ ...endForm, distance: e.target.value })}
                                                    className="block w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:ring-2 focus:ring-emerald-500/50 outline-none transition-all text-white"
                                                    placeholder="0.0"
                                                />
                                            </div>
                                        </label>
                                    )}

                                    {ride.fareType === "HOURLY" && (
                                        <label className="block space-y-2">
                                            <span className="text-sm font-medium text-neutral-300">Total Duration (Hours)</span>
                                            <div className="relative">
                                                <Clock className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500" size={18} />
                                                <input
                                                    type="number"
                                                    step="0.1"
                                                    required
                                                    value={endForm.hours}
                                                    onChange={(e) => setEndForm({ ...endForm, hours: e.target.value })}
                                                    className="block w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:ring-2 focus:ring-emerald-500/50 outline-none transition-all text-white"
                                                    placeholder="0.0"
                                                />
                                            </div>
                                        </label>
                                    )}

                                    <button
                                        type="submit"
                                        disabled={actionLoading}
                                        className="w-full flex items-center justify-center gap-2 py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-2xl shadow-xl shadow-emerald-900/40 transition-all active:scale-95 disabled:opacity-50"
                                    >
                                        {actionLoading ? <Loader2 className="animate-spin" /> : <CheckCircle2 size={20} />}
                                        <span>Calculate & Complete</span>
                                    </button>
                                </form>
                            </div>
                        )}

                        {status === "Completed" && (
                            <div className="p-8 bg-gradient-to-br from-neutral-900 to-black border border-white/10 rounded-3xl space-y-8 shadow-2xl relative overflow-hidden">
                                <div className="absolute top-0 right-0 p-4 opacity-5">
                                    <DollarSign size={120} />
                                </div>
                                <div className="space-y-2 relative z-10">
                                    <p className="text-xs font-black text-neutral-500 uppercase tracking-[0.2em]">Final Settlement</p>
                                    <p className="text-6xl font-black text-white tracking-tighter">
                                        ${Number(ride.totalAmount).toFixed(2)}
                                    </p>
                                </div>
                                <div className="pt-6 border-t border-white/10 space-y-4 relative z-10">
                                    {ride.distance > 0 && <p className="text-sm text-neutral-400 flex justify-between">Distance Covered <span>{ride.distance} miles</span></p>}
                                    {ride.hours > 0 && <p className="text-sm text-neutral-400 flex justify-between">Time Elapsed <span>{ride.hours} hrs</span></p>}
                                    <p className="text-sm text-neutral-400 flex justify-between italic">Billing Model <span>{ride.fareType}</span></p>
                                </div>
                                <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-2xl flex items-center gap-3 text-green-400 text-sm font-bold relative z-10">
                                    <CheckCircle2 size={20} />
                                    Fully Settled & Archived
                                </div>
                            </div>
                        )}

                        <div className="p-8 bg-white/5 border border-white/10 rounded-3xl space-y-4">
                            <h4 className="font-bold text-white flex items-center gap-2 text-sm text-neutral-400 uppercase tracking-widest">
                                <MapPin size={16} className="text-blue-400" /> System Metrics
                            </h4>
                            <p className="text-xs text-neutral-500 leading-relaxed">
                                This ride is accurately tracked within the RideFlow network. Fares are calculated automatically using the verified {ride.fareType} model and are immutable once the ride is completed.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default RideDetail;
