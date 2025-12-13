'use client';

import { useEffect, useMemo, useState } from 'react';
import { useConvenios } from '../../hooks/useConvenios';
import { useMargens } from '../../hooks/useMargens';
import { useSimulacaoCredenciados } from '../../hooks/useSimulacaoCredenciados';
import { useLogSimulacao } from '../../hooks/useLogSimulacao';
import { useSimulacaoCredito } from '../../hooks/useSimulacaoCredito';
import { useSimularPropostaWebservice } from '../../hooks/useSimularPropostaWebservice';
import { useSimulacaoDocumentos } from '../../hooks/useSimulacaoDocumentos';
import { useSimulacaoCreditoStatus } from '../../hooks/useSimulacaoCreditoStatus';

export default function SimulacaoExample() {
  const { data: convenios, fetchConvenios } = useConvenios();
  const { data: margemResp, loading: loadingMargem, fetchMargens, error: margemError } = useMargens();
  const { data: simulacao, loading: simLoading, simulate, error: simError } = useSimulacaoCredenciados();
  const { enviarLog } = useLogSimulacao();
  const { create: salvarSimulacao, data: simulacaoCredito } = useSimulacaoCredito();
  const { data: wsData, loading: wsLoading, error: wsError, simulate: simulateWs } = useSimularPropostaWebservice();
  const { itens: documentos, listar: listarDocumentos, upload: uploadDocumento, download: downloadDocumento, error: docError, loading: docLoading } =
    useSimulacaoDocumentos();
  const { resumo, statusCode, fetchResumo } = useSimulacaoCreditoStatus();

  const [convenioId, setConvenioId] = useState<number>(1);
  const [matricula, setMatricula] = useState('MAT01');
  const [creId, setCreId] = useState(1);
  const [proId, setProId] = useState(1);
  const [proCod, setProCod] = useState(1);
  const [valorLiberado, setValorLiberado] = useState(1000);
  const [prazo, setPrazo] = useState(12);
  const [valorParcelaWs, setValorParcelaWs] = useState(100);
  const [banco, setBanco] = useState('001');
  const [agencia, setAgencia] = useState('0001');
  const [conta, setConta] = useState('12345');
  const [digito, setDigito] = useState('6');
  const [telefone, setTelefone] = useState('1133333333');
  const [celular, setCelular] = useState('11999999999');
  const [email, setEmail] = useState('teste@example.com');
  const [tipoConta, setTipoConta] = useState('ContaCorrente');
  const [tipoPessoa, setTipoPessoa] = useState('Fisica');
  const [arquivo, setArquivo] = useState<File | null>(null);
  const [tipoDocumento, setTipoDocumento] = useState('ccb');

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
    if (simulacao[0]?.valor_parcela) {
      setValorParcelaWs(simulacao[0].valor_parcela);
    }
    if (simulacaoCredito?.simulacao_credito_id) {
      await listarDocumentos(convenioId, simulacaoCredito.simulacao_credito_id);
      await fetchResumo(convenioId, simulacaoCredito.simulacao_credito_id);
    }
  };

  const handleSimularWs = async () => {
    await simulateWs(convenioId, {
      matricula,
      creId,
      agencia,
      banco,
      celular,
      conta,
      digito,
      email,
      telefone,
      tipo_conta: tipoConta,
      tipo_pessoa: tipoPessoa,
      valorParcela: valorParcelaWs,
      valorLiberado,
      prazo,
    });
  };

  const handleUploadDocumento = async () => {
    if (!arquivo || !simulacaoCredito?.simulacao_credito_id) return;
    await uploadDocumento(convenioId, simulacaoCredito.simulacao_credito_id, arquivo, tipoDocumento);
    setArquivo(null);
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
          <span>Credenciado (creId)</span>
          <input type="number" value={creId} onChange={(e) => setCreId(Number(e.target.value))} className="border rounded p-2" />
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

        <label className="flex flex-col gap-1">
          <span>Banco</span>
          <input value={banco} onChange={(e) => setBanco(e.target.value)} className="border rounded p-2" />
        </label>

        <label className="flex flex-col gap-1">
          <span>Agência</span>
          <input value={agencia} onChange={(e) => setAgencia(e.target.value)} className="border rounded p-2" />
        </label>

        <label className="flex flex-col gap-1">
          <span>Conta</span>
          <input value={conta} onChange={(e) => setConta(e.target.value)} className="border rounded p-2" />
        </label>

        <label className="flex flex-col gap-1">
          <span>Dígito</span>
          <input value={digito} onChange={(e) => setDigito(e.target.value)} className="border rounded p-2" />
        </label>

        <label className="flex flex-col gap-1">
          <span>Telefone</span>
          <input value={telefone} onChange={(e) => setTelefone(e.target.value)} className="border rounded p-2" />
        </label>

        <label className="flex flex-col gap-1">
          <span>Celular</span>
          <input value={celular} onChange={(e) => setCelular(e.target.value)} className="border rounded p-2" />
        </label>

        <label className="flex flex-col gap-1">
          <span>Email</span>
          <input value={email} onChange={(e) => setEmail(e.target.value)} className="border rounded p-2" />
        </label>

        <label className="flex flex-col gap-1">
          <span>Tipo de conta</span>
          <input value={tipoConta} onChange={(e) => setTipoConta(e.target.value)} className="border rounded p-2" />
        </label>

        <label className="flex flex-col gap-1">
          <span>Tipo de pessoa</span>
          <input value={tipoPessoa} onChange={(e) => setTipoPessoa(e.target.value)} className="border rounded p-2" />
        </label>

        <label className="flex flex-col gap-1">
          <span>Valor Parcela (WS)</span>
          <input
            type="number"
            value={valorParcelaWs}
            onChange={(e) => setValorParcelaWs(Number(e.target.value))}
            className="border rounded p-2"
          />
        </label>
      </div>

      <div className="flex gap-3">
        <button onClick={handleMargem} className="bg-indigo-600 text-white px-4 py-2 rounded">
          {loadingMargem ? 'Buscando...' : 'Buscar Margem'}
        </button>
        <button onClick={handleSimular} className="bg-emerald-600 text-white px-4 py-2 rounded">
          {simLoading ? 'Simulando...' : 'Simular Credenciados'}
        </button>
        <button onClick={handleSimularWs} className="bg-blue-600 text-white px-4 py-2 rounded">
          {wsLoading ? 'Simulando WS...' : 'Simular via WS'}
        </button>
      </div>

      {margemError && <p className="text-red-600 text-sm">Erro margem: {margemError}</p>}
      {simError && <p className="text-red-600 text-sm">Erro simulação: {simError}</p>}
      {wsError && <p className="text-red-600 text-sm">Erro WS: {wsError}</p>}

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
          {statusCode !== null && <p>Status: {statusCode}</p>}
          {resumo && (
            <div className="text-sm text-slate-700 space-y-1">
              <div>Matrícula: {resumo.matricula}</div>
              <div>CPF: {resumo.cpf}</div>
              <div>Prazo: {resumo.prazo}</div>
              <div>Parcela: {resumo.valorParcela}</div>
              <div>Valor liberado: {resumo.valorLiberado}</div>
            </div>
          )}
        </div>
      )}

      {simulacaoCredito?.simulacao_credito_id && (
        <div className="border rounded p-3 space-y-2 bg-slate-50">
          <h2 className="font-semibold">Documentos da simulação</h2>
          <div className="flex gap-2 items-center">
            <input type="file" onChange={(e) => setArquivo(e.target.files?.[0] || null)} className="border rounded p-1" />
            <input value={tipoDocumento} onChange={(e) => setTipoDocumento(e.target.value)} className="border rounded p-2 w-40" />
            <button onClick={handleUploadDocumento} className="bg-teal-600 text-white px-4 py-2 rounded">
              {docLoading ? 'Enviando...' : 'Enviar documento'}
            </button>
            <button
              onClick={() => listarDocumentos(convenioId, simulacaoCredito.simulacao_credito_id)}
              className="bg-slate-700 text-white px-3 py-2 rounded"
            >
              Atualizar lista
            </button>
          </div>
          {docError && <p className="text-red-600 text-sm">{docError}</p>}
          <div className="space-y-2">
            {documentos.map((doc) => (
              <div key={doc.id} className="flex items-center justify-between bg-white border rounded p-2">
                <div>
                  <div className="font-semibold">{doc.nome_original || doc.tipo}</div>
                  <div className="text-xs text-slate-600">
                    {doc.tipo} · {doc.tamanho}
                  </div>
                </div>
                <button
                  onClick={() => downloadDocumento(convenioId, doc.id)}
                  className="bg-blue-600 text-white px-3 py-1 rounded"
                >
                  Download
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {wsData && (
        <div className="border rounded p-3 bg-white space-y-2">
          <h2 className="font-semibold">Retorno Webservice</h2>
          <div>Status: {wsData.status ? 'OK' : 'Falha'}</div>
          <div>Mensagem: {wsData.msg}</div>
        </div>
      )}
    </div>
  );
}
