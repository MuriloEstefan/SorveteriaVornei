import { NextResponse } from "next/server";
import { exigirAdmin } from "@/lib/verificarAdmin";
import {
    buscarStatusLoja,
    alterarLojaAberta,
    alterarEntregaAtiva,
} from "@/lib/configuracoesLojaAberta";

export const dynamic = "force-dynamic";

export async function GET() {
    try {
        const status = await buscarStatusLoja();
        return NextResponse.json(status);
    } catch (error) {
        console.error("Erro ao buscar status da loja:", error);
        return NextResponse.json({ erro: "Erro ao buscar status" }, { status: 500 });
    }
}

export async function PATCH(req: Request) {
    const erroAuth = await exigirAdmin();
    if (erroAuth) return erroAuth;

    try {
        const body = await req.json();
        const temAberta = typeof body?.aberta === "boolean";
        const temEntregaAtiva = typeof body?.entregaAtiva === "boolean";

        if (!temAberta && !temEntregaAtiva) {
            return NextResponse.json({ erro: "Valor inválido" }, { status: 400 });
        }

        if (temAberta) {
            await alterarLojaAberta(body.aberta);
        }

        if (temEntregaAtiva) {
            await alterarEntregaAtiva(body.entregaAtiva);
        }

        const status = await buscarStatusLoja();
        return NextResponse.json({ sucesso: true, ...status });
    } catch (error) {
        console.error("Erro ao atualizar status da loja:", error);

        const codigo =
            typeof error === "object" && error !== null && "code" in error
                ? (error as { code?: string }).code
                : undefined;

        if (codigo === "42703") {
            return NextResponse.json(
                {
                    erro: "A coluna entrega_ativa ainda não foi criada no banco de dados.",
                },
                { status: 500 }
            );
        }

        return NextResponse.json({ erro: "Erro ao atualizar status" }, { status: 500 });
    }
}