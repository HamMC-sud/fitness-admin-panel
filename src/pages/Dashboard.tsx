import { useEffect, useMemo, useRef, useState } from "react";
import { Users, CreditCard, Activity, TrendingUp, ChevronDown } from "lucide-react";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DashboardResponse, getDashboard } from "@/lib/api";

function formatDelta(value: number) {
    const sign = value >= 0 ? "+" : "";
    return `${sign}${value.toFixed(1)}%`;
}

function formatMoney(value: number) {
    if (Math.abs(value) >= 1000) {
        return `$${(value / 1000).toFixed(1)}k`;
    }
    return `$${value.toFixed(2)}`;
}

function initials(name?: string | null, email?: string | null) {
    const base = (name || email || "U").trim();
    const parts = base.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
        return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return base.slice(0, 2).toUpperCase();
}

function niceAxisMax(maxValue: number) {
    if (maxValue <= 0) return 50;
    if (maxValue <= 500) return Math.ceil(maxValue / 50) * 50;
    if (maxValue <= 2000) return Math.ceil(maxValue / 100) * 100;
    if (maxValue <= 10000) return Math.ceil(maxValue / 500) * 500;
    return Math.ceil(maxValue / 1000) * 1000;
}

export function Dashboard() {
    const [data, setData] = useState<DashboardResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [selectedYear, setSelectedYear] = useState<number | null>(null);
    const [isYearMenuOpen, setIsYearMenuOpen] = useState(false);
    const yearMenuRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        let mounted = true;
        const load = async () => {
            try {
                setLoading(true);
                setError("");
                const resp = await getDashboard();
                if (!mounted) return;
                setData(resp);
                const years = (resp.revenue_years || []).filter((y) => Number.isFinite(y));
                if (years.length > 0) {
                    setSelectedYear(years[0]);
                } else if (resp.revenue_current_year) {
                    setSelectedYear(resp.revenue_current_year);
                } else {
                    setSelectedYear(new Date().getFullYear());
                }
            } catch (err: any) {
                if (!mounted) return;
                setError(err?.message || "Failed to load dashboard");
            } finally {
                if (mounted) setLoading(false);
            }
        };
        load();
        return () => {
            mounted = false;
        };
    }, []);

    useEffect(() => {
        const onMouseDown = (event: MouseEvent) => {
            if (!yearMenuRef.current) return;
            if (!yearMenuRef.current.contains(event.target as Node)) {
                setIsYearMenuOpen(false);
            }
        };
        document.addEventListener("mousedown", onMouseDown);
        return () => document.removeEventListener("mousedown", onMouseDown);
    }, []);

    const chartData = useMemo(() => {
        const yearKey = String(selectedYear ?? data?.revenue_current_year ?? new Date().getFullYear());
        const source =
            data?.revenue_overview_years?.[yearKey] ||
            (selectedYear === data?.revenue_last_year ? data?.revenue_overview_last_year : data?.revenue_overview) ||
            [];
        return source.map((x) => ({
            name: x.label,
            total: x.amount,
        }));
    }, [data, selectedYear]);

    const yMax = useMemo(() => {
        const maxValue = Math.max(...chartData.map((x) => x.total), 0);
        return niceAxisMax(maxValue);
    }, [chartData]);

    const availableYears = useMemo(() => {
        if (!data) return [new Date().getFullYear()];
        const years = (data.revenue_years || []).filter((y) => Number.isFinite(y));
        if (years.length > 0) return years;
        const fallback = [data.revenue_current_year, data.revenue_last_year].filter((x): x is number => typeof x === "number");
        return Array.from(new Set(fallback));
    }, [data]);

    if (loading) {
        return <p className="text-slate-400">Loading dashboard...</p>;
    }

    if (error || !data) {
        return <p className="text-rose-400">{error || "Dashboard data unavailable"}</p>;
    }

    return (
        <div className="space-y-3">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                        <Users className="h-4 w-4 text-rose-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{data.users_total.toLocaleString()}</div>
                        <p className={`text-xs font-medium ${data.users_delta_30d_pct >= 0 ? "text-emerald-500" : "text-rose-500"}`}>
                            {formatDelta(data.users_delta_30d_pct)} from last 30d
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Active Subs</CardTitle>
                        <Activity className="h-4 w-4 text-rose-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{data.active_subscriptions.toLocaleString()}</div>
                        <p className={`text-xs font-medium ${data.active_subscriptions_delta_30d_pct >= 0 ? "text-emerald-500" : "text-rose-500"}`}>
                            {formatDelta(data.active_subscriptions_delta_30d_pct)} from last 30d
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Monthly Revenue</CardTitle>
                        <CreditCard className="h-4 w-4 text-rose-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{formatMoney(data.verified_revenue_total)}</div>
                        <p className={`text-xs font-medium ${data.revenue_delta_30d_pct >= 0 ? "text-emerald-500" : "text-rose-500"}`}>
                            {formatDelta(data.revenue_delta_30d_pct)} from last 30d
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Daily Active</CardTitle>
                        <TrendingUp className="h-4 w-4 text-rose-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{data.daily_active_users.toLocaleString()}</div>
                        <p className={`text-xs font-medium ${data.daily_active_delta_7d_pct >= 0 ? "text-emerald-500" : "text-rose-500"}`}>
                            {formatDelta(data.daily_active_delta_7d_pct)} from previous 7d
                        </p>
                    </CardContent>
                </Card>
            </div>

            <div className="grid gap-4 lg:grid-cols-7">
                <Card className="lg:col-span-4">
                    <CardHeader>
                        <div className="flex items-center justify-between gap-3">
                            <CardTitle>Revenue Overview</CardTitle>
                            <div className="relative" ref={yearMenuRef}>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    className="min-w-[110px] justify-between border-slate-700 bg-slate-900 text-slate-100 hover:bg-slate-800"
                                    onClick={() => setIsYearMenuOpen((prev) => !prev)}
                                >
                                    {selectedYear ?? availableYears[0]}
                                    <ChevronDown className="ml-2 h-4 w-4" />
                                </Button>
                                {isYearMenuOpen ? (
                                    <div className="absolute right-0 z-20 mt-2 w-[110px] rounded-md border border-slate-700 bg-slate-900 p-1 shadow-lg">
                                        {availableYears.map((year) => (
                                            <button
                                                key={year}
                                                type="button"
                                                className={`w-full rounded px-2 py-1.5 text-left text-sm transition ${
                                                    selectedYear === year
                                                        ? "bg-rose-600 text-white"
                                                        : "text-slate-200 hover:bg-slate-800"
                                                }`}
                                                onClick={() => {
                                                    setSelectedYear(year);
                                                    setIsYearMenuOpen(false);
                                                }}
                                            >
                                                {year}
                                            </button>
                                        ))}
                                    </div>
                                ) : null}
                            </div>
                        </div>
                        <CardDescription>
                            Monthly revenue for selected year.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="pl-0 sm:pl-2">
                        <div className="h-[260px] w-full sm:h-[320px] lg:h-[350px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={chartData}>
                                    <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                                    <YAxis
                                        stroke="#888888"
                                        fontSize={12}
                                        tickLine={false}
                                        axisLine={false}
                                        domain={[0, yMax]}
                                        tickFormatter={(value) => `$${value}`}
                                    />
                                    <Tooltip
                                        contentStyle={{ backgroundColor: "#1e293b", border: "1px solid #334155" }}
                                        itemStyle={{ color: "#f8fafc" }}
                                        cursor={{ fill: "#334155", opacity: 0.4 }}
                                    />
                                    <Bar
                                        dataKey="total"
                                        name={String(selectedYear ?? data.revenue_current_year ?? "Year")}
                                        fill={selectedYear === data.revenue_current_year ? "#e11d48" : "#0ea5e9"}
                                        radius={[4, 4, 0, 0]}
                                    />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </CardContent>
                </Card>

                <Card className="lg:col-span-3 md:h-[480px] md:min-h-[480px] md:max-h-[480px] md:flex md:flex-col">
                    <CardHeader>
                        <CardTitle>Recent Subscriptions</CardTitle>
                        <CardDescription>Latest verified subscription transactions.</CardDescription>
                    </CardHeader>
                    <CardContent className="md:flex-1 md:min-h-0">
                        <div className="space-y-6 pr-1 md:h-full md:overflow-y-auto md:space-y-8 admin-scrollbar">
                            {data.recent_subscriptions.map((subscription, idx) => (
                                <div className="flex items-center" key={`${subscription.user_id || "u"}-${idx}`}>
                                    <div className="h-9 w-9 rounded-full bg-slate-700 flex items-center justify-center text-xs font-bold text-white">
                                        {initials(subscription.name, subscription.email)}
                                    </div>
                                    <div className="ml-4 space-y-1">
                                        <p className="text-sm font-medium leading-none text-white">{subscription.name || "Unknown User"}</p>
                                        <p className="text-xs text-slate-400">{subscription.email || "-"}</p>
                                    </div>
                                    <div className="ml-auto font-medium text-white">
                                        {subscription.amount != null ? `${subscription.amount > 0 ? "+" : ""}${formatMoney(Number(subscription.amount))}` : "-"}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
