# Roadmap

Cada fase termina com um PR revisado. Os prazos saem quando a fase anterior terminar.

## Fase 0: preparar
- Corrigir o CI do `master`.
- Fechar o consentimento do Clarity (branch `feat/clarity-consent`, se ainda aberta).

## Fase 1: validar (sem código)
- Exportar um fluxo de teste e comparar com o verificador da Microsoft.
- Perguntar em uma comunidade de Power Platform.

**Pronto quando:** dá para responder "seguir ou parar" pelo critério de [raio-x-de-fluxo.md](raio-x-de-fluxo.md).

## Fase 2: fundação
- `/ferramentas`, registro de ferramentas, Worker + WebAssembly genérico.
- Páginas em português sem exigir os cinco idiomas.
- Clarity fora das rotas de ferramenta, com teste.

**Pronto quando:** uma página vazia passa em build, lint, testes e orçamento.

## Fase 3: Raio-X de fluxo
- Leitura dos dois formatos, regras, mapa e documentação.
- Lançamento na comunidade, no TabNews e no LinkedIn.

## Fase 4: Limpa-log
Reaproveita o motor de segredos.

## Fase 5: decidir com números
Oito semanas depois do primeiro lançamento:

| Sinal | Decisão |
| --- | --- |
| Impressões subindo e gente usando | Construir a próxima |
| Uso vindo só do lançamento | Melhorar páginas e divulgação antes |
| Quase ninguém | Rever o tema antes de escrever mais código |

## Decisões em aberto

1. O Raio-X de fluxo atende um problema real?
2. Validar antes de construir?
3. Tirar o Clarity das páginas de ferramenta?
4. Nada de anúncio ou doação, para continuar no plano grátis?
