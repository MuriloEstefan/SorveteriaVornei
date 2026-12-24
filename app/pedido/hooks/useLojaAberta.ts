"use client";

import { useEffect, useState } from "react";

export function useStatusLoja() {
    const [aberta, setAberta] = useState(true);
    const [entregaAtiva, setEntregaAtiva] = useState(true);

    const buscarStatus = () => {
        fetch("/api/loja-status", { cache: "no-store" })
            .then((res) => res.json())
            .then((json) => {
                if (typeof json.aberta === "boolean") setAberta(json.aberta);
                if (typeof json.entregaAtiva === "boolean") setEntregaAtiva(json.entregaAtiva);
            })
            .catch(() => {
                setAberta(true);
                setEntregaAtiva(true);
            });
    };

    useEffect(() => {
        buscarStatus();
        const intervalo = setInterval(buscarStatus, 15000); // atualiza a cada 15s
        return () => clearInterval(intervalo);
    }, []);

    return { aberta, entregaAtiva };
}

export function useLojaAberta() {
    const { aberta } = useStatusLoja();
    return aberta;
}