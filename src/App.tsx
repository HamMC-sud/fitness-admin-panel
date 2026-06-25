import { useState } from "react";
import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import { AppLayout } from "./components/layout/AppLayout";
import { Dashboard } from "./pages/Dashboard";
import { Users } from "./pages/Users";
import { Content } from "./pages/Content";
import { PromoCodes } from "./pages/PromoCodes";
import { Exercises } from "./pages/Exercises";
import { Privacy } from "./pages/Privacy";
import { Terms } from "./pages/Terms";
import { Login, type LoginResult } from "./pages/Login";
import { Landing } from "./pages/Landing";
import { Payments } from "./pages/Payments";
import { PaymentSuccess } from "./pages/PaymentSuccess";
import { clearTokens, getAdminMe, isAuthenticated as apiIsAuthenticated, login as apiLogin } from "./lib/api";
import PrivacyFitness from "./pages/PrivacyFitness";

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
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Landing />} />
                <Route path="/payments" element={<Payments />} />
                <Route path="/payments/success" element={<PaymentSuccess />} />
                <Route path="/privacy" element={<Privacy />} />
                <Route path="/privacy-fitness" element={<PrivacyFitness />} />
                <Route path="/terms" element={<Terms />} />
                <Route
                    path="/login"
                    element={
                        BYPASS_AUTH
                            ? <Navigate to="/admin" replace />
                            : session && apiIsAuthenticated()
                            ? <Navigate to="/admin" replace />
                            : <Login onLogin={handleLogin} />
                    }
                />

                <Route element={<RequireAuth isAuthenticated={BYPASS_AUTH || (Boolean(session) && apiIsAuthenticated())} />}>
                    <Route
                        path="/admin"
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
                                : <Navigate to="/admin" replace />}
                        />
                        <Route path="promos" element={<PromoCodes />} />
                        <Route path="*" element={<Navigate to="/admin" replace />} />
                    </Route>
                </Route>

                <Route path="*" element={<Navigate to={session ? "/admin" : "/"} replace />} />
            </Routes>
        </BrowserRouter>
    )
}

export default App
