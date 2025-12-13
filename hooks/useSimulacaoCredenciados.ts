import { useCallback, useState } from 'react';

type BasePayload = {
  convenio: number;
  matricula: string;
  proId: number;
  proCod: number;
  prazo: number;
};

export type CredenciadoSimulacao = {
  taxa: number;
  taxaAnual?: number | null;
  taxaJuros?: number | null;
  cre_id: number;
  cre_nome_fantasia?: string | null;
  prazo?: number;
  valor_parcela?: number;
  valor_liberado?: number;
};

export function useSimulacaoCredenciados() {
  const [data, setData] = useState<CredenciadoSimulacao[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const simulate = useCallback(
    async (payload: BasePayload & { valorLiberado: number }) => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch('/api/v1/simulacao/credenciados', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Consig-Convenio-Id': String(payload.convenio),
          },
          body: JSON.stringify(payload),
        });
        const json = await res.json();
        if (!res.ok || json.status === false) {
          throw new Error(json?.erro?.mensagem || json?.msg || 'Erro ao simular');
        }
        setData(json.retorno ?? []);
      } catch (e: any) {
        setError(e.message);
        setData([]);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const simulatePortal = useCallback(
    async (payload: BasePayload & { valorLiberado?: number; valorParcela?: number }) => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch('/api/v1/simulacao/credenciados/portal', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Consig-Convenio-Id': String(payload.convenio),
          },
          body: JSON.stringify(payload),
        });
        const json = await res.json();
        if (!res.ok || json.status === false) {
          throw new Error(json?.erro?.mensagem || json?.msg || 'Erro ao simular');
        }
        setData(json.retorno ?? []);
      } catch (e: any) {
        setError(e.message);
        setData([]);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  return { data, loading, error, simulate, simulatePortal };
}
