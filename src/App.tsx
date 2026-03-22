import { useState } from "react";
import { HashRouter, Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import { AppLayout } from "./components/layout/AppLayout";
import { Dashboard } from "./pages/Dashboard";
import { Users } from "./pages/Users";
import { Content } from "./pages/Content";
import { PromoCodes } from "./pages/PromoCodes";
import { Exercises } from "./pages/Exercises";
import { Login, type LoginResult } from "./pages/Login";
import { clearTokens, getAdminMe, isAuthenticated as apiIsAuthenticated, login as apiLogin } from "./lib/api";

// Toggle to bypass auth (for local demos). Keep false for real login.
const BYPASS_AUTH = false;

type AuthSession = {
    username: string;
    roles: string[];
};

const SESSION_STORAGE_KEY = "kovi_admin_session_v1";

function readSession(): AuthSession | null {
    if (typeof window === "undefined") return null;
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    try {
        const parsed = JSON.parse(raw) as AuthSession;
        if (!parsed?.username) return null;
        return {
            username: parsed.username,
            roles: Array.isArray(parsed.roles) ? parsed.roles : [],
        };
    } catch {
        return null;
    }
}

function writeSession(session: AuthSession | null) {
    if (typeof window === "undefined") return;
    if (!session) {
        window.localStorage.removeItem(SESSION_STORAGE_KEY);
        return;
    }
    window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
}

function RequireAuth({ isAuthenticated }: { isAuthenticated: boolean }) {
    const location = useLocation();

    if (!isAuthenticated) {
        return <Navigate to="/login" replace state={{ from: location }} />;
    }

    return <Outlet />;
}

function App() {
    const [session, setSession] = useState<AuthSession | null>(() => readSession());

    const handleLogin = async (identifier: string, password: string): Promise<LoginResult> => {
        const safeUsername = identifier.trim();
        const safePassword = password.trim();

        if (!safeUsername || !safePassword) {
            return {
                success: false,
                message: "Enter both username and password.",
            };
        }

        try {
            await apiLogin(safeUsername, safePassword);
            const me = await getAdminMe();
            const next = { username: safeUsername, roles: me.roles || [] };
            setSession(next);
            writeSession(next);
            return { success: true };
        } catch (error: any) {
            const message = error?.message || "Unable to sign in.";
            return { success: false, message };
        }
    };

    const handleLogout = () => {
        clearTokens();
        setSession(null);
        writeSession(null);
    };

    return (
        <HashRouter>
            <Routes>
                <Route
                    path="/login"
                    element={
                        BYPASS_AUTH
                            ? <Navigate to="/" replace />
                            : session && apiIsAuthenticated()
                            ? <Navigate to="/" replace />
                            : <Login onLogin={handleLogin} />
                    }
                />

                <Route element={<RequireAuth isAuthenticated={BYPASS_AUTH || (Boolean(session) && apiIsAuthenticated())} />}>
                    <Route
                        path="/"
                        element={
                            <AppLayout
                                adminName={session?.username ?? "Admin"}
                                roles={session?.roles ?? []}
                                onLogout={handleLogout}
                            />
                        }
                    >
                        <Route index element={<Dashboard />} />
                        <Route path="users" element={<Users />} />
                        <Route path="content" element={<Content />} />
                        <Route
                            path="exercises"
                            element={((session?.roles || []).map((x) => x.toLowerCase()).includes("support"))
                                ? <Exercises />
                                : <Navigate to="/" replace />}
                        />
                        <Route path="promos" element={<PromoCodes />} />
                        <Route path="*" element={<Navigate to="/" replace />} />
                    </Route>
                </Route>

                <Route path="*" element={<Navigate to={session ? "/" : "/login"} replace />} />
            </Routes>
        </HashRouter>
    )
}

export default App
