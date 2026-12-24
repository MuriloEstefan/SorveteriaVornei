import { pool } from "@/lib/db";
import { NextResponse } from "next/server";
import { buscarStatusLoja } from "@/lib/configuracoesLojaAberta"; 

export async function POST(req: Request) {
    // 👇 checa se a loja está aberta e se entrega está ativa ANTES de processar
    const { aberta: lojaAberta, entregaAtiva } = await buscarStatusLoja();

    if (!lojaAberta) {
        return NextResponse.json(
            { erro: "A loja está fechada no momento." },
            { status: 403 }
        );
    }

    let dados;
    try {
        dados = await req.json();
    } catch {
        return NextResponse.json(
            { erro: "Dados do pedido inválidos." },
            { status: 400 }
        );
    }

    if (!entregaAtiva && dados?.entrega?.tipo === "entrega") {
        return NextResponse.json(
            { erro: "As entregas estão temporariamente indisponíveis. Selecione retirada no local." },
            { status: 403 }
        );
    }

    if (!Array.isArray(dados?.pedidos) || dados.pedidos.length === 0) {
        return NextResponse.json(
            { erro: "Seu carrinho está vazio." },
            { status: 400 }
        );
    }

    // Se não veio troco (PIX, Cartão, ou campo vazio), manda null pro banco
    const trocoPara = dados.pagamento?.trocoPara
        ? Number(dados.pagamento.trocoPara)
        : null;

    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        const resultado = await client.query(`
            INSERT INTO pedidos (
                nome,
                sobrenome,
                telefone,
                tipo_pedido,
                rua,
                numero,
                bairro,
                complemento,
                cidade,
                observacao,
                colher,
                forma_pagamento,
                troco_para,
                frete,
                total
            )
            VALUES (
                $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15
            )
            RETURNING id
        `, [
            dados.cliente.nome,
            dados.cliente.sobrenome,
            dados.cliente.telefone,
            dados.entrega.tipo,
            dados.entrega.rua,
            dados.entrega.numero,
            dados.entrega.bairro,
            dados.entrega.complemento,
            dados.entrega.cidade,
            dados.cliente.observacao,
            dados.cliente.colher,
            dados.pagamento.forma,
            trocoPara,
            dados.frete,
            dados.total
        ]);

        const pedidoId = resultado.rows[0].id;

        console.log("Pedido criado:", pedidoId);

        for (const item of dados.pedidos) {
            const subtotal = item.preco_unitario * item.quantidade;

            await client.query(
                `
                INSERT INTO itens_pedido (
                    pedido_id,
                    categoria,
                    nome,
                    quantidade,
                    observacao,
                    quantidades,
                    preco_unitario,
                    subtotal
                )
                VALUES (
                    $1,$2,$3,$4,$5,$6,$7,$8
                )
                `,
                [
                    pedidoId,
                    item.categoria,
                    item.nome,
                    item.quantidade,
                    item.observacao,
                    JSON.stringify(item.quantidades),
                    item.preco_unitario,
                    subtotal
                ]
            );
        }

        await client.query("COMMIT");

        return NextResponse.json({
            sucesso: true,
            pedidoId,
        });
    } catch (error) {
        await client.query("ROLLBACK").catch(() => {});
        console.error("Erro ao criar pedido:", error);
        return NextResponse.json(
            { erro: "Não foi possível registrar seu pedido. Tente novamente." },
            { status: 500 }
        );
    } finally {
        client.release();
    }
}