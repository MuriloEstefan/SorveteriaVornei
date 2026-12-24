"use client";

import { useEffect, useState } from "react";
import { toast } from "react-toastify";

export function useLojaStatus() {
    const [aberta, setAberta] = useState(true);
    const [entregaAtiva, setEntregaAtiva] = useState(true);
    const [carregando, setCarregando] = useState(true);

    const buscarStatus = async () => {
        try {
            const resposta = await fetch("/api/loja-status", { cache: "no-store" });
            if (!resposta.ok) return;
            const json = await resposta.json();
            if (typeof json.aberta === "boolean") setAberta(json.aberta);
            if (typeof json.entregaAtiva === "boolean") setEntregaAtiva(json.entregaAtiva);
        } finally {
            setCarregando(false);
        }
    };

    useEffect(() => {
        buscarStatus();
    }, []);

    const alternar = async () => {
        const valorAnterior = aberta;
        const novoValor = !aberta;
        setAberta(novoValor); // otimista

        try {
            const resposta = await fetch("/api/loja-status", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ aberta: novoValor }),
            });

            if (!resposta.ok) {
                const json = await resposta.json().catch(() => null);
                setAberta(valorAnterior);
                toast.error(json?.erro || "Erro ao atualizar status da loja.");
            }
        } catch {
            setAberta(valorAnterior);
            toast.error("Erro ao atualizar status da loja.");
        }
    };

    const alternarEntrega = async () => {
        const valorAnterior = entregaAtiva;
        const novoValor = !entregaAtiva;
        setEntregaAtiva(novoValor); // otimista

        try {
            const resposta = await fetch("/api/loja-status", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ entregaAtiva: novoValor }),
            });

            if (!resposta.ok) {
                const json = await resposta.json().catch(() => null);
                setEntregaAtiva(valorAnterior);
                toast.error(json?.erro || "Erro ao atualizar status da entrega.");
            }
        } catch {
            setEntregaAtiva(valorAnterior);
            toast.error("Erro ao atualizar status da entrega.");
        }
    };

    return { aberta, entregaAtiva, carregando, alternar, alternarEntrega };
}