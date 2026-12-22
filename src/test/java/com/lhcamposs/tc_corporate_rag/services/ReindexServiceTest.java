package com.lhcamposs.tc_corporate_rag.services;

import com.lhcamposs.tc_corporate_rag.vectorstore.VectorStoreRegistry;
import com.lhcamposs.tc_corporate_rag.vectorstore.VectorStoreType;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.ai.document.Document;
import org.springframework.ai.vectorstore.VectorStore;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;

import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ReindexServiceTest {

    @Mock
    private JdbcTemplate jdbcTemplate;

    @Mock
    private VectorStoreRegistry vectorStoreRegistry;

    @Mock
    private VectorStore pgvector;

    @Mock
    private VectorStore chroma;

    private ReindexService reindexService;

    @BeforeEach
    void setUp() {
        reindexService = new ReindexService(jdbcTemplate, vectorStoreRegistry);
    }

    @Test
    @SuppressWarnings("unchecked")
    void reindexar_DeveRegravarOsMesmosTrechosEmTodosOsBancos() {
        List<Document> trechos = List.of(
                Document.builder().id("id-1").text("texto 1").build(),
                Document.builder().id("id-2").text("texto 2").build());
        when(jdbcTemplate.query(eq(ReindexService.TODOS_TRECHOS_SQL), any(RowMapper.class))).thenReturn(trechos);
        when(vectorStoreRegistry.all()).thenReturn(Map.of(
                VectorStoreType.PGVECTOR, pgvector,
                VectorStoreType.CHROMA, chroma));

        int total = reindexService.reindexar();

        assertEquals(2, total);
        for (VectorStore store : List.of(pgvector, chroma)) {
            verify(store).delete(List.of("id-1", "id-2"));
            verify(store).add(trechos);
        }
    }
}
