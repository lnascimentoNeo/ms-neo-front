import { useCallback, useState } from 'react';

export type DocumentoItem = {
  id: number;
  tipo: string;
  tamanho: string;
  nome_original?: string | null;
  mime?: string | null;
  caminho: string;
};

export function useSimulacaoDocumentos() {
  const [itens, setItens] = useState<DocumentoItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const listar = useCallback(async (convenioId: number, simulacaoId: number) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/v1/simulacao/credito/${simulacaoId}/documentos`, {
        headers: { 'X-Consig-Convenio-Id': String(convenioId) },
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.erro?.mensagem || 'Erro ao listar documentos');
      setItens(json.retorno || []);
      return json.retorno as DocumentoItem[];
    } catch (e: any) {
      setError(e.message);
      setItens([]);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const upload = useCallback(async (convenioId: number, simulacaoId: number, file: File, tipoDocumento: string, descricao?: string) => {
    setLoading(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('tipo_documento', tipoDocumento);
      if (descricao) formData.append('descricao', descricao);

      const res = await fetch(`/api/v1/simulacao/credito/${simulacaoId}/documentos`, {
        method: 'POST',
        headers: { 'X-Consig-Convenio-Id': String(convenioId) },
        body: formData,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.erro?.mensagem || 'Erro ao enviar documento');
      await listar(convenioId, simulacaoId);
      return json.documento as DocumentoItem;
    } catch (e: any) {
      setError(e.message);
      return null;
    } finally {
      setLoading(false);
    }
  }, [listar]);

  const download = useCallback((convenioId: number, docId: number) => {
    const url = `/api/v1/simulacao/credito/documentos/${docId}/download`;
    const win = window.open(url + `?convenio_id=${convenioId}`, '_blank');
    if (!win) {
      setError('Não foi possível abrir o download.');
    }
  }, []);

  return { itens, loading, error, listar, upload, download };
}
