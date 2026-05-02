const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? "http://api.kovifitness.com/api/v1").replace(/\/+$/, "");
const LOGIN_ENDPOINT = "/admin/login";
const REFRESH_ENDPOINT = "/refresh-token";
const TOKENS_STORAGE_KEY = "kovi_admin_tokens_v1";
const IS_DEV = import.meta.env.DEV;

export type Tokens = {
    accessToken: string;
    refreshToken: string;
};

export type YooKassaInitRequest = {
    fio: string;
    email: string;
    tariff: string;
    promocode?: string;
    return_url: string;
};

export type YooKassaInitResponse = {
    order_id: string;
    payment_id?: string;
    payment_status: string;
    confirmation_url: string;
    plan_code?: string;
    tariff?: string;
    amount: number;
    currency: string;
    discount_percent?: number | null;
    promocode?: string | null;
};

export type YooKassaOrderResponse = {
    order_id: string;
    payment_status: string;
    activated: boolean;
    user_id?: string | null;
    activated_at?: string | null;
    activation_error?: string | null;
};

export class ApiRequestError extends Error {
    status?: number;
    details?: unknown;

    constructor(message: string, status?: number, details?: unknown) {
        super(message);
        this.name = "ApiRequestError";
        this.status = status;
        this.details = details;
    }
}

export type DashboardResponse = {
    users_total: number;
    users_new_7d: number;
    active_subscriptions: number;
    in_grace_subscriptions: number;
    daily_active_users: number;
    workout_runs_7d: number;
    meditation_runs_7d: number;
    promo_codes_total: number;
    promo_redemptions_total: number;
    verified_revenue_total: number;
    users_delta_30d_pct: number;
    active_subscriptions_delta_30d_pct: number;
    revenue_delta_30d_pct: number;
    daily_active_delta_7d_pct: number;
    revenue_current_year?: number;
    revenue_last_year?: number;
    revenue_years: number[];
    revenue_overview: Array<{ month: number; label: string; amount: number }>;
    revenue_overview_last_year: Array<{ month: number; label: string; amount: number }>;
    revenue_overview_years: Record<string, Array<{ month: number; label: string; amount: number }>>;
    recent_subscriptions: Array<{
        user_id?: string | null;
        email?: string | null;
        name?: string | null;
        amount?: number | null;
        currency?: string | null;
        plan_code?: string | null;
        source?: string | null;
        created_at?: string | null;
    }>;
};

export type UsersTableResponse = {
    items: Array<{
        user_id: string;
        name?: string | null;
        email?: string | null;
        plan?: string | null;
        date?: string | null;
        amount?: number | null;
        currency?: string | null;
    }>;
    total: number;
    skip: number;
    limit: number;
};

export type ContentAsset = {
    id: string;
    title: string;
    author?: string | null;
    asset_type: "video" | "audio" | "image" | string;
    status: "published" | "draft" | string;
    duration_seconds?: number | null;
    duration_mmss?: string | null;
    file_url?: string | null;
    file_name?: string | null;
    video_url?: string | null;
    audio_url?: string | null;
    image_url?: string | null;
    created_at: string;
    updated_at: string;
};

export type ContentAssetsResponse = {
    items: ContentAsset[];
    total: number;
    skip: number;
    limit: number;
};

export type UploadContentResponse = {
    video_url?: string | null;
    audio_url?: string | null;
    image_url?: string | null;
    primary_file_url?: string | null;
    primary_file_name?: string | null;
};

export type BulkMediaImportResultRow = {
    row: number;
    exercise_code?: string;
    status: "updated" | "error";
    changes?: Record<string, unknown>;
    error?: string;
};

export type BulkMediaImportResponse = {
    dry_run: boolean;
    strict: boolean;
    total_rows: number;
    updated: number;
    skipped: number;
    errors: number;
    results: BulkMediaImportResultRow[];
};

