import React, { useState, useEffect } from "react";
import {
    Menu,
    Search,
    Bell,
    User,
    Home,
    Grid,
    FileText,
    BarChart2,
    Users,
    Settings,
    LogOut,
    ChevronLeft,
    ChevronRight,
    PlusCircle,
    ArrowLeftRight,
    Shuffle
} from "lucide-react";
import { getIssues, createIssue } from "../../services/api";
import StatsCards from "./StatsCards";
import Filters from "./Filters";
import IssuesTable from "./IssuesTable";
import CreateIssueModal from "./CreateIssueModal";
import Overview from "./Overview";
import IssuesPage from "./IssuesPage";
import Analytics from "./Analytics";
import Departments from "./Departments";
import SettingsPanel from "./Settings";

export default function AdminDashboard({ user, onSwitchRole, onLogout }) {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
    const [activeNav, setActiveNav] = useState("dashboard");
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [issues, setIssues] = useState([]);  // will load dynamically, max 10
    const [showProfileMenu, setShowProfileMenu] = useState(false);

    async function handleCreateIssue(newIssue) {
        try {
            // map to backend structure
            const created = await createIssue({
                title: newIssue.title,
                description: newIssue.description,
                location: newIssue.location || newIssue.area || "Unknown",
            });
            const formatted = {
                id: created.id,
                title: created.title,
                category: newIssue.category || "Other",
                location: created.location || "Unknown",
                urgency: newIssue.urgency || "Medium",
                status: created.status || "Open",
                description: created.description,
                createdAt: created.created_at || created.createdAt,
                userId: created.created_by || null,
            };
            let updated = [formatted, ...issues];
            if (updated.length > 10) updated = updated.slice(0, 10);
            setIssues(updated);
        } catch (err) {
            console.error("Create issue failed:", err);
        }
        setShowCreateModal(false);
    }

    async function handleDeleteIssue(id) {
        try {
            // backend call assuming deleteIssue exists
            await fetch(`http://localhost:8000/api/issues/${id}/`, { method: 'DELETE' });
        } catch (e) {
            console.error('Backend delete failed', e);
        }
        const updated = issues.filter(i => i.id !== id);
        setIssues(updated);
    }

    async function handleStatusChange(id, newStatus) {
        try {
            await fetch(`http://localhost:8000/api/issues/${id}/`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: newStatus }),
            });
        } catch (e) {
            console.error('Backend status update failed', e);
        }
        const updated = issues.map(i => i.id === id ? { ...i, status: newStatus } : i);
        setIssues(updated);
    }

    function handleLogoutClick() {
        if (onLogout) onLogout();
    }

    function handleSwitchRoleClick() {
        if (onSwitchRole) onSwitchRole();
    }

    useEffect(() => {
        const scrollBarWidth = window.innerWidth - document.documentElement.clientWidth;
        if (sidebarOpen) {
            document.body.style.overflow = "hidden";
            if (scrollBarWidth) document.body.style.paddingRight = `${scrollBarWidth}px`;
        } else {
            document.body.style.overflow = "";
            document.body.style.paddingRight = "";
        }

        return () => {
            document.body.style.overflow = "";
            document.body.style.paddingRight = "";
        };
    }, [sidebarOpen]);

    // Fetch issues from backend; if less than 10 create sample issues
    useEffect(() => {
        const load = async () => {
            try {
                let fetched = await getIssues();
                // ensure at most 10
                if (fetched.length < 10) {
                    const needed = 10 - fetched.length;
                    const sampleIssues = [
                        {
                            title: "Broken Street Light on Main Street",
                            description: "The street light near the intersection of Main St and 5th Ave has been out for three days, creating a safety hazard for pedestrians at night.",
                            location: "Main St & 5th Ave",
                            status: "Open"
                        },
                        {
                            title: "Pothole on Highway 101",
                            description: "Large pothole causing damage to vehicles. Located in the right lane near exit 42. Approximately 2 feet wide and 6 inches deep.",
                            location: "Highway 101, Exit 42",
                            status: "In Progress"
                        },
                        {
                            title: "Overflowing Trash Bins at Central Park",
                            description: "Multiple trash bins are overflowing near the playground area. Attracting pests and creating unsanitary conditions.",
                            location: "Central Park Playground",
                            status: "Open"
                        },
                        {
                            title: "Graffiti on Public Library Wall",
                            description: "Vandalism on the east wall of the public library. Offensive graffiti needs immediate removal.",
                            location: "Public Library, East Wall",
                            status: "Resolved"
                        },
                        {
                            title: "Damaged Sidewalk on Oak Avenue",
                            description: "Cracked and uneven sidewalk creating tripping hazard. Several elderly residents have complained about safety concerns.",
                            location: "Oak Avenue, Block 200",
                            status: "In Progress"
                        },
                        {
                            title: "Illegal Dumping Behind Shopping Center",
                            description: "Large amount of construction debris and household waste dumped illegally. Requires immediate cleanup and investigation.",
                            location: "Riverside Shopping Center",
                            status: "Open"
                        },
                        {
                            title: "Malfunctioning Traffic Signal",
                            description: "Traffic light stuck on red in all directions at busy intersection. Causing traffic congestion and safety issues.",
                            location: "Elm St & Park Blvd",
                            status: "Resolved"
                        },
                        {
                            title: "Fallen Tree Blocking Bike Path",
                            description: "Large oak tree fell during last night's storm, completely blocking the community bike path. Needs urgent removal.",
                            location: "Riverside Bike Path, Mile 3",
                            status: "In Progress"
                        },
                        {
                            title: "Water Main Leak on Cherry Lane",
                            description: "Visible water leak from underground pipe causing flooding on the street. Water pressure in nearby homes is affected.",
                            location: "Cherry Lane, House #456",
                            status: "Open"
                        },
                        {
                            title: "Missing Stop Sign at School Zone",
                            description: "Stop sign was knocked down by vehicle accident last week. Critical safety issue near elementary school.",
                            location: "School Zone, Lincoln Elementary",
                            status: "Resolved"
                        }
                    ];
                    
                    for (let i = 0; i < needed; i++) {
                        const sample = sampleIssues[i % sampleIssues.length];
                        const created = await createIssue(sample);
                        fetched.push(created);
                    }
                }
                if (fetched.length > 10) fetched = fetched.slice(0, 10);

                // Map backend status to frontend status
                const mapStatus = (backendStatus) => {
                    const statusMap = {
                        'pending': 'Open',
                        'in_progress': 'In Progress',
                        'resolved': 'Resolved'
                    };
                    return statusMap[backendStatus] || 'Open';
                };

                const transformed = fetched.map(issue => ({
                    id: issue.id || `${Date.now()}-${Math.random()}`,
                    title: issue.title || "Unknown Issue",
                    category: issue.category || "Other",
                    location: issue.location || "Unknown",
                    urgency: issue.urgency || "Medium",
                    status: mapStatus(issue.status),
                    description: issue.description,
                    createdAt: issue.created_at || issue.createdAt,
                    userId: issue.created_by || null,
                }));
                setIssues(transformed);
            } catch (e) {
                console.error("Failed to fetch issues:", e);
                // fallback to empty list
                setIssues([]);
            }
        };
        load();
    }, []);

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row font-sans text-slate-900">
            {/* Mobile header */}
            <header className="md:hidden sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200">
                <div className="px-4 py-3 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <button
                            aria-label="Toggle sidebar"
                            onClick={() => setSidebarOpen(true)}
                            className="p-2 -ml-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                        >
                            <Menu size={20} />
                        </button>
                        <span className="font-bold text-lg text-slate-800 tracking-tight">PITS Admin</span>
                    </div>
                    <div className="flex items-center gap-3 relative">
                        <button className="p-2 text-slate-500 hover:bg-slate-100 rounded-full relative">
                            <Bell size={20} />
                            <span className="absolute top-2 right-2.5 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white"></span>
                        </button>
                        <button
                            onClick={() => setShowProfileMenu(!showProfileMenu)}
                            className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white text-xs font-bold shadow-md"
                        >
                            {user?.name ? user.name.charAt(0).toUpperCase() : "A"}
                        </button>

                        {/* Mobile Profile Dropdown */}
                        {showProfileMenu && (
                            <div className="absolute top-12 right-0 bg-white border border-slate-200 rounded-lg shadow-lg z-50 w-40 py-1">
                                <div className="px-3 py-2 border-b border-slate-200">
                                    <div className="text-xs font-semibold text-slate-700">{user?.name || "Administrator"}</div>
                                    <div className="text-xs text-slate-500">Super Admin</div>
                                </div>
                                <button
                                    onClick={() => {
                                        setShowProfileMenu(false);
                                        handleLogoutClick();
                                    }}
                                    className="w-full flex items-center gap-2 px-3 py-2 text-slate-600 hover:bg-red-50 hover:text-red-600 transition-colors text-xs"
                                >
                                    <LogOut size={14} />
                                    <span>Sign Out</span>
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </header>

            {/* Main Sidebar */}
            <aside
                className={`
                    fixed inset-y-0 left-0 z-40 bg-slate-900 text-white shadow-xl transform transition-transform duration-300 ease-in-out
                    md:relative md:translate-x-0
                    ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
                    ${sidebarCollapsed ? "md:w-20" : "md:w-64"}
                `}
            >
                <div className="h-full flex flex-col">
                    {/* Sidebar Header */}
                    <div className="h-16 flex items-center justify-between px-4 border-b border-slate-800/50">
                        <div className="flex items-center gap-3 overflow-hidden">
                            <div className="w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center flex-shrink-0 shadow-lg shadow-indigo-500/30">
                                <span className="font-bold text-white">P</span>
                            </div>
                            {!sidebarCollapsed && (
                                <span className="font-bold text-lg tracking-wide whitespace-nowrap opacity-100 transition-opacity duration-200">
                                    PITS <span className="text-indigo-400 font-normal">Admin</span>
                                </span>
                            )}
                        </div>
                        <button
                            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                            className="hidden md:flex p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-all"
                        >
                            {sidebarCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
                        </button>
                        <button
                            onClick={() => setSidebarOpen(false)}
                            className="md:hidden p-2 text-slate-400 hover:text-white"
                        >
                            <ChevronLeft size={24} />
                        </button>
                    </div>

                    {/* Navigation */}
                    <nav className="flex-1 overflow-y-auto py-6 px-3 space-y-1">
                        {[
                            { id: 'dashboard', icon: Home, label: 'Dashboard' },
                            { id: 'overview', icon: Grid, label: 'Overview' },
                            { id: 'issues', icon: FileText, label: 'Issues Management' },
                            { id: 'analytics', icon: BarChart2, label: 'Analytics' },
                            { id: 'departments', icon: Users, label: 'Departments' },
                        ].map((item) => (
                            <button
                                key={item.id}
                                onClick={() => setActiveNav(item.id)}
                                className={`
                                    w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group
                                    ${activeNav === item.id
                                        ? "bg-indigo-600 text-white shadow-lg shadow-indigo-900/20"
                                        : "text-slate-400 hover:bg-slate-800 hover:text-white"}
                                `}
                            >
                                <item.icon size={20} className={activeNav === item.id ? "text-white" : "text-slate-400 group-hover:text-white transition-colors"} />
                                {!sidebarCollapsed && (
                                    <span className="font-medium text-sm whitespace-nowrap">{item.label}</span>
                                )}
                            </button>
                        ))}

                        <div className="my-6 border-t border-slate-800/50 mx-2"></div>

                        <div className="space-y-1">
                            <button
                                onClick={() => setActiveNav("settings")}
                                className={`
                                    w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group
                                    ${activeNav === "settings"
                                        ? "bg-indigo-600 text-white"
                                        : "text-slate-400 hover:bg-slate-800 hover:text-white"}
                                `}
                            >
                                <Settings size={20} className={activeNav === "settings" ? "text-white" : "text-slate-400 group-hover:text-white"} />
                                {!sidebarCollapsed && <span className="font-medium text-sm">Settings</span>}
                            </button>

                            {/* <button
                                onClick={handleSwitchRoleClick}
                                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-amber-400 transition-all group"
                            >
                                <Shuffle size={20} className="group-hover:text-amber-400 transition-colors" />
                                {!sidebarCollapsed && <span className="font-medium text-sm">Switch to Customer</span>}
                            </button> */}
                        </div>
                    </nav>

                    {/* Footer */}
                    <div className="p-4 border-t border-slate-800/50">
                        <button
                            onClick={handleLogoutClick}
                            className={`
                                w-full flex items-center gap-3 px-3 py-2 rounded-lg
                                text-slate-400 hover:bg-red-500/10 hover:text-red-400 transition-all
                                ${sidebarCollapsed ? "justify-center" : ""}
                            `}
                        >
                            <LogOut size={20} />
                            {!sidebarCollapsed && <span className="font-medium text-sm">Sign Out</span>}
                        </button>
                    </div>
                </div>
            </aside>

            {/* Overlay */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-30 md:hidden transition-opacity"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Main Content */}
            <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
                {/* Desktop Header */}
                <header className="hidden md:flex h-16 bg-white border-b border-slate-200 items-center justify-between px-8 sticky top-0 z-30">
                    <div className="flex items-center gap-4 flex-1">
                        <h1 className="text-xl font-bold text-slate-800">
                            {activeNav.charAt(0).toUpperCase() + activeNav.slice(1)}
                        </h1>
                        <div className="h-6 w-px bg-slate-200 mx-2"></div>
                        <div className="relative max-w-md w-full">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                            <input
                                type="text"
                                placeholder="Search..."
                                className="pl-10 pr-4 py-2 w-full bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                            />
                        </div>
                    </div>

                    <div className="flex items-center gap-6">
                        <button
                            onClick={() => setShowCreateModal(true)}
                            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium shadow-md shadow-indigo-500/20 transition-all active:scale-95"
                        >
                            <PlusCircle size={18} />
                            <span>New Issue</span>
                        </button>

                        <div className="h-6 w-px bg-slate-200"></div>

                        <div className="flex items-center gap-4">
                            <button className="relative text-slate-500 hover:text-slate-700 transition-colors">
                                <Bell size={20} />
                                <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-red-500 border-2 border-white rounded-full"></span>
                            </button>

                            <div className="flex items-center gap-3 relative">
                                <div className="text-right hidden lg:block">
                                    <div className="text-sm font-semibold text-slate-700">{user?.name || "Administrator"}</div>
                                    <div className="text-xs text-slate-500 font-medium">Super Admin</div>
                                </div>
                                <button
                                    onClick={() => setShowProfileMenu(!showProfileMenu)}
                                    className="w-10 h-10 rounded-full bg-linear-to-tr from-indigo-600 to-indigo-400 p-0.5 cursor-pointer shadow-md hover:shadow-indigo-500/30 transition-shadow"
                                >
                                    <div className="w-full h-full rounded-full bg-slate-100 flex items-center justify-center text-indigo-700 font-bold border-2 border-white">
                                        {user?.name ? user.name.slice(0, 2).toUpperCase() : "AD"}
                                    </div>
                                </button>

                                {/* Profile Dropdown Menu */}
                                {showProfileMenu && (
                                    <div className="absolute top-12 right-0 bg-white border border-slate-200 rounded-lg shadow-lg z-50 w-48 py-1">
                                        <div className="px-4 py-2 border-b border-slate-200">
                                            <div className="text-sm font-semibold text-slate-700">{user?.name || "Administrator"}</div>
                                            <div className="text-xs text-slate-500">Super Admin</div>
                                        </div>
                                        <button
                                            onClick={() => {
                                                setShowProfileMenu(false);
                                                handleLogoutClick();
                                            }}
                                            className="w-full flex items-center gap-3 px-4 py-2 text-slate-600 hover:bg-red-50 hover:text-red-600 transition-colors text-sm"
                                        >
                                            <LogOut size={16} />
                                            <span>Sign Out</span>
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </header>

                {/* Dashboard Content */}
                <div className="flex-1 overflow-auto p-4 md:p-8">
                    <div className="max-w-7xl mx-auto space-y-6">
                        {(() => {
                            switch (activeNav) {
                                case "dashboard":
                                case "overview":
                                    return <Overview issues={issues} onDelete={handleDeleteIssue} onStatusChange={handleStatusChange} onViewAllIssues={() => setActiveNav("issues")} />;
                                case "issues":
                                    return <IssuesPage issues={issues} onDelete={handleDeleteIssue} onStatusChange={handleStatusChange} />;
                                case "analytics":
                                    return <Analytics issues={issues} />;
                                case "departments":
                                    return <Departments />;
                                case "settings":
                                    return <SettingsPanel />;
                                default:
                                    return <Overview issues={issues} onDelete={handleDeleteIssue} onStatusChange={handleStatusChange} onViewAllIssues={() => setActiveNav("issues")} />;
                            }
                        })()}
                    </div>
                </div>

                {/* Create Issue Modal */}
                {showCreateModal && (
                    <CreateIssueModal onClose={() => setShowCreateModal(false)} onCreate={handleCreateIssue} />
                )}
            </main>
        </div>
    );
}

// lock body scroll when mobile sidebar is open to avoid layout shift
// and remove lock on unmount or when sidebar closes
// (keeps UI stable when overlay appears)
// Note: keeps any existing paddingRight restored on close

// Place effect outside render logic (component scope) - we re-run when sidebarOpen changes
// (We rely on the component closure to access sidebarOpen)


