# Ideias de ferramentas

## Como ler

- **Procura:** há sugestões automáticas do Google em português para o tema? Isso mostra que pessoas digitam, **não quantas**. "Não medida" quer dizer que não coletei.
- **Concorrência:** o que apareceu em uma busca simples (índice dos EUA). Não é uma análise completa.
- **Rust:** quanto ele acrescenta de verdade.

## Principal aposta

### 0. Raio-X de fluxo do Power Automate
Aponta problemas e documenta um fluxo exportado. Detalhe em [raio-x-de-fluxo.md](raio-x-de-fluxo.md). Une arquivo sensível e Rust, e foi onde encontrei menos concorrentes.

## Linha principal: arquivo sensível, processado no navegador

### 1. Limpa-log: tirar segredos antes de colar na IA ou no suporte
Cole um log, JSON ou HAR. A ferramenta acha tokens, chaves, JWT, e-mails, CPF e IPs, mostra cada achado e devolve o texto mascarado.

- **Para quem:** devs, todos os dias.
- **Procura:** não medida.
- **Concorrência:** muitas, inclusive uma em português. Ver [limpa-log.md](limpa-log.md).
- **Rust:** alto. Regras sobre arquivos grandes sem travar a tela.
- **Risco:** prometer "removi tudo" é falso. A tela precisa dizer "confira antes de colar".
- **Esforço:** médio.

### 2. Extrato e fatura em PDF para planilha
Solte o PDF, confira as linhas, baixe CSV ou Excel.

- **Para quem:** muito além de devs: autônomos, financeiro, contadores.
- **Procura:** não medida.
- **Concorrência:** muitas. Parte envia o arquivo; [há ao menos uma](https://wavespeed.ai/pt/free-tools/bank-statement-converter) que diz processar no navegador.
- **Rust:** alto.
- **Risco:** cada banco tem um layout. Começar por dois e dizer quais são. PDF escaneado fica de fora.
- **Esforço:** alto, e com manutenção contínua.

### 3. Raio-X de currículo: o que o robô de triagem lê
Mostra o texto extraído do PDF, a ordem de leitura e o que se perdeu em colunas, ícones e tabelas. Sem nota inventada.

- **Procura:** há ("analisar curriculo ats gratis").
- **Concorrência:** muitas ([exemplo](https://atsverification.com/pt/teste-curriculo-ats/)), inclusive a do nagringa.
- **Rust:** alto. Mesmo motor de PDF da ideia 2.
- **Diferencial:** mostrar a extração em vez de dar nota.
- **Esforço:** médio, menor depois da 2.

### 4. Antes de postar: o que sua foto ou PDF entrega
Mostra localização, aparelho, autor e datas escondidos no arquivo, e devolve uma cópia limpa.

- **Procura:** não medida. **Concorrência:** não verificada.
- **Rust:** médio. **Esforço:** baixo. **Alcance:** qualquer pessoa entende.

### 5. Raio-X de planilha
Abre CSV ou Excel grande e mostra colunas vazias, duplicados, tipos misturados e datas inválidas.

- **Procura:** não medida. **Concorrência:** não verificada.
- **Rust:** alto. **Esforço:** médio.

## Fora da linha, mas com procura

### 6. Quanto cobrar por um site ou sistema
Escopo marcado vira horas, faixa de preço e proposta em PDF. A conta aparece e é editável.

- **Procura:** há, e variada ("quanto cobrar por um site", "…por um sistema web", "…por um aplicativo").
- **Concorrência:** calculadoras de valor por hora e artigos.
- **Rust:** baixo. TypeScript resolve, e não vale forçar.
- **Diferencial de negócio:** atrai quem pode contratar.
- **Esforço:** médio.

### 7. Datas no Power Automate e Power Apps
Escolha o formato desejado e copie a expressão pronta, com fuso horário.

- **Procura:** há ("formatar data power automate", "formatar data power apps").
- **Concorrência:** já há [testador de datas](https://www.powerplatformtip.com/tools/), em inglês.
- **Rust:** nenhum. **Esforço:** baixo. Combina com o projeto de Power Platform.

## Descartadas

| Ideia | Motivo |
| --- | --- |
| Gerador de expressão cron | Vários prontos em português |
| Gerador de título para LinkedIn | Vários prontos, quase todos com IA |
| CLT x PJ, salário líquido | É o terreno do nagringa e de portais de contabilidade |
| Base de salários | Exige volume, moderação e cuidado legal |
| Gerador de contrato | Risco jurídico |

## Comparação

Notas de 1 (fraco) a 3 (forte). São julgamento meu, não medição.

| # | Ferramenta | Utilidade | Espaço livre | Uso de Rust | Facilidade | Total |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | Raio-X de fluxo | 3 | 3 | 2 | 2 | **10** |
| 5 | Raio-X de planilha | 2 | 2 | 3 | 2 | 9 |
| 1 | Limpa-log | 3 | 1 | 3 | 2 | 9 |
| 7 | Datas no Power Platform | 3 | 2 | 1 | 3 | 9 |
| 2 | Extrato para planilha | 3 | 1 | 3 | 1 | 8 |
| 3 | Raio-X de currículo | 2 | 1 | 3 | 2 | 8 |
| 4 | Metadados de foto e PDF | 2 | 1 | 2 | 3 | 8 |
| 6 | Quanto cobrar | 2 | 2 | 1 | 2 | 7 |

## Ordem sugerida

1. **Validar** o Raio-X de fluxo, sem código.
2. Se passar, **construir o Raio-X**, com o motor de segredos.
3. **Limpa-log**, que aproveita o mesmo motor.
4. As demais conforme os números.
