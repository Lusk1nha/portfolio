# Limpa-log: especificação

Cole um texto ou solte um arquivo e receba uma cópia **sem segredos e sem dados pessoais**, pronta para colar na IA ou anexar num chamado. Nada sai do navegador.

Escrita em 29/12/2026. Ainda sem código. Os números de desempenho são **metas, não medições**.

## 1. Para quem

Hipóteses, sem entrevista.

| Quem | Momento | Precisa |
| --- | --- | --- |
| Dev | Vai colar um erro na IA | Rapidez, e que o log continue fazendo sentido |
| Suporte e QA | Vai anexar um HAR | Tirar cookies e tokens sem quebrar o arquivo |
| Quem cuida de dados | Vai compartilhar uma amostra | Ver o que foi trocado |

## 2. Concorrência

Há várias ferramentas que rodam no navegador ([pesquisa](pesquisa.md)). A aposta é juntar:

1. Dados brasileiros conferidos pelo dígito.
2. HAR e JSON entendidos pela estrutura, sem quebrar o arquivo.
3. Arquivo grande sem travar.
4. Ser honesta sobre o que escapa, com os resultados dos testes publicados.

## 3. Uso

1. Colar, soltar um arquivo ou clicar em **"usar exemplo"**.
2. A limpeza roda sozinha.
3. Ver o resultado com cada troca destacada e um resumo ("3 tokens, 2 e-mails, 1 CPF").
4. Desligar uma categoria ou desfazer uma troca.
5. **Copiar** ou **baixar**.
6. Opcional: colar a resposta da IA e **restaurar** os valores originais.

Uma tela só, utilizável no celular e no teclado. A tabela de correspondência fica em memória e some ao fechar a aba.

## 4. O que detecta

**Certeza alta** troca sozinho. **Certeza média** troca e marca para conferir.

| Categoria | Exemplos | Como | Certeza |
| --- | --- | --- | --- |
| Chave privada | bloco PEM | Delimitadores | Alta |
| Token de fornecedor | GitHub, AWS, Google, Stripe, Slack, OpenAI, Anthropic | Prefixo e tamanho | Alta |
| JWT | `eyJ…` em três partes | Formato e decodificação do cabeçalho | Alta |
| Cabeçalho sensível | `Authorization`, `Cookie`, `Set-Cookie`, `X-Api-Key` | Nome do campo | Alta |
| URL com credencial | `postgres://usuario:senha@host`, `?token=` | Estrutura da URL | Alta |
| Campo suspeito | `password`, `secret`, `senha`, `client_secret` | Nome da chave | Média |
| Texto aleatório longo | chave sem prefixo conhecido | Entropia | Média |
| CPF | com e sem pontuação | Dígito verificador | Alta com pontuação, média sem |
| CNPJ | numérico e alfanumérico | Dígito verificador | Igual ao CPF |
| Cartão | 13 a 19 dígitos | Algoritmo de Luhn | Média |
| E-mail | | Formato | Alta |
| Telefone | formatos do Brasil | DDD e tamanho | Média |
| IP | v4 e v6 | Formato; privados ficam desligados por padrão | Média |
| Chave PIX aleatória | UUID | Só perto da palavra "pix" | Média |

Antes de implementar: conferir cada formato na documentação do fornecedor e a regra do CNPJ alfanumérico na Receita Federal. As [regras do gitleaks](https://github.com/gitleaks/gitleaks) servem de referência, respeitando a licença.

A pessoa pode **acrescentar termos seus** (nome do cliente, domínio interno).

**Não detecta:** nomes de pessoas, endereços, dado em imagem ou em base64 e segredo quebrado em várias linhas. A tela diz isso.

## 5. Troca

- Marcadores por tipo e consistentes: o mesmo valor vira sempre `[EMAIL_1]`.
- O resto do texto fica idêntico, byte a byte.
- Em JSON e HAR, a saída continua válida.
- Achados sobrepostos: vence o maior.

## 6. Privacidade

A promessa precisa ser verificável.

- Sem envio, sem `localStorage`, sem conteúdo na URL.
- **Sem Clarity nesta rota**, e a rota abre com carregamento completo, para não herdar gravação de outra página.
- Política de segurança da rota restrita ao próprio domínio, sem scripts de terceiros.
- Teste automatizado: usa a ferramenta com valores-marca e falha se algum aparecer em qualquer requisição.
- Na página: "abra a aba de rede e confira".

## 7. Arquitetura

```
React (área de texto, resultado, filtros)
  → domain/tools/scrub        tipos, categorias, troca e restauração
  → infrastructure/tools/scrub  Worker
  → wasm/scrub (Rust)         detecção
```

- O Rust devolve posições e tipos. Contrato: `scan(texto, opções) → [{inicio, fim, tipo, certeza}]`.
- **Cuidado:** Rust conta bytes e JavaScript conta unidades UTF-16. Converter num só lugar e testar com acentos e emojis.
- `regex` do Rust roda em tempo linear, então um texto malicioso não trava a busca. Conferir o peso do `.wasm`.
- `wasm/scrub` entra em `scripts/build-wasm.mjs`, que hoje só conhece o lab.

## 8. Metas

| Item | Meta |
| --- | --- |
| 10 MB | Menos de 3 s num notebook comum, tela respondendo |
| Limite | 20 MB; acima disso, avisar |
| WebAssembly | Menos de 500 KB comprimido, baixado só no primeiro uso |
| Site | Nenhum aumento no pacote inicial |

## 9. Testes

- **Amostras inventadas** com o que deve e o que não deve ser achado. Tokens falsos são montados durante o teste, para não parecerem segredo no repositório.
- **Publicar as taxas** de acerto e de alarme falso por categoria.
- Entradas quebradas, JSON inválido, arquivo binário e texto vazio.
- Propriedade: limpar e restaurar devolve o original.
- Teste de vazamento da seção 6.

## 10. Entregas

| # | Entrega | Pronto quando |
| --- | --- | --- |
| 1 | Motor em Rust: segredos, e-mail, CPF, CNPJ | Amostras passam |
| 2 | Página com colar, resultado e copiar | Teste de vazamento passa |
| 3 | Arquivos, JSON e HAR | HAR de exemplo sai válido e limpo |
| 4 | Restaurar, termos próprios, demais categorias | Taxas publicadas |
| 5 | Lançamento | Textos de lançamento revisados |

Antes da 1: CI do `master` corrigido.

## 11. Fora da primeira versão

Imagem, PDF, detecção de nomes por IA, extensão de navegador, API e linha de comando.

## 12. Como saber se deu certo

Oito semanas após o lançamento: há uso próprio toda semana, há visitas vindas de fora do seu círculo e alguém comentou ou abriu uma issue. Se nada disso, não investir em mais funções.

## 13. Decisões em aberto

| Decisão | Sugestão |
| --- | --- |
| Nome e endereço | `lucaspedro.dev/ferramentas/limpa-log` |
| Idiomas | Português e inglês |
| Código do motor | Aberto, no próprio repositório |
| IPs privados | Desligados por padrão |
