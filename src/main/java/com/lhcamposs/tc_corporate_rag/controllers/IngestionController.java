package com.lhcamposs.tc_corporate_rag.controllers;

import com.lhcamposs.tc_corporate_rag.dto.IngestionResponse;
import com.lhcamposs.tc_corporate_rag.services.IngestionService;
import com.lhcamposs.tc_corporate_rag.services.ReindexService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.core.io.InputStreamResource;
import org.springframework.core.io.Resource;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Map;

@RestController
@RequestMapping("/api/documents")
@Tag(name = "Ingestão de Documentos",
        description = "Upload e processamento de PDFs (extração, chunking, embeddings e indexação nos bancos vetoriais) e reindexação dos trechos")
public class IngestionController {

    private final IngestionService ingestionService;
    private final ReindexService reindexService;

    public IngestionController(IngestionService ingestionService, ReindexService reindexService) {
        this.ingestionService = ingestionService;
        this.reindexService = reindexService;
    }

    @Operation(
            summary = "Envia um PDF para ingestão",
            description = "Extrai o texto do PDF, divide em chunks, gera embeddings e indexa no pgvector."
    )
    @PostMapping(value = "/upload", consumes = "multipart/form-data")
    public ResponseEntity<IngestionResponse> upload(@RequestParam("arquivo") MultipartFile arquivo) throws IOException {
        Resource resource = new InputStreamResource(arquivo.getInputStream());
        int totalChunks = ingestionService.ingestPdf(resource, arquivo.getOriginalFilename());

        return ResponseEntity.ok(new IngestionResponse(
                arquivo.getOriginalFilename(),
                totalChunks,
                "PROCESSED"
        ));
    }

    @Operation(
            summary = "Regera os vetores de todos os trechos",
            description = "Recalcula os embeddings de todos os trechos da tabela document_chunk e grava no pgvector e no "
                    + "ChromaDB com os mesmos IDs. Use depois de mudar a configuração do modelo de embeddings "
                    + "(por exemplo, rag.embedding.prefixos)."
    )
    @PostMapping("/reindex")
    public ResponseEntity<Map<String, Object>> reindex() {
        long inicio = System.currentTimeMillis();
        int total = reindexService.reindexar();
        return ResponseEntity.ok(Map.of("trechosReindexados", total, "tempoMs", System.currentTimeMillis() - inicio));
    }
}
