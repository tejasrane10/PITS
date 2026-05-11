import React from "react";

const sample = [
    { id: 1, name: "Roads", manager: "Alice" },
    { id: 2, name: "Sanitation", manager: "Bob" },
    { id: 3, name: "Electricity", manager: "Carol" },
];

export default function Departments() {
    return (
        <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 py-4 sm:py-6">
            <div className="bg-white shadow-sm rounded-lg p-3 sm:p-6 space-y-4">
                <h3 className="text-lg font-medium">Departments</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                    {sample.map((d) => (
                        <div key={d.id} className="p-3 sm:p-4 border rounded-lg hover:shadow-md transition-shadow">
                            <div className="font-medium text-base sm:text-lg">{d.name}</div>
                            <div className="text-xs sm:text-sm text-gray-500 mt-1">Manager: {d.manager}</div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
