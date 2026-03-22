import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";

interface AppLayoutProps {
    adminName: string;
    roles: string[];
    onLogout: () => void;
}

export function AppLayout({ adminName, roles, onLogout }: AppLayoutProps) {
    const location = useLocation();
    const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

    useEffect(() => {
        setIsMobileNavOpen(false);
    }, [location.pathname]);

    // Simple mapping to get title from path
    const getTitle = () => {
        switch (location.pathname) {
            case '/': return 'Overview';
            case '/users': return 'Users';
            case '/content': return 'Content Library';
            case '/exercises': return 'Exercises';
            case '/promos': return 'Promo Codes';
            default: return 'Dashboard';
        }
    }

    return (
        <div className="flex h-screen bg-slate-950 font-sans">
            <Sidebar
                adminName={adminName}
                roles={roles}
                onLogout={onLogout}
                isMobileOpen={isMobileNavOpen}
                onMobileClose={() => setIsMobileNavOpen(false)}
            />
            <div className="flex flex-1 flex-col overflow-hidden">
                <Header title={getTitle()} onMenuToggle={() => setIsMobileNavOpen((prevValue) => !prevValue)} />
                <main className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 admin-scrollbar">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}
