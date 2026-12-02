import { PedidoCompleto } from "@/types/pedidos";

export async function finalizarPedido(dados: PedidoCompleto) {
    const resposta = await fetch("/api/pedidos", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(dados),
    });

    const body = await resposta.json().catch(() => null);

    if (!resposta.ok || !body?.sucesso) {
        throw new Error(body?.erro || "Erro ao registrar pedido. Tente novamente.");
    }

    return body;
}