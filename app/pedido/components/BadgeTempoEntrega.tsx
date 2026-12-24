"use client";

import { Clock, Store } from "lucide-react";
import { TEMPO_ENTREGA_MINUTOS } from "@/lib/tempoEntrega";
import { useStatusLoja } from "../hooks/useLojaAberta";

export default function BadgeTempoEntrega() {
    const { entregaAtiva } = useStatusLoja();

    if (!entregaAtiva) {
        return (
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold shrink-0 bg-amber-500/15 text-amber-400">
                <Store size={12} />
                Somente Retirada
            </div>
        );
    }

    return (
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold shrink-0 bg-white/10 text-white/70">
            <Clock size={12} />
            {TEMPO_ENTREGA_MINUTOS} min
        </div>
    );
}