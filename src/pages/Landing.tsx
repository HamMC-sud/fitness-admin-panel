import { Dumbbell } from "lucide-react";
import { Link } from "react-router-dom";

export function Landing() {
    return (
        <div className="min-h-screen bg-slate-950 text-slate-50 font-sans selection:bg-rose-500/30 overflow-hidden relative">
            {/* Background Effects */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] opacity-20 pointer-events-none">
                <div className="absolute inset-0 bg-gradient-to-r from-rose-500 to-orange-500 blur-[120px] rounded-full mix-blend-screen" />
            </div>

            {/* Navigation */}
            <nav className="relative z-10 flex items-center justify-between px-6 py-6 max-w-7xl mx-auto">
                <div className="flex items-center gap-2">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-rose-500 to-orange-600 flex items-center justify-center shadow-lg shadow-rose-500/20">
                        <Dumbbell className="w-6 h-6 text-white" />
                    </div>
                    <span className="text-2xl font-bold tracking-tight">
                        Kovi<span className="font-light text-slate-400">Fitness</span>
                    </span>
                </div>
            </nav>

            {/* Hero Section */}
            <main className="relative z-10 max-w-7xl mx-auto px-6 pt-20 pb-32 flex flex-col lg:flex-row items-center gap-16">
                <div className="flex-1 text-center lg:text-left">
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-sm font-medium mb-8">
                        <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
                        </span>
                        Приложение в разработке
                    </div>
                    
                    <h1 className="text-5xl lg:text-7xl font-bold tracking-tight mb-8 leading-[1.1]">
                        Ваш путь к <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-400 to-orange-400">идеальной форме</span> начинается здесь.
                    </h1>
                    
                    <p className="text-lg lg:text-xl text-slate-400 mb-12 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
                        Персональные тренировки, статистика прогресса и поддержка эксперта прямо в вашем смартфоне. Достигайте целей быстрее с Kovi Fitness.
                    </p>

                    {/* Primary CTA (YooKassa requirement) */}
                    <div className="flex flex-col sm:flex-row items-center gap-6 justify-center lg:justify-start mt-6">
                        <Link 
                            to="/payments"
                            className="group relative flex items-center justify-center gap-4 bg-gradient-to-r from-rose-500 to-orange-500 text-white px-8 py-5 rounded-2xl w-full sm:w-auto overflow-hidden shadow-xl shadow-rose-500/20 hover:shadow-orange-500/40 transition-all hover:scale-[1.02] active:scale-[0.98]"
                        >
                            <div className="absolute inset-0 bg-gradient-to-r from-orange-500 to-rose-500 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                            
                            <span className="relative z-10 text-xl font-bold tracking-wide">Оформить подписку</span>
                            
                            <div className="relative z-10 bg-white/20 p-1.5 rounded-xl group-hover:bg-white/30 transition-colors">
                                <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg>
                            </div>
                        </Link>
                    </div>
                </div>

                <div className="flex-1 relative hidden md:block">
                    {/* Mockup decoration */}
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-gradient-to-br from-rose-500/20 to-orange-500/20 blur-3xl rounded-full" />
                    
                    <div className="relative mx-auto w-full max-w-[320px]">
                        <div className="absolute inset-0 bg-gradient-to-tr from-rose-500 to-orange-500 rounded-[3rem] blur-xl opacity-30 transform rotate-6"></div>
                        <div className="relative aspect-[9/19] bg-slate-950 border-[8px] border-slate-800 rounded-[3rem] overflow-hidden shadow-2xl flex flex-col">
                            {/* Device notch */}
                            <div className="absolute top-0 inset-x-0 h-6 bg-slate-800 w-1/2 mx-auto rounded-b-2xl"></div>
                            
                            {/* Inner app mock */}
                            <div className="flex-1 p-6 flex flex-col">
                                <div className="flex items-center justify-between mb-8 mt-6">
                                    <div>
                                        <p className="text-xs text-slate-400">С возвращением,</p>
                                        <p className="font-semibold text-lg">Спортсмен!</p>
                                    </div>
                                    <div className="w-10 h-10 rounded-full bg-slate-800 border border-slate-700"></div>
                                </div>
                                
                                <div className="bg-gradient-to-br from-rose-500 to-orange-500 rounded-2xl p-5 mb-6 text-white shadow-lg shadow-rose-500/25">
                                    <h3 className="font-medium text-white/90 mb-1">План на сегодня</h3>
                                    <p className="text-2xl font-bold">Кардио 45 мин</p>
                                </div>

                                <div className="space-y-3">
                                    <div className="h-16 bg-slate-900 rounded-xl border border-slate-800 flex items-center px-4 gap-4">
                                        <div className="w-10 h-10 rounded-lg bg-emerald-500/20 flex items-center justify-center">
                                            <span className="w-4 h-4 bg-emerald-500 rounded-full"></span>
                                        </div>
                                        <div className="flex-1">
                                            <div className="h-4 w-24 bg-slate-800 rounded mb-2"></div>
                                            <div className="h-3 w-16 bg-slate-800 rounded opacity-50"></div>
                                        </div>
                                    </div>
                                    <div className="h-16 bg-slate-900 rounded-xl border border-slate-800 flex items-center px-4 gap-4">
                                        <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center">
                                            <span className="w-4 h-4 bg-blue-500 rounded-full"></span>
                                        </div>
                                        <div className="flex-1">
                                            <div className="h-4 w-32 bg-slate-800 rounded mb-2"></div>
                                            <div className="h-3 w-20 bg-slate-800 rounded opacity-50"></div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
            
            {/* Footer */}
            <footer className="relative z-10 border-t border-slate-900 bg-slate-950/50 py-8 px-4 text-center text-slate-500 text-sm">
                <div className="max-w-4xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
                    <p>© {new Date().getFullYear()} Kovi Fitness. Все права защищены.</p>
                    <div className="flex flex-wrap items-center justify-center gap-4 md:gap-6">
                        <Link to="/payments" className="hover:text-white transition-colors">Купить премиум-доступ</Link>
                        <Link to="/privacy" className="hover:text-white transition-colors">Политика конфиденциальности</Link>
                        <Link to="/terms" className="hover:text-white transition-colors">Оферта и Возврат</Link>
                    </div>
                </div>
                <div className="mt-6 text-xs text-slate-600 max-w-2xl mx-auto border-t border-slate-900/50 pt-4">
                    <p>Плательщик НПД (Самозанятый): Тихонов Василий Андреевич | ИНН: 773126024249</p>
                    <p>Email: kovifitapp@gmail.com | Тел: +7 (996) 238-39-66</p>
                </div>
            </footer>
        </div>
    );
}
