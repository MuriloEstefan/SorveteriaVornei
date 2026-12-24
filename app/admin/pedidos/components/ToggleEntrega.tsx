"use client";

interface ToggleEntregaProps {
    entregaAtiva: boolean;
    carregando: boolean;
    onAlternar: () => void;
}

export default function ToggleEntrega({
    entregaAtiva,
    carregando,
    onAlternar,
}: ToggleEntregaProps) {
    if (carregando) return null;

    return (
        <button
            onClick={onAlternar}
            className={`
                flex items-center gap-3 px-4 py-2.5 rounded-2xl border transition cursor-pointer
                ${
                    entregaAtiva
                        ? "bg-green-500/10 border-green-500/30 hover:bg-green-500/20"
                        : "bg-amber-500/10 border-amber-500/30 hover:bg-amber-500/20"
                }
            `}
        >
            <span
                className={`
                    relative w-11 h-6 rounded-full transition-colors shrink-0
                    ${entregaAtiva ? "bg-green-500" : "bg-amber-500"}
                `}
            >
                <span
                    className={`
                        absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform duration-300
                        ${entregaAtiva ? "translate-x-5" : "translate-x-0"}
                    `}
                />
            </span>

            <span
                className={`text-sm font-bold ${
                    entregaAtiva ? "text-green-400" : "text-amber-400"
                }`}
            >
                {entregaAtiva ? "Entrega Ativa" : "Somente Retirada"}
            </span>
        </button>
    );
}
