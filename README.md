# ◈ lucas/portfolio

> Portfolio pessoal de Lucas Pedro da Hora — Senior Full Stack Developer. No ar em [lucaspedro.dev](https://lucaspedro.dev).

[![React](https://img.shields.io/badge/React-19-61dafb?style=flat-square&logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-6-3178c6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Vite](https://img.shields.io/badge/Vite-8-646cff?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06b6d4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)

---

## ✦ Visão geral

Site portfolio com estética **terminal/DEV** — fonte monospace, grid background, multi-tema e animações. Construído com arquitetura **DDD + Clean Architecture + SOLID** e interface em **EN, PT-BR, ES, FR e chinês simplificado**.

## ✦ Funcionalidades

- **29 temas**, todos com contraste WCAG AA verificado por teste
- **5 idiomas**, cada um com URLs próprias e indexáveis: inglês (padrão), PT-BR, ES, FR e chinês simplificado
- **Projetos como estudos de caso**: cada um tem página própria em `/projects/:slug`
- **HTML pré-renderizado**: todo o conteúdo existe sem JavaScript, com metadados, JSON-LD, sitemap e 404 reais por página
- **Splash de boot**: uma vez por sessão, dispensável com qualquer toque ou tecla, desligado com `prefers-reduced-motion`
- **Currículo online**: `/cv` com impressão e download em PDF
- **Performance**: code splitting por rota, gráficos e PDF sob demanda, Brotli + gzip
- **Mobile-first**: testado em 390px

## ✦ Stack

| Camada         | Tecnologias                                            |
| -------------- | ------------------------------------------------------ |
| **Framework**  | React 19 + TypeScript 6 + Vite 8                       |
| **Estilo**     | Tailwind CSS v4 + CSS Custom Properties                |
| **Animações**  | CSS (scroll-driven, `prefers-reduced-motion`)          |
| **Roteamento** | React Router v7                                        |
| **Ícones**     | Phosphor Icons                                         |
| **Fonte**      | JetBrains Mono Variable                                |
| **Testes**     | Vitest + Playwright                                    |
| **Build**      | vite-plugin-compression2 + vite-plugin-image-optimizer |

## ✦ Arquitetura

```
src/
  domain/          # Entidades e value-objects puros
  application/     # Use-cases
  infrastructure/  # Dados estáticos + repositórios
  presentation/    # React (componentes, páginas, contextos, router)
  i18n/            # Traduções EN, PT, ES, FR e ZH
  styles/          # Temas CSS (29 temas via data-theme)
```

A separação segue **DDD**: o domínio não conhece React, a infrastructure não conhece a UI, e a presentation apenas chama use-cases ou repositórios via interfaces (princípio D do SOLID).

## ✦ Páginas

| Rota              | Descrição                                                               |
| ----------------- | ----------------------------------------------------------------------- |
| `/`               | Home — Hero, resumo de seções, projetos em destaque                     |
| `/projects`       | Todos os projetos                                                       |
| `/projects/:slug` | Estudo de caso: problema, o que foi construído, resultado e arquitetura |
| `/experience`     | Timeline completo de experiência profissional                           |
| `/stack`          | Stack técnica agrupada por categoria                                    |
| `/clients`        | Clientes por tipo de sistema                                            |
| `/contact`        | Contato + links sociais                                                 |
| `/cv`             | Currículo completo com impressão e PDF                                  |
| `/privacy`        | O que o site registra sobre uma visita                                  |

## ✦ Primeiros passos

**Pré-requisitos:** Node.js 20+ e pnpm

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

# Regera cards Open Graph, ícones e avatares
pnpm images

# Formatação do código
pnpm format
```

## ✦ Privacidade

`/privacy` descreve o que o site registra (Microsoft Clarity, Vercel, formulário de contato). Ao adicionar ou remover um serviço, atualize `src/infrastructure/data/privacy.data.ts`.

## ✦ Novo projeto

Adicione a entrada em `src/infrastructure/data/projects.data.ts` e rode `pnpm images`. A página, os metadados, o JSON-LD e o sitemap saem do build.

## ✦ Temas

Os temas são definidos em `src/styles/themes.css` via `data-theme` no `<html>`. Para adicionar um novo tema, basta adicionar um seletor `[data-theme="nome"]` com as CSS vars e registrar a entrada em `src/infrastructure/data/themes.data.ts`.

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
