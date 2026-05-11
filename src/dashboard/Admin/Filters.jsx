import React, { useState } from "react";

function Filters() {
    const [status, setStatus] = useState("");
    const [category, setCategory] = useState("");
    const [urgency, setUrgency] = useState("");
    const [location, setLocation] = useState("");

    function applyFilters() {
        // lightweight behavior so it feels like a working site
        console.log("Apply filters:", { status, category, urgency, location });
        // future: call API or lift state up
        alert(`Filters applied:\nStatus: ${status || 'Any'}\nCategory: ${category || 'Any'}\nUrgency: ${urgency || 'Any'}\nLocation: ${location || 'Any'}`);
    }

    function resetFilters() {
        setStatus("");
        setCategory("");
        setUrgency("");
        setLocation("");
    }

    return (
        <div className="bg-white p-3 sm:p-4 rounded-lg sm:rounded-xl shadow-sm border border-gray-100">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2 sm:gap-3">
                <div>
                    <label className="text-xs text-gray-500 block">Status</label>
                    <select className="mt-1 block w-full border rounded-md px-2 sm:px-3 py-1 sm:py-2 text-xs sm:text-sm" value={status} onChange={e => setStatus(e.target.value)}>
                        <option value="">Any</option>
                        <option value="open">Open</option>
                        <option value="in_progress">In Progress</option>
                        <option value="resolved">Resolved</option>
                    </select>
                </div>

                <div>
                    <label className="text-xs text-gray-500 block">Category</label>
                    <select className="mt-1 block w-full border rounded-md px-2 sm:px-3 py-1 sm:py-2 text-xs sm:text-sm" value={category} onChange={e => setCategory(e.target.value)}>
                        <option value="">Any</option>
                        <option value="road">Road</option>
                        <option value="sanitation">Sanitation</option>
                        <option value="electricity">Electricity</option>
                    </select>
                </div>

                <div>
                    <label className="text-xs text-gray-500 block">Urgency</label>
                    <select className="mt-1 block w-full border rounded-md px-2 sm:px-3 py-1 sm:py-2 text-xs sm:text-sm" value={urgency} onChange={e => setUrgency(e.target.value)}>
                        <option value="">Any</option>
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                    </select>
                </div>

                <div>
                    <label className="text-xs text-gray-500 block">City / Area</label>
                    <input className="mt-1 block w-full border rounded-md px-2 sm:px-3 py-1 sm:py-2 text-xs sm:text-sm" placeholder="City / Area" value={location} onChange={e => setLocation(e.target.value)} />
                </div>

                <div className="flex flex-col sm:flex-row items-stretch gap-2 lg:col-span-1">
                    <button onClick={applyFilters} className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-md px-3 py-2 text-xs sm:text-sm font-medium">Apply</button>
                    <button onClick={resetFilters} className="flex-1 bg-white border border-gray-200 text-xs sm:text-sm rounded-md px-3 py-2">Reset</button>
                </div>
            </div>
        </div>
    );
}
export default Filters;
