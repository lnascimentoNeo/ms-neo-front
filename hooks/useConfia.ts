import { useCallback, useState } from 'react';

type ConfiaResponse<T = any> = {
  status: boolean;
  code?: number;
  msg?: string;
  transactionId?: string;
  data?: T;
};

export function useConfia() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastResponse, setLastResponse] = useState<ConfiaResponse | null>(null);

  const enviarCcb = useCallback(async (convenioId: number, simulacaoId: number, cpf: string, ccbBase64: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/v1/confia/ccb/enviar', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Consig-Convenio-Id': String(convenioId),
        },
        body: JSON.stringify({ simulacao_id: simulacaoId, cpf, ccb_base64: ccbBase64 }),
      });
      const json: ConfiaResponse = await res.json();
      if (!res.ok || json.status === false) {
        throw new Error(json.msg || 'Falha ao enviar CCB');
      }
      setLastResponse(json);
      return json;
    } catch (e: any) {
      setError(e.message);
      setLastResponse(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const consultarStatus = useCallback(async (convenioId: number, simulacaoId: number) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/v1/confia/ccb/${simulacaoId}/status`, {
        headers: { 'X-Consig-Convenio-Id': String(convenioId) },
      });
      const json: ConfiaResponse = await res.json();
      if (!res.ok || json.status === false) {
        throw new Error(json.msg || 'Falha ao consultar status');
      }
      setLastResponse(json);
      return json;
    } catch (e: any) {
      setError(e.message);
      setLastResponse(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const baixarAssinado = useCallback(async (convenioId: number, simulacaoId: number) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/v1/confia/ccb/${simulacaoId}/baixar-assinado`, {
        method: 'POST',
        headers: { 'X-Consig-Convenio-Id': String(convenioId) },
      });
      const json: ConfiaResponse = await res.json();
      if (!res.ok || json.status === false) {
        throw new Error(json.msg || 'Falha ao baixar documento');
      }
      setLastResponse(json);
      return json;
    } catch (e: any) {
      setError(e.message);
      setLastResponse(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const checarBiometria = useCallback(async (convenioId: number, operacaoId: number, chave: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/v1/confia/biometria/${operacaoId}/status?chave=${encodeURIComponent(chave)}`, {
        headers: { 'X-Consig-Convenio-Id': String(convenioId) },
      });
      const json: ConfiaResponse = await res.json();
      if (!res.ok || json.status === false) {
        throw new Error(json.msg || 'Biometria não aprovada');
      }
      setLastResponse(json);
      return json;
    } catch (e: any) {
      setError(e.message);
      setLastResponse(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return { enviarCcb, consultarStatus, baixarAssinado, checarBiometria, loading, error, lastResponse };
}
