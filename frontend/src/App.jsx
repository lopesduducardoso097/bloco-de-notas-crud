import { useEffect, useMemo, useState } from 'react';
import { Check, Moon, NotebookPen, Plus, Search, Sun, Trash2, X } from 'lucide-react';

const API = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/$/, '');
const EMPTY_NOTE = { title: '', content: '' };

function App() {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [form, setForm] = useState(EMPTY_NOTE);
  const [editing, setEditing] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [theme, setTheme] = useState(() => localStorage.getItem('bloco-theme') || 'dark');

  async function loadNotes() {
    setLoading(true);
    try {
      const response = await fetch(`${API}/api/notes`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Não foi possível carregar as notas.');
      setNotes(data);
      setError('');
    } catch (err) {
      setError(err.message || 'Não consegui conectar ao servidor.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadNotes(); }, []);
  useEffect(() => { localStorage.setItem('bloco-theme', theme); }, [theme]);

  const filteredNotes = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase('pt-BR');
    if (!normalized) return notes;
    return notes.filter(note => `${note.title} ${note.content}`.toLocaleLowerCase('pt-BR').includes(normalized));
  }, [notes, query]);

  function openNewNote() {
    setEditing(null);
    setForm(EMPTY_NOTE);
    setError('');
    setModalOpen(true);
  }

  function openEditNote(note) {
    setEditing(note);
    setForm({ title: note.title, content: note.content || '' });
    setError('');
    setModalOpen(true);
  }

  function showToast(message) {
    setToast(message);
    window.setTimeout(() => setToast(''), 2600);
  }

  async function saveNote(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      const response = await fetch(`${API}/api/notes${editing ? `/${editing.id}` : ''}`, {
        method: editing ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: form.title.trim(), content: form.content.trim() })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Não foi possível salvar a nota.');
      setModalOpen(false);
      await loadNotes();
      showToast(editing ? 'Nota atualizada.' : 'Nota criada.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function deleteNote(note) {
    if (!window.confirm(`Excluir a nota “${note.title}”?`)) return;
    try {
      const response = await fetch(`${API}/api/notes/${note.id}`, { method: 'DELETE' });
      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.error || 'Não foi possível excluir a nota.');
      }
      await loadNotes();
      showToast('Nota excluída.');
    } catch (err) {
      setError(err.message);
    }
  }

  function formatDate(value) {
    if (!value) return 'Agora';
    return new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(value));
  }

  return <div className="app-shell" data-theme={theme}>
    <header className="topbar">
      <a className="brand" href="#inicio"><span className="brand-mark"><NotebookPen size={19} /></span><span>Bloco de notas<small>SEU CADERNO DIGITAL</small></span></a>
      <div className="topbar-right"><button className="theme-button" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label={theme === 'dark' ? 'Ativar tema branco' : 'Ativar tema preto'}>{theme === 'dark' ? <><Sun size={16} /> Tema branco</> : <><Moon size={16} /> Tema preto</>}</button><button className="new-button" onClick={openNewNote}><Plus size={17} /> Nova nota</button></div>
    </header>

    <main id="inicio">
      <section className="welcome"><h1>Bloco de Notas Online</h1><span className="saved-count">{notes.length} {notes.length === 1 ? 'nota salva' : 'notas salvas'}</span></section>

      <section className="notes-section">
        <div className="section-head"><div><span className="eyebrow">CADERNO PÚBLICO</span><h2>Notas compartilhadas <span>{String(notes.length).padStart(2, '0')}</span></h2></div><div className="order-label"><span className="pulse" /> SALVAS NO BANCO</div></div>
        <label className="search-field"><Search size={18} /><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Buscar por título ou conteúdo..." /><kbd>/</kbd></label>

        {error && <div className="error-box" role="alert">{error}<button onClick={() => setError('')} aria-label="Fechar erro"><X size={16} /></button></div>}
        {loading ? <div className="loading"><span />Carregando suas notas...</div> : filteredNotes.length ? <div className="notes-grid">{filteredNotes.map((note, index) => <article className={`note-card note-tone-${index % 3}`} key={note.id}>
          <div className="note-top"><span className="note-number">NOTA · {String(index + 1).padStart(2, '0')}</span><span className="note-date">{formatDate(note.updated_at || note.created_at)}</span></div>
          <h3>{note.title}</h3><p className="note-content">{note.content || 'Sem conteúdo. Edite para acrescentar detalhes.'}</p>
          <div className="note-actions"><button onClick={() => openEditNote(note)}><NotebookPen size={15} /> Editar</button><button className="delete-action" onClick={() => deleteNote(note)}><Trash2 size={15} /> Excluir</button></div>
        </article>)}</div> : <div className="empty-state"><div className="empty-icon"><NotebookPen size={22} /></div><h3>{query ? 'Nenhuma nota encontrada' : 'Seu caderno está em branco'}</h3><p>{query ? 'Tente buscar por outro termo.' : 'Crie sua primeira nota e deixe a ideia guardada por aqui.'}</p>{!query && <button onClick={openNewNote}><Plus size={16} /> Criar primeira nota</button>}</div>}
        <div className="list-footer"><span>{filteredNotes.length} {filteredNotes.length === 1 ? 'NOTA' : 'NOTAS'} EXIBIDAS</span><span>BLOCO <i>✳</i> ONLINE</span></div>
      </section>
    </main>

    <footer className="footer"><span>BLOCO © 2026</span><span>UM LUGAR PARA PENSAR EM PAZ</span></footer>

    {modalOpen && <div className="modal-backdrop" onMouseDown={event => event.target === event.currentTarget && setModalOpen(false)}><section className="note-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <header className="modal-header"><div><span className="eyebrow">{editing ? 'ATUALIZAR REGISTRO' : 'NOVO REGISTRO'}</span><h2 id="modal-title">{editing ? 'Editar nota' : 'Escrever uma nota'}</h2><p>O título é obrigatório. O conteúdo é opcional.</p></div><button className="close-button" onClick={() => setModalOpen(false)} aria-label="Fechar"><X size={19} /></button></header>
      <form onSubmit={saveNote}><label className="form-field">Título<input required maxLength={120} autoFocus value={form.title} onChange={event => setForm({ ...form, title: event.target.value })} placeholder="Ex.: Ideia para o projeto" /></label><label className="form-field">Conteúdo <span>OPCIONAL</span><textarea maxLength={8000} rows={8} value={form.content} onChange={event => setForm({ ...form, content: event.target.value })} placeholder="Escreva o que você quer guardar..." /></label>
        {error && <div className="form-error" role="alert">{error}</div>}<div className="modal-actions"><button type="button" className="cancel-button" onClick={() => setModalOpen(false)}>Cancelar</button><button className="save-button" disabled={saving}>{saving ? 'Salvando...' : <><Check size={16} />{editing ? 'Salvar alterações' : 'Salvar nota'}</>}</button></div>
      </form>
    </section></div>}
    {toast && <div className="toast"><Check size={16} />{toast}</div>}
  </div>;
}

export default App;
