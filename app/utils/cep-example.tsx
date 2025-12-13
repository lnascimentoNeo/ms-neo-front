'use client';

import { useState } from 'react';
import { useCep } from '../../hooks/useCep';

export default function CepExample() {
  const [cepInput, setCepInput] = useState('');
  const { data, loading, error, fetchCep } = useCep();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchCep(cepInput.replace(/\D/g, ''));
  };

  return (
    <main style={{ maxWidth: 480, margin: '32px auto', fontFamily: 'Inter, sans-serif' }}>
      <h1>Busca CEP</h1>
      <form onSubmit={handleSubmit}>
        <input
          value={cepInput}
          onChange={(e) => setCepInput(e.target.value)}
          placeholder="Digite o CEP"
          style={{ padding: 8, width: '100%', marginBottom: 8 }}
        />
        <button type="submit" disabled={loading || cepInput.replace(/\D/g, '').length !== 8}>
          {loading ? 'Buscando...' : 'Buscar'}
        </button>
      </form>

      {error && <p style={{ color: 'red' }}>{error}</p>}

      {data && (
        <section style={{ marginTop: 16, padding: 12, border: '1px solid #e5e7eb', borderRadius: 8 }}>
          <p><strong>CEP:</strong> {data.cep}</p>
          <p><strong>Logradouro:</strong> {data.logradouro || '-'}</p>
          <p><strong>Bairro:</strong> {data.bairro || '-'}</p>
          <p><strong>Cidade/UF:</strong> {data.cidade || '-'} / {data.uf || '-'}</p>
          <p><strong>Complemento:</strong> {data.complemento || '-'}</p>
        </section>
      )}
    </main>
  );
}
