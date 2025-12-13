import { useCallback, useState } from 'react';

type CepData = {
  cep: string;
  logradouro?: string | null;
  bairro?: string | null;
  cidade?: string | null;
  uf?: string | null;
  complemento?: string | null;
};

export function useCep() {
  const [data, setData] = useState<CepData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchCep = useCallback(async (cep: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/v1/utils/cep/${cep}`, { method: 'GET' });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.erro?.mensagem || 'Erro ao buscar CEP');
      }
      setData(json);
    } catch (e: any) {
      setError(e.message);
      setData(null);
    } finally {
      setLoading(false);
    }
  }, []);

  return { data, loading, error, fetchCep };
}
