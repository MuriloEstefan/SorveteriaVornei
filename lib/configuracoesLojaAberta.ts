import { pool } from "@/lib/db";

export type StatusLoja = {
    aberta: boolean;
    entregaAtiva: boolean;
};

function isColunaAusente(error: unknown): boolean {
    return (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        (error as { code?: string }).code === "42703"
    );
}

export async function buscarStatusLoja(): Promise<StatusLoja> {
    try {
        const resultado = await pool.query(
            `SELECT loja_aberta, entrega_ativa FROM configuracoes WHERE id = 1`
        );
        const row = resultado.rows[0];
        return {
            aberta: row?.loja_aberta ?? true,
            entregaAtiva: row?.entrega_ativa ?? true,
        };
    } catch (error) {
        if (isColunaAusente(error)) {
            console.warn(
                "Coluna entrega_ativa ainda não existe em configuracoes. Usando true como padrão."
            );
            const resultado = await pool.query(
                `SELECT loja_aberta FROM configuracoes WHERE id = 1`
            );
            return {
                aberta: resultado.rows[0]?.loja_aberta ?? true,
                entregaAtiva: true,
            };
        }
        throw error;
    }
}

export async function buscarLojaAberta(): Promise<boolean> {
    const { aberta } = await buscarStatusLoja();
    return aberta;
}

export async function alterarLojaAberta(aberta: boolean): Promise<void> {
    await pool.query(
        `UPDATE configuracoes SET loja_aberta = $1, atualizado_em = NOW() WHERE id = 1`,
        [aberta]
    );
}

export async function alterarEntregaAtiva(entregaAtiva: boolean): Promise<void> {
    await pool.query(
        `UPDATE configuracoes SET entrega_ativa = $1, atualizado_em = NOW() WHERE id = 1`,
        [entregaAtiva]
    );
}