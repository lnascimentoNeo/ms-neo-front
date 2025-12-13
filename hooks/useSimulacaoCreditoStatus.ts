import { useCallback, useState } from 'react';

export type SimulacaoResumo = {
  id: number;
  convenioId?: number | null;
  matricula?: string | null;
  cpf?: string | null;
  prazo?: number | null;
  valorParcela?: number | null;
  valorLiberado?: number | null;
  status?: number | null;
  numeroContrato?: string | null;
  numeroProposta?: string | null;
  dataRegistro?: string | null;
  dataPrimeiraParcela?: string | null;
  dataUltimaParcela?: string | null;
};

export function useSimulacaoCreditoStatus() {
  const [resumo, setResumo] = useState<SimulacaoResumo | null>(null);
  const [statusCode, setStatusCode] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchResumo = useCallback(async (convenioId: number, simulacaoId: number) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/v1/simulacao/credito/${simulacaoId}/resumo`, {
        headers: { 'X-Consig-Convenio-Id': String(convenioId) },
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.erro?.mensagem || 'Erro ao consultar resumo');
      setResumo(json.resumo);
      setStatusCode(json.resumo?.status ?? null);
      return json.resumo as SimulacaoResumo;
    } catch (e: any) {
      setError(e.message);
      setResumo(null);
      setStatusCode(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchStatus = useCallback(async (convenioId: number, simulacaoId: number) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/v1/simulacao/credito/${simulacaoId}/status`, {
        headers: { 'X-Consig-Convenio-Id': String(convenioId) },
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.erro?.mensagem || 'Erro ao consultar status');
      setStatusCode(json.retorno?.status ?? null);
      return json.retorno;
    } catch (e: any) {
      setError(e.message);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return { resumo, statusCode, loading, error, fetchResumo, fetchStatus };
}
