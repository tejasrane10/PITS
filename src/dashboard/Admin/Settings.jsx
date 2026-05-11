import React from "react";

export default function Settings() {
    return (
        <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 py-4 sm:py-6">
            <div className="bg-white shadow-sm rounded-lg p-3 sm:p-6 space-y-4">
                <h3 className="text-lg font-medium">Settings</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                    <div>
                        <label className="text-xs sm:text-sm block mb-1 font-medium">Organization name</label>
                        <input className="w-full border rounded px-2 sm:px-3 py-2 text-sm" defaultValue="PITS" />
                    </div>
                    <div>
                        <label className="text-xs sm:text-sm block mb-1 font-medium">Timezone</label>
                        <select className="w-full border rounded px-2 sm:px-3 py-2 text-sm">
                            <option>Asia/Kolkata</option>
                            <option>UTC</option>
                        </select>
                    </div>
                </div>
                <div className="pt-4">
                    <button className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded text-sm">Save changes</button>
                </div>
            </div>
        </div>
    );
}
