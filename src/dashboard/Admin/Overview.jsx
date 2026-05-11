import React from "react";
import StatsCards from "./StatsCards";
import IssuesTable from "./IssuesTable";

export default function Overview({ issues, onDelete, onStatusChange, onViewAllIssues }) {

    return (
        <div className="space-y-6">
            <section>
                <StatsCards issues={issues} />
            
            </section>

            <section>
                <div className="bg-white shadow-sm rounded-xl border border-slate-200 overflow-hidden">
                    <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div>
                            <h3 className="text-lg font-bold text-slate-800">Recent Issues</h3>
                            <p className="text-slate-500 text-sm mt-1">Overview of the latest reported incidents</p>
                        </div>
                        <button 
                            onClick={onViewAllIssues}
                            className="text-indigo-600 hover:text-indigo-700 text-sm font-medium hover:underline transition-colors"
                        >
                            View All Issues →
                        </button>
                    </div>
                    <div className="p-0">
                        <IssuesTable issues={issues.slice(0, 5)} onDelete={onDelete} onStatusChange={onStatusChange} />
                    </div>
                </div>
            </section>
        </div>
    );

}
