package com.lhcamposs.tc_corporate_rag.services;

import com.lhcamposs.tc_corporate_rag.vectorstore.VectorStoreRegistry;
import org.springframework.ai.document.Document;
import org.springframework.ai.vectorstore.VectorStore;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

/**
 * Regera os vetores de todos os trechos já ingeridos.
 *
 * Lê os trechos em texto puro da tabela document_chunk, recalcula os embeddings
 * com a configuração atual do modelo (por exemplo, após mudar rag.embedding.prefixos)
 * e regrava os vetores em todos os bancos vetoriais registrados, com os mesmos IDs.
 * Não é preciso reenviar os PDFs nem reprocessar a base relacional.
 */
@Service
public class ReindexService {

    static final String TODOS_TRECHOS_SQL = """
            SELECT vector_id::text AS vector_id, source_file, chunk_index, content
            FROM document_chunk
            ORDER BY source_file, chunk_index
            """;

    private final JdbcTemplate jdbcTemplate;
    private final VectorStoreRegistry vectorStoreRegistry;

    public ReindexService(JdbcTemplate jdbcTemplate, VectorStoreRegistry vectorStoreRegistry) {
        this.jdbcTemplate = jdbcTemplate;
        this.vectorStoreRegistry = vectorStoreRegistry;
    }

    /**
     * @return quantidade de trechos reindexados
     */
    public int reindexar() {
        List<Document> todos = jdbcTemplate.query(TODOS_TRECHOS_SQL, (rs, rowNum) -> {
            String fonte = rs.getString("source_file");
            return Document.builder()
                    .id(rs.getString("vector_id"))
                    .text(rs.getString("content"))
                    .metadata(Map.of(
                            "source", "artigo_conhecimento".equals(fonte) ? "relational" : "pdf",
                            "source_file", fonte,
                            "chunk_index", rs.getInt("chunk_index")))
                    .build();
        });
        List<String> ids = todos.stream().map(Document::getId).toList();
        for (VectorStore store : vectorStoreRegistry.all().values()) {
            store.delete(ids);
            store.add(todos);
        }
        return todos.size();
    }
}
