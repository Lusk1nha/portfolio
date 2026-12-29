# Pesquisa

Feita em 29/12/2026 com buscas na web (índice dos EUA) e sugestões automáticas do Google em português. **Não houve entrevista com ninguém nem medição de volume de busca.**

## O que mudou em relação à primeira versão

| Antes | Depois da pesquisa |
| --- | --- |
| Limpa-log teria espaço | **Está cheio** de ferramentas que rodam no navegador |
| Datas no Power Automate sem gerador avulso | **Errado**: há testador de `formatDateTime` e formatadores prontos |
| Medir uso com eventos do Vercel | **Não dá no plano grátis** |
| Ideia nova | **Raio-X de fluxo** do Power Automate |

## Limpar dados antes de colar na IA

Já existem, todos dizendo rodar no navegador (não verifiquei): [ScrubBeforeAI](https://scrubbeforeai.com/), [RedactForLLM](https://redactforllm.com/), [PII Sanitizer](https://piisanitizer.com/), [ScrubZero](https://scrubzero.app/), e extensões como [Maskpaste](https://chromewebstore.google.com/detail/maskpaste-%E2%80%94-redact-secret/balcihfaejcgcijognolpccejpgpgnce). Em português há ao menos [um lançamento no TabNews](https://www.tabnews.com.br/Mahatx/pitch-criei-uma-ferramenta-100-por-cento-local-no-navegador-para-anonimizar-textos-csv-json-logs-e-prints-antes-de-colar-no-chatgpt-claude) com texto, CSV, JSON, logs e imagens.

Sobre a dor: o relatório [State of Secrets Sprawl 2026](https://www.gitguardian.com/state-of-secrets-sprawl-report-2026) trata de segredos vazados em código, com alta ligada a IA. Não achei estudo sobre gente colando segredo no chat.

Sugestões do Google: "anonimizar dados" (lgpd, pdf, excel, online), "mascarar cpf". Quem digita isso parece estar mais em escritório que em terminal.

## Power Platform

- **Dor documentada:** limite silencioso de itens. O "Get items" traz 100 por padrão e o fluxo termina "com sucesso" com dados faltando ([exemplo](https://www.powerstack.live/tutorials/get-over-5000-items-from-a-sharepoint-list-in-power-automate)).
- **Sugestões do Google:** "power automate error handling", "…error 429", "…json parse", "power apps error…", "power apps delegação".
- **Já existem:** [formatador de Power Fx e testador de datas](https://www.powerplatformtip.com/tools/), [verificador de delegação](https://buildervault.camwow.tv/resources), [verificador de fórmula](https://thepowerappsninja.com/?p=989). Parecem ser em inglês.
- **Documentar fluxo:** o [PowerDocu](https://github.com/modery/PowerDocu) gera documentação a partir do pacote exportado, como programa de Windows.
- **Não apareceu:** um analisador de fluxo online que aponte problemas. Foram duas buscas, então não é prova de que não exista. O próprio Power Automate tem um verificador embutido, que precisa ser comparado.

## Custo zero

Ver [custo-zero.md](custo-zero.md).

## O que ainda falta saber

1. Alguém usaria o Raio-X de fluxo? Perguntar antes de construir.
2. O verificador embutido do Power Automate já cobre as regras planejadas?
3. Uma empresa permite que o funcionário abra o pacote do fluxo num site, mesmo sem envio?
4. Quanto cada termo é buscado (dá para ver no Google Ads).