export type PromoBatchRecentResponse = {
    items: Array<{
        id: string;
        batch_code: string;
        campaign_name: string;
        discount_percent: number;
        progress_used: number;
        progress_total: number;
        created_at: string;
    }>;
    total: number;
    skip: number;
    limit: number;
};

export type PromoActivationsResponse = {
    items: Array<{
        promo_code: string;
        activated_by_email?: string | null;
        activated_at: string;
        discount_percent?: number | null;
    }>;
    total: number;
    skip: number;
    limit: number;
};

export type AdminMeResponse = {
    id: string;
    email: string;
    roles: string[];
};

export type AdminExerciseCreatePayload = {
    code: string;
    name: { ru: string[]; en: string[] };
    description: { ru: string[]; en: string[] };
    media: {
        video_url: string;
        thumbnail_url: string;
        duration_seconds: number;
        mode: "reps" | "time";
    };
    mode: "reps" | "time";
    defaults: {
        sets: number;
        reps?: number | null;
        duration_seconds?: number | null;
        rest_seconds_after: number;
        sets_reps?: Array<{
            set_no: number;
            rest_seconds_after: number;
            reps: Array<{
                rep_no: number;
                target_reps?: number | null;
                target_duration_seconds?: number | null;
            }>;
        }>;
        set_plan?: Array<{
            set_no: number;
            target_reps?: number | null;
            target_duration_seconds?: number | null;
            rest_seconds_after: number;
        }>;
    };
    beginner_tip?: { ru: string[]; en: string[] } | null;
    muscle_groups?: string[];
    movement_type?: string | null;
    workout_type?: Array<"strength" | "cardio" | "hiit" | "stretching" | "yoga">;
    equipment?: Array<"home" | "gym">;
    contraindications?: Array<"none" | "back_pain" | "knee_issues" | "shoulder_issues" | "no_jumping">;
    difficulty: "beginner" | "intermediate" | "advanced";
    calories_per_minute?: number | null;
    instructions?: Array<{
        step: number;
        title: { ru: string; en: string };
        description: { ru: string; en: string };
    }>;
    common_mistakes?: Array<{
        title: { ru: string; en: string };
        description: { ru: string; en: string };
    }>;
    ai_technique?: { ru: string; en: string } | null;
    ai_mistakes?: { ru: string; en: string } | null;
    status?: string;
};

export type AdminExerciseResponse = {
    id?: string;
    _id?: string;
    code: string;
    mode: "reps" | "time";
    difficulty: "beginner" | "intermediate" | "advanced";
    status?: string;
};

export type GeneratePromoBatchPayload = {
    campaign_name: string;
    discount_percent: number;
    quantity: number;
    duration_days?: number;
    max_uses_per_code?: number;
    code_length?: number;
};

export class AuthError extends Error {
    status?: number;
    constructor(message: string, status?: number) {
        super(message);
        this.name = "AuthError";
        this.status = status;
    }
}

let tokens: Tokens | null = null;

function resolveUrl(path: string) {
    if (path.startsWith("http://") || path.startsWith("https://")) return path;
    return `${API_BASE_URL}${path}`;
}

function decodeJwtExp(token: string): number | null {
    try {
        const parts = token.split(".");
        if (parts.length < 2) return null;
        const b64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
        const json = JSON.parse(atob(b64));
        const exp = Number(json?.exp);
        return Number.isFinite(exp) ? exp : null;
    } catch {
        return null;
    }
}

function saveTokens(next: Tokens | null) {
    tokens = next;
    if (typeof window === "undefined") return;
    if (!next) {
        window.localStorage.removeItem(TOKENS_STORAGE_KEY);
        return;
    }
    window.localStorage.setItem(TOKENS_STORAGE_KEY, JSON.stringify(next));
}

function loadTokensFromStorage() {
    if (tokens || typeof window === "undefined") return;
    const raw = window.localStorage.getItem(TOKENS_STORAGE_KEY);
    if (!raw) return;
    try {
        const parsed = JSON.parse(raw) as Tokens;
        if (parsed?.accessToken && parsed?.refreshToken) {
            tokens = parsed;
        }
    } catch {
        window.localStorage.removeItem(TOKENS_STORAGE_KEY);
    }
}

