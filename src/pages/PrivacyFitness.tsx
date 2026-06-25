import { useMemo, useState } from "react";

type Lang = "en" | "ru";

const CONTACT_EMAIL = "kovifitapp@gmail.com";

const TEXT = {
  en: {
    brand: "Kovi Fitness",
    title: "Privacy Policy",
    intro:
      "This Privacy Policy explains how Kovi Fitness collects, uses, and protects personal data when you use our fitness application, subscription checkout, and related services. By using our services, you agree to the collection and use of information in accordance with this policy.",
    lastUpdatedLabel: "Last updated",
    switchLabel: "Language",
    sections: {
      infoTitle: "1. Information Collection",
      infoBody:
        "We collect the following information necessary to provide subscriptions and support core app functionality:",
      infoItems: [
        "Identity and contact details you submit during checkout or account use, including full name and email address.",
        "Subscription and order details, such as selected plan, promo code usage, order ID, payment status, and subscription status.",
        "Account and access data used for authenticated areas, including email verification status and token-based access sessions.",
        "Profile and fitness-related data provided by the user, including gender, birth date, height, weight, target weight, activity level, goals, preferences, equipment, injuries, schedule, timezone, and reminder settings.",
        "Operational records used to provide service administration, such as subscription activation, service activity, workout progress, support-related logs, and security records.",
      ],
      healthTitle: "2. Health Data",
      healthBody:
        "We provide fitness-related content and training programs. Our application may collect health and fitness-related data that you provide directly, including gender, birth date, height, weight, target weight, activity level, goals, preferences, equipment, injuries, training schedule, workout activity, streaks, and reminder settings. We may also integrate with Apple HealthKit, Google Fit, and Health Connect when the user grants permission. Such data is used only to provide fitness functionality, personalization, progress tracking, and reminders.",
      analyticsTitle: "3. Analytics",
      analyticsBody:
        "We use internal service analytics for business and operational reporting, such as subscription status, user activity metrics, workout progress, and service performance. We do not use third-party analytics services such as Firebase Analytics or Google Analytics.",
      thirdTitle: "4. Third-Party Services",
      thirdBody:
        "We use third-party providers only where required to deliver core services. We do not sell, rent, or trade your personal data to third parties for marketing or advertising purposes. The following providers are used:",
      thirdItems: [
        "YooKassa for payment processing. Payment card details are processed by YooKassa on its secure payment pages and are not stored by us.",
        "Apple HealthKit, Google Fit, and Health Connect for health and fitness data integration when the user grants permission.",
        "Email service providers for account, support, subscription, and service-related messages.",
        "Backend API services and our MongoDB database used to operate app features, store user accounts, manage subscriptions, reminders, fitness data, and secure account access.",
      ],
      retentionTitle: "5. Data Retention",
      retentionBody:
        "We store user data in our backend MongoDB database only for as long as necessary to provide the service, maintain user accounts, process subscriptions, provide support, send reminders, comply with legal and accounting obligations, prevent fraud, and resolve disputes. Account data, profile data, fitness and health-related data, reminder settings, subscription status, and service activity data are stored while the account remains active. If the user requests account deletion, account-related personal data will be deleted or anonymized within 30 days after verification, unless longer retention is required by applicable law. Payment card details are not stored by Kovi Fitness. Payment processing is handled by YooKassa. We may retain payment confirmations, receipts, order history, and refund-related records where required for accounting, legal compliance, fraud prevention, or dispute resolution.",
      securityTitle: "6. Security",
      securityBody:
        "We apply reasonable technical and organizational safeguards to protect personal data, including authenticated API access controls, secure password hashing, and secure handling of account session tokens. No method of electronic storage or transmission is fully risk-free, but we continuously work to improve security practices.",
      rightsTitle: "7. User Rights",
      rightsBody:
        "Subject to applicable law, you may request access to your personal data, correction of inaccurate data, deletion, restriction of processing, or information about how your data is used. You may also request support regarding subscription and account-related records.",
      deletionTitle: "8. Account and Data Deletion",
      deletionBodyA:
        "Users may request deletion of their account and associated personal data through the account deletion option in the application or by sending a request to this email address:",
      deletionBodyB:
        "The request must include the email address linked to the account so we can verify ownership. The user may also include the reason for deletion, but this is optional. After verification, we will delete or anonymize account-related personal data within 30 days, unless we are legally required to retain certain records. Data required for accounting, payment confirmation, receipts, order history, refunds, fraud prevention, dispute resolution, or legal compliance may be retained for the period required by applicable law and will not be used for marketing purposes.",
      childrenTitle: "9. Children's Privacy",
      childrenBody:
        "Kovi Fitness is not intended for children under 13. We do not knowingly collect personal data from children under 13. If you believe a child has provided personal data, contact us so we can investigate and take appropriate action.",
      platformTitle: "10. Platform and Feature Disclosure",
      platformBodyA:
        "Our application may use Apple HealthKit, Google Fit, Health Connect, push notifications, image upload for user avatars, email services, YooKassa payment processing, backend API services, and our MongoDB database.",
      platformBodyB:
        "Our application does not use device GPS/location tracking. Subscription payment processing is handled through YooKassa, while account management, reminders, fitness data, and service functionality are handled through our backend API services.",
      contactTitle: "11. Contact Information",
      contact: {
        service: "Service",
        email: "Email",
        phone: "Phone",
        name: "Name",
      },
    },
  },
  ru: {
    brand: "Kovi Fitness",
    title: "Политика конфиденциальности",
    intro:
      "Настоящая Политика конфиденциальности объясняет, как Kovi Fitness собирает, использует и защищает персональные данные при использовании фитнес-приложения, оформления подписки и связанных сервисов. Используя наши сервисы, вы соглашаетесь со сбором и использованием информации в соответствии с данной политикой.",
    lastUpdatedLabel: "Дата обновления",
    switchLabel: "Язык",
    sections: {
      infoTitle: "1. Сбор информации",
      infoBody:
        "Мы собираем следующие данные, необходимые для предоставления подписки и работы основных функций приложения:",
      infoItems: [
        "Контактные и идентификационные данные, которые вы указываете при оплате или использовании аккаунта: ФИО и email.",
        "Данные о подписке и заказе: выбранный тариф, использование промокода, ID заказа, статус оплаты и статус подписки.",
        "Данные доступа к аккаунту для защищённых разделов, включая статус подтверждения email и токены авторизации.",
        "Профильные и фитнес-данные, которые пользователь указывает самостоятельно: пол, дата рождения, рост, вес, целевой вес, уровень активности, цели, предпочтения, оборудование, травмы, расписание, часовой пояс и настройки напоминаний.",
        "Операционные записи для администрирования сервиса, включая активацию подписки, активность в сервисе, тренировочный прогресс, служебные логи поддержки и записи безопасности.",
      ],
      healthTitle: "2. Данные о здоровье",
      healthBody:
        "Мы предоставляем фитнес-контент и тренировочные программы. Приложение может собирать данные о здоровье и фитнесе, которые пользователь указывает самостоятельно: пол, дату рождения, рост, вес, целевой вес, уровень активности, цели, предпочтения, оборудование, травмы, расписание тренировок, тренировочную активность, серии активности и настройки напоминаний. Мы также можем использовать Apple HealthKit, Google Fit и Health Connect, если пользователь дал соответствующее разрешение. Эти данные используются только для работы фитнес-функций, персонализации, отслеживания прогресса и напоминаний.",
      analyticsTitle: "3. Аналитика",
      analyticsBody:
        "Мы используем внутреннюю сервисную аналитику для операционной и бизнес-отчётности, например статус подписок, метрики активности пользователей, тренировочный прогресс и работу сервиса. Мы не используем сторонние сервисы аналитики, такие как Firebase Analytics или Google Analytics.",
      thirdTitle: "4. Сторонние сервисы",
      thirdBody:
        "Мы используем сторонних провайдеров только там, где это необходимо для работы сервиса. Мы не продаём, не сдаём в аренду и не передаём ваши персональные данные третьим лицам в маркетинговых или рекламных целях. Используются следующие провайдеры:",
      thirdItems: [
        "YooKassa для обработки платежей. Реквизиты банковских карт обрабатываются YooKassa на защищённой платёжной странице и не хранятся у нас.",
        "Apple HealthKit, Google Fit и Health Connect для интеграции данных о здоровье и фитнесе, если пользователь дал соответствующее разрешение.",
        "Email-сервисы для сообщений, связанных с аккаунтом, поддержкой, подпиской и работой сервиса.",
        "Backend API сервисы и наша база данных MongoDB для работы функций приложения, хранения аккаунтов, подписок, напоминаний, фитнес-данных и защищённого доступа к аккаунту.",
      ],
      retentionTitle: "5. Сроки хранения данных",
      retentionBody:
        "Мы храним пользовательские данные в нашей backend базе данных MongoDB только в течение срока, необходимого для предоставления сервиса, управления аккаунтами, обработки подписок, оказания поддержки, отправки напоминаний, выполнения юридических и бухгалтерских обязанностей, предотвращения мошенничества и разрешения споров. Данные аккаунта, профильные данные, данные о здоровье и фитнесе, настройки напоминаний, статус подписки и данные активности в сервисе хранятся пока аккаунт остаётся активным. Если пользователь запрашивает удаление аккаунта, связанные с аккаунтом персональные данные будут удалены или обезличены в течение 30 дней после проверки, если более длительное хранение не требуется по закону. Реквизиты банковских карт Kovi Fitness не хранит. Обработка платежей выполняется YooKassa. Мы можем хранить подтверждения платежей, чеки, историю заказов и данные, связанные с возвратами, если это требуется для бухгалтерского учёта, соблюдения закона, предотвращения мошенничества или разрешения споров.",
      securityTitle: "6. Безопасность",
      securityBody:
        "Мы применяем разумные технические и организационные меры защиты персональных данных, включая контроль доступа к API, хеширование паролей и безопасное хранение сессионных токенов. Ни один способ передачи или хранения данных не даёт абсолютной гарантии безопасности, но мы постоянно улучшаем защитные меры.",
      rightsTitle: "7. Права пользователя",
      rightsBody:
        "В соответствии с применимым законодательством вы можете запросить доступ к своим данным, исправление неточных данных, удаление, ограничение обработки, а также информацию о том, как используются ваши данные. Вы также можете направлять запросы по вопросам подписки и аккаунта.",
      deletionTitle: "8. Удаление аккаунта и данных",
      deletionBodyA:
        "Пользователь может запросить удаление аккаунта и связанных персональных данных через функцию удаления аккаунта в приложении или отправив запрос на email:",
      deletionBodyB:
        "В запросе нужно указать email, привязанный к аккаунту, чтобы мы могли подтвердить владельца аккаунта. Пользователь также может указать причину удаления, но это необязательно. После проверки мы удалим или обезличим связанные с аккаунтом персональные данные в течение 30 дней, если мы не обязаны хранить отдельные записи по закону. Данные, необходимые для бухгалтерского учёта, подтверждения платежей, чеков, истории заказов, возвратов, предотвращения мошенничества, разрешения споров или соблюдения закона, могут храниться в течение срока, предусмотренного применимым законодательством, и не будут использоваться в маркетинговых целях.",
      childrenTitle: "9. Конфиденциальность детей",
      childrenBody:
        "Сервис Kovi Fitness не предназначен для детей младше 13 лет. Мы не собираем персональные данные детей младше 13 лет намеренно. Если вы считаете, что ребёнок передал нам данные, свяжитесь с нами, и мы примем необходимые меры.",
      platformTitle: "10. Раскрытие по платформенным функциям",
      platformBodyA:
        "Наше приложение может использовать Apple HealthKit, Google Fit, Health Connect, push-уведомления, загрузку изображений для аватара пользователя, email-сервисы, обработку платежей YooKassa, backend API сервисы и нашу базу данных MongoDB.",
      platformBodyB:
        "Наше приложение не использует GPS/геолокацию устройства. Обработка оплаты подписки выполняется через YooKassa, а управление аккаунтом, напоминания, фитнес-данные и работа функций сервиса обеспечиваются через наши backend API сервисы.",
      contactTitle: "11. Контактная информация",
      contact: {
        service: "Сервис",
        email: "Email",
        phone: "Телефон",
        name: "ФИО",
      },
    },
  },
} as const;

