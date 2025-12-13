import { useCallback, useState } from 'react';

export type SimulacaoCreditoPayload = {
  matricula?: string;
  cpf?: string;
  cre_id?: number;
  est_id?: number;
  prazo: number;
  valor_parcela: number;
  valor_liberado?: number;
  valor_emprestimo?: number;
  taxa_juros?: number;
  cet_mensal?: number;
  cet_anual?: number;
  status?: number;
};

export type SimulacaoCreditoResponse = {
  status: boolean;
  simulacao_credito_id?: number;
  dados?: any;
};

export function useSimulacaoCredito() {
  const [data, setData] = useState<SimulacaoCreditoResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const create = useCallback(async (convenioId: number, payload: SimulacaoCreditoPayload) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/v1/simulacao/credito', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Consig-Convenio-Id': String(convenioId),
        },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.erro?.mensagem || 'Erro ao salvar simulação');
      }
      setData(json);
      return json as SimulacaoCreditoResponse;
    } catch (e: any) {
      setError(e.message);
      setData(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const get = useCallback(async (convenioId: number, id: number) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/v1/simulacao/credito/${id}`, {
        headers: { 'X-Consig-Convenio-Id': String(convenioId) },
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.erro?.mensagem || 'Erro ao consultar simulação');
      }
      return json;
    } catch (e: any) {
      setError(e.message);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return { data, loading, error, create, get };
}
