import React from "react";
import { Eye, Edit3, Trash2, ChevronLeft, ChevronRight } from "lucide-react";
import { PlusCircle, Bell } from "lucide-react";
import CreateIssueModal from "./CreateIssueModal";

function IssuesTable({ issues, onDelete, onStatusChange }) {
    const [currentPage, setCurrentPage] = React.useState(0);
    const itemsPerPage = 5;
    const paginatedRows = issues.slice(currentPage * itemsPerPage, (currentPage + 1) * itemsPerPage);
    const totalPages = Math.ceil(issues.length / itemsPerPage);

    function badgeForUrgency(u) {
        if (u === "High") return "border-red-200 bg-red-50 text-red-700";
        if (u === "Medium") return "border-amber-200 bg-amber-50 text-amber-700";
        return "border-emerald-200 bg-emerald-50 text-emerald-700";
    }

    function badgeForStatus(s) {
        if (s === "Open") return "border-amber-200 bg-amber-50 text-amber-700";
        if (s === "In Progress") return "border-indigo-200 bg-indigo-50 text-indigo-700";
        return "border-emerald-200 bg-emerald-50 text-emerald-700";
    }

    function getTimeAgo(dateString) {
        if (!dateString) return "Unknown";
        try {
            const date = new Date(dateString);
            const now = new Date();
            const diffMs = now - date;
            const diffMins = Math.floor(diffMs / 60000);
            const diffHours = Math.floor(diffMs / 3600000);
            const diffDays = Math.floor(diffMs / 86400000);

            if (diffDays > 0) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
            if (diffHours > 0) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
            if (diffMins > 0) return `${diffMins} min${diffMins > 1 ? 's' : ''} ago`;
            return "Just now";
        } catch (e) {
            return "Unknown";
        }
    }

    return (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="overflow-x-auto">
                <table className="min-w-full text-xs sm:text-sm text-left text-slate-600">
                    <thead className="bg-slate-50 border-b border-slate-200">
                        <tr>
                            <th className="px-6 py-4 font-semibold text-slate-700">Issue</th>
                            <th className="px-6 py-4 font-semibold text-slate-700">Category</th>
                            <th className="px-6 py-4 font-semibold text-slate-700">Location</th>
                            <th className="px-6 py-4 font-semibold text-slate-700">Urgency</th>
                            <th className="px-6 py-4 font-semibold text-slate-700">Status</th>
                            <th className="px-6 py-4 font-semibold text-slate-700">Action</th>
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                        {paginatedRows.map((r) => (
                            <tr key={r.id} className="hover:bg-slate-50/50 transition-colors">
                                <td className="px-6 py-4">
                                    <div className="font-medium text-slate-900">{r.title}</div>
                                    <div className="text-xs text-slate-400 mt-1">Reported {getTimeAgo(r.createdAt)}</div>
                                </td>
                                <td className="px-6 py-4">
                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-800">
                                        {r.category}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-slate-500">{r.location}</td>
                                <td className="px-6 py-4">
                                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${badgeForUrgency(r.urgency)}`}>
                                        {r.urgency}
                                    </span>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="relative">
                                        <select
                                            value={r.status}
                                            onChange={(e) => onStatusChange(r.id, e.target.value)}
                                            className={`appearance-none pl-3 pr-8 py-1 rounded-full text-xs font-medium border focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-indigo-500/20 cursor-pointer ${badgeForStatus(r.status)}`}
                                        >
                                            <option value="Open">Open</option>
                                            <option value="In Progress">In Progress</option>
                                            <option value="Resolved">Resolved</option>
                                        </select>
                                        <div className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
                                            <ChevronRight size={12} className="rotate-90 opacity-50" />
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-3">
                                        <button title="View Details" className="text-slate-400 hover:text-indigo-600 transition-colors">
                                            <Eye size={18} />
                                        </button>
                                        <button title="Edit Issue" className="text-slate-400 hover:text-amber-600 transition-colors">
                                            <Edit3 size={18} />
                                        </button>
                                        <button title="Delete" onClick={() => onDelete(r.id)} className="text-slate-400 hover:text-rose-600 transition-colors">
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <div className="flex items-center justify-between px-6 py-4 bg-slate-50 border-t border-slate-200">
                <div className="text-sm text-slate-500">
                    Showing <span className="font-medium text-slate-700">{paginatedRows.length > 0 ? currentPage * itemsPerPage + 1 : 0}</span> to <span className="font-medium text-slate-700">{Math.min((currentPage + 1) * itemsPerPage, issues.length)}</span> of <span className="font-medium text-slate-700">{issues.length}</span> results
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => setCurrentPage(prev => Math.max(0, prev - 1))}
                        disabled={currentPage === 0}
                        className="p-2 rounded-lg border border-slate-200 text-slate-500 hover:bg-white hover:text-indigo-600 disabled:opacity-50 disabled:hover:bg-transparent disabled:hover:text-slate-500 transition-all shadow-sm"
                    >
                        <ChevronLeft size={16} />
                    </button>
                    <span className="text-sm font-medium text-slate-700 bg-white px-3 py-1.5 rounded-lg border border-slate-200 shadow-sm">
                        Page {currentPage + 1} of {totalPages}
                    </span>
                    <button
                        onClick={() => setCurrentPage(prev => Math.min(totalPages - 1, prev + 1))}
                        disabled={currentPage >= totalPages - 1}
                        className="p-2 rounded-lg border border-slate-200 text-slate-500 hover:bg-white hover:text-indigo-600 disabled:opacity-50 disabled:hover:bg-transparent disabled:hover:text-slate-500 transition-all shadow-sm"
                    >
                        <ChevronRight size={16} />
                    </button>
                </div>
            </div>
        </div>
    );
}

// Update helper functions to return tailwind classes compatible with the new design
// (These can be inside or outside, but since we are replacing the return, we might need to update the helpers too if they were inside. 
//  Looking at previous file content, helpers were inside. Let's make sure we update them or if `replace_file_content` allows partial update.
//  Wait, I'm replacing the `return (...)` block. The helpers are ABOVE the return.
//  The helpers return strings like "bg-red-100 text-red-700".
//  I should probably update the helpers too to match the "professional" look (e.g. border-red-200).
//  Actually, `replace_file_content` is a single contiguous block.
//  The helpers are at lines 12-22. The return starts at 24. 
//  So I can replace from line 12 to the end of the return statement.



export default IssuesTable;
