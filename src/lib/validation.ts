import { z } from "zod";

export const YOOKASSA_ORDER_STORAGE_KEY = "yk_order_id";

export const tariffOptions = [
  {
    value: "plan_30d",
    label: "30 дней",
    description: "999 ₽ / месяц",
  },
  {
    value: "plan_90d",
    label: "90 дней",
    description: "2 490 ₽ / 3 месяца",
  },
  {
    value: "plan_365d",
    label: "365 дней",
    description: "7 990 ₽ / год",
  },
] as const;

export type TariffCode = (typeof tariffOptions)[number]["value"];

export const paymentFormSchema = z.object({
  fio: z
    .string()
    .trim()
    .min(2, "Введите ФИО")
    .max(150, "ФИО слишком длинное"),
  email: z
    .string()
    .trim()
    .min(1, "Введите email")
    .email("Введите корректный email")
    .max(254, "Email слишком длинный"),
  tariff: z.enum(["plan_30d", "plan_90d", "plan_365d"], {
    required_error: "Выберите тариф",
  }),
  promocode: z
    .string()
    .trim()
    .max(64, "Промокод слишком длинный")
    .optional()
    .or(z.literal("")),
});

export type PaymentFormValues = z.infer<typeof paymentFormSchema>;
