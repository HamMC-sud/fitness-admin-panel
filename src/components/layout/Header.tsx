import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";

interface HeaderProps {
    title: string;
    onMenuToggle?: () => void;
}

export function Header({ title, onMenuToggle }: HeaderProps) {
    return (
        <header className="flex h-16 items-center justify-between border-b border-slate-800 bg-slate-900 px-4 sm:px-6">
            <div className="flex items-center gap-2">
                <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="lg:hidden"
                    onClick={onMenuToggle}
                    aria-label="Toggle navigation"
                >
                    <Menu className="h-5 w-5" />
                </Button>
                <h1 className="text-lg font-semibold text-white sm:text-xl">{title}</h1>
            </div>
        </header>
    );
}
