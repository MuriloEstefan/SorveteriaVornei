import { useSyncExternalStore } from "react";
import { ItemCarrinho } from "@/types/pedidos";

const CHAVE_CARRINHO = "carrinho";
const CHAVE_CHECKOUT = "checkout_rascunho";
const EVENTO_CARRINHO = "carrinho-atualizado";
const EXPIRACAO_CARRINHO_MS = 4 * 60 * 60 * 1000; // 4 horas
const EXPIRACAO_CHECKOUT_MS = 2 * 60 * 60 * 1000; // 2 horas

const CARRINHO_VAZIO: ItemCarrinho[] = [];

type CarrinhoSalvo = {
    itens: ItemCarrinho[];
    atualizadoEm: number;
};

export type RascunhoCheckout = {
    aberto: boolean;
    etapa: number;
    tipoEntrega: string;
    rua: string;
    numero: string;
    bairro: string;
    complemento: string;
    cidade: string;
    frete: number;
    formaPagamento: string;
    trocoPara: string;
    dadosCliente: {
        nome: string;
        sobrenome: string;
        telefone: string;
        observacao: string;
        colher: boolean;
    };
    atualizadoEm: number;
};

let cacheRaw: string | null = null;
let cacheParsed: ItemCarrinho[] = CARRINHO_VAZIO;
let cacheExpiraEm = 0;

function notificarAtualizacaoCarrinho() {
    if (typeof window === "undefined") return;
    window.dispatchEvent(new Event(EVENTO_CARRINHO));
}

function resetarCache() {
    cacheRaw = null;
    cacheParsed = CARRINHO_VAZIO;
    cacheExpiraEm = 0;
}

function removerStorageExpirado() {
    if (typeof window === "undefined") return;
    try {
        localStorage.removeItem(CHAVE_CARRINHO);
        localStorage.removeItem(CHAVE_CHECKOUT);
        sessionStorage.removeItem(CHAVE_CARRINHO);
    } catch {
        // Ignora erro de acesso ao storage
    }
    resetarCache();
}

export function lerCarrinho(): ItemCarrinho[] {
    if (typeof window === "undefined") return CARRINHO_VAZIO;

    try {
        let raw = localStorage.getItem(CHAVE_CARRINHO);

        if (!raw) {
            const legado = sessionStorage.getItem(CHAVE_CARRINHO);
            if (legado) {
                const parsedLegado = JSON.parse(legado);
                if (Array.isArray(parsedLegado) && parsedLegado.length > 0) {
                    const payload: CarrinhoSalvo = {
                        itens: parsedLegado,
                        atualizadoEm: Date.now(),
                    };
                    raw = JSON.stringify(payload);
                    localStorage.setItem(CHAVE_CARRINHO, raw);
                }
                sessionStorage.removeItem(CHAVE_CARRINHO);
            }
        }

        if (!raw) {
            resetarCache();
            return CARRINHO_VAZIO;
        }

        if (raw === cacheRaw) {
            if (cacheExpiraEm && Date.now() > cacheExpiraEm) {
                removerStorageExpirado();
                return CARRINHO_VAZIO;
            }
            return cacheParsed;
        }

        const parsed = JSON.parse(raw) as CarrinhoSalvo | ItemCarrinho[];

        // Formato antigo (array direto): migra para o formato com expiração
        if (Array.isArray(parsed)) {
            if (parsed.length === 0) {
                removerStorageExpirado();
                return CARRINHO_VAZIO;
            }
            const agora = Date.now();
            const payload: CarrinhoSalvo = {
                itens: parsed,
                atualizadoEm: agora,
            };
            const novoRaw = JSON.stringify(payload);
            localStorage.setItem(CHAVE_CARRINHO, novoRaw);
            cacheRaw = novoRaw;
            cacheParsed = parsed;
            cacheExpiraEm = agora + EXPIRACAO_CARRINHO_MS;
            return cacheParsed;
        }

        if (
            !parsed?.atualizadoEm ||
            Date.now() - parsed.atualizadoEm > EXPIRACAO_CARRINHO_MS
        ) {
            removerStorageExpirado();
            return CARRINHO_VAZIO;
        }

        const itens = Array.isArray(parsed.itens) ? parsed.itens : CARRINHO_VAZIO;
        cacheRaw = raw;
        cacheParsed = itens;
        cacheExpiraEm = parsed.atualizadoEm + EXPIRACAO_CARRINHO_MS;
        return cacheParsed;
    } catch {
        resetarCache();
        return CARRINHO_VAZIO;
    }
}

