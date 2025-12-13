import { useCallback, useState } from 'react';

type LogPayload = {
  matricula: string;
  valor_parcela: number;
  prazo: number;
  total_operacao: number;
  valor_liberado: number;
  cet_mensal?: number | string;
  cet_anual?: number | string;
  juros_coeficiente?: number | string;
  est_id?: number;
  ope_id?: number;
  tipo?: string;
};

export function useLogSimulacao() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const enviarLog = useCallback(async (convenioId: number, payload: LogPayload) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/v1/simulacao/log', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Consig-Convenio-Id': String(convenioId),
        },
        body: JSON.stringify(payload),
      });
      // O legado ignora falha de log; aqui apenas não bloqueamos a UI
      if (!res.ok) {
        const json = await res.json();
        throw new Error(json?.erro?.mensagem || 'Falha ao registrar log');
      }
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  return { enviarLog, loading, error };
}
