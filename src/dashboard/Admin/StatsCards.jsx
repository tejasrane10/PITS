import { BarChart2, FileText, Users, CheckCircle, ArrowUpRight, ArrowDownRight } from "lucide-react";

function StatsCards({ issues = [] }) {
  console.log(issues);
  // Calculate statistics from issues data
  const totalIssues = issues.length;
  const openIssues = issues.filter(issue => issue.status === "Open").length;
  const inProgressIssues = issues.filter(issue => issue.status === "In Progress").length;
  const resolvedIssues = issues.filter(issue => issue.status === "Resolved").length;

  // Calculate percentages dynamically
  const getPercentageChange = (current, total) => {
    if (total === 0) return 0;
    return ((current / total) * 100).toFixed(1);
  };

  const stats = [
    {
      label: "Total Issues",
      value: totalIssues.toString(),
      change: `${getPercentageChange(totalIssues, Math.max(totalIssues, 10))}%`,
      trend: "up",
      icon: FileText,
      color: "text-blue-600",
      bg: "bg-blue-50"
    },
    {
      label: "Open Issues",
      value: openIssues.toString(),
      change: `${getPercentageChange(openIssues, totalIssues || 1)}%`,
      trend: openIssues > inProgressIssues ? "up" : "down",
      icon: BarChart2,
      color: "text-amber-600",
      bg: "bg-amber-50"
    },
    {
      label: "In Progress",
      value: inProgressIssues.toString(),
      change: `${getPercentageChange(inProgressIssues, totalIssues || 1)}%`,
      trend: inProgressIssues > resolvedIssues ? "up" : "down",
      icon: Users,
      color: "text-indigo-600",
      bg: "bg-indigo-50"
    },
    {
      label: "Resolved",
      value: resolvedIssues.toString(),
      change: `${getPercentageChange(resolvedIssues, totalIssues || 1)}%`,
      trend: "up",
      icon: CheckCircle,
      color: "text-emerald-600",
      bg: "bg-emerald-50"
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {stats.map((s) => {
        const Icon = s.icon;
        return (
          <div
            key={s.label}
            className="bg-white p-6 rounded-xl shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] border border-slate-100 hover:shadow-lg hover:-translate-y-1 transition-all duration-300"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">{s.label}</p>
                <h3 className="text-2xl font-bold text-slate-800 mt-2">{s.value}</h3>
              </div>
              <div className={`p-3 rounded-lg ${s.bg}`}>
                <Icon size={20} className={s.color} />
              </div>
            </div>

            <div className="mt-4 flex items-center gap-2 text-sm">
              <span className={`flex items-center gap-1 font-medium ${s.trend === 'up' ? 'text-emerald-600' : 'text-rose-600'}`}>
                {s.trend === 'up' ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
                {s.change}
              </span>
              <span className="text-slate-400">from last month</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
export default StatsCards;
