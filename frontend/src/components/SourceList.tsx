import { useState } from 'react';
import type { RecoveredSource } from '../api';
import { FileIcon } from './Icons';

interface Props {
  fontes: RecoveredSource[];
  scoreBar?: boolean;
}

export default function SourceList({ fontes, scoreBar = false }: Props) {
  if (fontes.length === 0) {
    return <div className="empty small">Nenhum trecho encontrado.</div>;
  }

  return (
    <ol className="sources">
      {fontes.map((f, i) => (
        <SourceItem key={f.vectorId} fonte={f} rank={i + 1} scoreBar={scoreBar} />
      ))}
    </ol>
  );
}

function SourceItem({ fonte, rank, scoreBar }: { fonte: RecoveredSource; rank: number; scoreBar: boolean }) {
  const [expanded, setExpanded] = useState(false);
  const long = fonte.trecho.length > 280;

  return (
    <li className="source">
      <div className="source-head">
        <span className="rank">{rank}</span>
        <FileIcon width={15} height={15} className="muted" />
        <span className="source-file" title={fonte.arquivo}>
          {fonte.arquivo}
        </span>
        {fonte.chunkIndex != null && <span className="chip">chunk {fonte.chunkIndex}</span>}
        {fonte.score != null && (
          <span className="score" title="score">
            {scoreBar && (
              <span className="score-bar">
                <span style={{ width: `${Math.max(0, Math.min(1, fonte.score)) * 100}%` }} />
              </span>
            )}
            {fonte.score.toFixed(3)}
          </span>
        )}
      </div>
      <p className={expanded || !long ? 'trecho' : 'trecho clamped'}>{fonte.trecho}</p>
      <div className="source-foot">
        <code title="vectorId">{fonte.vectorId}</code>
        {long && (
          <button type="button" className="link" onClick={() => setExpanded((v) => !v)}>
            {expanded ? 'Ver menos' : 'Ver mais'}
          </button>
        )}
      </div>
    </li>
  );
}
