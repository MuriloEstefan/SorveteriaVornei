"use client";

import { useEffect, useState } from "react";

export function useStatusLoja() {
    const [aberta, setAberta] = useState(true);
    const [entregaAtiva, setEntregaAtiva] = useState(true);

    useEffect(() => {
        fetch("/api/loja-status", { cache: "no-store" })
            .then((res) => res.json())
            .then((json) => {
                if (typeof json.aberta === "boolean") setAberta(json.aberta);
                if (typeof json.entregaAtiva === "boolean") setEntregaAtiva(json.entregaAtiva);
            })
            .catch(() => {
                setAberta(true);
                setEntregaAtiva(true);
            }); // se der erro, não trava o cliente à toa
    }, []);

    return { aberta, entregaAtiva };
}

export function useLojaAberta() {
    const { aberta } = useStatusLoja();
    return aberta;
}