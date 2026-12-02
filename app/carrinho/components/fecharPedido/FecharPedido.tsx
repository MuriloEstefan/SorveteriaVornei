"use client";

import DadosCliente from "./FormCliente";
import { ItemCarrinho } from "@/types/pedidos";
import { useFecharPedido } from "../../hooks/useFecharPedido";
import { useLojaAberta } from "../../hooks/useLojaAberta"; 
import { useEffect, useRef, useState } from "react";
import {
    lerRascunhoCheckout,
    limparRascunhoCheckout,
    salvarRascunhoCheckout,
} from "@/lib/carrinhoStorage";
import EscolhaEntrega from "./EscolhaEntrega";
import AcoesModal from "./AcoesModal";
import Modal from "./Modal";
import ModalTitulo from "./ModalTitulo";
import EscolhaPagamento from "./EscolhaPagamento";
import { toast } from "react-toastify"; 

type Props = {
    carrinho: ItemCarrinho[];
    totalPedidos: number;
    finalizarCompra: () => void;
}

export default function FecharCarrinho({carrinho, totalPedidos, finalizarCompra}: Props) {
    const lojaAberta = useLojaAberta(); 

    const {
        aberto, setAberto,
        etapa, setEtapa,
        tipoEntrega, setTipoEntrega,
        rua, setRua,
        numero, setNumero,
        bairro, setBairro,
        complemento, setComplemento,
        cidade, setCidade,
        formaPagamento, setFormaPagamento,
        trocoPara, setTrocoPara,
    } = useFecharPedido();

    const [dadosCliente, setDadosCliente] = useState({
        nome: "",
        sobrenome: "",
        telefone: "",
        observacao: "",
        colher: false,
    });

    const [frete, setFrete] = useState(0);
    const restauradoRef = useRef(false);

    useEffect(() => {
        if (restauradoRef.current || carrinho.length === 0) return;
        restauradoRef.current = true;

        const rascunho = lerRascunhoCheckout();
        if (!rascunho?.aberto) return;

        let ativo = true;
        queueMicrotask(() => {
            if (!ativo) return;
            setAberto(true);
            setEtapa(rascunho.etapa || 1);
            setTipoEntrega(rascunho.tipoEntrega || "");
            setRua(rascunho.rua || "");
            setNumero(rascunho.numero || "");
            setBairro(rascunho.bairro || "");
            setComplemento(rascunho.complemento || "");
            setCidade(rascunho.cidade || "");
            setFrete(rascunho.frete || 0);
            setFormaPagamento(rascunho.formaPagamento || "");
            setTrocoPara(rascunho.trocoPara || "");
            if (rascunho.dadosCliente) {
                setDadosCliente(rascunho.dadosCliente);
            }
        });

        return () => {
            ativo = false;
        };
    }, [
        carrinho.length,
        setAberto,
        setEtapa,
        setTipoEntrega,
        setRua,
        setNumero,
        setBairro,
        setComplemento,
        setCidade,
        setFormaPagamento,
        setTrocoPara,
    ]);

    useEffect(() => {
        if (!aberto) return;

        salvarRascunhoCheckout({
            aberto,
            etapa,
            tipoEntrega,
            rua,
            numero,
            bairro,
            complemento,
            cidade,
            frete,
            formaPagamento,
            trocoPara,
            dadosCliente,
        });
    }, [
        aberto,
        etapa,
        tipoEntrega,
        rua,
        numero,
        bairro,
        complemento,
        cidade,
        frete,
        formaPagamento,
        trocoPara,
        dadosCliente,
    ]);

    const fecharModal = () => {
        setAberto(false);
        limparRascunhoCheckout();
    };

    return (
        <>
            <button
                onClick={() => {
                    if (!lojaAberta) {
                        toast.error("A loja está fechada no momento. Volte mais tarde!");
                        return;
                    }
                    if (carrinho.length === 0 ) {
                        toast.error("Adicione pelo menos um item ao carrinho")
                        return;
                    }
                    setAberto(true);
                }}
                disabled={!lojaAberta}
                className={`
                w-full
                mt-5
                transition
                py-4
                rounded-2xl
                font-semibold
                text-white
                shadow-lg
                ${
                    lojaAberta
                        ? "bg-[#8b2e9e] hover:bg-[#a83bc2] cursor-pointer"
                        : "bg-white/10 cursor-not-allowed opacity-60"
                }
                `}
            >
                {lojaAberta ? "Fechar Pedido" : "Loja Fechada no momento"}
            </button>

            {aberto && (
                <Modal>
                    <ModalTitulo></ModalTitulo>

                    {etapa === 1 && (
                        <>
                            <EscolhaEntrega
                                tipoEntrega={tipoEntrega}
                                setTipoEntrega={setTipoEntrega}
                                rua={rua}
                                setRua={setRua}
                                numero={numero}
                                setNumero={setNumero}
                                bairro={bairro}
                                setBairro={setBairro}
                                complemento={complemento}
                                setComplemento={setComplemento}
                                cidade={cidade}
                                setCidade={setCidade}
                                setFrete={setFrete} 
                            />

                            <AcoesModal
                                tipoEntrega={tipoEntrega}
                                rua={rua}
                                numero={numero}
                                bairro={bairro}
                                cidade={cidade}
                                fecharModal={fecharModal}
                                continuar={() => setEtapa(2)}
                            />
                        </>
                    )}

                    {etapa === 2 && (
                        <DadosCliente
                            voltar={() => setEtapa(1)}
                            dadosIniciais={dadosCliente}
                            continuar={(dados) => {
                                setDadosCliente(dados);
                                setEtapa(3);
                            }}
                        />
                    )}

                    {etapa === 3 && (
                        <EscolhaPagamento
                            formaPagamento={formaPagamento}
                            setFormaPagamento={setFormaPagamento}
                            trocoPara={trocoPara}
                            setTrocoPara={setTrocoPara}
                            dadosCliente={dadosCliente}
                            tipoEntrega={tipoEntrega}
                            rua={rua}
                            numero={numero}
                            bairro={bairro}
                            complemento={complemento}
                            cidade={cidade}
                            frete={frete} 
                            carrinho={carrinho}
                            totalPedidos={totalPedidos}
                            voltar={() => setEtapa(2)}
                            fecharModal={fecharModal}
                            finalizarCompra={finalizarCompra}
                        />
                    )}
                </Modal>
            )}
        </>
    );
}