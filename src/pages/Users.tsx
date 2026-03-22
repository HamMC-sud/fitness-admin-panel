import { useEffect, useMemo, useState } from "react";
import { Download } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { downloadCsv } from "@/lib/csv";
import { getUsersTable } from "@/lib/api";

type UserRow = {
    user_id: string;
    name?: string | null;
    email?: string | null;
    plan?: string | null;
    date?: string | null;
    amount?: number | null;
    currency?: string | null;
};

export function Users() {
    const [rows, setRows] = useState<UserRow[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [query, setQuery] = useState("");
    const [search, setSearch] = useState("");

    useEffect(() => {
        let mounted = true;
        const load = async () => {
            try {
                setLoading(true);
                setError("");
                const data = await getUsersTable({ q: search, limit: 200 });
                if (!mounted) return;
                setRows(data.items);
            } catch (err: any) {
                if (!mounted) return;
                setError(err?.message || "Failed to load users");
            } finally {
                if (mounted) setLoading(false);
            }
        };
        load();
        return () => {
            mounted = false;
        };
    }, [search]);

    const mappedRows = useMemo(
        () =>
            rows.map((row) => ({
                ...row,
                plan: row.plan || "-",
                date: row.date ? new Date(row.date).toISOString().slice(0, 10) : "-",
                amount: typeof row.amount === "number" ? row.amount : null,
            })),
        [rows]
    );

    const handleExport = () => {
        downloadCsv(
            "users-export.csv",
            ["User ID", "Name", "Email", "Plan", "Date", "Amount", "Currency"],
            mappedRows.map((row) => [
                row.user_id,
                row.name || "",
                row.email || "",
                row.plan || "",
                row.date || "",
                row.amount != null ? row.amount.toFixed(2) : "",
                row.currency || "",
            ])
        );
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-white tracking-tight">Users</h2>
                    <p className="text-slate-400">Manage user access and view subscriptions.</p>
                </div>
                <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
                    <Button variant="outline" className="w-full sm:w-auto" onClick={handleExport} disabled={!mappedRows.length}>
                        <Download className="mr-2 h-4 w-4" /> Export
                    </Button>
                </div>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>All Users</CardTitle>
                    <CardDescription>A list of all registered users including their name, email, and latest payment info.</CardDescription>
                    <div className="pt-2">
                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                setSearch(query.trim());
                            }}
                            className="flex gap-2"
                        >
                            <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by name or email" />
                            <Button type="submit" variant="outline">Search</Button>
                        </form>
                    </div>
                </CardHeader>
                <CardContent>
                    {loading ? <p className="text-slate-400">Loading users...</p> : null}
                    {error ? <p className="text-rose-400">{error}</p> : null}

                    {!loading && !error ? (
                        <Table className="min-w-[520px]">
                            <TableHeader>
                                <TableRow>
                                    <TableHead>User</TableHead>
                                    <TableHead>Plan</TableHead>
                                    <TableHead>Date</TableHead>
                                    <TableHead className="text-right">Amount</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {mappedRows.map((user) => (
                                    <TableRow key={user.user_id}>
                                        <TableCell>
                                            <div>
                                                <div className="font-medium text-white">{user.name || "Unknown"}</div>
                                                <div className="text-xs text-slate-500">{user.email || "-"}</div>
                                            </div>
                                        </TableCell>
                                        <TableCell>{user.plan}</TableCell>
                                        <TableCell>{user.date}</TableCell>
                                        <TableCell className="text-right">
                                            {user.amount != null ? `${user.currency || "$"}${user.amount.toFixed(2)}` : "-"}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    ) : null}
                </CardContent>
            </Card>
        </div>
    );
}
