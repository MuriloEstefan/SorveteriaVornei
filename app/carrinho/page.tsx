"use client";

import Carrinho from "@/app/carrinho/components/Carrinho";
import Header from "../pedido/components/Header";
import { useRouter } from "next/navigation";
import {
    limparCarrinho,
    limparRascunhoCheckout,
    salvarCarrinho,
    useCarrinho,
    useHidratado,
} from "@/lib/carrinhoStorage";

export default function PaginaCarrinho() {
    const carrinho = useCarrinho();
    const hidratado = useHidratado();
    const router = useRouter();

    const removerItem = (index: number) => {
        const novoCarrinho = carrinho.filter((_, i) => i !== index);
        salvarCarrinho(novoCarrinho);
        if (novoCarrinho.length === 0) {
            limparRascunhoCheckout();
        }
    };

    const finalizarCompra = () => {
        limparCarrinho();
        limparRascunhoCheckout();
        router.push("/pedido");
    };

    return (
        <main className="min-h-screen bg-[#140f1f] p-6">
            <Header titulo="Seu Carrinho" />

            {!hidratado ? (
                <div className="mt-8 bg-[#3d1f52] p-6 rounded-2xl text-center text-white/70">
                    Carregando seu carrinho...
                </div>
            ) : (
                <Carrinho
                    carrinho={carrinho}
                    removerItem={removerItem}
                    finalizarCompra={finalizarCompra}
                />
            )}
        </main>
    );
}