export function getTokens() {
    loadTokensFromStorage();
    return tokens;
}

export function clearTokens() {
    saveTokens(null);
}

function extractTokens(data: any): Tokens {
    const accessToken = data?.access_token ?? data?.access ?? data?.token ?? "";
    const refreshToken = data?.refresh_token ?? data?.refresh ?? "";
    if (!accessToken || !refreshToken) {
        throw new AuthError("Token response is missing access or refresh token");
    }
    return { accessToken, refreshToken };
}

async function parseError(res: Response) {
    try {
        const data = await res.json();
        return data?.detail || data?.message || JSON.stringify(data);
    } catch {
        return await res.text().catch(() => "Request failed");
    }
}

function logDevError(message: string, meta?: unknown) {
    if (!IS_DEV) return;
    console.error(message, meta);
}

async function parseJsonSafe<T>(res: Response): Promise<T | null> {
    try {
        return (await res.json()) as T;
    } catch {
        return null;
    }
}

async function publicApiJson<T>(path: string, init?: RequestInit): Promise<T> {
    const headers = new Headers(init?.headers ?? {});
    if (!headers.has("Content-Type") && init?.body) {
        headers.set("Content-Type", "application/json");
    }

    try {
        const res = await fetch(resolveUrl(path), {
            ...init,
            headers,
        });

        if (!res.ok) {
            const payload = await parseJsonSafe<{ detail?: string; message?: string }>(res);
            const message =
                payload?.detail ||
                payload?.message ||
                (await res.text().catch(() => "")) ||
                `Ошибка запроса (${res.status})`;
            throw new ApiRequestError(message, res.status, payload);
        }

        const data = await parseJsonSafe<T>(res);
        if (!data) {
            throw new ApiRequestError("Пустой ответ от сервера");
        }
        return data;
    } catch (error) {
        if (error instanceof ApiRequestError) {
            logDevError("API request error", error);
            throw error;
        }
        logDevError("Network error", error);
        throw new ApiRequestError("Сетевая ошибка. Проверьте интернет и попробуйте снова.");
    }
}

export async function login(identifier: string, password: string) {
    const res = await fetch(resolveUrl(LOGIN_ENDPOINT), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, password }),
    });
    if (!res.ok) {
        throw new AuthError(await parseError(res), res.status);
    }
    const data = await res.json();
    const next = extractTokens(data);
    saveTokens(next);
    return next;
}

async function refreshAccessToken() {
    loadTokensFromStorage();
    if (!tokens?.refreshToken) {
        throw new AuthError("No refresh token available");
    }
    const res = await fetch(resolveUrl(REFRESH_ENDPOINT), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh_token: tokens.refreshToken }),
    });
    if (!res.ok) {
        throw new AuthError(await parseError(res), res.status);
    }
    const data = await res.json();
    const access = data?.access_token ?? data?.access ?? data?.token;
    const refresh = data?.refresh_token ?? data?.refresh ?? tokens.refreshToken;
    if (!access) {
        throw new AuthError("Refresh response missing access token");
    }
    saveTokens({ accessToken: access, refreshToken: refresh });
}

export async function apiFetch(input: string, init: RequestInit = {}, retry = true): Promise<Response> {
    loadTokensFromStorage();
    if (!tokens?.accessToken) {
        throw new AuthError("Not authenticated");
    }

    const headers = new Headers(init.headers || {});
    headers.set("Authorization", `Bearer ${tokens.accessToken}`);
    const res = await fetch(resolveUrl(input), { ...init, headers });

    if (res.status === 401 && retry) {
        try {
            await refreshAccessToken();
            return apiFetch(input, init, false);
        } catch (err) {
            clearTokens();
            throw err;
        }
    }
    return res;
}

