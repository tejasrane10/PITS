import { useState, useEffect } from "react";
import ReportIssueForm from "../Map/ReportIssueForm";
import { FileText, LayoutDashboard, User, HelpCircle, LogOut, BarChart, Menu, X, Bell, Search, ChevronRight, CheckCircle, AlertTriangle } from "lucide-react";

/**
 * UserDashboard Component
 * 
 * Main interface for authenticated citizens.
 * Adopts the standard layout: Fixed Dark Sidebar + Sticky Header + Scrollable Main Content.
 * 
 * Features:
 * - Responsive Sidebar (collapsible on mobile)
 * - Tab-based navigation (Report, My Issues, Stats, Profile, FAQ)
 * - Persistent Issue LocalStorage management (simulated backend)
 */
export default function UserDashboard({ user, onLogout }) {
    console.log("UserDashboard props", { user, onLogout });

    // UI State
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [activeTab, setActiveTab] = useState("report");
    const [phone, setPhone] = useState(user?.phone || "");

    // Data State
    const [issues, setIssues] = useState([]);

    // Role check
    const isAdmin = Boolean(user && (user.isAdmin || user.role === 'admin'));

    /**
     * Load issues from LocalStorage on mount or tab change.
     * Simulates backend fetching.
     */
    useEffect(() => {
        const loadIssues = () => {
            try {
                const all = JSON.parse(localStorage.getItem('issues') || '[]');
                if (!user) {
                    setIssues([]);
                    return;
                }
                if (isAdmin) {
                    // Admin View Logic: Mark 'Open' as 'Viewed' if in 'myissues' tab (simulating admin inbox)
                    if (activeTab === 'myissues') {
                        let changed = false;
                        const updated = all.map((it) => {
                            if (it.status === 'Open') {
                                changed = true;
                                return { ...it, status: 'Viewed' };
                            }
                            return it;
                        });
                        if (changed) {
                            try { localStorage.setItem('issues', JSON.stringify(updated)); } catch (e) { }
                        }
                        setIssues(updated);
                    } else {
                        setIssues(all);
                    }
                    return;
                }

                // Normal User Logic: Filter by User ID
                const userId = user?.phone || user?.email || null;
                const filtered = all.filter((it) => it.userId === userId);
                setIssues(filtered);
            } catch (err) {
                setIssues([]);
            }
        };

        if (user && activeTab === 'myissues') loadIssues();
    }, [user, activeTab, isAdmin]);

    /**
     * Updates local storage status for an issue (Simulated API call)
     */
    const updateIssueStatus = (id, status) => {
        try {
            const all = JSON.parse(localStorage.getItem('issues') || '[]');
            const updated = all.map((it) => (it.id === id ? { ...it, status } : it));
            localStorage.setItem('issues', JSON.stringify(updated));

            // Refresh local state to reflect change immediately
            const userId = user?.phone || user?.email || null;
            if (isAdmin) {
                setIssues(updated);
            } else {
                setIssues(updated.filter((it) => it.userId === userId));
            }
        } catch (err) {
            // ignore
        }
    };

    const menuItems = [
        { id: "report", label: "Report Issue", icon: FileText },
        { id: "myissues", label: "My Issues", icon: LayoutDashboard },
        { id: "statistics", label: "Statistics", icon: BarChart },
        { id: "profile", label: "Profile", icon: User },
        { id: "faq", label: "Help & FAQ", icon: HelpCircle },
    ];

    return (
        <div className="min-h-screen bg-slate-50 flex font-sans text-slate-900">

            {/* --- Mobile Sidebar Overlay --- */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40 md:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* --- Sidebar Navigation --- */}
            <aside
                className={`
                    fixed md:sticky top-0 left-0 z-50 h-screen w-72 bg-slate-900 text-slate-300 flex flex-col transition-transform duration-300 ease-in-out shadow-2xl
                    ${sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
                `}
            >
                {/* Brand Header */}
                <div className="h-20 flex items-center gap-3 px-6 border-b border-slate-800">
                    <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-600/20">
                        <span className="text-white font-bold text-xl">P</span>
                    </div>
                    <div>
                        <h1 className="text-white font-bold text-lg tracking-tight">PITS Civic</h1>
                        <p className="text-xs text-slate-500 font-medium">Citizen Portal</p>
                    </div>
                    <button
                        onClick={() => setSidebarOpen(false)}
                        className="md:hidden ml-auto text-slate-400 hover:text-white"
                    >
                        <X size={24} />
                    </button>
                </div>

                {/* Navigation Links */}
                <div className="flex-1 overflow-y-auto py-6 px-4 space-y-1">
                    <p className="px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Menu</p>
                    {menuItems.map((item) => (
                        <button
                            key={item.id}
                            onClick={() => {
                                setActiveTab(item.id);
                                setSidebarOpen(false);
                            }}
                            className={`
                                w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group
                                ${activeTab === item.id
                                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-900/20"
                                    : "hover:bg-slate-800 hover:text-white"}
                            `}
                        >
                            <item.icon size={20} className={activeTab === item.id ? "text-white" : "text-slate-400 group-hover:text-white transition-colors"} />
                            <span className="font-medium">{item.label}</span>
                            {activeTab === item.id && <ChevronRight size={16} className="ml-auto opacity-50" />}
                        </button>
                    ))}
                </div>

                {/* User Profile / Logout footer */}
                <div className="p-4 border-t border-slate-800">
                    <button
                        onClick={() => onLogout && onLogout()}
                        className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors"
                    >
                        <LogOut size={20} />
                        <span className="font-medium">Sign Out</span>
                    </button>
                </div>
            </aside>

            {/* --- Main Content Area --- */}
            <main className="flex-1 min-w-0 flex flex-col">

                {/* Top Header */}
                <header className="h-20 bg-white/80 backdrop-blur-xl border-b border-slate-200 sticky top-0 z-30 px-4 md:px-8 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => setSidebarOpen(true)}
                            className="p-2 -ml-2 text-slate-500 hover:bg-slate-100 rounded-lg md:hidden"
                        >
                            <Menu size={24} />
                        </button>
                        <h2 className="text-xl font-bold text-slate-800 hidden sm:block">
                            {menuItems.find(i => i.id === activeTab)?.label}
                        </h2>
                    </div>

                    {/* Right Actions */}
                    <div className="flex items-center gap-4">
                        <button className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-full transition-colors relative">
                            <Bell size={20} />
                            <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
                        </button>

                        <div className="h-8 w-px bg-slate-200 mx-1 hidden sm:block"></div>

                        <div className="flex items-center gap-3">
                            <div className="text-right hidden sm:block">
                                <p className="text-sm font-semibold text-slate-700">{user?.name || "Guest User"}</p>
                                <p className="text-xs text-slate-500">
                                    {user?.email || (user?.phone ? `Phone: ${user.phone}` : "Citizen Account")}
                                </p>
                            </div>
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 text-white flex items-center justify-center font-bold shadow-lg shadow-indigo-500/20 text-sm border-2 border-white">
                                {user?.name ? user.name.charAt(0).toUpperCase() : "U"}
                            </div>
                        </div>
                    </div>
                </header>

                {/* Content Container */}
                <div className="flex-1 p-4 md:p-8 overflow-y-auto">
                    <div className="max-w-6xl mx-auto">

                        {/* Tab Content */}
                        {activeTab === "report" && (
                            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                                <div className="bg-indigo-600 rounded-2xl p-6 md:p-8 text-white mb-8 shadow-xl shadow-indigo-900/20 relative overflow-hidden">
                                    <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-16 -mt-16 blur-2xl"></div>
                                    <div className="relative z-10">
                                        <h2 className="text-2xl md:text-3xl font-bold mb-2">Civic Intelligence</h2>
                                        <p className="text-indigo-100 max-w-xl">
                                            Smart reporting for a world-class city.
                                        </p>
                                    </div>
                                </div>
                                <ReportIssueForm user={user} />
                            </div>
                        )}

                        {activeTab === "myissues" && (
                            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-300">
                                <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
                                    <div>
                                        <h3 className="text-lg font-bold text-slate-800">Your Reported Issues</h3>
                                        <p className="text-slate-500 text-sm">Track the status of your submitted reports</p>
                                    </div>
                                    <button
                                        onClick={() => setActiveTab("report")}
                                        className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-lg text-sm font-medium transition-colors shadow-lg shadow-indigo-500/30 flex items-center gap-2"
                                    >
                                        <FileText size={16} /> New Report
                                    </button>
                                </div>

                                {issues.length === 0 ? (
                                    <div className="p-12 text-center">
                                        <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
                                            <FileText size={32} />
                                        </div>
                                        <h4 className="text-slate-900 font-semibold mb-1">No issues reported yet</h4>
                                        <p className="text-slate-500 text-sm">Once you submit a report, it will appear here.</p>
                                    </div>
                                ) : (
                                    <div className="divide-y divide-slate-100">
                                        {issues.map((it) => (
                                            <div key={it.id} className="p-6 hover:bg-slate-50 transition-colors group">
                                                <div className="flex flex-col md:flex-row md:items-start gap-4">

                                                    {/* Status Icon */}
                                                    <div className={`
                                                        w-12 h-12 rounded-xl flex items-center justify-center shrink-0 text-lg
                                                        ${it.status === 'Open' ? 'bg-amber-100 text-amber-600' :
                                                            it.status === 'In Progress' ? 'bg-blue-100 text-blue-600' :
                                                                'bg-green-100 text-green-600'}
                                                    `}>
                                                        {it.status === 'Open' ? '⚠️' : it.status === 'In Progress' ? '🚧' : '✅'}
                                                    </div>

                                                    <div className="flex-1">
                                                        <div className="flex flex-col md:flex-row md:justify-between mb-1 gap-2">
                                                            <h4 className="text-base font-semibold text-slate-800 group-hover:text-indigo-600 transition-colors">
                                                                {it.title}
                                                            </h4>
                                                            <span className="text-xs font-medium text-slate-400 bg-slate-100 px-2.5 py-1 rounded-full w-fit">
                                                                ID: #{it.id.toString().slice(-6)}
                                                            </span>
                                                        </div>

                                                        <p className="text-slate-600 text-sm mb-3 line-clamp-2">{it.description}</p>

                                                        <div className="flex flex-wrap items-center gap-3 text-xs">
                                                            <span className={`px-2.5 py-1 rounded-md font-medium ${it.status === 'Open' ? 'bg-amber-50 text-amber-700 border border-amber-100' :
                                                                it.status === 'In Progress' ? 'bg-blue-50 text-blue-700 border border-blue-100' :
                                                                    'bg-green-50 text-green-700 border border-green-100'
                                                                }`}>
                                                                {it.status}
                                                            </span>
                                                            <span className="flex items-center gap-1 text-slate-500">
                                                                <BarChart size={12} /> {it.category}
                                                            </span>
                                                            <span className="flex items-center gap-1 text-slate-500">
                                                                <LayoutDashboard size={12} /> {new Date(it.createdAt).toLocaleDateString()}
                                                            </span>
                                                        </div>
                                                    </div>

                                                    {/* Actions (Simulated) */}
                                                    <div className="flex items-center gap-2 mt-4 md:mt-0">
                                                        {isAdmin && it.status !== 'Resolved' && (
                                                            <button
                                                                onClick={() => updateIssueStatus(it.id, 'Resolved')}
                                                                className="px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white rounded-lg text-xs font-medium transition-colors"
                                                            >
                                                                Resolve
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}

                        {activeTab === "statistics" && (
                            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                                <h3 className="text-xl font-bold text-slate-800">Platform Statistics</h3>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    {(() => {
                                        const totalReports = issues.length;
                                        const resolvedIssues = issues.filter(it => it.status === "Resolved").length;
                                        const pendingReview = issues.filter(it => it.status === "Open" || it.status === "Viewed").length;
                                        
                                        return [
                                            { label: "Total Reports", value: totalReports.toString(), icon: FileText, color: "blue" },
                                            { label: "Resolved Issues", value: resolvedIssues.toString(), icon: CheckCircle, color: "green" },
                                            { label: "Pending Review", value: pendingReview.toString(), icon: AlertTriangle, color: "amber" },
                                        ].map((stat, idx) => (
                                            <div key={idx} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex items-center gap-4">
                                                <div className={`w-12 h-12 rounded-xl flex items-center justify-center bg-${stat.color}-50 text-${stat.color}-600`}>
                                                    <stat.icon size={24} />
                                                </div>
                                                <div>
                                                    <p className="text-slate-500 text-sm font-medium">{stat.label}</p>
                                                    <p className="text-2xl font-bold text-slate-800">{stat.value}</p>
                                                </div>
                                            </div>
                                        ));
                                    })()}
                                </div>
                            </div>
                        )}

                        {activeTab === "profile" && (
                            <div className="max-w-2xl bg-white rounded-2xl shadow-sm border border-slate-200 p-8 animate-in fade-in zoom-in-95 duration-300">
                                <div className="flex items-center justify-between mb-6">
                                    <h3 className="text-xl font-bold text-slate-800">My Profile</h3>
                                    {user?.google && (
                                        <span className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 text-blue-700 text-xs font-medium rounded-full border border-blue-100">
                                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                <path d="M21.35 11.1H12v2.8h5.35c-.23 1.3-1 2.4-2.13 3.12v2.6h3.44c2.02-1.86 3.18-4.6 3.18-7.92 0-.74-.07-1.45-.24-2.1z" fill="#4285F4" />
                                                <path d="M12 22c2.7 0 4.96-.9 6.62-2.45l-3.44-2.6c-.95.64-2.17 1.02-3.18 1.02-2.45 0-4.52-1.66-5.26-3.9H3.07v2.45C4.7 19.9 8.05 22 12 22z" fill="#34A853" />
                                                <path d="M6.74 13.07A5.99 5.99 0 016 12c0-.33.04-.66.08-.98V8.57H3.07A9.97 9.97 0 002 12c0 1.6.36 3.11 1.02 4.44l3.72-3.37z" fill="#FBBC05" />
                                                <path d="M12 6.5c1.47 0 2.8.5 3.84 1.47l2.88-2.88C16.94 3.5 14.68 2.5 12 2.5 8.05 2.5 4.7 4.6 3.07 7.43l3.72 2.45C7.48 8.16 9.55 6.5 12 6.5z" fill="#EA4335" />
                                            </svg>
                                            Signed in with Google
                                        </span>
                                    )}
                                </div>
                                <div className="space-y-5">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                        <div className="space-y-1.5">
                                            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Full Name</label>
                                            <div className="flex items-center px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-700">
                                                <User size={18} className="mr-3 text-slate-400" />
                                                {user?.name || "Guest"}
                                            </div>
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Role</label>
                                            <div className="flex items-center px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-700">
                                                <LayoutDashboard size={18} className="mr-3 text-slate-400" />
                                                {isAdmin ? "Administrator" : "Citizen"}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-1.5">
                                        <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Contact Phone</label>
                                        <input
                                            type="tel"
                                            value={phone}
                                            onChange={(e) => setPhone(e.target.value)}
                                            className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                                            placeholder="Enter your phone number"
                                        />
                                    </div>

                                    <div className="pt-4">
                                        <button className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl transition-colors shadow-lg shadow-indigo-500/20">
                                            Edit Profile
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === "faq" && (
                            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-300">
                                <div className="p-8 border-b border-slate-100 bg-slate-50/50">
                                    <h3 className="text-xl font-bold text-slate-800">Frequently Asked Questions</h3>
                                    <p className="text-slate-500">Common questions about using the PITS platform</p>
                                </div>
                                <div className="divide-y divide-slate-100">
                                    {[
                                        { q: "How do I report an issue?", a: "Navigate to the 'Report Issue' tab, fill out the form with required details and location, and upload a photo if available." },
                                        { q: "Can I track my reports?", a: "Yes, all your submitted reports are listed under 'My Issues' with their real-time status updates." },
                                        { q: "Is my personal data safe?", a: "Absolutley. We use industry-standard encryption to protect your personal information and location data." },
                                    ].map((item, idx) => (
                                        <div key={idx} className="p-6 hover:bg-slate-50 transition-colors">
                                            <h4 className="font-semibold text-slate-800 mb-2 flex items-center gap-2">
                                                <HelpCircle size={18} className="text-indigo-500" /> {item.q}
                                            </h4>
                                            <p className="text-slate-600 text-sm leading-relaxed pl-7">{item.a}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}
