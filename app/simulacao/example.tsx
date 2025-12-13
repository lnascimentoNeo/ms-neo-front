'use client';

import { useEffect, useMemo, useState } from 'react';
import { useConvenios } from '../../hooks/useConvenios';
import { useMargens } from '../../hooks/useMargens';
import { useSimulacaoCredenciados } from '../../hooks/useSimulacaoCredenciados';
import { useLogSimulacao } from '../../hooks/useLogSimulacao';
import { useSimulacaoCredito } from '../../hooks/useSimulacaoCredito';

export default function SimulacaoExample() {
  const { data: convenios, fetchConvenios } = useConvenios();
  const { data: margemResp, loading: loadingMargem, fetchMargens, error: margemError } = useMargens();
  const { data: simulacao, loading: simLoading, simulate, error: simError } = useSimulacaoCredenciados();
  const { enviarLog } = useLogSimulacao();
  const { create: salvarSimulacao, data: simulacaoCredito } = useSimulacaoCredito();

  const [convenioId, setConvenioId] = useState<number>(1);
  const [matricula, setMatricula] = useState('MAT01');
  const [proId, setProId] = useState(1);
  const [proCod, setProCod] = useState(1);
  const [valorLiberado, setValorLiberado] = useState(1000);
  const [prazo, setPrazo] = useState(12);

  useEffect(() => {
    fetchConvenios();
  }, [fetchConvenios]);

  const handleMargem = async () => {
    await fetchMargens({ convenioId, matricula, proId, proCod });
  };

  const handleSimular = async () => {
    await simulate({ convenio: convenioId, matricula, proId, proCod, prazo, valorLiberado });
    // Tenta registrar log de simulação sem bloquear a UI (legado ignora falha)
    enviarLog(convenioId, {
      matricula,
      valor_parcela: simulacao[0]?.valor_parcela ?? 0,
      prazo,
      total_operacao: simulacao[0]?.valor_parcela ? simulacao[0].valor_parcela * prazo : 0,
      valor_liberado: valorLiberado,
      tipo: 'operacao',
    }).catch(() => undefined);
    await salvarSimulacao(convenioId, {
      matricula,
      prazo,
      valor_parcela: simulacao[0]?.valor_parcela ?? 0,
      valor_liberado: valorLiberado,
      taxa_juros: simulacao[0]?.taxaJuros ?? undefined,
      cet_mensal: simulacao[0]?.taxa ?? undefined,
      cet_anual: simulacao[0]?.taxaAnual ?? undefined,
    });
  };

  const margemValor = useMemo(() => {
    if (!margemResp?.margem) return null;
    if (Array.isArray(margemResp.margem) && margemResp.margem.length > 0) {
      return margemResp.margem[0].sal_saldo;
    }
    return margemResp.margem;
  }, [margemResp]);

  return (
    <div className="max-w-3xl mx-auto p-6 space-y-4">
      <h1 className="text-2xl font-semibold">Exemplo de Simulação (frontend)</h1>

      <div className="grid grid-cols-2 gap-4 bg-slate-50 border rounded p-4">
        <label className="flex flex-col gap-1">
          <span>Convênio</span>
          <select value={convenioId} onChange={(e) => setConvenioId(Number(e.target.value))} className="border rounded p-2">
            {convenios.map((c) => (
              <option key={c.con_id} value={c.con_id}>
                {c.con_nome_fantasia || c.con_razao_social || `Convênio ${c.con_id}`}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1">
          <span>Matrícula</span>
          <input value={matricula} onChange={(e) => setMatricula(e.target.value)} className="border rounded p-2" />
        </label>

        <label className="flex flex-col gap-1">
          <span>Produto ID</span>
          <input type="number" value={proId} onChange={(e) => setProId(Number(e.target.value))} className="border rounded p-2" />
        </label>

        <label className="flex flex-col gap-1">
          <span>Produto Código</span>
          <input type="number" value={proCod} onChange={(e) => setProCod(Number(e.target.value))} className="border rounded p-2" />
        </label>

        <label className="flex flex-col gap-1">
          <span>Valor Liberado</span>
          <input
            type="number"
            value={valorLiberado}
            onChange={(e) => setValorLiberado(Number(e.target.value))}
            className="border rounded p-2"
          />
        </label>

        <label className="flex flex-col gap-1">
          <span>Prazo (meses)</span>
          <input type="number" value={prazo} onChange={(e) => setPrazo(Number(e.target.value))} className="border rounded p-2" />
        </label>
      </div>

      <div className="flex gap-3">
        <button onClick={handleMargem} className="bg-indigo-600 text-white px-4 py-2 rounded">
          {loadingMargem ? 'Buscando...' : 'Buscar Margem'}
        </button>
        <button onClick={handleSimular} className="bg-emerald-600 text-white px-4 py-2 rounded">
          {simLoading ? 'Simulando...' : 'Simular Credenciados'}
        </button>
      </div>

      {margemError && <p className="text-red-600 text-sm">Erro margem: {margemError}</p>}
      {simError && <p className="text-red-600 text-sm">Erro simulação: {simError}</p>}

      {margemValor !== null && (
        <div className="border rounded p-3">
          <h2 className="font-semibold">Margem</h2>
          <p>
            Disponível: <strong>{margemValor}</strong>
          </p>
        </div>
      )}

      {simulacao.length > 0 && (
        <div className="border rounded p-3 space-y-2">
          <h2 className="font-semibold">Credenciados</h2>
          {simulacao.map((item, idx) => (
            <div key={idx} className="border rounded p-2 bg-white">
              <div className="font-medium">{item.cre_nome_fantasia}</div>
              <div>Taxa: {item.taxa}</div>
              <div>Prazo: {item.prazo}</div>
              <div>Valor parcela: {item.valor_parcela}</div>
              {item.valor_liberado !== undefined && <div>Valor liberado: {item.valor_liberado}</div>}
            </div>
          ))}
        </div>
      )}

      {simulacaoCredito?.simulacao_credito_id && (
        <div className="border rounded p-3">
          <h2 className="font-semibold">Simulação salva</h2>
          <p>ID: {simulacaoCredito.simulacao_credito_id}</p>
        </div>
      )}
    </div>
  );
}
