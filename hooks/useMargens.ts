import { useCallback, useState } from 'react';

export type MargemResponse = {
  status: boolean;
  margem: any;
  produto: { pro_nome: string | null; pro_id: number; pro_cod: number };
  finalidade: any[];
};

type MargemParams = {
  convenioId: number;
  matricula: string;
  proId: number;
  proCod: number;
};

export function useMargens() {
  const [data, setData] = useState<MargemResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchMargens = useCallback(async (params: MargemParams) => {
    setLoading(true);
    setError(null);
    try {
      const query = new URLSearchParams({
        matricula: params.matricula,
        proId: String(params.proId),
        proCod: String(params.proCod),
      }).toString();
      const res = await fetch(`/api/v1/simulacao/margens?${query}`, {
        headers: { 'X-Consig-Convenio-Id': String(params.convenioId) },
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.erro?.mensagem || 'Erro ao carregar margens');
      }
      setData(json as MargemResponse);
    } catch (e: any) {
      setError(e.message);
      setData(null);
    } finally {
      setLoading(false);
    }
  }, []);

  return { data, loading, error, fetchMargens };
}
