import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from "react";
import { Download, Filter, Image as ImageIcon, Music, Pencil, PlayCircle, Plus, Trash2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
    BulkMediaImportResponse,
    ContentAsset,
    createContentAsset,
    deleteContentAsset,
    getContentAssets,
    importExerciseMediaMapping,
    replaceContentAssetMedia,
    updateContentAsset,
    uploadContentFiles,
    apiBlob,
} from "@/lib/api";

type ContentType = "video" | "audio" | "image";
type ContentStatus = "Published" | "Draft";

type UploadForm = {
    type: ContentType;
    title: string;
    duration: string;
    author: string;
    status: ContentStatus;
};

const fileInputClassName =
    "flex h-10 w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-50 file:mr-3 file:rounded-md file:border-0 file:bg-slate-800 file:px-3 file:py-1 file:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600";

const selectClassName =
    "flex h-10 w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600";

const checkboxClassName =
    "h-4 w-4 rounded border-slate-600 bg-slate-900 accent-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600 focus-visible:ring-offset-0";

function normalizeStatus(v: ContentStatus): "published" | "draft" {
    return v.toLowerCase() as "published" | "draft";
}

function mapStatus(v: string): ContentStatus {
    return v.toLowerCase() === "published" ? "Published" : "Draft";
}

function formatDuration(asset: ContentAsset): string {
    if (asset.asset_type === "image") return "N/A";
    if (asset.duration_mmss) return asset.duration_mmss;
    if (asset.duration_seconds == null) return "-";
    const mm = Math.floor(asset.duration_seconds / 60);
    const ss = asset.duration_seconds % 60;
    return `${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}`;
}

