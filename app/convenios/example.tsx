'use client';

import { useEffect, useState } from 'react';
import { useConvenios, Convenio } from '../../hooks/useConvenios';

export default function ConveniosExample() {
  const { data, loading, error, fetchConvenios } = useConvenios();
  const [selected, setSelected] = useState<Convenio | null>(null);

  useEffect(() => {
    fetchConvenios();
  }, [fetchConvenios]);

  return (
    <main style={{ maxWidth: 640, margin: '32px auto', fontFamily: 'Inter, sans-serif' }}>
      <h1>Convênios Disponíveis</h1>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      {loading && <p>Carregando...</p>}

      <ul style={{ listStyle: 'none', padding: 0 }}>
        {data.map((c) => (
          <li
            key={c.con_id}
            style={{
              border: '1px solid #e5e7eb',
              padding: 12,
              marginBottom: 8,
              borderRadius: 8,
              cursor: 'pointer',
              background: selected?.con_id === c.con_id ? '#f0f9ff' : '#fff',
            }}
            onClick={() => setSelected(c)}
          >
            <strong>{c.con_nome_fantasia || c.con_razao_social}</strong>
            <div style={{ fontSize: 12, color: '#6b7280' }}>ID: {c.con_id}</div>
          </li>
        ))}
      </ul>

      {selected && (
        <section style={{ marginTop: 16, padding: 12, border: '1px solid #e5e7eb', borderRadius: 8 }}>
          <h2>Selecionado</h2>
          <p>
            <strong>Nome fantasia:</strong> {selected.con_nome_fantasia || '-'}
          </p>
          <p>
            <strong>Razão social:</strong> {selected.con_razao_social || '-'}
          </p>
          <p>
            <strong>Ordem:</strong> {selected.con_ordena_conv ?? '-'}
          </p>
        </section>
      )}
    </main>
  );
}
