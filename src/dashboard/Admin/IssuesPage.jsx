import React from "react";
import Filters from "./Filters";
import IssuesTable from "./IssuesTable";

export default function IssuesPage({ issues, onDelete, onStatusChange }) {

    return (
        <div className="space-y-6">
            <div className="bg-white shadow-sm rounded-xl border border-slate-200 p-4">
                <Filters />
            </div>

            <div className="bg-white shadow-sm rounded-xl border border-slate-200 overflow-hidden">
                <IssuesTable issues={issues} onDelete={onDelete} onStatusChange={onStatusChange} />
            </div>
        </div>
    );
}
