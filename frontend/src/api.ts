export type Store = 'pgvector' | 'chroma';

export interface RecoveredSource {
  vectorId: string;
  arquivo: string;
  chunkIndex: number | null;
  trecho: string;
  score: number | null;
}

export interface QueryResponse {
  resposta: string;
  store: Store;
  fontes: RecoveredSource[];
  tempoRecuperacaoMs: number;
  tempoGeracaoMs: number;
  tempoRespostaMs: number;
}

export interface IngestionResponse {
  arquivo: string;
  totalChunks: number;
  status: string;
}

export interface RelationalIngestionResponse {
  tabela: string;
  totalRegistros: number;
  status: string;
}

export interface ReindexResponse {
  trechosReindexados: number;
  tempoMs: number;
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  if (!res.ok) {
    // Backend devolve ErrorResponse { status, error, message, path }
    const body = await res.json().catch(() => null);
    throw new Error(body?.message ?? `Erro HTTP ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export function query(pergunta: string, store: Store) {
  return request<QueryResponse>(`/api/query?store=${store}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ pergunta }),
  });
}

export function lexicalSearch(termo: string) {
  return request<RecoveredSource[]>(`/api/query/lexical?termo=${encodeURIComponent(termo)}`);
}

export function uploadPdf(arquivo: File) {
  const form = new FormData();
  form.append('arquivo', arquivo);
  return request<IngestionResponse>('/api/documents/upload', { method: 'POST', body: form });
}

export function ingestRelational() {
  return request<RelationalIngestionResponse>('/api/relational/ingest', { method: 'POST' });
}

export function reindex() {
  return request<ReindexResponse>('/api/documents/reindex', { method: 'POST' });
}
