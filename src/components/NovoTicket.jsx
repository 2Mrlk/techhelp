import React, { useEffect, useState } from 'react';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { supabase } from '../lib/supabase';
import { Camera as CamIcon, Check } from 'lucide-react';

export const LABORATORIOS = ['Lab 1', 'Lab 2', 'Lab 3', 'Lab 4', 'Lab Redes', 'Lab Robótica'];

export default function NovoTicket({ session, onSalvo }) {
  const [laboratorio, setLaboratorio] = useState('');
  const [maquina, setMaquina] = useState('');
  const [erro_resumo, setResumo] = useState('');
  const [foto, setFoto] = useState('');
  const [labsUsados, setLabsUsados] = useState([]);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState('');

  useEffect(() => {
    supabase.from('tickets_ti').select('laboratorio').limit(200).then(({ data }) => {
      if (data) setLabsUsados([...new Set(data.map((d) => d.laboratorio))]);
    });
  }, []);

  async function fotografar() {
    setErro('');
    try {
      const img = await Camera.getPhoto({
        quality: 70,
        width: 1000, // legível o bastante para ler a mensagem de erro
        allowEditing: false,
        resultType: CameraResultType.DataUrl,
        source: CameraSource.Prompt,
        promptLabelHeader: 'Foto da tela com erro',
        promptLabelPhoto: 'Escolher da galeria',
        promptLabelPicture: 'Tirar foto',
      });
      setFoto(img.dataUrl);
    } catch (e) {
      if (!String(e?.message || e).toLowerCase().includes('cancel'))
        setErro('Não foi possível acessar a câmera. Verifique as permissões.');
    }
  }

  async function salvar(e) {
    e.preventDefault();
    setErro('');
    if (!laboratorio.trim() || !maquina.trim() || !erro_resumo.trim())
      return setErro('Preencha laboratório, máquina e resumo do erro.');

    setSalvando(true);
    const { error } = await supabase.from('tickets_ti').insert({
      user_id: session.user.id,
      autor_email: session.user.email,
      laboratorio: laboratorio.trim(),
      maquina_id: maquina.trim(),
      erro_resumo: erro_resumo.trim(),
      foto_tela: foto || null,
    });
    setSalvando(false);
    if (error) return setErro('Erro ao salvar: ' + error.message);
    onSalvo();
  }

  const campo = 'w-full px-4 py-3.5 rounded-xl bg-slate-900 border border-slate-700 text-sm focus:outline-none focus:border-cyan-500';
  const labs = [...new Set([...LABORATORIOS, ...labsUsados])];

  return (
    <form onSubmit={salvar} className="bg-slate-800 border border-slate-700 rounded-3xl p-5 space-y-4">
      <h2 className="text-lg font-black">Fotografar Erro</h2>

      <button type="button" onClick={fotografar}
        className="w-full h-48 rounded-2xl border-2 border-dashed border-slate-600 hover:border-cyan-500 overflow-hidden flex flex-col items-center justify-center gap-2 text-slate-400 transition">
        {foto ? (
          <img src={foto} alt="Tela com erro" className="w-full h-full object-cover" />
        ) : (
          <>
            <CamIcon size={32} />
            <span className="text-sm font-semibold">Toque para fotografar a tela</span>
          </>
        )}
      </button>
      {foto && <p className="text-xs text-cyan-400 flex items-center gap-1"><Check size={14} /> Foto anexada (toque para trocar)</p>}

      <div>
        <label className="text-xs text-slate-400 font-semibold">Laboratório</label>
        <input list="lista-labs" className={campo} placeholder="Ex.: Lab 2"
          value={laboratorio} onChange={(e) => setLaboratorio(e.target.value)} />
        <datalist id="lista-labs">{labs.map((l) => <option key={l} value={l} />)}</datalist>
      </div>

      <div>
        <label className="text-xs text-slate-400 font-semibold">Máquina (patrimônio / ID)</label>
        <input className={campo} placeholder="Ex.: PC-07"
          value={maquina} onChange={(e) => setMaquina(e.target.value)} />
      </div>

      <div>
        <label className="text-xs text-slate-400 font-semibold">Resumo do erro</label>
        <textarea rows={3} className={campo} placeholder="Ex.: Tela azul — IRQL_NOT_LESS_OR_EQUAL"
          value={erro_resumo} onChange={(e) => setResumo(e.target.value)} />
      </div>

      {erro && <p className="text-xs text-red-300 bg-red-500/10 border border-red-500/40 rounded-xl p-3">{erro}</p>}

      <button type="submit" disabled={salvando}
        className="w-full py-4 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-60 font-bold text-sm transition">
        {salvando ? 'Enviando...' : 'Abrir chamado'}
      </button>
    </form>
  );
}
