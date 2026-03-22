import { FormEvent, useState } from "react";
import { Dumbbell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export type LoginResult = {
    success: boolean;
    message?: string;
};

interface LoginProps {
    onLogin: (username: string, password: string) => Promise<LoginResult>;
}

export function Login({ onLogin }: LoginProps) {
    const [identifier, setIdentifier] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setIsLoading(true);
        const loginResult = await onLogin(identifier, password);
        setIsLoading(false);

        if (!loginResult.success) {
            setError(loginResult.message ?? "Unable to sign in.");
        } else {
            setError("");
        }
    };

    return (
        <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-950 p-4">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(225,29,72,0.25),_transparent_45%)]" />

            <Card className="relative w-full max-w-md border-slate-700 bg-slate-900/90">
                <CardHeader className="space-y-4">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-rose-600/15">
                        <Dumbbell className="h-6 w-6 text-rose-500" />
                    </div>
                    <div className="space-y-1 text-center">
                        <CardTitle>Admin Login</CardTitle>
                        <CardDescription>
                            Enter your username and password to open the admin panel.
                        </CardDescription>
                    </div>
                </CardHeader>

                <CardContent>
                    <form className="space-y-4" onSubmit={handleSubmit}>
                        <div className="space-y-2">
                            <label htmlFor="username" className="text-sm font-medium text-slate-200">
                                Identifier
                            </label>
                            <Input
                                id="username"
                                autoComplete="username"
                                placeholder="admin / email"
                                value={identifier}
                                onChange={(event) => setIdentifier(event.target.value)}
                            />
                        </div>

                        <div className="space-y-2">
                            <label htmlFor="password" className="text-sm font-medium text-slate-200">
                                Password
                            </label>
                            <Input
                                id="password"
                                type="password"
                                autoComplete="current-password"
                                placeholder="********"
                                value={password}
                                onChange={(event) => setPassword(event.target.value)}
                            />
                        </div>

                        {error ? (
                            <p className="text-sm text-rose-400" role="alert">
                                {error}
                            </p>
                        ) : null}

                        <Button type="submit" className="w-full" disabled={isLoading}>
                            {isLoading ? "Signing in..." : "Sign in"}
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
