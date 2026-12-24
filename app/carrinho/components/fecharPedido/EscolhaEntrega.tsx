import FormEndereco from "./FormEndereco";

interface EscolhaEntregaProps {
    tipoEntrega: string;
    setTipoEntrega: (tipo: string) => void;

    entregaAtiva: boolean;

    rua: string;
    setRua: (rua: string) => void;

    numero: string;
    setNumero: (numero: string) => void;

    bairro: string;
    setBairro: (bairro: string) => void;

    complemento: string;
    setComplemento: (complemento: string) => void;

    cidade: string;              
    setCidade: (cidade: string) => void; 

    setFrete: (frete: number) => void; 
}

export default function EscolhaEntrega({
    tipoEntrega,
    setTipoEntrega,

    entregaAtiva,

    rua,
    setRua,

    numero,
    setNumero,

    bairro,
    setBairro,

    complemento,
    setComplemento,

    cidade,     
    setCidade,  
    
    setFrete,
}: EscolhaEntregaProps) {
    return (
        <>
            {!entregaAtiva && (
                <div className="mb-4 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-300">
                    Entregas temporariamente indisponíveis. No momento, aceitamos apenas retirada no local.
                </div>
            )}

            <div className="space-y-3">

                <button
                    onClick={() => {
                        setTipoEntrega("retirada");
                        setFrete(0);
                    }}
                    className={`
                        w-full
                        py-4
                        rounded-2xl
                        transition
                        text-white
                        cursor-pointer
                        border
                        ${
                            tipoEntrega === "retirada"
                                ? "bg-[#8b2e9e] border-[#a83bc2]"
                                : "bg-[#3d1f52] border-transparent"
                        }
                    `}
                >
                    Retirada
                </button>

                <button
                    onClick={() => {
                        if (!entregaAtiva) return;
                        setTipoEntrega("entrega");
                    }}
                    disabled={!entregaAtiva}
                    className={`
                        w-full
                        py-4
                        rounded-2xl
                        transition
                        border
                        ${
                            !entregaAtiva
                                ? "bg-white/5 border-white/10 text-white/40 cursor-not-allowed"
                                : tipoEntrega === "entrega"
                                    ? "bg-[#8b2e9e] border-[#a83bc2] text-white cursor-pointer"
                                    : "bg-[#3d1f52] border-transparent text-white cursor-pointer"
                        }
                    `}
                >
                    {entregaAtiva ? "Entrega" : "Entrega (indisponível)"}
                </button>

            </div>

            {entregaAtiva && tipoEntrega === "entrega" && (
                <FormEndereco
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
            )}
        </>
    );
}