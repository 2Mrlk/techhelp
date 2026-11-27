import React, { useState } from 'react';
import { supabase } from '../lib/supabase';
import { Monitor } from 'lucide-react';

export default function Login() {
  const [modo, setModo] = useState('login'); // 'login' | 'cadastro'
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [carregando, setCarregando] = useState(false);
  const [msg, setMsg] = useState(null); // {tipo:'erro'|'ok', texto}

  async function enviar(e) {
    e.preventDefault();
    setCarregando(true);
    setMsg(null);

    if (modo === 'login') {
      const { error } = await supabase.auth.signInWithPassword({ email, password: senha });
      if (error) setMsg({ tipo: 'erro', texto: traduzir(error.message) });
    } else {
      const { data, error } = await supabase.auth.signUp({ email, password: senha });
      if (error) setMsg({ tipo: 'erro', texto: traduzir(error.message) });
      else if (!data.session)
        setMsg({ tipo: 'ok', texto: 'Conta criada! Confirme o e-mail enviado e depois faça login.' });
      // se data.session existir, o onAuthStateChange já entra no app
    }
    setCarregando(false);
  }

  return (
    <div className="min-h-screen flex flex-col justify-center p-6">
      <div className="max-w-sm w-full mx-auto bg-slate-800 border border-slate-700 rounded-3xl p-6 shadow-xl">
        <div className="w-14 h-14 rounded-2xl bg-cyan-600 flex items-center justify-center mb-4">
          <Monitor size={28} />
        </div>
        <h1 className="text-2xl font-black">TechHelp Lab</h1>
        <p className="text-sm text-slate-400 mb-6">
          Registre erros dos computadores dos laboratórios com foto da tela.
        </p>

        <div className="grid grid-cols-2 bg-slate-900 rounded-xl p-1 mb-5">
          {[['login', 'Entrar'], ['cadastro', 'Criar conta']].map(([m, t]) => (
            <button
              key={m}
              type="button"
              onClick={() => { setModo(m); setMsg(null); }}
              className={`py-2 rounded-lg text-sm font-bold transition ${
                modo === m ? 'bg-cyan-600 text-white' : 'text-slate-400'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {msg && (
          <div className={`mb-4 p-3 rounded-xl text-xs font-medium border ${
            msg.tipo === 'erro'
              ? 'bg-red-500/10 border-red-500/40 text-red-300'
              : 'bg-cyan-500/10 border-cyan-500/40 text-cyan-300'
          }`}>
            {msg.texto}
          </div>
        )}

        <form onSubmit={enviar} className="space-y-3">
          <input
            type="email" required autoComplete="email" placeholder="seu@email.com"
            value={email} onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-3.5 rounded-xl bg-slate-900 border border-slate-700 text-sm focus:outline-none focus:border-cyan-500"
          />
          <input
            type="password" required minLength={6} placeholder="Senha (mín. 6 caracteres)"
            autoComplete={modo === 'login' ? 'current-password' : 'new-password'}
            value={senha} onChange={(e) => setSenha(e.target.value)}
            className="w-full px-4 py-3.5 rounded-xl bg-slate-900 border border-slate-700 text-sm focus:outline-none focus:border-cyan-500"
          />
          <button
            type="submit" disabled={carregando}
            className="w-full py-4 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-60 font-bold text-sm transition"
          >
            {carregando ? 'Aguarde...' : modo === 'login' ? 'Entrar' : 'Criar conta'}
          </button>
        </form>
      </div>
    </div>
  );
}

function traduzir(m = '') {
  if (m.includes('Invalid login credentials')) return 'E-mail ou senha incorretos.';
  if (m.includes('already registered')) return 'Este e-mail já está cadastrado. Use "Entrar".';
  if (m.includes('Email not confirmed')) return 'Confirme seu e-mail antes de entrar.';
  if (m.includes('at least 6')) return 'A senha precisa ter no mínimo 6 caracteres.';
  if (m.includes('rate limit')) return 'Muitas tentativas. Aguarde um pouco e tente de novo.';
  return m;
}