async function apiJson<T>(input: string, init?: RequestInit): Promise<T> {
    const res = await apiFetch(input, init);
    if (!res.ok) {
        throw new Error(await parseError(res));
    }
    return (await res.json()) as T;
}

export async function apiBlob(input: string): Promise<Blob> {
    const res = await apiFetch(input);
    if (!res.ok) {
        throw new Error(await parseError(res));
    }
    return await res.blob();
}

export function isAuthenticated() {
    loadTokensFromStorage();
    if (!tokens?.accessToken) return false;
    const exp = decodeJwtExp(tokens.accessToken);
    if (!exp) return true;
    return exp > Math.floor(Date.now() / 1000);
}

export async function getDashboard() {
    return apiJson<DashboardResponse>("/admin/analytics/dashboard");
}

export async function getAdminMe() {
    return apiJson<AdminMeResponse>("/admin/me");
}

export async function getUsersTable(params: { q?: string; skip?: number; limit?: number } = {}) {
    const search = new URLSearchParams();
    if (params.q) search.set("q", params.q);
    if (typeof params.skip === "number") search.set("skip", String(params.skip));
    if (typeof params.limit === "number") search.set("limit", String(params.limit));
    return apiJson<UsersTableResponse>(`/admin/users/table${search.toString() ? `?${search.toString()}` : ""}`);
}

export async function getContentAssets(params: { q?: string; asset_type?: string; status?: string; skip?: number; limit?: number } = {}) {
    const search = new URLSearchParams();
    if (params.q) search.set("q", params.q);
    if (params.asset_type && params.asset_type !== "all") search.set("asset_type", params.asset_type);
    if (params.status && params.status !== "all") search.set("status", params.status);
    if (typeof params.skip === "number") search.set("skip", String(params.skip));
    if (typeof params.limit === "number") search.set("limit", String(params.limit));
    return apiJson<ContentAssetsResponse>(`/admin/content-library/assets${search.toString() ? `?${search.toString()}` : ""}`);
}

export async function uploadContentFiles(payload: {
    asset_type: "video" | "audio" | "image";
    video_file?: File | null;
    audio_file?: File | null;
    image_file?: File | null;
    overwrite_existing?: boolean;
    video_file_name?: string;
    audio_file_name?: string;
    image_file_name?: string;
}) {
    const form = new FormData();
    form.set("asset_type", payload.asset_type);
    form.set("overwrite_existing", String(Boolean(payload.overwrite_existing)));
    if (payload.video_file_name) form.set("video_file_name", payload.video_file_name);
    if (payload.audio_file_name) form.set("audio_file_name", payload.audio_file_name);
    if (payload.image_file_name) form.set("image_file_name", payload.image_file_name);
    if (payload.video_file) form.set("video_file", payload.video_file);
    if (payload.audio_file) form.set("audio_file", payload.audio_file);
    if (payload.image_file) form.set("image_file", payload.image_file);

    const res = await apiFetch("/admin/content-library/uploads", {
        method: "POST",
        body: form,
    });
    if (!res.ok) {
        throw new Error(await parseError(res));
    }
    return (await res.json()) as UploadContentResponse;
}

export async function replaceContentAssetMedia(assetId: string, payload: {
    video_file?: File | null;
    audio_file?: File | null;
    image_file?: File | null;
    overwrite_existing?: boolean;
}) {
    const form = new FormData();
    form.set("overwrite_existing", String(payload.overwrite_existing ?? true));
    if (payload.video_file) form.set("video_file", payload.video_file);
    if (payload.audio_file) form.set("audio_file", payload.audio_file);
    if (payload.image_file) form.set("image_file", payload.image_file);

    const res = await apiFetch(`/admin/content-library/assets/${assetId}/replace-media`, {
        method: "POST",
        body: form,
    });
    if (!res.ok) {
        throw new Error(await parseError(res));
    }
    return (await res.json()) as ContentAsset;
}

