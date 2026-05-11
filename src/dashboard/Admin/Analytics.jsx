import React from "react";
import { TrendingUp, Calendar, AlertCircle, CheckCircle, ArrowUp, ArrowDown } from "lucide-react";

export default function Analytics({ issues = [] }) {
    // Calculate status distribution dynamically
    const statusDistribution = (() => {
        const open = issues.filter(i => i.status === "Open").length;
        const inProgress = issues.filter(i => i.status === "In Progress").length;
        const resolved = issues.filter(i => i.status === "Resolved").length;
        const total = open + inProgress + resolved || 1;

        return [
            { status: "Open", count: open, percentage: Math.round((open / total) * 100), color: "bg-amber-500" },
            { status: "In Progress", count: inProgress, percentage: Math.round((inProgress / total) * 100), color: "bg-indigo-500" },
            { status: "Resolved", count: resolved, percentage: Math.round((resolved / total) * 100), color: "bg-emerald-500" },
        ];
    })();

    // Calculate issues by category dynamically
    const issuesByCategory = (() => {
        const categories = {};
        issues.forEach(issue => {
            const category = issue.category || "Other";
            categories[category] = (categories[category] || 0) + 1;
        });

        return Object.entries(categories)
            .map(([category, count], idx) => {
                const colors = ["bg-blue-500", "bg-purple-500", "bg-yellow-500", "bg-cyan-500", "bg-gray-500", "bg-pink-500", "bg-green-500"];
                return {
                    category,
                    count,
                    color: colors[idx % colors.length]
                };
            })
            .sort((a, b) => b.count - a.count)
            .slice(0, 7);
    })();

    // Calculate monthly trends dynamically (last 6 months)
    const monthlyTrends = (() => {
        const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
        const now = new Date();
        const trends = [];

        for (let i = 5; i >= 0; i--) {
            const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const month = months[date.getMonth()];
            const year = date.getFullYear();
            
            const count = issues.filter(issue => {
                const issueDate = new Date(issue.createdAt || new Date());
                return issueDate.getMonth() === date.getMonth() && issueDate.getFullYear() === date.getFullYear();
            }).length;

            trends.push({ month, issues: count });
        }

        // Calculate trend percentages
        return trends.map((item, idx) => {
            if (idx === 0) {
                return { ...item, trendPercent: 0, trendDirection: "neutral" };
            }
            const prevCount = trends[idx - 1].issues;
            const currentCount = item.issues;
            const change = currentCount - prevCount;
            const trendPercent = prevCount === 0 ? (currentCount > 0 ? 100 : 0) : ((change / prevCount) * 100).toFixed(1);
            const trendDirection = change > 0 ? "up" : change < 0 ? "down" : "neutral";

            return { ...item, trendPercent, trendDirection };
        });
    })();

    const maxIssues = Math.max(...monthlyTrends.map(t => t.issues), 1);
    const totalIssues = issues.length;
    const resolvedIssues = issues.filter(i => i.status === "Resolved").length;
    const pendingIssues = issues.filter(i => i.status === "Open" || i.status === "In Progress").length;
    const resolutionRate = totalIssues > 0 ? ((resolvedIssues / totalIssues) * 100).toFixed(1) : 0;

    return (
        <div className="max-w-7xl mx-auto space-y-6">
            {/* Status Distribution */}
            <div className="bg-white shadow-sm rounded-xl border border-slate-200 p-6">
                <h3 className="text-lg font-bold text-slate-800 mb-6">Issue Status Distribution</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                    {statusDistribution.map((item, idx) => (
                        <div key={idx} className="space-y-3">
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-medium text-slate-600">{item.status}</span>
                                <span className="text-lg font-bold text-slate-800">{item.count}</span>
                            </div>
                            <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
                                <div
                                    className={`h-full ${item.color} transition-all duration-500`}
                                    style={{ width: `${item.percentage}%` }}
                                ></div>
                            </div>
                            <div className="text-xs text-slate-500">{item.percentage}% of total</div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Issues by Category */}
            <div className="bg-white shadow-sm rounded-xl border border-slate-200 p-6">
                <h3 className="text-lg font-bold text-slate-800 mb-6">Issues by Category</h3>
                <div className="space-y-4">
                    {issuesByCategory.map((item, idx) => {
                        const maxCount = Math.max(...issuesByCategory.map(i => i.count));
                        const percentage = (item.count / maxCount) * 100;
                        return (
                            <div key={idx} className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <span className="text-sm font-medium text-slate-600">{item.category}</span>
                                    <span className="text-sm font-bold text-slate-800">{item.count} issues</span>
                                </div>
                                <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                                    <div
                                        className={`h-full ${item.color} transition-all duration-500`}
                                        style={{ width: `${percentage}%` }}
                                    ></div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Monthly Trends */}
            <div className="bg-white shadow-sm rounded-xl border border-slate-200 p-6">
                <h3 className="text-lg font-bold text-slate-800 mb-6">Monthly Issue Trends</h3>
                <div className="flex items-end justify-between h-64 gap-2">
                    {monthlyTrends.map((item, idx) => (
                        <div key={idx} className="flex-1 flex flex-col items-center group">
                            {/* Trend Indicator */}
                            {item.trendDirection !== "neutral" && idx > 0 && (
                                <div className={`mb-2 flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold ${
                                    item.trendDirection === "up" 
                                        ? "bg-emerald-50 text-emerald-700" 
                                        : "bg-rose-50 text-rose-700"
                                }`}>
                                    {item.trendDirection === "up" ? (
                                        <ArrowUp size={12} />
                                    ) : (
                                        <ArrowDown size={12} />
                                    )}
                                    <span>{Math.abs(item.trendPercent)}%</span>
                                </div>
                            )}
                            
                            <div className="relative w-full flex flex-col items-center">
                                <div
                                    className="w-full bg-linear-to-t from-indigo-500 to-indigo-400 rounded-t-lg transition-all duration-300 hover:shadow-lg hover:from-indigo-600 hover:to-indigo-500 group-hover:opacity-80"
                                    style={{
                                        height: `${(item.issues / maxIssues) * 100}%`,
                                    }}
                                    title={`${item.month}: ${item.issues} issues`}
                                ></div>
                            </div>
                            <div className="text-xs font-medium text-slate-600 mt-3">{item.month}</div>
                            <div className="text-xs bg-slate-800 text-white px-2 py-1 rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity absolute -top-7">
                                {item.issues} issues
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Summary Statistics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white shadow-sm rounded-lg border border-slate-200 p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-slate-500 font-medium">Total Issues</p>
                            <p className="text-2xl font-bold text-slate-800 mt-1">{totalIssues}</p>
                        </div>
                        <div className="p-3 rounded-lg bg-blue-50">
                            <AlertCircle className="text-blue-600" size={24} />
                        </div>
                    </div>
                </div>

                <div className="bg-white shadow-sm rounded-lg border border-slate-200 p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-slate-500 font-medium">Resolved</p>
                            <p className="text-2xl font-bold text-slate-800 mt-1">{resolvedIssues}</p>
                        </div>
                        <div className="p-3 rounded-lg bg-emerald-50">
                            <CheckCircle className="text-emerald-600" size={24} />
                        </div>
                    </div>
                </div>

                <div className="bg-white shadow-sm rounded-lg border border-slate-200 p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-slate-500 font-medium">Pending</p>
                            <p className="text-2xl font-bold text-slate-800 mt-1">{pendingIssues}</p>
                        </div>
                        <div className="p-3 rounded-lg bg-amber-50">
                            <Calendar className="text-amber-600" size={24} />
                        </div>
                    </div>
                </div>

                <div className="bg-white shadow-sm rounded-lg border border-slate-200 p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-slate-500 font-medium">Resolution Rate</p>
                            <p className="text-2xl font-bold text-slate-800 mt-1">{resolutionRate}%</p>
                        </div>
                        <div className="p-3 rounded-lg bg-indigo-50">
                            <TrendingUp className="text-indigo-600" size={24} />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
