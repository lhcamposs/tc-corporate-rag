import { SubmitEvent, useRef, useState, type DragEvent } from 'react';
import { ingestRelational, reindex, uploadPdf } from '../api';
import { AlertIcon, CheckIcon, DatabaseIcon, FileIcon, RefreshIcon, UploadIcon } from './Icons';

interface LogEntry {
  ok: boolean;
  msg: string;
  at: Date;
}

export default function IngestionPanel() {
  const [arquivo, setArquivo] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [log, setLog] = useState<LogEntry[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  async function run(label: string, action: () => Promise<string>) {
    setBusy(label);
    try {
      const msg = await action();
      setLog((prev) => [{ ok: true, msg, at: new Date() }, ...prev]);
    } catch (err) {
      setLog((prev) => [{ ok: false, msg: `${label}: ${(err as Error).message}`, at: new Date() }, ...prev]);
    } finally {
      setBusy(null);
    }
  }

  function onUpload(e: SubmitEvent) {
    e.preventDefault();
    if (!arquivo) return;
    run('Upload', async () => {
      const r = await uploadPdf(arquivo);
      setArquivo(null);
      if (inputRef.current) inputRef.current.value = '';
      return `${r.arquivo}: ${r.totalChunks} chunks indexados (${r.status})`;
    });
  }

  function onDrop(e: DragEvent) {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file?.type === 'application/pdf') setArquivo(file);
  }

  return (
    <section className="stack">
      <div className="page-head">
        <h2>Ingestão de conhecimento</h2>
        <p>Os trechos são indexados nos dois bancos vetoriais (pgvector e ChromaDB) e na busca lexical, com os mesmos IDs.</p>
      </div>

      <form onSubmit={onUpload} className="card">
        <h3 className="card-title">
          <FileIcon /> Documento PDF
        </h3>
        <label
          className={dragging ? 'dropzone dragging' : 'dropzone'}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
        >
          <input
            ref={inputRef}
            type="file"
            accept="application/pdf"
            onChange={(e) => setArquivo(e.target.files?.[0] ?? null)}
          />
          <UploadIcon width={28} height={28} />
          {arquivo ? (
            <span>
              <strong>{arquivo.name}</strong> · {(arquivo.size / 1024 / 1024).toFixed(2)} MB
            </span>
          ) : (
            <span>
              Arraste um PDF aqui ou <u>clique para selecionar</u> (até 50 MB)
            </span>
          )}
        </label>
        <div className="form-actions end">
          <span className="hint">Reenviar o mesmo arquivo atualiza os dados em vez de duplicar.</span>
          <button type="submit" className="btn primary" disabled={!arquivo || busy !== null}>
            {busy === 'Upload' ? <span className="spinner" /> : <UploadIcon width={16} height={16} />}
            {busy === 'Upload' ? 'Enviando…' : 'Enviar PDF'}
          </button>
        </div>
      </form>

      <div className="grid-2">
        <div className="card action-card">
          <h3 className="card-title">
            <DatabaseIcon /> Base relacional
          </h3>
          <p className="muted small">Indexa os registros da tabela <code>artigo_conhecimento</code>.</p>
          <button
            className="btn"
            disabled={busy !== null}
            onClick={() =>
              run('Ingestão relacional', async () => {
                const r = await ingestRelational();
                return `${r.tabela}: ${r.totalRegistros} registros indexados (${r.status})`;
              })
            }
          >
            {busy === 'Ingestão relacional' && <span className="spinner" />}
            {busy === 'Ingestão relacional' ? 'Processando…' : 'Ingerir base relacional'}
          </button>
        </div>

        <div className="card action-card">
          <h3 className="card-title">
            <RefreshIcon /> Reindexação
          </h3>
          <p className="muted small">Regera os vetores de todos os trechos após mudar o modelo de embeddings.</p>
          <button
            className="btn"
            disabled={busy !== null}
            onClick={() =>
              run('Reindexação', async () => {
                const r = await reindex();
                return `${r.trechosReindexados} trechos reindexados em ${r.tempoMs.toLocaleString('pt-BR')} ms`;
              })
            }
          >
            {busy === 'Reindexação' && <span className="spinner" />}
            {busy === 'Reindexação' ? 'Reindexando…' : 'Reindexar'}
          </button>
        </div>
      </div>

      {log.length > 0 && (
        <div className="card">
          <h3 className="section-title">Histórico</h3>
          <ul className="log">
            {log.map((l, i) => (
              <li key={i} className={l.ok ? 'ok' : 'error'}>
                {l.ok ? <CheckIcon width={16} height={16} /> : <AlertIcon width={16} height={16} />}
                <span>{l.msg}</span>
                <time>{l.at.toLocaleTimeString('pt-BR')}</time>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
