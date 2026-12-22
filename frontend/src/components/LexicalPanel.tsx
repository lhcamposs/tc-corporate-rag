import { SubmitEvent, useState} from 'react';
import { lexicalSearch, type RecoveredSource } from '../api';
import SourceList from './SourceList';
import { AlertIcon, SearchIcon } from './Icons';

export default function LexicalPanel() {
  const [termo, setTermo] = useState('');
  const [fontes, setFontes] = useState<RecoveredSource[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: SubmitEvent) {
    e.preventDefault();
    if (!termo.trim()) return;
    setLoading(true);
    setError(null);
    try {
      setFontes(await lexicalSearch(termo));
    } catch (err) {
      setError((err as Error).message);
      setFontes(null);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="stack">
      <div className="page-head">
        <h2>Busca lexical</h2>
        <p>
          Full-text search do PostgreSQL: ignora acentos, aplica stemming em português e devolve até 10 trechos. O
          score é <code>ts_rank</code> e não é comparável ao da busca vetorial.
        </p>
      </div>

      <form onSubmit={onSubmit} className="card">
        <div className="search-box">
          <SearchIcon className="muted" />
          <input
            id="termo"
            aria-label="Termos de busca"
            value={termo}
            onChange={(e) => setTermo(e.target.value)}
            placeholder="Ex.: férias, matrícula, estágio…"
          />
          <button type="submit" className="btn primary" disabled={loading || !termo.trim()}>
            {loading && <span className="spinner" />}
            {loading ? 'Buscando…' : 'Buscar'}
          </button>
        </div>
      </form>

      {error && (
        <div className="alert error">
          <AlertIcon />
          {error}
        </div>
      )}

      {fontes ? (
        <article className="card">
          <div className="result-head">
            <h3 className="section-title">Resultados</h3>
            <span className="chip">{fontes.length} trecho(s)</span>
          </div>
          <SourceList fontes={fontes} />
        </article>
      ) : (
        !error && (
          <div className="empty">
            <SearchIcon width={32} height={32} />
            <p>Digite palavras-chave ou uma pergunta para buscar nos trechos indexados.</p>
          </div>
        )
      )}
    </section>
  );
}
