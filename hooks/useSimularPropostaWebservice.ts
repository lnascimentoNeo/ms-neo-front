import { useCallback, useState } from 'react';

export type SimularPropostaWebservicePayload = {
  matricula: string;
  creId: number;
  agencia: string;
  banco: string;
  celular: string;
  conta: string;
  digito: string;
  email: string;
  telefone: string;
  tipo_conta: string;
  tipo_pessoa: string;
  valorParcela: number;
  valorLiberado: number;
  prazo: number;
};

export type SimularPropostaWebserviceResponse = {
  status: boolean;
  msg: string;
  simulacao?: any;
};

export function useSimularPropostaWebservice() {
  const [data, setData] = useState<SimularPropostaWebserviceResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const simulate = useCallback(async (convenioId: number, payload: SimularPropostaWebservicePayload) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/v1/simulacao/proposta-webservice', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Consig-Convenio-Id': String(convenioId),
        },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || json?.status === false) {
        throw new Error(json?.erro?.mensagem || json?.msg || 'Erro na simulação via webservice');
      }
      setData(json);
      return json as SimularPropostaWebserviceResponse;
    } catch (e: any) {
      setError(e.message);
      setData(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return { data, loading, error, simulate };
}
