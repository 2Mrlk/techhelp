import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Trash2, Pencil, X, RefreshCw, Monitor } from 'lucide-react';

const STATUS = ['Aberto', 'Em andamento', 'Resolvido'];
const COR = {
  'Aberto': 'bg-red-500/15 text-red-300 border-red-500/40',
  'Em andamento': 'bg-amber-500/15 text-amber-300 border-amber-500/40',
  'Resolvido': 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
};

export default function ListaTickets({ session, recarregar }) {
  const [tickets, setTickets] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [filtro, setFiltro] = useState('Todos');
  const [editando, setEditando] = useState(null);
  const [foto, setFoto] = useState(null);

  const carregar = useCallback(async () => {
    setCarregando(true);
    setErro('');
    const { data, error } = await supabase
      .from('tickets_ti').select('*').order('criado_em', { ascending: false });
    if (error) setErro(error.message); else setTickets(data || []);
    setCarregando(false);
  }, []);

  useEffect(() => { carregar(); }, [carregar, recarregar]);

  const visiveis = useMemo(
    () => (filtro === 'Todos' ? tickets : tickets.filter((t) => t.status === filtro)),
    [tickets, filtro]
  );

  async function excluir(id) {
    if (!window.confirm('Excluir este chamado?')) return;
    const { error } = await supabase.from('tickets_ti').delete().eq('id', id);
    if (error) setErro(error.message); else carregar();
  }

  async function salvarEdicao(e) {
    e.preventDefault();
    if (!editando.erro_resumo.trim()) return;
    const { error } = await supabase.from('tickets_ti')
      .update({ status: editando.status, erro_resumo: editando.erro_resumo.trim() })
      .eq('id', editando.id);
    if (error) setErro(error.message); else { setEditando(null); carregar(); }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-black">Chamados de TI</h2>
        <button onClick={carregar} aria-label="Atualizar" className="p-2 rounded-lg bg-slate-800">
          <RefreshCw size={16} className={carregando ? 'animate-spin' : ''} />
        </button>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {['Todos', ...STATUS].map((s) => (
          <button key={s} onClick={() => setFiltro(s)}
            className={`px-3 py-2 rounded-full text-xs font-bold whitespace-nowrap border transition ${
              filtro === s ? 'bg-cyan-600 border-cyan-600' : 'bg-slate-800 border-slate-700 text-slate-300'}`}>
            {s}
          </button>
        ))}
      </div>

      {erro && <p className="text-xs text-red-300 bg-red-500/10 border border-red-500/40 rounded-xl p-3">{erro}</p>}

      {!carregando && visiveis.length === 0 && (
        <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 text-center text-sm text-slate-400">
          Nenhum chamado por aqui. Toque em <b className="text-cyan-400">Fotografar Erro</b> para abrir o primeiro.
        </div>
      )}

      {visiveis.map((t) => (
        <article key={t.id} className="bg-slate-800 border border-slate-700 rounded-2xl overflow-hidden">
          {t.foto_tela && (
            <button onClick={() => setFoto(t.foto_tela)} className="block w-full">
              <img src={t.foto_tela} alt="Tela com erro" className="w-full h-40 object-cover" />
            </button>
          )}
          <div className="p-4 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1 text-[11px] font-mono font-bold px-2 py-1 rounded bg-slate-900 text-cyan-300">
                <Monitor size={12} /> {t.laboratorio} · {t.maquina_id}
              </span>
              <span className={`text-[11px] font-bold px-2 py-1 rounded-full border ${COR[t.status]}`}>{t.status}</span>
            </div>
            <p className="text-sm font-semibold">{t.erro_resumo}</p>
            <div className="flex items-center justify-between">
              <p className="text-[11px] text-slate-400 truncate">
                {t.autor_email} · {new Date(t.criado_em).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}
              </p>
              <div className="flex gap-1">
                <button onClick={() => setEditando({ ...t })} aria-label="Editar" className="p-2 rounded-lg bg-slate-700"><Pencil size={14} /></button>
                {t.user_id === session.user.id && (
                  <button onClick={() => excluir(t.id)} aria-label="Excluir" className="p-2 rounded-lg bg-red-600/80"><Trash2 size={14} /></button>
                )}
              </div>
            </div>
          </div>
        </article>
      ))}

      {editando && (
        <div className="fixed inset-0 z-20 bg-black/60 flex items-end" onClick={() => setEditando(null)}>
          <form onSubmit={salvarEdicao} onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md mx-auto bg-slate-800 rounded-t-3xl p-5 space-y-3 pb-8">
            <div className="flex justify-between items-center">
              <h3 className="font-black">{editando.laboratorio} · {editando.maquina_id}</h3>
              <button type="button" onClick={() => setEditando(null)}><X size={20} /></button>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {STATUS.map((s) => (
                <button key={s} type="button" onClick={() => setEditando({ ...editando, status: s })}
                  className={`py-3 rounded-xl text-xs font-bold border ${
                    editando.status === s ? 'bg-cyan-600 border-cyan-600' : 'bg-slate-900 border-slate-700 text-slate-300'}`}>
                  {s}
                </button>
              ))}
            </div>
            <textarea rows={3} value={editando.erro_resumo}
              onChange={(e) => setEditando({ ...editando, erro_resumo: e.target.value })}
              className="w-full px-4 py-3.5 rounded-xl bg-slate-900 border border-slate-700 text-sm" />
            <button className="w-full py-4 rounded-xl bg-cyan-600 font-bold text-sm">Salvar alterações</button>
          </form>
        </div>
      )}

      {foto && (
        <div className="fixed inset-0 z-20 bg-black/90 flex items-center justify-center p-4" onClick={() => setFoto(null)}>
          <img src={foto} alt="Tela ampliada" className="max-h-full max-w-full rounded-xl" />
        </div>
      )}
    </div>
  );
}
