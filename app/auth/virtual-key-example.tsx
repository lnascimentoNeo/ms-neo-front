/* eslint-disable react-hooks/exhaustive-deps */
'use client';

import { useEffect, useMemo, useState } from 'react';

type VirtualKeyResponse = {
  id: string;
  map: Record<string, [number, number]>;
  expiresIn: number;
};

export default function VirtualKeyExample() {
  const [virtualKey, setVirtualKey] = useState<VirtualKeyResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [senha, setSenha] = useState('');
  const [usuario, setUsuario] = useState('john@example.com');
  const [loginResult, setLoginResult] = useState<string | null>(null);

  const digits = useMemo(() => {
    if (!virtualKey) return [];
    return Object.entries(virtualKey.map).flatMap(([letter, nums]) =>
      nums.map((n) => ({ label: `${letter} (${n})`, value: n })),
    );
  }, [virtualKey]);

  const fetchVirtualKey = async () => {
    setLoading(true);
    setError(null);
    setLoginResult(null);
    try {
      const res = await fetch('/api/auth/virtual-key', { method: 'POST' });
      if (!res.ok) throw new Error('Falha ao gerar teclado');
      const data = (await res.json()) as VirtualKeyResponse;
      setVirtualKey(data);
      setSenha('');
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVirtualKey();
  }, []);

  const handleDigit = (digit: number) => {
    setSenha((s) => s + digit.toString());
  };

  const handleLogin = async () => {
    if (!virtualKey) return;
    setLoading(true);
    setError(null);
    setLoginResult(null);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          usuario,
          senha,
          virtualKeyId: virtualKey.id,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.erro?.mensagem || 'Erro no login');
      setLoginResult('Autenticado!');
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
      // virtual key só vale uma vez: força nova geração
      fetchVirtualKey();
    }
  };

  return (
    <main style={{ maxWidth: 480, margin: '32px auto', fontFamily: 'Inter, sans-serif' }}>
      <h1>Login com Teclado Virtual</h1>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      {loginResult && <p style={{ color: 'green' }}>{loginResult}</p>}

      <label style={{ display: 'block', marginBottom: 8 }}>
        Usuário
        <input
          value={usuario}
          onChange={(e) => setUsuario(e.target.value)}
          style={{ width: '100%', padding: 8, marginTop: 4 }}
        />
      </label>

      <div style={{ margin: '12px 0' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {digits.map((d) => (
            <button
              key={`${d.label}-${d.value}`}
              onClick={() => handleDigit(d.value)}
              style={{ padding: '8px 12px', borderRadius: 6 }}
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>

      <div style={{ marginBottom: 12 }}>
        <strong>Senha digitada:</strong> {senha.replace(/./g, '•')}
      </div>

      <button onClick={handleLogin} disabled={loading || !virtualKey || senha.length === 0}>
        Entrar
      </button>

      <button onClick={fetchVirtualKey} style={{ marginLeft: 12 }} disabled={loading}>
        Recarregar teclado
      </button>

      {virtualKey && (
        <p style={{ marginTop: 8, fontSize: 12 }}>
          VirtualKey expira em {virtualKey.expiresIn}s (id: {virtualKey.id})
        </p>
      )}
    </main>
  );
}
