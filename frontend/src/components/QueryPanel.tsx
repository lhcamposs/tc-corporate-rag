import { SubmitEvent, useState, type KeyboardEvent } from 'react';
import { query, type QueryResponse, type Store } from '../api';
import SourceList from './SourceList';
import { AlertIcon, ChatIcon, DatabaseIcon, SparklesIcon } from './Icons';

type Mode = Store | 'ambos';

const modes: { value: Mode; label: string }[] = [
  { value: 'pgvector', label: 'pgvector' },
  { value: 'chroma', label: 'ChromaDB' },
  { value: 'ambos', label: 'Comparar' },
];

const storeLabel: Record<Store, string> = { pgvector: 'pgvector', chroma: 'ChromaDB' };

export default function QueryPanel() {
  const [pergunta, setPergunta] = useState('');
  const [mode, setMode] = useState<Mode>('pgvector');
  const [results, setResults] = useState<QueryResponse[]>([]);
  const [pending, setPending] = useState<Store[]>([]);
  const [error, setError] = useState<string | null>(null);
  const loading = pending.length > 0;

  async function submit() {
    if (!pergunta.trim() || loading) return;
    const stores: Store[] = mode === 'ambos' ? ['pgvector', 'chroma'] : [mode];
    setError(null);
    setResults([]);
    setPending(stores);
    try {
      // Sequencial para que uma consulta nao concorra com a outra no Ollama e distorca os tempos.
      for (const store of stores) {
        const r = await query(pergunta, store);
        setResults((prev) => [...prev, r]);
        setPending((prev) => prev.filter((s) => s !== store));
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setPending([]);
    }
  }

  function onSubmit(e: SubmitEvent) {
    e.preventDefault();
    submit();
  }

  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) submit();
  }

  const columns = mode === 'ambos' || results.length + pending.length > 1;

  return (
    <section className="stack">
      <div className="page-head">
        <h2>Pergunte à base de conhecimento</h2>
        <p>A resposta é gerada pelo LLM apenas a partir dos trechos recuperados no banco vetorial escolhido.</p>
      </div>

      <form onSubmit={onSubmit} className="card">
        <div className="field">
          <label htmlFor="pergunta">Pergunta</label>
          <textarea
            id="pergunta"
            rows={3}
            maxLength={2000}
            value={pergunta}
            onChange={(e) => setPergunta(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Ex.: Quantos dias de férias eu tenho direito?"
          />
          <span className="hint">
            {pergunta.length}/2000 · <kbd>Ctrl</kbd> + <kbd>Enter</kbd> para enviar
          </span>
        </div>

        <div className="form-actions">
          <div className="segmented" role="radiogroup" aria-label="Banco vetorial">
            <DatabaseIcon width={16} height={16} className="muted" />
            {modes.map((m) => (
              <button
                key={m.value}
                type="button"
                role="radio"
                aria-checked={mode === m.value}
                className={mode === m.value ? 'active' : ''}
                onClick={() => setMode(m.value)}
                disabled={loading}
              >
                {m.label}
              </button>
            ))}
          </div>
          <button type="submit" className="btn primary" disabled={loading || !pergunta.trim()}>
            {loading ? <span className="spinner" /> : <SparklesIcon width={16} height={16} />}
            {loading ? 'Consultando…' : 'Perguntar'}
          </button>
        </div>
      </form>

      {error && (
        <div className="alert error">
          <AlertIcon />
          {error}
        </div>
      )}

      {!loading && results.length === 0 && !error && (
        <div className="empty">
          <ChatIcon width={32} height={32} />
          <p>Faça uma pergunta para ver a resposta e as fontes utilizadas.</p>
        </div>
      )}

      <div className={columns ? 'grid-2' : 'stack'}>
        {results.map((r) => (
          <ResultCard key={r.store} result={r} />
        ))}
        {pending.map((s) => (
          <div key={s} className="card skeleton-card">
            <div className="result-head">
              <span className="store-badge">{storeLabel[s]}</span>
              <span className="muted small">aguardando resposta…</span>
            </div>
            <div className="skeleton" style={{ width: '90%' }} />
            <div className="skeleton" style={{ width: '75%' }} />
            <div className="skeleton" style={{ width: '82%' }} />
          </div>
        ))}
      </div>
    </section>
  );
}

function ResultCard({ result: r }: { result: QueryResponse }) {
  return (
    <article className="card result">
      <div className="result-head">
        <span className="store-badge">{storeLabel[r.store] ?? r.store}</span>
        <span className="muted small">{r.fontes.length} fonte(s)</span>
      </div>

      <p className="resposta">{r.resposta}</p>

      <div className="metrics">
        <Metric label="Recuperação" value={r.tempoRecuperacaoMs} />
        <Metric label="Geração" value={r.tempoGeracaoMs} />
        <Metric label="Total" value={r.tempoRespostaMs} strong />
      </div>

      <h3 className="section-title">Fontes</h3>
      <SourceList fontes={r.fontes} scoreBar />
    </article>
  );
}

function Metric({ label, value, strong = false }: { label: string; value: number; strong?: boolean }) {
  return (
    <div className={strong ? 'metric strong' : 'metric'}>
      <span>{label}</span>
      <strong>
        {value.toLocaleString('pt-BR')} <small>ms</small>
      </strong>
    </div>
  );
}
