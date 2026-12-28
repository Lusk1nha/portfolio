# ◈ lucas/portfolio

> Portfolio pessoal de Lucas Pedro da Hora — Senior Full Stack Developer. No ar em [lucaspedro.dev](https://lucaspedro.dev).

[![React](https://img.shields.io/badge/React-19-61dafb?style=flat-square&logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-6-3178c6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Vite](https://img.shields.io/badge/Vite-8-646cff?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06b6d4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)

---

## ✦ Visão geral

O conceito é **um sistema rodando**, inspecionado ao vivo: terminal, lista de processos, histórico em grafo. O gesto de interface é a seleção de um terminal, a linha ativa invertida em âmbar. Mono é a voz do sistema; a sans é a da pessoa. Construído com arquitetura **DDD + Clean Architecture + SOLID** e interface em **EN, PT-BR, ES, FR e chinês simplificado**.

## ✦ Funcionalidades

- **Terminal vivo** no hero, com `help`, `projects --nest`, `theme --all`, `deploy --status` e alguns segredos
- **Paleta de comandos** em Ctrl/Cmd+K, baixada só na primeira abertura
- **Projetos como processos**, com filtro na URL (`/projects?stack=rust`) e prévias rotuladas como demonstração
- **5 temas** no seletor; os demais (29 no total) seguem em `theme --all`, todos com contraste AA verificado por teste
- **5 idiomas**, cada um com URLs próprias: inglês (padrão), PT-BR, ES, FR e chinês simplificado
- **HTML pré-renderizado**: todo o conteúdo existe sem JavaScript, com metadados, JSON-LD, sitemap e 404 reais por página
- **Movimento opcional**: respeita `prefers-reduced-motion` e tem um botão na barra de status. A rolagem é sempre a do navegador
- **Orçamento de bundle por rota** verificado no CI
- **Hero** com um buraco negro em pontos da cor do tema, cada ponto um raio de luz curvado: o mouse muda a vista e solta poeira que cai em espiral. Parado com movimento reduzido, ausente com economia de dados ou sem placa de vídeo
- **Lab** com três experimentos, cada um partido ao meio entre TypeScript e Rust/WebAssembly com SIMD: duas galáxias em colisão, um planeta esculpido pela chuva e um buraco negro com a luz calculada raio a raio. Os três dividem um só palco e um buraco de minhoca leva de um ao outro. Dá para lançar meteoros, jogar estrelas e mergulhar no buraco negro. Nada é baixado antes do "rodar"

## ✦ Stack

| Camada         | Tecnologias                                            |
| -------------- | ------------------------------------------------------ |
| **Framework**  | React 19 + TypeScript 6 + Vite 8                       |
| **Estilo**     | Tailwind CSS v4 + CSS Custom Properties                |
| **Animações**  | CSS e WebGL2 próprio, sem biblioteca                   |
| **Roteamento** | React Router v7                                        |
| **Ícones**     | Phosphor Icons                                         |
| **Fontes**     | JetBrains Mono + subset de Archivo para títulos        |
| **Testes**     | Vitest + Playwright                                    |
| **Build**      | vite-plugin-compression2 + vite-plugin-image-optimizer |

## ✦ Arquitetura

```
src/
  domain/          # Regras puras: comandos do terminal, movimento, carreira, evidências
  application/     # Use-cases
  infrastructure/  # Dados estáticos, repositórios e adaptadores do navegador
  presentation/    # React: páginas, seções, terminal, paleta, movimento
  i18n/            # Textos da interface nos 5 idiomas
  styles/          # themes.json gera themes.css
```

A separação segue **DDD**: o domínio não conhece React, o navegador nem as outras camadas; `application` só conhece o domínio; e a infrastructure não conhece a UI. O lint quebra o CI quando um import cruza essas linhas (`eslint.config.js`). A presentation é a camada de fora: ela escolhe e liga os adaptadores da infrastructure.

As constantes físicas do lab são escritas só em Rust (`wasm/*/src/constants.rs`); `pnpm wasm` gera o par em TypeScript.

O modo auto do lab é dimensionado pelo Rust de propósito: se fosse pelo TypeScript, os dois lados rodariam lisos e não haveria o que comparar. A página diz isso.

## ✦ Páginas

| Rota              | Descrição                                                                          |
| ----------------- | ---------------------------------------------------------------------------------- |
| `/`               | Home — Hero, resumo de seções, projetos em destaque                                |
| `/projects`       | Todos os projetos                                                                  |
| `/projects/:slug` | Estudo de caso: problema, o que foi construído, resultado e arquitetura            |
| `/experience`     | Timeline completo de experiência profissional                                      |
| `/stack`          | Stack técnica agrupada por categoria                                               |
| `/lab`            | Experimentos datados; colisão de galáxias, nascimento de um planeta e buraco negro |
| `/clients`        | Clientes por tipo de sistema                                                       |
| `/contact`        | Contato + links sociais                                                            |
| `/cv`             | Currículo completo com impressão e PDF                                             |
| `/privacy`        | O que o site registra sobre uma visita                                             |

## ✦ Primeiros passos

**Pré-requisitos:** Node.js 20+ e pnpm. Rust só é preciso para mudar as simulações: os `.wasm` compilados estão no repositório, e `pnpm wasm` os recompila a partir de `wasm/`.

```bash
# Instalar dependências
pnpm install

# Servidor de desenvolvimento
pnpm dev

# Build de produção
pnpm build

# Serve o build como a Vercel (URLs limpas, headers e 404)
node scripts/serve.mjs

# Testes unitários e e2e (o e2e roda sobre o build)
pnpm test
pnpm test:e2e

# Lint e orçamento de bundle (sobre o build)
pnpm lint
pnpm budget

# Regera cards Open Graph, ícones e avatares
pnpm images

# Formatação do código
pnpm format
```

## ✦ Privacidade

`/privacy` descreve o que o site registra (Microsoft Clarity, Vercel, formulário de contato). Ao adicionar ou remover um serviço, atualize `src/infrastructure/data/privacy.data.ts`.

## ✦ Novo projeto

Adicione a entrada em `src/infrastructure/data/projects.data.ts` e rode `pnpm images`. A página, os metadados, o JSON-LD e o sitemap saem do build.

## ✦ Extensões

Cada eixo é um registro; um teste de contrato cobre quem entra.

- **Tema:** edite `src/styles/themes.json` e rode `node scripts/themes.mjs`
- **Comando do terminal:** um objeto em `src/domain/terminal/commands/` e uma linha em `registry.ts`
- **Página:** uma entrada em `src/presentation/router/pages.ts`
- **Idioma:** `LANGUAGE_REGISTRY` em `src/domain/value-objects/Language.ts`, mais textos e conteúdo
- **Habilidade:** só entra em `stack.data.ts` se um projeto, um emprego ou este site a usar (teste)
- **Fonte dos títulos:** `node scripts/display-font.mjs`

## ✦ i18n

As traduções vivem em `src/i18n/pt.ts` (PT-BR, define a interface `Translations`) e `en.ts`, `es.ts`, `fr.ts` e `zh.ts`. Para adicionar uma nova string: adicione o campo na interface em `pt.ts` e o valor correspondente nos cinco arquivos.

Cada idioma tem suas próprias URLs: inglês na raiz (`/cv`), os demais com prefixo (`/pt/cv`, `/es/cv`, `/fr/cv`, `/zh/cv`). O build gera uma página por idioma, com título, descrição, `hreflang` e sitemap. Use sempre `<Link to="/cv">`, sem prefixo: o roteador completa.

- Textos da interface e metadados: `src/i18n/{en,pt,es,fr,zh}.ts`
- Projetos, experiência e clientes: `src/infrastructure/data/`, sempre nos cinco idiomas
- Fontes chinesas: a página usa as do sistema. O PDF usa uma fonte reduzida aos caracteres do currículo; se o texto mudar e o teste acusar, rode `pnpm cv-font`
- Bandeiras: `src/presentation/components/ui/Flag/Flag.tsx`, em SVG porque o Windows não mostra emoji de bandeira

---

<p align="center">
  Feito com ♥ por <a href="https://github.com/Lusk1nha">Lucas Pedro da Hora</a>
</p>