export async function importExerciseMediaMapping(payload: {
    mapping_file: File;
    dry_run?: boolean;
    strict?: boolean;
}) {
    const form = new FormData();
    form.set("mapping_file", payload.mapping_file);
    form.set("dry_run", String(payload.dry_run ?? true));
    form.set("strict", String(payload.strict ?? false));

    const res = await apiFetch("/admin/content-library/exercises/media-mapping/import", {
        method: "POST",
        body: form,
    });
    if (!res.ok) {
        throw new Error(await parseError(res));
    }
    return (await res.json()) as BulkMediaImportResponse;
}

export async function createContentAsset(payload: {
    title: string;
    author?: string;
    asset_type: string;
    status: string;
    duration_mmss?: string;
    duration_seconds?: number;
    file_url?: string;
    file_name?: string;
    video_url?: string;
    audio_url?: string;
    image_url?: string;
    meta?: Record<string, unknown>;
}) {
    return apiJson<ContentAsset>("/admin/content-library/assets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
    });
}

export async function createExercise(payload: AdminExerciseCreatePayload) {
    return apiJson<AdminExerciseResponse>("/admin/content/exercises", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
    });
}

export async function uploadExerciseMedia(exerciseId: string, payload: {
    video_file?: File | null;
    thumbnail_file?: File | null;
    overwrite_existing?: boolean;
}) {
    const form = new FormData();
    form.set("overwrite_existing", String(payload.overwrite_existing ?? true));
    if (payload.video_file) form.set("video_file", payload.video_file);
    if (payload.thumbnail_file) form.set("thumbnail_file", payload.thumbnail_file);

    const res = await apiFetch(`/admin/content/exercises/${exerciseId}/upload-media`, {
        method: "POST",
        body: form,
    });
    if (!res.ok) {
        throw new Error(await parseError(res));
    }
    return (await res.json()) as {
        status: string;
        exercise_id: string;
        code: string;
        folder: string;
        thumbnail_url?: string | null;
        video_url?: string | null;
    };
}

export async function deleteExercise(exerciseId: string) {
    return apiJson<{ status: string }>(`/admin/content/exercises/${exerciseId}`, {
        method: "DELETE",
    });
}

export async function updateContentAsset(assetId: string, payload: Record<string, unknown>) {
    return apiJson<ContentAsset>(`/admin/content-library/assets/${assetId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
    });
}

export async function deleteContentAsset(assetId: string) {
    await apiJson<{ status: string }>(`/admin/content-library/assets/${assetId}`, {
        method: "DELETE",
    });
}

export async function generatePromoBatch(payload: GeneratePromoBatchPayload) {
    return apiJson<{
        batch_id: string;
        campaign_name: string;
        discount_percent: number;
        quantity: number;
        created_codes: number;
    }>("/admin/promocodes/batches/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
    });
}

export async function getPromoRecentBatches(params: { skip?: number; limit?: number } = {}) {
    const search = new URLSearchParams();
    if (typeof params.skip === "number") search.set("skip", String(params.skip));
    if (typeof params.limit === "number") search.set("limit", String(params.limit));
    return apiJson<PromoBatchRecentResponse>(`/admin/promocodes/batches/recent${search.toString() ? `?${search.toString()}` : ""}`);
}

export async function getPromoActivations(params: { skip?: number; limit?: number } = {}) {
    const search = new URLSearchParams();
    if (typeof params.skip === "number") search.set("skip", String(params.skip));
    if (typeof params.limit === "number") search.set("limit", String(params.limit));
    return apiJson<PromoActivationsResponse>(`/admin/promocodes/activations${search.toString() ? `?${search.toString()}` : ""}`);
}

export async function initYooKassaSubscription(payload: YooKassaInitRequest) {
    return publicApiJson<YooKassaInitResponse>("/subscription/web/yookassa/init", {
        method: "POST",
        body: JSON.stringify(payload),
    });
}

export async function getYooKassaOrder(orderId: string) {
    return publicApiJson<YooKassaOrderResponse>(`/subscription/web/yookassa/order/${encodeURIComponent(orderId)}`, {
        method: "GET",
    });
}
