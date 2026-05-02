import { LayoutDashboard, Users, Video, Tag, Dumbbell, LogOut, X } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const navigation = [
    { name: "Dashboard", href: "/admin", icon: LayoutDashboard },
    { name: "Users", href: "/users", icon: Users },
    { name: "Content", href: "/content", icon: Video },
    { name: "Promo Codes", href: "/promos", icon: Tag },
];

interface SidebarProps {
    adminName: string;
    roles: string[];
    onLogout: () => void;
    isMobileOpen: boolean;
    onMobileClose: () => void;
}

export function Sidebar({ adminName, roles, onLogout, isMobileOpen, onMobileClose }: SidebarProps) {
    const location = useLocation();
    const hasSupportRole = (roles || []).map((x) => String(x).toLowerCase()).includes("support");
    const menu = hasSupportRole
        ? [...navigation.slice(0, 3), { name: "Exercises", href: "/exercises", icon: Dumbbell }, ...navigation.slice(3)]
        : navigation;

    return (
        <>
            <div
                className={cn(
                    "fixed inset-0 z-40 bg-slate-950/70 transition-opacity lg:hidden",
                    isMobileOpen ? "opacity-100" : "pointer-events-none opacity-0"
                )}
                onClick={onMobileClose}
                aria-hidden="true"
            />
            <aside
                className={cn(
                    "fixed inset-y-0 left-0 z-50 flex h-full w-72 max-w-[85vw] flex-col border-r border-slate-800 bg-slate-900 transition-transform duration-300",
                    isMobileOpen ? "translate-x-0" : "-translate-x-full",
                    "lg:static lg:h-screen lg:w-64 lg:max-w-none lg:translate-x-0 lg:transition-none"
                )}
            >
                <div className="flex h-16 items-center justify-between border-b border-slate-800 px-6">
                    <div className="flex items-center">
                        <Dumbbell className="mr-2 h-6 w-6 text-rose-600" />
                        <span className="text-xl font-bold tracking-tight text-white">
                            Kovi<span className="font-light text-slate-400">Fitness</span>
                        </span>
                    </div>
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="lg:hidden"
                        onClick={onMobileClose}
                        aria-label="Close navigation"
                    >
                        <X className="h-5 w-5" />
                    </Button>
                </div>
                <nav className="flex-1 space-y-1 px-4 py-4">
                    {menu.map((item) => {
                        const isActive = location.pathname === item.href;
                        return (
                            <Link
                                key={item.name}
                                to={item.href}
                                onClick={onMobileClose}
                                className={cn(
                                    "group flex items-center rounded-md px-2 py-2 text-sm font-medium transition-colors",
                                    isActive
                                        ? "bg-rose-600 text-white"
                                        : "text-slate-400 hover:bg-slate-800 hover:text-white"
                                )}
                            >
                                <item.icon
                                    className={cn(
                                        "mr-3 h-5 w-5 flex-shrink-0",
                                        isActive ? "text-white" : "text-slate-400 group-hover:text-white"
                                    )}
                                    aria-hidden="true"
                                />
                                {item.name}
                            </Link>
                        );
                    })}
                </nav>
                <div className="border-t border-slate-800 p-4">
                    <div className="flex items-center">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-700 text-xs font-bold text-white">
                            AD
                        </div>
                        <div className="ml-3 min-w-0">
                            <p className="truncate text-sm font-medium text-white">{adminName}</p>
                            <p className="text-xs text-slate-500">Administrator</p>
                        </div>
                    </div>
                    <Button
                        variant="ghost"
                        className="mt-3 w-full justify-start text-slate-300 hover:text-white"
                        onClick={() => {
                            onMobileClose();
                            onLogout();
                        }}
                    >
                        <LogOut className="mr-2 h-4 w-4" />
                        Log out
                    </Button>
                </div>
            </aside>
        </>
    );
}
