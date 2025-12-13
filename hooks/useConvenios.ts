import { useCallback, useState } from 'react';

export type Convenio = {
  con_id: number;
  con_razao_social: string | null;
  con_nome_fantasia: string | null;
  con_ordena_conv: number | null;
};

export function useConvenios() {
  const [data, setData] = useState<Convenio[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchConvenios = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/v1/convenios');
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.erro?.mensagem || 'Erro ao carregar convênios');
      }
      setData(json.data ?? []);
    } catch (e: any) {
      setError(e.message);
      setData([]);
    } finally {
      setLoading(false);
    }
  }, []);

  return { data, loading, error, fetchConvenios };
}
