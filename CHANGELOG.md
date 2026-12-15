# Changelog

## 2.0.0

- O pacote npm `cereja` passa a oferecer componentes React para mídia e aplicações web.
- O playground opcional fica em `cereja/python`.
- Quebra de API: `range`, `shuffle`, `chunk` e `sample` não são mais exportados.

## Em preparação

- Playground Python como pacote opcional para páginas estáticas e apps web.
- Corrigida a duplicação de contextos React entre os pacotes publicados.
- Licença MIT mantida no repositório e incluída nos pacotes.

- Documentação revisada: exemplos básicos com imports explícitos, demonstrações ligadas ao código exibido e orientações de acessibilidade por componente.

- Renomeação para Cereja UI; pacotes `@cereja-project/ui-core`, `@cereja-project/ui-react` e `@cereja-project/ui-providers`. Imports anteriores devem ser atualizados.

## 0.2.0 — candidata

Componentes gerais e de mídia ampliados, catálogo por componente, nove fluxos completos JSX/TSX, seleção local de arquivos, busca em transcrição e comparação de imagens. Corrigidos anexação parcial de VTT, traduções sintéticas e aviso de alt em produção. Mantidas as pendências manuais de acessibilidade.

## 0.1.0 — candidata

Primeira implementação: core sem CSS visual, componentes neutros, áudio/vídeo, legendas/transcrição/capítulos/versão descrita, galeria e zoom, HLS/DASH, YouTube/Vimeo, catálogo e testes. Validações pendentes são listadas em docs/accessibility.