export default function PrivacyFitness() {
  const lastUpdated = "June 25, 2026";
  const [lang, setLang] = useState<Lang>("en");
  const t = useMemo(() => TEXT[lang], [lang]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 py-10 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl rounded-2xl border border-slate-800 bg-slate-900/90 shadow-xl overflow-hidden">
        <header className="border-b border-slate-800 bg-gradient-to-r from-rose-600/20 via-orange-500/15 to-slate-900 px-6 py-8 sm:px-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs uppercase tracking-[0.16em] text-rose-300/90">
              {t.brand}
            </p>

            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400">{t.switchLabel}:</span>

              <button
                type="button"
                onClick={() => setLang("en")}
                className={`rounded-md px-3 py-1 text-xs font-semibold transition ${
                  lang === "en"
                    ? "bg-rose-500 text-white"
                    : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                }`}
              >
                EN
              </button>

              <button
                type="button"
                onClick={() => setLang("ru")}
                className={`rounded-md px-3 py-1 text-xs font-semibold transition ${
                  lang === "ru"
                    ? "bg-rose-500 text-white"
                    : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                }`}
              >
                RU
              </button>
            </div>
          </div>

          <h1 className="mt-2 text-2xl sm:text-3xl font-bold text-white">
            {t.title}
          </h1>

          <p className="mt-3 text-sm text-slate-300 leading-relaxed">
            {t.intro}
          </p>

          <p className="mt-2 text-xs text-slate-400">
            {t.lastUpdatedLabel}: {lastUpdated}
          </p>
        </header>

        <main className="px-6 py-8 sm:px-10 sm:py-10">
          <div className="space-y-8 text-sm leading-7 text-slate-300">
            <section>
              <h2 className="text-lg font-semibold text-white">
                {t.sections.infoTitle}
              </h2>

              <p className="mt-3">{t.sections.infoBody}</p>

              <ul className="mt-3 list-disc pl-5 space-y-1 marker:text-rose-400">
                {t.sections.infoItems.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-white">
                {t.sections.healthTitle}
              </h2>

              <p className="mt-3">{t.sections.healthBody}</p>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-white">
                {t.sections.analyticsTitle}
              </h2>

              <p className="mt-3">{t.sections.analyticsBody}</p>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-white">
                {t.sections.thirdTitle}
              </h2>

              <p className="mt-3">{t.sections.thirdBody}</p>

              <ul className="mt-3 list-disc pl-5 space-y-1 marker:text-rose-400">
                {t.sections.thirdItems.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-white">
                {t.sections.retentionTitle}
              </h2>

              <p className="mt-3">{t.sections.retentionBody}</p>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-white">
                {t.sections.securityTitle}
              </h2>

              <p className="mt-3">{t.sections.securityBody}</p>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-white">
                {t.sections.rightsTitle}
              </h2>

              <p className="mt-3">{t.sections.rightsBody}</p>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-white">
                {t.sections.deletionTitle}
              </h2>

              <p className="mt-3">
                {t.sections.deletionBodyA}{" "}
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="text-rose-300 underline decoration-rose-400/70 hover:text-rose-200"
                >
                  {CONTACT_EMAIL}
                </a>
                . {t.sections.deletionBodyB}
              </p>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-white">
                {t.sections.childrenTitle}
              </h2>

              <p className="mt-3">{t.sections.childrenBody}</p>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-white">
                {t.sections.platformTitle}
              </h2>

              <p className="mt-3">{t.sections.platformBodyA}</p>
              <p className="mt-3">{t.sections.platformBodyB}</p>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-white">
                {t.sections.contactTitle}
              </h2>

              <div className="mt-3 rounded-xl border border-slate-800 bg-slate-950/70 p-4 text-slate-300">
                <p>
                  <strong>{t.sections.contact.service}:</strong> Kovi Fitness
                </p>

                <p>
                  <strong>{t.sections.contact.email}:</strong>{" "}
                  <a
                    href={`mailto:${CONTACT_EMAIL}`}
                    className="text-rose-300 underline hover:text-rose-200"
                  >
                    {CONTACT_EMAIL}
                  </a>
                </p>

                <p>
                  <strong>{t.sections.contact.phone}:</strong> +7 (996) 238-39-66
                </p>

                <p>
                  <strong>{t.sections.contact.name}:</strong> Tikhonov Vasiliy
                  Andreevich
                </p>
              </div>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}
