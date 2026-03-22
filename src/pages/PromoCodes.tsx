import { FormEvent, useEffect, useMemo, useState } from "react";
import { Download, RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { apiBlob, generatePromoBatch, getPromoActivations, getPromoRecentBatches } from "@/lib/api";

type PromoBatchRow = {
    id: string;
    batch_code: string;
    campaign_name: string;
    discount_percent: number;
    progress_used: number;
    progress_total: number;
    created_at: string;
};

type ActivationRow = {
    promo_code: string;
    activated_by_email?: string | null;
    activated_at: string;
    discount_percent?: number | null;
};

async function downloadFromBlob(blob: Blob, fileName: string) {
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
}

export function PromoCodes() {
    const [batches, setBatches] = useState<PromoBatchRow[]>([]);
    const [activations, setActivations] = useState<ActivationRow[]>([]);
    const [campaignName, setCampaignName] = useState("");
    const [discount, setDiscount] = useState("20");
    const [quantity, setQuantity] = useState("100");
    const [formError, setFormError] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadData = async () => {
        try {
            setLoading(true);
            setError("");
            const [batchesResp, activationsResp] = await Promise.all([
                getPromoRecentBatches({ limit: 50 }),
                getPromoActivations({ limit: 200 }),
            ]);
            setBatches(batchesResp.items);
            setActivations(activationsResp.items);
        } catch (err: any) {
            setError(err?.message || "Failed to load promo data");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const activationRows = useMemo(
        () =>
            [...activations].sort((a, b) => {
                const left = new Date(a.activated_at).getTime();
                const right = new Date(b.activated_at).getTime();
                return right - left;
            }),
        [activations]
    );

    const handleGenerateBatch = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const trimmed = campaignName.trim();
        const parsedDiscount = Number(discount);
        const parsedQuantity = Number(quantity);

        if (!trimmed) {
            setFormError("Campaign Name is required.");
            return;
        }
        if (Number.isNaN(parsedDiscount) || parsedDiscount < 1 || parsedDiscount > 95) {
            setFormError("Discount must be between 1 and 95.");
            return;
        }
        if (Number.isNaN(parsedQuantity) || parsedQuantity < 1) {
            setFormError("Quantity must be 1 or higher.");
            return;
        }

        try {
            setFormError("");
            await generatePromoBatch({
                campaign_name: trimmed,
                discount_percent: Math.floor(parsedDiscount),
                quantity: Math.floor(parsedQuantity),
            });
            setCampaignName("");
            setDiscount("20");
            setQuantity("100");
            await loadData();
        } catch (err: any) {
            setFormError(err?.message || "Failed to generate batch");
        }
    };

    const handleDownloadAllCodes = async () => {
        try {
            const blob = await apiBlob("/admin/promocodes/export/all");
            await downloadFromBlob(blob, "all-promo-codes.csv");
        } catch (err: any) {
            setError(err?.message || "Failed to download all codes");
        }
    };

    const handleDownloadBatchCodes = async (batchId: string) => {
        try {
            const blob = await apiBlob(`/admin/promocodes/batches/${batchId}/export`);
            await downloadFromBlob(blob, `batch-${batchId}.csv`);
        } catch (err: any) {
            setError(err?.message || "Failed to download batch codes");
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-white tracking-tight">Promo Codes</h2>
                    <p className="text-slate-400">Generate and manage promotional code batches.</p>
                </div>
                <Button className="w-full sm:w-auto" variant="outline" onClick={handleDownloadAllCodes}>
                    <Download className="mr-2 h-4 w-4" /> Download All Codes
                </Button>
            </div>

            {error ? <p className="text-rose-400">{error}</p> : null}

            <div className="grid gap-6 md:grid-cols-3">
                <Card className="md:col-span-1 md:h-[500px] md:min-h-[500px] md:max-h-[500px] md:flex md:flex-col">
                    <CardHeader>
                        <CardTitle>Generate Batch</CardTitle>
                        <CardDescription>Create a new set of unique codes.</CardDescription>
                    </CardHeader>
                    <CardContent className="md:flex-1">
                        <form className="flex flex-col gap-4 md:h-full md:gap-0" onSubmit={handleGenerateBatch}>
                            <div className="space-y-4 md:flex md:flex-1 md:flex-col md:justify-between md:space-y-0 md:py-6">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-slate-200">Campaign Name</label>
                                    <Input placeholder="e.g. Summer Sale" value={campaignName} onChange={(e) => setCampaignName(e.target.value)} required />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-slate-200">Discount Amount (%)</label>
                                    <Input
                                        type="number"
                                        min={1}
                                        max={95}
                                        value={discount}
                                        placeholder="20"
                                        onChange={(e) => setDiscount(e.target.value)}
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-slate-200">Quantity</label>
                                    <Input type="number" min={1} value={quantity} placeholder="100" onChange={(e) => setQuantity(e.target.value)} required />
                                </div>
                            </div>
                            <div className="space-y-4 md:pt-2">
                                {formError ? <p className="text-sm text-rose-400">{formError}</p> : null}
                                <Button className="w-full" type="submit">
                                    <RefreshCw className="mr-2 h-4 w-4" /> Generate Codes
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>

                <Card className="md:col-span-2 md:h-[500px] md:min-h-[500px] md:max-h-[500px] md:flex md:flex-col">
                    <CardHeader>
                        <CardTitle>Recent Batches</CardTitle>
                    </CardHeader>
                    <CardContent className="md:flex-1 md:min-h-0">
                        {loading ? <p className="text-slate-400">Loading batches...</p> : null}
                        {!loading ? (
                            <div className="hidden pr-1 md:block md:h-full md:overflow-y-auto admin-scrollbar">
                                <Table className="min-w-[680px]">
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Batch ID</TableHead>
                                            <TableHead>Campaign</TableHead>
                                            <TableHead>Discount</TableHead>
                                            <TableHead>Progress</TableHead>
                                            <TableHead className="text-right">Actions</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {batches.map((batch) => {
                                            const progressPercent =
                                                batch.progress_total > 0
                                                    ? Math.min(100, Math.round((batch.progress_used / batch.progress_total) * 100))
                                                    : 0;
                                            return (
                                                <TableRow key={batch.id}>
                                                    <TableCell className="font-mono text-xs">{batch.batch_code}</TableCell>
                                                    <TableCell className="font-medium text-white">{batch.campaign_name}</TableCell>
                                                    <TableCell>{batch.discount_percent}%</TableCell>
                                                    <TableCell>
                                                        <div className="flex items-center gap-2">
                                                            <div className="h-2 w-24 bg-slate-800 rounded-full overflow-hidden">
                                                                <div className="h-full bg-rose-600 rounded-full" style={{ width: `${progressPercent}%` }} />
                                                            </div>
                                                            <span className="text-xs text-slate-400">
                                                                {batch.progress_used}/{batch.progress_total}
                                                            </span>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell className="text-right">
                                                        <Button variant="ghost" size="sm" onClick={() => handleDownloadBatchCodes(batch.id)}>
                                                            <Download className="h-4 w-4" />
                                                        </Button>
                                                    </TableCell>
                                                </TableRow>
                                            );
                                        })}
                                    </TableBody>
                                </Table>
                            </div>
                        ) : null}
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Promo Code Activations</CardTitle>
                    <CardDescription>Track who activated each promo code, when it happened, and the applied discount.</CardDescription>
                </CardHeader>
                <CardContent>
                    {loading ? <p className="text-slate-400">Loading activations...</p> : null}
                    {!loading ? (
                        <Table className="min-w-[640px]">
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Promo Code</TableHead>
                                    <TableHead>Activated By</TableHead>
                                    <TableHead>Activated At</TableHead>
                                    <TableHead className="text-right">Discount Amount (%)</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {activationRows.map((row) => (
                                    <TableRow key={`${row.promo_code}-${row.activated_at}`}>
                                        <TableCell className="font-mono text-xs">{row.promo_code}</TableCell>
                                        <TableCell>{row.activated_by_email || "-"}</TableCell>
                                        <TableCell>{new Date(row.activated_at).toLocaleString()}</TableCell>
                                        <TableCell className="text-right">{row.discount_percent ?? 0}%</TableCell>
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
