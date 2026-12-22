import { useState } from 'react';
import ThemeToggle from './components/ThemeToggle';
import { ChatIcon, SearchIcon, SparklesIcon, UploadIcon } from './components/Icons';
import QueryPanel from './components/QueryPanel';
import LexicalPanel from './components/LexicalPanel';
import IngestionPanel from './components/IngestionPanel';

const tabs = [
  { id: 'query', label: 'Perguntar', Icon: ChatIcon },
  { id: 'lexical', label: 'Busca lexical', Icon: SearchIcon },
  { id: 'ingestion', label: 'Ingestão', Icon: UploadIcon },
] as const;

type TabId = (typeof tabs)[number]['id'];

export default function App() {
  const [tab, setTab] = useState<TabId>('query');

  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand">
            <div className="brand-logo">
              <SparklesIcon width={20} height={20} />
            </div>
            <div>
              <h1>RAG Corporativo</h1>
              <p>Busca semântica · pgvector x ChromaDB · Ollama local</p>
            </div>
          </div>
          <ThemeToggle />
        </div>
        <nav className="tabs" role="tablist">
          {tabs.map(({ id, label, Icon }) => (
            <button
              key={id}
              role="tab"
              aria-selected={tab === id}
              className={tab === id ? 'tab active' : 'tab'}
              onClick={() => setTab(id)}
            >
              <Icon width={16} height={16} />
              {label}
            </button>
          ))}
        </nav>
      </header>

      <main className="container">
        {tab === 'query' && <QueryPanel />}
        {tab === 'lexical' && <LexicalPanel />}
        {tab === 'ingestion' && <IngestionPanel />}
      </main>

      <footer className="footer">Protótipo de TCC — IF Goiano, Campus Urutaí</footer>
    </>
  );
}
