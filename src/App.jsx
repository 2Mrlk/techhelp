import React, { useEffect, useState } from 'react';
import { supabase, supabaseConfigurado } from './lib/supabase';
import Login from './components/Login';
import ListaTickets from './components/ListaTickets';
import NovoTicket from './components/NovoTicket';
import { ClipboardList, Camera, LogOut } from 'lucide-react';

export default function App() {
  const [session, setSession] = useState(undefined);
  const [tela, setTela] = useState('tickets'); // 'tickets' | 'novo'
  const [recarregar, setRecarregar] = useState(0);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session ?? null));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => subscription.unsubscribe();
  }, []);

  if (!supabaseConfigurado) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="max-w-sm bg-slate-800 border border-amber-500/40 rounded-2xl p-5 text-sm">
          <p className="font-bold text-amber-400 mb-2">Supabase não configurado</p>
          <p className="text-slate-300">
            Crie o arquivo <code className="text-cyan-400">.env</code> com{' '}
            <code className="text-cyan-400">VITE_SUPABASE_URL</code> e{' '}
            <code className="text-cyan-400">VITE_SUPABASE_ANON_KEY</code> (veja o .env.example).
          </p>
        </div>
      </div>
    );
  }

  if (session === undefined)
    return <div className="min-h-screen flex items-center justify-center text-slate-400">Carregando...</div>;

  if (!session) return <Login />;

  return (
    <div className="min-h-screen flex flex-col pb-24">
      <header className="sticky top-0 z-10 bg-slate-900/95 backdrop-blur border-b border-cyan-600/60 px-5 py-3 flex items-center justify-between">
        <div>
          <h1 className="font-black tracking-tight text-cyan-400">TechHelp Lab</h1>
          <p className="text-[11px] font-mono text-slate-400 truncate max-w-[220px]">{session.user.email}</p>
        </div>
        <button
          onClick={() => supabase.auth.signOut()}
          className="flex items-center gap-1 px-3 py-2 rounded-lg bg-slate-800 text-xs font-semibold hover:bg-red-600 transition"
        >
          <LogOut size={14} /> Sair
        </button>
      </header>

      <main className="flex-1 w-full max-w-md mx-auto p-4">
        {tela === 'tickets' ? (
          <ListaTickets session={session} recarregar={recarregar} />
        ) : (
          <NovoTicket
            session={session}
            onSalvo={() => { setRecarregar((n) => n + 1); setTela('tickets'); }}
          />
        )}
      </main>

      {/* Navegação inferior: Thumb Zone */}
      <nav className="fixed bottom-0 inset-x-0 bg-slate-900 border-t border-slate-700 pb-[env(safe-area-inset-bottom)]">
        <div className="max-w-md mx-auto grid grid-cols-2">
          <TabBtn ativo={tela === 'tickets'} onClick={() => setTela('tickets')} icon={<ClipboardList size={22} />} label="Chamados" />
          <TabBtn ativo={tela === 'novo'} onClick={() => setTela('novo')} icon={<Camera size={22} />} label="Fotografar Erro" />
        </div>
      </nav>
    </div>
  );
}

function TabBtn({ ativo, onClick, icon, label }) {
  return (
    <button onClick={onClick}
      className={`flex flex-col items-center gap-1 py-3 text-xs font-bold transition ${ativo ? 'text-cyan-400' : 'text-slate-400'}`}>
      {icon}{label}
    </button>
  );
}
