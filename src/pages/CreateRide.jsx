import React, { useState, useEffect } from "react";
import api from "../api";
import { useNavigate } from "react-router-dom";
import {
    ArrowLeft,
    Car,
    User,
    DollarSign,
    Clock,
    MapPin,
    Calculator,
    Loader2,
    AlertCircle,
    PlusCircle
} from "lucide-react";

const CreateRide = () => {
    const [drivers, setDrivers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [fetchingDrivers, setFetchingDrivers] = useState(true);
    const [error, setError] = useState("");
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        driverId: "",
        fareType: "FIXED",
        baseRate: "",
        perMileRate: "",
        hourlyRate: "",
    });

    const [previewData, setPreviewData] = useState({
        distance: "",
        hours: "",
    });

    useEffect(() => {
        fetchDrivers();
    }, []);

    const fetchDrivers = async () => {
        try {
            const response = await api.get("/driver");
            setDrivers(response.data);
        } catch (err) {
            console.error(err);
            setError("Failed to load drivers. Please check your connection.");
        } finally {
            setFetchingDrivers(false);
        }
    };

    const calculateEstimate = () => {
        const base = parseFloat(formData.baseRate) || 0;
        const perMile = parseFloat(formData.perMileRate) || 0;
        const hourly = parseFloat(formData.hourlyRate) || 0;
        const distance = parseFloat(previewData.distance) || 0;
        const hours = parseFloat(previewData.hours) || 0;

        switch (formData.fareType) {
            case "MILEAGE":
                return base + (distance * perMile);
            case "HOURLY":
                return hours * hourly;
            case "FIXED":
                return base;
            default:
                return 0;
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            const payload = {
                ...formData,
                driverId: parseInt(formData.driverId),
                baseRate: formData.baseRate ? parseFloat(formData.baseRate) : undefined,
                perMileRate: formData.perMileRate ? parseFloat(formData.perMileRate) : undefined,
                hourlyRate: formData.hourlyRate ? parseFloat(formData.hourlyRate) : undefined,
            };

            await api.post("/rides", payload);
            navigate("/dashboard");
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.message || "Failed to create ride. Please verify your inputs.");
        } finally {
            setLoading(false);
        }
    };

    const estimate = calculateEstimate();

    return (
        <div className="min-h-screen bg-[#0a0a0a] text-white p-4 sm:p-8">
            <div className="max-w-3xl mx-auto space-y-8">
                {/* Navigation */}
                <button
                    onClick={() => navigate("/dashboard")}
                    className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors group"
                >
                    <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
                    <span>Back to Dashboard</span>
                </button>

                <div className="space-y-2">
                    <h1 className="text-4xl font-bold tracking-tight">Create New Ride</h1>
                    <p className="text-gray-400">Set up a new ride with dynamic fare calculation.</p>
                </div>

                {error && (
                    <div className="flex items-center gap-3 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-400 animate-in fade-in zoom-in-95">
                        <AlertCircle size={20} />
                        <p>{error}</p>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Main Form */}
                    <div className="space-y-6 bg-white/5 border border-white/10 p-8 rounded-3xl backdrop-blur-sm">
                        <div className="space-y-4">
                            <label className="block space-y-2">
                                <span className="text-sm font-medium text-gray-400">Assign Driver</span>
                                <div className="relative">
                                    <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                                    <select
                                        required
                                        value={formData.driverId}
                                        onChange={(e) => setFormData({ ...formData, driverId: e.target.value })}
                                        className="block w-full pl-10 pr-4 py-3 bg-black/40 border border-white/10 rounded-xl focus:ring-2 focus:ring-purple-500/50 outline-none transition-all appearance-none text-white"
                                    >
                                        <option value="" disabled>Select a driver</option>
                                        {drivers.map(driver => (
                                            <option key={driver.id} value={driver.id} className="bg-neutral-900">{driver.name}</option>
                                        ))}
                                    </select>
                                </div>
                            </label>

                            <label className="block space-y-2">
                                <span className="text-sm font-medium text-gray-400">Fare Model</span>
                                <div className="grid grid-cols-3 gap-2">
                                    {["FIXED", "MILEAGE", "HOURLY"].map(type => (
                                        <button
                                            key={type}
                                            type="button"
                                            onClick={() => setFormData({ ...formData, fareType: type })}
                                            className={`py-2 text-xs font-bold rounded-lg border transition-all ${formData.fareType === type
                                                ? "bg-purple-600 border-purple-500 shadow-lg shadow-purple-500/20"
                                                : "bg-white/5 border-white/10 text-gray-500 hover:text-white"
                                                }`}
                                        >
                                            {type}
                                        </button>
                                    ))}
                                </div>
                            </label>

                            <div className="pt-4 space-y-4 border-t border-white/5">
                                {(formData.fareType === "FIXED" || formData.fareType === "MILEAGE") && (
                                    <label className="block space-y-2">
                                        <span className="text-sm font-medium text-gray-400">Base Rate ($)</span>
                                        <div className="relative">
                                            <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                                            <input
                                                type="number"
                                                placeholder="0.00"
                                                step="0.01"
                                                required
                                                value={formData.baseRate}
                                                onChange={(e) => setFormData({ ...formData, baseRate: e.target.value })}
                                                className="block w-full pl-10 pr-4 py-3 bg-black/40 border border-white/10 rounded-xl focus:ring-2 focus:ring-purple-500/50 outline-none transition-all text-white"
                                            />
                                        </div>
                                    </label>
                                )}

                                {formData.fareType === "MILEAGE" && (
                                    <label className="block space-y-2">
                                        <span className="text-sm font-medium text-gray-400">Per Mile Rate ($)</span>
                                        <div className="relative">
                                            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                                            <input
                                                type="number"
                                                placeholder="0.00"
                                                step="0.01"
                                                required
                                                value={formData.perMileRate}
                                                onChange={(e) => setFormData({ ...formData, perMileRate: e.target.value })}
                                                className="block w-full pl-10 pr-4 py-3 bg-black/40 border border-white/10 rounded-xl focus:ring-2 focus:ring-purple-500/50 outline-none transition-all text-white"
                                            />
                                        </div>
                                    </label>
                                )}

                                {formData.fareType === "HOURLY" && (
                                    <label className="block space-y-2">
                                        <span className="text-sm font-medium text-gray-400">Hourly Rate ($)</span>
                                        <div className="relative">
                                            <Clock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                                            <input
                                                type="number"
                                                placeholder="0.00"
                                                step="0.01"
                                                required
                                                value={formData.hourlyRate}
                                                onChange={(e) => setFormData({ ...formData, hourlyRate: e.target.value })}
                                                className="block w-full pl-10 pr-4 py-3 bg-black/40 border border-white/10 rounded-xl focus:ring-2 focus:ring-purple-500/50 outline-none transition-all text-white"
                                            />
                                        </div>
                                    </label>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Preview Panel */}
                    <div className="space-y-6">
                        <div className="bg-gradient-to-br from-indigo-900/40 to-purple-900/40 border border-white/10 p-8 rounded-3xl backdrop-blur-sm flex flex-col justify-between h-full">
                            <div className="space-y-6">
                                <div className="flex items-center gap-3 text-purple-400">
                                    <Calculator size={24} />
                                    <h3 className="font-bold text-xl text-white">Live Fare Preview</h3>
                                </div>

                                <div className="space-y-4">
                                    {formData.fareType === "MILEAGE" && (
                                        <label className="block space-y-2">
                                            <span className="text-sm font-medium text-gray-300">Test Distance (Miles)</span>
                                            <input
                                                type="number"
                                                placeholder="Enter distance to preview"
                                                value={previewData.distance}
                                                onChange={(e) => setPreviewData({ ...previewData, distance: e.target.value })}
                                                className="block w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:ring-2 focus:ring-blue-500/50 outline-none transition-all text-white"
                                            />
                                        </label>
                                    )}

                                    {formData.fareType === "HOURLY" && (
                                        <label className="block space-y-2">
                                            <span className="text-sm font-medium text-gray-300">Test Duration (Hours)</span>
                                            <input
                                                type="number"
                                                placeholder="Enter hours to preview"
                                                value={previewData.hours}
                                                onChange={(e) => setPreviewData({ ...previewData, hours: e.target.value })}
                                                className="block w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:ring-2 focus:ring-blue-500/50 outline-none transition-all text-white"
                                            />
                                        </label>
                                    )}
                                </div>

                                <div className="pt-8 border-t border-white/10">
                                    <p className="text-gray-400 text-sm font-medium mb-1 uppercase tracking-wider">Estimated Total</p>
                                    <p className="text-6xl font-black text-white">
                                        ${estimate.toFixed(2)}
                                    </p>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={loading || fetchingDrivers}
                                className="mt-8 w-full flex items-center justify-center gap-2 py-4 px-6 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-bold rounded-2xl transition-all active:scale-[0.98] disabled:opacity-50 shadow-2xl shadow-purple-900/40"
                            >
                                {loading ? <Loader2 className="animate-spin" /> : <PlusCircle size={20} />}
                                <span>Create Ride</span>
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CreateRide;