export function Content() {
    const [items, setItems] = useState<ContentAsset[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [isUploadOpen, setIsUploadOpen] = useState(false);
    const [selectedType, setSelectedType] = useState<"all" | ContentType>("all");
    const [selectedStatus, setSelectedStatus] = useState<"all" | ContentStatus>("all");
    const [uploadError, setUploadError] = useState("");
    const [fileInputKey, setFileInputKey] = useState(0);
    const [videoFile, setVideoFile] = useState<File | null>(null);
    const [audioFile, setAudioFile] = useState<File | null>(null);
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [overwriteExistingUpload, setOverwriteExistingUpload] = useState(false);
    const [videoFileName, setVideoFileName] = useState("");
    const [audioFileName, setAudioFileName] = useState("");
    const [imageFileName, setImageFileName] = useState("");
    const [editingItem, setEditingItem] = useState<ContentAsset | null>(null);
    const [editError, setEditError] = useState("");
    const [overwriteExistingEdit, setOverwriteExistingEdit] = useState(true);
    const [form, setForm] = useState<UploadForm>({
        type: "video",
        title: "",
        duration: "10:00",
        author: "Kovi",
        status: "Draft",
    });
    const [editForm, setEditForm] = useState<UploadForm>({
        type: "video",
        title: "",
        duration: "10:00",
        author: "Kovi",
        status: "Draft",
    });
    const [editVideoFile, setEditVideoFile] = useState<File | null>(null);
    const [editAudioFile, setEditAudioFile] = useState<File | null>(null);
    const [editImageFile, setEditImageFile] = useState<File | null>(null);
    const [editFileInputKey, setEditFileInputKey] = useState(0);
    const [mappingFile, setMappingFile] = useState<File | null>(null);
    const [mappingDryRun, setMappingDryRun] = useState(true);
    const [mappingStrict, setMappingStrict] = useState(false);
    const [mappingLoading, setMappingLoading] = useState(false);
    const [mappingError, setMappingError] = useState("");
    const [mappingResult, setMappingResult] = useState<BulkMediaImportResponse | null>(null);

    const loadItems = async () => {
        try {
            setLoading(true);
            setError("");
            const resp = await getContentAssets({
                asset_type: selectedType,
                status: selectedStatus === "all" ? "all" : normalizeStatus(selectedStatus),
                limit: 300,
            });
            setItems(resp.items);
        } catch (err: any) {
            setError(err?.message || "Failed to load content assets");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadItems();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selectedType, selectedStatus]);

    const handleFileChange =
        (setter: (file: File | null) => void) =>
        (event: ChangeEvent<HTMLInputElement>) => {
            setter(event.target.files?.[0] ?? null);
        };

    const handleUploadFileChange =
        (setter: (file: File | null) => void, setName: (name: string) => void) =>
        (event: ChangeEvent<HTMLInputElement>) => {
            const picked = event.target.files?.[0] ?? null;
            setter(picked);
            if (picked) {
                setName(picked.name);
            }
        };

    const resetUploadFiles = () => {
        setVideoFile(null);
        setAudioFile(null);
        setImageFile(null);
        setVideoFileName("");
        setAudioFileName("");
        setImageFileName("");
        setOverwriteExistingUpload(false);
        setFileInputKey((x) => x + 1);
    };

    const resetEditFiles = () => {
        setEditVideoFile(null);
        setEditAudioFile(null);
        setEditImageFile(null);
        setEditFileInputKey((x) => x + 1);
    };

    const submitUpload = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setUploadError("");
        try {
            const uploaded = await uploadContentFiles({
                asset_type: form.type,
                video_file: videoFile,
                audio_file: audioFile,
                image_file: imageFile,
                overwrite_existing: overwriteExistingUpload,
                video_file_name: videoFileName || undefined,
                audio_file_name: audioFileName || undefined,
                image_file_name: imageFileName || undefined,
            });

            await createContentAsset({
                title: form.title.trim(),
                author: form.author.trim(),
                asset_type: form.type,
                status: normalizeStatus(form.status),
                duration_mmss: form.type === "image" ? undefined : form.duration.trim(),
                file_url: uploaded.primary_file_url || undefined,
                file_name: uploaded.primary_file_name || undefined,
                video_url: uploaded.video_url || undefined,
                audio_url: uploaded.audio_url || undefined,
                image_url: uploaded.image_url || undefined,
            });

            setForm({ type: "video", title: "", duration: "10:00", author: "Kovi", status: "Draft" });
            resetUploadFiles();
            setIsUploadOpen(false);
            await loadItems();
        } catch (err: any) {
            setUploadError(err?.message || "Upload failed");
        }
    };

    const submitEdit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!editingItem) return;
        setEditError("");

        try {
            if (editVideoFile || editAudioFile || editImageFile) {
                await replaceContentAssetMedia(editingItem.id, {
                    video_file: editVideoFile,
                    audio_file: editAudioFile,
                    image_file: editImageFile,
                    overwrite_existing: overwriteExistingEdit,
                });
            }

            await updateContentAsset(editingItem.id, {
                title: editForm.title.trim(),
                author: editForm.author.trim(),
                asset_type: editForm.type,
                status: normalizeStatus(editForm.status),
                duration_mmss: editForm.type === "image" ? undefined : editForm.duration.trim(),
            });

            setEditingItem(null);
            resetEditFiles();
            await loadItems();
        } catch (err: any) {
            setEditError(err?.message || "Update failed");
        }
    };

    const handleDelete = async (assetId: string) => {
        try {
            await deleteContentAsset(assetId);
            await loadItems();
        } catch (err: any) {
            setError(err?.message || "Delete failed");
        }
    };

    const startEdit = (item: ContentAsset) => {
        setEditingItem(item);
        setEditForm({
            type: (item.asset_type as ContentType) || "video",
            title: item.title,
            duration: formatDuration(item),
            author: item.author || "",
            status: mapStatus(item.status),
        });
        setEditError("");
        resetEditFiles();
    };

    const rows = useMemo(
        () =>
            items.map((item) => ({
                ...item,
                statusLabel: mapStatus(item.status),
                durationLabel: formatDuration(item),
            })),
        [items]
    );

    const downloadExport = async () => {
        try {
            const params = new URLSearchParams();
            if (selectedType !== "all") params.set("asset_type", selectedType);
            if (selectedStatus !== "all") params.set("status", normalizeStatus(selectedStatus));
            const blob = await apiBlob(`/admin/content-library/assets/export/csv${params.toString() ? `?${params.toString()}` : ""}`);
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = "content-assets.csv";
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);
        } catch (err: any) {
            setError(err?.message || "Export failed");
        }
    };

    const runMediaMappingImport = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!mappingFile) {
            setMappingError("Select CSV or JSON mapping file first.");
            return;
        }
        try {
            setMappingLoading(true);
            setMappingError("");
            const result = await importExerciseMediaMapping({
                mapping_file: mappingFile,
                dry_run: mappingDryRun,
                strict: mappingStrict,
            });
            setMappingResult(result);
            if (!mappingDryRun) {
                await loadItems();
            }
        } catch (err: any) {
            setMappingError(err?.message || "Import failed");
        } finally {
            setMappingLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-white tracking-tight">Content Library</h2>
                    <p className="text-slate-400">Manage videos, audio files, images, and media assets.</p>
                </div>
                <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
                    <Button className="w-full sm:w-auto" variant="outline" onClick={() => setIsFilterOpen((v) => !v)}>
                        <Filter className="mr-2 h-4 w-4" /> Filter
                    </Button>
                    <Button className="w-full sm:w-auto" variant="outline" onClick={downloadExport}>
                        <Download className="mr-2 h-4 w-4" /> Export
                    </Button>
                    <Button className="w-full sm:w-auto" onClick={() => setIsUploadOpen((v) => !v)}>
                        <Plus className="mr-2 h-4 w-4" /> Upload New
                    </Button>
                </div>
            </div>

            {error ? <p className="text-rose-400">{error}</p> : null}

            {isFilterOpen ? (
                <Card>
                    <CardHeader>
                        <CardTitle>Filters</CardTitle>
                        <CardDescription>Filter content by type and status.</CardDescription>
                    </CardHeader>
                    <CardContent className="grid gap-4 md:grid-cols-3">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-200">Type</label>
                            <select className={selectClassName} value={selectedType} onChange={(e) => setSelectedType(e.target.value as "all" | ContentType)}>
                                <option value="all">All</option>
                                <option value="video">Video</option>
                                <option value="audio">Audio</option>
                                <option value="image">Image</option>
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-200">Status</label>
                            <select className={selectClassName} value={selectedStatus} onChange={(e) => setSelectedStatus(e.target.value as "all" | ContentStatus)}>
                                <option value="all">All</option>
                                <option value="Published">Published</option>
                                <option value="Draft">Draft</option>
                            </select>
                        </div>
                        <div className="flex items-end">
                            <Button
                                type="button"
                                variant="outline"
                                className="w-full"
                                onClick={() => {
                                    setSelectedType("all");
                                    setSelectedStatus("all");
                                }}
                            >
                                Reset Filters
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            ) : null}

            {isUploadOpen ? (
                <Card>
                    <CardHeader>
                        <CardTitle>Upload Content</CardTitle>
                        <CardDescription>Upload files first, then metadata is saved as a content asset.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form className="grid gap-4 md:grid-cols-2" onSubmit={submitUpload}>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-200">Title</label>
                                <Input value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} required />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-200">Author</label>
                                <Input value={form.author} onChange={(e) => setForm((p) => ({ ...p, author: e.target.value }))} required />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-200">Duration (mm:ss)</label>
                                <Input
                                    value={form.duration}
                                    onChange={(e) => setForm((p) => ({ ...p, duration: e.target.value }))}
                                    placeholder={form.type === "image" ? "N/A for image" : "10:00"}
                                    disabled={form.type === "image"}
                                    required={form.type !== "image"}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-200">Type</label>
                                <select
                                    className={selectClassName}
                                    value={form.type}
                                    onChange={(e) => {
                                        const t = e.target.value as ContentType;
                                        setForm((p) => ({ ...p, type: t }));
                                        resetUploadFiles();
                                        setUploadError("");
                                    }}
                                >
                                    <option value="video">Video</option>
                                    <option value="audio">Audio</option>
                                    <option value="image">Image</option>
                                </select>
                            </div>
                            <div className="space-y-2 md:col-span-2">
                                <label className="text-sm font-medium text-slate-200">Status</label>
                                <select className={selectClassName} value={form.status} onChange={(e) => setForm((p) => ({ ...p, status: e.target.value as ContentStatus }))}>
                                    <option value="Published">Published</option>
                                    <option value="Draft">Draft</option>
                                </select>
                            </div>
                            <label className="md:col-span-2 flex items-center gap-2 text-sm text-slate-300">
                                <input
                                    type="checkbox"
                                    className={checkboxClassName}
                                    checked={overwriteExistingUpload}
                                    onChange={(e) => setOverwriteExistingUpload(e.target.checked)}
                                />
                                Overwrite existing file with same name
                            </label>

                            {form.type === "video" ? (
                                <div className="space-y-2 md:col-span-2">
                                    <label className="text-sm font-medium text-slate-200">Video File (required)</label>
                                    <input key={`v-${fileInputKey}`} type="file" accept="video/*" className={fileInputClassName} onChange={handleUploadFileChange(setVideoFile, setVideoFileName)} required />
                                    <Input
                                        placeholder="video filename, e.g. ex_001_long.mp4"
                                        value={videoFileName}
                                        onChange={(e) => setVideoFileName(e.target.value)}
                                    />
                                </div>
                            ) : null}

                            {form.type === "audio" ? (
                                <>
                                    <div className="space-y-2 md:col-span-2">
                                        <label className="text-sm font-medium text-slate-200">Audio File (required)</label>
                                        <input key={`a-${fileInputKey}`} type="file" accept="audio/*" className={fileInputClassName} onChange={handleUploadFileChange(setAudioFile, setAudioFileName)} required />
                                        <Input
                                            placeholder="audio filename, e.g. meditation_001.mp3"
                                            value={audioFileName}
                                            onChange={(e) => setAudioFileName(e.target.value)}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-slate-200">Optional Video</label>
                                        <input key={`av-${fileInputKey}`} type="file" accept="video/*" className={fileInputClassName} onChange={handleUploadFileChange(setVideoFile, setVideoFileName)} />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-slate-200">Optional Image</label>
                                        <input key={`ai-${fileInputKey}`} type="file" accept="image/*" className={fileInputClassName} onChange={handleUploadFileChange(setImageFile, setImageFileName)} />
                                        <Input
                                            placeholder="image filename, e.g. meditation_001.jpg"
                                            value={imageFileName}
                                            onChange={(e) => setImageFileName(e.target.value)}
                                        />
                                    </div>
                                </>
                            ) : null}

                            {form.type === "image" ? (
                                <>
                                    <div className="space-y-2 md:col-span-2">
                                        <label className="text-sm font-medium text-slate-200">Image File (required)</label>
                                        <input key={`i-${fileInputKey}`} type="file" accept="image/*" className={fileInputClassName} onChange={handleUploadFileChange(setImageFile, setImageFileName)} required />
                                        <Input
                                            placeholder="image filename, e.g. ex_001_thumb.jpg"
                                            value={imageFileName}
                                            onChange={(e) => setImageFileName(e.target.value)}
                                        />
                                    </div>
                                    <div className="space-y-2 md:col-span-2">
                                        <label className="text-sm font-medium text-slate-200">Optional Audio</label>
                                        <input key={`ia-${fileInputKey}`} type="file" accept="audio/*" className={fileInputClassName} onChange={handleUploadFileChange(setAudioFile, setAudioFileName)} />
                                    </div>
                                </>
                            ) : null}

                            {uploadError ? <p className="md:col-span-2 text-sm text-rose-400">{uploadError}</p> : null}
                            <div className="md:col-span-2 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                                <Button className="w-full sm:w-auto" type="button" variant="outline" onClick={() => setIsUploadOpen(false)}>
                                    Cancel
                                </Button>
                                <Button className="w-full sm:w-auto" type="submit">Save Item</Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            ) : null}

            <Card>
                <CardHeader>
                    <CardTitle>Bulk Media Mapping Import</CardTitle>
                    <CardDescription>
                        Upload CSV/JSON mapping (`exercise_code`, `video_file_name`, `thumbnail_file_name`, `duration_seconds`) to update many exercises at once.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form className="grid gap-4 md:grid-cols-2" onSubmit={runMediaMappingImport}>
                        <div className="space-y-2 md:col-span-2">
                            <label className="text-sm font-medium text-slate-200">Mapping file (CSV or JSON)</label>
                            <input
                                type="file"
                                accept=".csv,.json,text/csv,application/json"
                                className={fileInputClassName}
                                onChange={(e) => setMappingFile(e.target.files?.[0] ?? null)}
                                required
                            />
                        </div>
                        <label className="flex items-center gap-2 text-sm text-slate-300">
                            <input
                                type="checkbox"
                                className={checkboxClassName}
                                checked={mappingDryRun}
                                onChange={(e) => setMappingDryRun(e.target.checked)}
                            />
                            Dry run (no DB changes)
                        </label>
                        <label className="flex items-center gap-2 text-sm text-slate-300">
                            <input
                                type="checkbox"
                                className={checkboxClassName}
                                checked={mappingStrict}
                                onChange={(e) => setMappingStrict(e.target.checked)}
                            />
                            Strict mode (stop on first error)
                        </label>
                        {mappingError ? <p className="md:col-span-2 text-sm text-rose-400">{mappingError}</p> : null}
                        <div className="md:col-span-2">
                            <Button type="submit" disabled={mappingLoading}>
                                {mappingLoading ? "Running import..." : "Run Import"}
                            </Button>
                        </div>
                    </form>
                    {mappingResult ? (
                        <div className="mt-4 space-y-2 text-sm text-slate-300">
                            <p>
                                total: {mappingResult.total_rows} | updated: {mappingResult.updated} | errors: {mappingResult.errors} | skipped: {mappingResult.skipped}
                            </p>
                            <div className="max-h-48 overflow-auto rounded border border-slate-800 p-2 font-mono text-xs text-slate-400">
                                <pre>{JSON.stringify(mappingResult.results, null, 2)}</pre>
                            </div>
                        </div>
                    ) : null}
                </CardContent>
            </Card>

            {editingItem ? (
                <Card>
                    <CardHeader>
                        <CardTitle>Edit Content</CardTitle>
                        <CardDescription>Update fields and optionally upload replacement files.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form className="grid gap-4 md:grid-cols-2" onSubmit={submitEdit}>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-200">Title</label>
                                <Input value={editForm.title} onChange={(e) => setEditForm((p) => ({ ...p, title: e.target.value }))} required />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-200">Author</label>
                                <Input value={editForm.author} onChange={(e) => setEditForm((p) => ({ ...p, author: e.target.value }))} required />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-200">Duration (mm:ss)</label>
                                <Input
                                    value={editForm.duration}
                                    onChange={(e) => setEditForm((p) => ({ ...p, duration: e.target.value }))}
                                    disabled={editForm.type === "image"}
                                    required={editForm.type !== "image"}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-200">Type</label>
                                <select className={selectClassName} value={editForm.type} onChange={(e) => setEditForm((p) => ({ ...p, type: e.target.value as ContentType }))}>
                                    <option value="video">Video</option>
                                    <option value="audio">Audio</option>
                                    <option value="image">Image</option>
                                </select>
                            </div>
                            <div className="space-y-2 md:col-span-2">
                                <label className="text-sm font-medium text-slate-200">Status</label>
                                <select className={selectClassName} value={editForm.status} onChange={(e) => setEditForm((p) => ({ ...p, status: e.target.value as ContentStatus }))}>
                                    <option value="Published">Published</option>
                                    <option value="Draft">Draft</option>
                                </select>
                            </div>
                            <label className="md:col-span-2 flex items-center gap-2 text-sm text-slate-300">
                                <input
                                    type="checkbox"
                                    className={checkboxClassName}
                                    checked={overwriteExistingEdit}
                                    onChange={(e) => setOverwriteExistingEdit(e.target.checked)}
                                />
                                Overwrite existing media files
                            </label>

                            <div className="space-y-2 md:col-span-2">
                                <label className="text-sm font-medium text-slate-200">Replace Video (optional)</label>
                                <input key={`ev-${editFileInputKey}`} type="file" accept="video/*" className={fileInputClassName} onChange={handleFileChange(setEditVideoFile)} />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-200">Replace Audio (optional)</label>
                                <input key={`ea-${editFileInputKey}`} type="file" accept="audio/*" className={fileInputClassName} onChange={handleFileChange(setEditAudioFile)} />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-200">Replace Image (optional)</label>
                                <input key={`ei-${editFileInputKey}`} type="file" accept="image/*" className={fileInputClassName} onChange={handleFileChange(setEditImageFile)} />
                            </div>

                            {editError ? <p className="md:col-span-2 text-sm text-rose-400">{editError}</p> : null}
                            <div className="md:col-span-2 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                                <Button type="button" variant="outline" onClick={() => setEditingItem(null)}>Cancel</Button>
                                <Button type="submit">Save Changes</Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            ) : null}

            {loading ? <p className="text-slate-400">Loading content...</p> : null}
            {!loading ? (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {rows.map((item) => {
                        const mediaSummary = [
                            item.video_url ? "Video attached" : null,
                            item.audio_url ? "Audio attached" : null,
                            item.image_url ? "Image attached" : null,
                        ]
                            .filter(Boolean)
                            .join(" | ");

                        return (
                            <Card key={item.id} className="hover:border-rose-500/50 transition-colors">
                                <CardHeader className="flex flex-row items-start justify-between pb-2">
                                    <div className="bg-slate-800 p-2 rounded-lg">
                                        {item.asset_type === "video" ? (
                                            <PlayCircle className="h-6 w-6 text-rose-500" />
                                        ) : item.asset_type === "audio" ? (
                                            <Music className="h-6 w-6 text-indigo-500" />
                                        ) : (
                                            <ImageIcon className="h-6 w-6 text-amber-400" />
                                        )}
                                    </div>
                                    <Badge variant={item.statusLabel === "Published" ? "success" : "outline"}>{item.statusLabel}</Badge>
                                </CardHeader>
                                <CardContent>
                                    <CardTitle className="mb-1 text-lg">{item.title}</CardTitle>
                                    <CardDescription>
                                        {item.asset_type === "image" ? "Image" : item.durationLabel} | {item.author || "Unknown"}
                                    </CardDescription>
                                    {mediaSummary ? <p className="mt-2 truncate text-xs text-slate-500">{mediaSummary}</p> : null}
                                    <div className="mt-4 flex flex-wrap gap-2">
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="outline"
                                            onClick={() => startEdit(item)}
                                            className="flex items-center gap-2"
                                        >
                                            <Pencil className="h-4 w-4" />
                                            Edit
                                        </Button>
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="destructive"
                                            onClick={() => handleDelete(item.id)}
                                            className="flex items-center gap-2"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                            Delete
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>
            ) : null}

            {!loading && rows.length === 0 ? (
                <Card>
                    <CardContent className="p-8 text-center text-slate-400">No content matches the selected filters.</CardContent>
                </Card>
            ) : null}
        </div>
    );
}
