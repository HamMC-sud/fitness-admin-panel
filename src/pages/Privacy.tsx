export function Privacy() {
    return (
        <div className="min-h-screen bg-slate-950 text-slate-300 py-12 px-4 sm:px-6 lg:px-8 font-sans selection:bg-rose-500/30">
            <div className="max-w-3xl mx-auto bg-slate-900 border border-slate-800 rounded-2xl p-8 md:p-12 shadow-xl">
                <h1 className="text-3xl font-bold text-white mb-8">Политика конфиденциальности</h1>
                
                <div className="space-y-6 text-sm leading-relaxed">
                    <p>
                        Настоящая Политика конфиденциальности описывает, как мы собираем, используем и обрабатываем ваши персональные данные при использовании сервиса Kovi Fitness.
                    </p>

                    <h2 className="text-xl font-semibold text-white mt-8 mb-4">1. Сбор информации</h2>
                    <p>
                        При оформлении подписки мы запрашиваем минимально необходимый набор данных для предоставления услуги:
                        <ul className="list-disc pl-5 mt-2 space-y-1 text-slate-400">
                            <li>Фамилия, Имя, Отчество</li>
                            <li>Адрес электронной почты (email)</li>
                        </ul>
                    </p>
                    <p>
                        Обработка платежных данных (номеров карт) происходит исключительно на стороне защищенного платежного шлюза (ООО НКО «ЮМани»). Мы не имеем доступа к вашим платежным реквизитам.
                    </p>

                    <h2 className="text-xl font-semibold text-white mt-8 mb-4">2. Использование данных</h2>
                    <p>
                        Собранная информация используется исключительно для:
                        <ul className="list-disc pl-5 mt-2 space-y-1 text-slate-400">
                            <li>Создания и управления вашим аккаунтом</li>
                            <li>Предоставления доступа к оплаченным материалам и функционалу</li>
                            <li>Связи с вами для технической поддержки</li>
                            <li>Отправки чеков об оплате</li>
                        </ul>
                    </p>

                    <h2 className="text-xl font-semibold text-white mt-8 mb-4">3. Передача третьим лицам</h2>
                    <p>
                        Мы не передаем ваши персональные данные третьим лицам, за исключением случаев, прямо предусмотренных законодательством РФ, или когда это необходимо для проведения платежа (передача email в онлайн-кассу).
                    </p>

                    <h2 className="text-xl font-semibold text-white mt-8 mb-4">4. Контакты и реквизиты</h2>
                    <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-slate-400 mt-4">
                        <p><strong>Статус:</strong> Плательщик налога на профессиональный доход (Самозанятый)</p>
                        <p><strong>ФИО:</strong> Тихонов Василий Андреевич</p>
                        <p><strong>ИНН:</strong> 773126024249</p>
                        <p><strong>Email для связи:</strong> kovifitapp@gmail.com</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
