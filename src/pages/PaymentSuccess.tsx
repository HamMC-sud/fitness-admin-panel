import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Loader2, RefreshCw, XCircle } from "lucide-react";
import { ApiRequestError, getYooKassaOrder, type YooKassaOrderResponse } from "@/lib/api";
import { YOOKASSA_ORDER_STORAGE_KEY } from "@/lib/validation";
import { Snackbar } from "@/components/ui/snackbar";

const POLL_INTERVAL_MS = 2500;
const POLL_TIMEOUT_MS = 2 * 60 * 1000;

type StatusState = "idle" | "loading" | "success" | "error" | "timeout";

function errorText(error: unknown): string {
  if (error instanceof ApiRequestError) {
    if (error.status && error.status >= 500) {
      return "Сервер временно недоступен. Попробуйте снова через минуту.";
    }
    return error.message || "Не удалось проверить статус оплаты.";
  }
  if (error instanceof Error) {
    return error.message;
  }
  return "Не удалось проверить статус оплаты.";
}

export function PaymentSuccess() {
  const [orderId, setOrderId] = useState<string | null>(null);
  const [status, setStatus] = useState<StatusState>("idle");
  const [statusPayload, setStatusPayload] = useState<YooKassaOrderResponse | null>(null);
  const [statusMessage, setStatusMessage] = useState("Проверяем ваш платеж и активацию подписки...");
  const [isChecking, setIsChecking] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const startedAtRef = useRef<number>(0);
  const inFlightRef = useRef(false);
  const stoppedRef = useRef(false);

  const applyResponse = useCallback((response: YooKassaOrderResponse) => {
    setStatusPayload(response);

    if (response.activated) {
      setStatus("success");
      setStatusMessage("Оплата успешна, подписка активирована.");
      stoppedRef.current = true;
      window.localStorage.removeItem(YOOKASSA_ORDER_STORAGE_KEY);
      return;
    }

    if (response.activation_error) {
      setStatus("error");
      setStatusMessage(`Ошибка активации: ${response.activation_error}`);
      stoppedRef.current = true;
      return;
    }

    if (response.payment_status === "canceled" || response.payment_status === "failed") {
      setStatus("error");
      setStatusMessage("Платеж не завершен. Проверьте оплату и попробуйте снова.");
      stoppedRef.current = true;
      return;
    }

    setStatus("loading");
    setStatusMessage("Оплата принята, ожидаем активацию подписки...");
  }, []);

  const checkOrder = useCallback(
    async (showToastOnError: boolean) => {
      if (!orderId || inFlightRef.current || stoppedRef.current) return;

      inFlightRef.current = true;
      setIsChecking(true);

      try {
        const response = await getYooKassaOrder(orderId);
        applyResponse(response);
      } catch (error) {
        const message = errorText(error);
        setStatusMessage(message);
        if (showToastOnError) {
          setToast(message);
        }
        if (import.meta.env.DEV) {
          console.error("YooKassa order polling error", error);
        }
      } finally {
        inFlightRef.current = false;
        setIsChecking(false);
      }
    },
    [applyResponse, orderId]
  );

  useEffect(() => {
    const savedOrderId = window.localStorage.getItem(YOOKASSA_ORDER_STORAGE_KEY);
    if (!savedOrderId) {
      setStatus("error");
      setStatusMessage("order_id не найден. Вернитесь к странице оплаты и создайте новый платеж.");
      stoppedRef.current = true;
      return;
    }

    setOrderId(savedOrderId);
    setStatus("loading");
    setStatusMessage("Проверяем ваш платеж и активацию подписки...");
  }, []);

  useEffect(() => {
    if (!orderId || status === "error") return;

    stoppedRef.current = false;
    startedAtRef.current = Date.now();
    void checkOrder(false);

    const timer = window.setInterval(() => {
      if (stoppedRef.current) {
        window.clearInterval(timer);
        return;
      }

      if (Date.now() - startedAtRef.current >= POLL_TIMEOUT_MS) {
        stoppedRef.current = true;
        setStatus("timeout");
        setStatusMessage("Оплата принята, активация может занять больше времени. Обратитесь в поддержку.");
        window.clearInterval(timer);
        return;
      }

      void checkOrder(false);
    }, POLL_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [checkOrder, orderId, status]);

  const handleManualRefetch = useCallback(async () => {
    if (!orderId) {
      setToast("order_id отсутствует. Сначала создайте новый платеж.");
      return;
    }

    if (status === "timeout" || status === "error") {
      stoppedRef.current = false;
      startedAtRef.current = Date.now();
      setStatus("loading");
    }

    await checkOrder(true);
  }, [checkOrder, orderId, status]);

  const statusIcon = useMemo(() => {
    if (status === "success") return <CheckCircle2 className="h-8 w-8 text-emerald-400" />;
    if (status === "error" || status === "timeout") return <XCircle className="h-8 w-8 text-rose-400" />;
    return <Loader2 className="h-8 w-8 animate-spin text-sky-400" />;
  }, [status]);

  return (
    <div className="min-h-screen bg-slate-950 px-4 py-10 text-slate-100 sm:py-14">
      <main className="mx-auto w-full max-w-2xl rounded-3xl border border-slate-800 bg-slate-900/70 p-6 shadow-2xl shadow-slate-950/60 backdrop-blur sm:p-8">
        <div className="mb-5 flex items-center gap-3">
          {statusIcon}
          <div>
            <h1 className="text-2xl font-semibold text-white">Статус оплаты</h1>
            <p className="text-sm text-slate-400">YooKassa redirect успешно завершен, проверяем активацию подписки.</p>
          </div>
        </div>

        <section className="space-y-4 rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
          <div className="text-sm text-slate-300">
            <span className="text-slate-500">Номер заказа:</span> <span className="font-medium text-white">{orderId ?? "—"}</span>
          </div>

          <div aria-live="polite" className="rounded-xl border border-slate-800 bg-slate-900 px-3 py-2.5 text-sm text-slate-200">
            {statusMessage}
          </div>

          {status === "loading" && (
            <div className="space-y-2">
              <div className="h-3 w-5/6 animate-pulse rounded bg-slate-800" />
              <div className="h-3 w-4/6 animate-pulse rounded bg-slate-800" />
              <div className="h-3 w-3/6 animate-pulse rounded bg-slate-800" />
            </div>
          )}

          {statusPayload && (
            <dl className="grid gap-2 text-sm sm:grid-cols-2">
              <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-2.5">
                <dt className="text-slate-500">payment_status</dt>
                <dd className="font-medium text-white">{statusPayload.payment_status}</dd>
              </div>
              <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-2.5">
                <dt className="text-slate-500">activated</dt>
                <dd className="font-medium text-white">{String(statusPayload.activated)}</dd>
              </div>
            </dl>
          )}
        </section>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={handleManualRefetch}
            disabled={isChecking}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isChecking ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
            Проверить снова
          </button>

          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-rose-500 to-fuchsia-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:brightness-110"
          >
            На главную
          </Link>
        </div>
      </main>

      {toast && <Snackbar message={toast} onClose={() => setToast(null)} variant="error" />}
    </div>
  );
}