export function salvarCarrinho(itens: ItemCarrinho[]) {
    if (typeof window === "undefined") return;

    try {
        if (itens.length === 0) {
            limparCarrinho();
            return;
        }

        const agora = Date.now();
        const payload: CarrinhoSalvo = {
            itens,
            atualizadoEm: agora,
        };
        const raw = JSON.stringify(payload);
        localStorage.setItem(CHAVE_CARRINHO, raw);
        cacheRaw = raw;
        cacheParsed = itens;
        cacheExpiraEm = agora + EXPIRACAO_CARRINHO_MS;
        notificarAtualizacaoCarrinho();
    } catch {
        // Ignora erro de quota/acesso ao storage
    }
}

export function limparCarrinho() {
    if (typeof window === "undefined") return;

    try {
        localStorage.removeItem(CHAVE_CARRINHO);
        sessionStorage.removeItem(CHAVE_CARRINHO);
    } catch {
        // Ignora erro de acesso ao storage
    }
    resetarCache();
    notificarAtualizacaoCarrinho();
}

function subscribeCarrinho(callback: () => void) {
    if (typeof window === "undefined") return () => {};

    const aoMudarVisibilidade = () => {
        if (document.visibilityState === "visible") {
            callback();
        }
    };

    window.addEventListener("storage", callback);
    window.addEventListener(EVENTO_CARRINHO, callback);
    window.addEventListener("pageshow", callback);
    window.addEventListener("focus", callback);
    document.addEventListener("visibilitychange", aoMudarVisibilidade);

    return () => {
        window.removeEventListener("storage", callback);
        window.removeEventListener(EVENTO_CARRINHO, callback);
        window.removeEventListener("pageshow", callback);
        window.removeEventListener("focus", callback);
        document.removeEventListener("visibilitychange", aoMudarVisibilidade);
    };
}

export function useCarrinho(): ItemCarrinho[] {
    return useSyncExternalStore(
        subscribeCarrinho,
        lerCarrinho,
        () => CARRINHO_VAZIO
    );
}

const subscribeVazio = () => () => {};

export function useHidratado(): boolean {
    return useSyncExternalStore(
        subscribeVazio,
        () => true,
        () => false
    );
}

export function lerRascunhoCheckout(): RascunhoCheckout | null {
    if (typeof window === "undefined") return null;

    try {
        const salvo = localStorage.getItem(CHAVE_CHECKOUT);
        if (!salvo) return null;

        const parsed = JSON.parse(salvo) as RascunhoCheckout;
        if (!parsed.atualizadoEm || Date.now() - parsed.atualizadoEm > EXPIRACAO_CHECKOUT_MS) {
            localStorage.removeItem(CHAVE_CHECKOUT);
            return null;
        }

        return parsed;
    } catch {
        return null;
    }
}

export function salvarRascunhoCheckout(rascunho: Omit<RascunhoCheckout, "atualizadoEm">) {
    if (typeof window === "undefined") return;

    try {
        const payload: RascunhoCheckout = {
            ...rascunho,
            atualizadoEm: Date.now(),
        };
        localStorage.setItem(CHAVE_CHECKOUT, JSON.stringify(payload));
    } catch {
        // Ignora erro de quota/acesso ao storage
    }
}

export function limparRascunhoCheckout() {
    if (typeof window === "undefined") return;

    try {
        localStorage.removeItem(CHAVE_CHECKOUT);
    } catch {
        // Ignora erro de acesso ao storage
    }
}
