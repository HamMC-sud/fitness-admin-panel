import { useState } from "react";
import {
  CreditCard,
  CheckCircle2,
  ShieldCheck,
  Mail,
  User,
} from "lucide-react";
import { Link } from "react-router-dom";
import { ApiRequestError, initYooKassaSubscription } from "@/lib/api";
import { YOOKASSA_ORDER_STORAGE_KEY } from "@/lib/validation";
import { Snackbar } from "@/components/ui/snackbar";

interface SubscriptionPlan {
  id: "plan_30d" | "plan_90d" | "plan_365d";
  price: number;
  label: string;
  description: string;
  badge?: string;
}

const PLANS: SubscriptionPlan[] = [
  { id: "plan_30d", price: 990, label: "1 месяц", description: "990 ₽ / мес" },
  {
    id: "plan_90d",
    price: 2490,
    label: "3 месяца",
    description: "Вместо 2970 ₽",
    badge: "популярный",
  },
  {
    id: "plan_365d",
    price: 7990,
    label: "1 год",
    description: "Выгода 30%",
    badge: "выгодный",
  },
];

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function mapApiError(error: unknown): string {
  if (error instanceof ApiRequestError) {
    if (error.status && error.status >= 500) {
      return "Сервис оплаты временно недоступен. Попробуйте чуть позже.";
    }

    return error.message || "Не удалось создать платеж.";
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "Неизвестная ошибка. Попробуйте снова.";
}

export function Payments() {
  const [selectedPlanId, setSelectedPlanId] =
    useState<SubscriptionPlan["id"]>("plan_90d");
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [promoCode, setPromoCode] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [inlineError, setInlineError] = useState<string | null>(null);
  const [toastError, setToastError] = useState<string | null>(null);

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setInlineError(null);
    setToastError(null);

    const fio = fullName.trim();
    const normalizedEmail = email.trim().toLowerCase();
    const normalizedPromoCode = promoCode.trim().toUpperCase();
    const returnUrl = `${window.location.origin}/payments/success`;

    if (!fio) {
      setInlineError("Введите ФИО.");
      return;
    }

    if (!normalizedEmail || !isValidEmail(normalizedEmail)) {
      setInlineError("Введите корректный email.");
      return;
    }

    if (!selectedPlanId) {
      setInlineError("Выберите тариф.");
      return;
    }

    if (!agreedToTerms) {
      setInlineError(
        "Подтвердите согласие с политикой конфиденциальности и офертой.",
      );
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await initYooKassaSubscription({
        fio,
        email: normalizedEmail,
        tariff: selectedPlanId,
        promocode: normalizedPromoCode || undefined,
        return_url: returnUrl,
      });

      if (!response.order_id || !response.confirmation_url) {
        throw new ApiRequestError("Сервер вернул неполный ответ для оплаты.");
      }

      window.localStorage.setItem(
        YOOKASSA_ORDER_STORAGE_KEY,
        response.order_id,
      );
      window.location.assign(response.confirmation_url);
    } catch (error) {
      const message = mapApiError(error);
      setInlineError(message);
      setToastError(message);

      if (import.meta.env.DEV) {
        console.error("Payment init error", error);
      }
    } finally {
      setIsSubmitting(false);
    }
  };
return (
  <div className="min-h-screen overflow-x-hidden flex flex-col bg-slate-950 text-slate-100">
    <main className="flex flex-1 items-center justify-center px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
      <div className="mx-auto grid w-full max-w-5xl grid-cols-1 items-center gap-8 md:grid-cols-[minmax(0,420px)_minmax(360px,440px)] md:gap-12 lg:gap-16">
        <section className="hidden md:block">
          <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-white lg:text-4xl">
            Премиум доступ
            <br />
            <span className="text-rose-500">Kovi Fitness</span>
          </h1>

          <p className="mt-5 max-w-sm text-sm leading-6 text-slate-300 lg:text-base">
            Оплатите онлайн и получите мгновенный доступ к вашей панели
            управления, тренировкам и персональной статистике.
          </p>

          <div className="mt-9 space-y-6">
            <div className="flex items-start gap-4">
              <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-rose-500/10">
                <CheckCircle2 className="h-4 w-4 text-rose-400" />
              </div>

              <div>
                <h3 className="text-sm font-bold text-white">
                  Защищенный платеж
                </h3>
                <p className="mt-1 max-w-xs text-sm leading-5 text-slate-500">
                  Оплата картой или SberPay через безопасный шлюз YooKassa.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-500/10">
                <ShieldCheck className="h-4 w-4 text-blue-400" />
              </div>

              <div>
                <h3 className="text-sm font-bold text-white">
                  Мгновенный доступ
                </h3>
                <p className="mt-1 max-w-xs text-sm leading-5 text-slate-500">
                  Сервис активируется автоматически сразу после успешной оплаты.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="relative mx-auto w-full max-w-[440px] overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/90 p-5 shadow-2xl sm:p-7 lg:p-8">
          <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-rose-500/10 blur-3xl" />

          <div className="relative z-10">
            <div className="mb-6">
              <h2 className="text-xl font-bold text-white">
                Детали платежа
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Пожалуйста, заполните форму для продолжения
              </p>
            </div>

            <form onSubmit={handlePayment} className="space-y-4" noValidate>
              <div className="space-y-1.5">
                <label
                  htmlFor="full-name"
                  className="text-sm font-bold text-slate-300"
                >
                  ФИО
                </label>

                <div className="relative">
                  <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  <input
                    id="full-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Иванов Иван"
                    className="h-11 w-full rounded-lg border border-slate-700 bg-slate-950 pl-10 pr-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-rose-500"
                    aria-label="ФИО"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="email"
                  className="text-sm font-bold text-slate-300"
                >
                  Email
                </label>

                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  <input
                    id="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="ivan@example.com"
                    className="h-11 w-full rounded-lg border border-slate-700 bg-slate-950 pl-10 pr-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-rose-500"
                    aria-label="Email"
                  />
                </div>
              </div>

              <div className="space-y-2.5">
                <label className="text-sm font-bold text-slate-300">
                  Выберите подписку
                </label>

                <div className="grid gap-2.5">
                  {PLANS.map((plan) => {
                    const isSelected = selectedPlanId === plan.id;

                    return (
                      <button
                        key={plan.id}
                        type="button"
                        onClick={() => setSelectedPlanId(plan.id)}
                        className={`relative flex min-h-[66px] w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left outline-none transition-all focus:outline-none focus:ring-0 focus-visible:outline-none focus-visible:ring-0 ${
                          isSelected
                            ? "border-rose-500 bg-rose-500/10"
                            : "border-slate-800 bg-slate-950 hover:border-slate-700"
                        }`}
                      >
                        <span className="min-w-0 flex flex-col">
                          <span className="text-sm font-bold text-white">
                            {plan.label}
                          </span>
                          <span className="mt-1 text-xs text-slate-400">
                            {plan.description}
                          </span>
                        </span>

                        <span className="flex shrink-0 flex-col items-end">
                          <span className="text-sm font-extrabold text-rose-400">
                            {plan.price} ₽
                          </span>

                          {plan.badge && (
                            <span className="mt-1 rounded-full bg-rose-500/25 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-rose-200">
                              {plan.badge}
                            </span>
                          )}
                        </span>

                        {isSelected && (
                          <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-slate-950 shadow-lg shadow-rose-500/30">
                            <CheckCircle2 className="h-4 w-4 text-rose-400" strokeWidth={3} />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                <p className="text-xs leading-5 text-rose-400">
                  💡 Используйте промокод, чтобы получить первый месяц бесплатно
                </p>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="promo-code"
                  className="text-sm font-bold text-slate-300"
                >
                  Промокод (необязательно)
                </label>

                <input
                  id="promo-code"
                  type="text"
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                  placeholder="Например, FREE1MONTH"
                  className="h-11 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-rose-500"
                  aria-label="Промокод"
                />
              </div>

              <div className="flex items-start gap-3">
                <input
                  type="checkbox"
                  id="terms"
                  checked={agreedToTerms}
                  onChange={(e) => setAgreedToTerms(e.target.checked)}
                  className="mt-1 h-4 w-4 shrink-0 rounded border-slate-700 bg-slate-900 text-rose-500 focus:ring-rose-500 focus:ring-offset-slate-950"
                />

                <label
                  htmlFor="terms"
                  className="text-xs leading-5 text-slate-400"
                >
                  Я даю согласие на обработку персональных данных в соответствии с{" "}
                  <Link
                    to="/privacy"
                    className="text-rose-400 underline hover:text-rose-300"
                  >
                    Политикой конфиденциальности
                  </Link>{" "}
                  и принимаю условия{" "}
                  <Link
                    to="/terms"
                    className="text-rose-400 underline hover:text-rose-300"
                  >
                    Оферты
                  </Link>
                  .
                </label>
              </div>

              <div
                aria-live="polite"
                className="min-h-5 text-xs leading-5 text-rose-300"
              >
                {inlineError}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-rose-500 to-orange-500 text-sm font-extrabold text-white shadow-lg shadow-rose-500/20 transition-all hover:from-rose-400 hover:to-orange-400 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isSubmitting ? (
                  <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/20 border-t-white" />
                ) : (
                  <>
                    <CreditCard className="h-4 w-4" />
                    Оплатить подписку
                  </>
                )}
              </button>

              <div className="flex flex-col items-center justify-center gap-1 text-center text-xs leading-5 text-slate-600">
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4" />
                  <span>Безопасная обработка платежей</span>
                </div>
                <span className="text-slate-500">
                  Пожалуйста, сохраните квитанцию, подтверждающую оплату.
                </span>
              </div>
            </form>
          </div>
        </section>
      </div>
    </main>

    <footer className="w-full border-t border-slate-900 bg-slate-950 px-4 py-5 text-center text-xs text-slate-500">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-3 md:flex-row">
        <p>© {new Date().getFullYear()} Kovi Fitness. Все права защищены.</p>

        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
          <Link to="/" className="hover:text-white">
            О приложении
          </Link>
          <Link to="/privacy" className="hover:text-white">
            Политика конфиденциальности
          </Link>
          <Link to="/terms" className="hover:text-white">
            Оферта и Возврат
          </Link>
        </div>
      </div>

      <div className="mx-auto mt-4 max-w-3xl border-t border-slate-900/70 pt-3 text-[11px] leading-5 text-slate-600">
        <p>
          Плательщик НПД (Самозанятый): Тихонов Василий Андреевич | ИНН:
          773126024249
        </p>
        <p>Email: kovifitapp@gmail.com | Тел: +7 (996) 238-39-66</p>
      </div>
    </footer>

    {toastError && (
      <Snackbar
        message={toastError}
        onClose={() => setToastError(null)}
        variant="error"
      />
    )}
  </div>
  )
}
