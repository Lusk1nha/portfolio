# Ferramentas do lucaspedro.dev

Planejamento, sem código ainda. Escrito em 29/12/2026.

| Documento | Responde |
| --- | --- |
| [escolha.md](escolha.md) | **A recomendação atual** (substitui a ordem abaixo) |
| [ideias.md](ideias.md) | O que construir, e em que ordem |
| [pesquisa.md](pesquisa.md) | O que já existe e o que não sabemos |
| [custo-zero.md](custo-zero.md) | Se dá para não gastar nada |
| [raio-x-de-fluxo.md](raio-x-de-fluxo.md) | A principal aposta, em detalhe |
| [limpa-log.md](limpa-log.md) | A vitrine técnica, em detalhe |
| [atracao.md](atracao.md) | Como as pessoas chegam e o que medir |
| [arquitetura.md](arquitetura.md) | Como Rust e React se encaixam no repositório |
| [roadmap.md](roadmap.md) | Fases, critérios para seguir ou parar |
| [ia-e-arquitetura.md](ia-e-arquitetura.md) | A direção de IA e o teste do adr-kit |

## A tese

**Ferramentas para lidar com arquivo e dado sensível sem enviar nada a ninguém.** O trabalho pesado roda em Rust, compilado para WebAssembly, dentro do navegador da pessoa.

Uma frase para o LinkedIn: _"Seu arquivo não sai do seu computador, e dá para conferir na aba de rede."_

Por que essa linha:

- **Dá uma razão real para usar Rust.** Ler PDF, planilha e log grande no navegador é onde ele ajuda.
- **Liga as ferramentas entre si.** Um conjunto com identidade é mais lembrado que calculadoras soltas.
- **Combina com o portfólio**, que já tem três módulos Rust no lab.
- **Atende o interesse em extração de dados.**

## O que aprendemos com o nagringa.dev

Observado nas páginas `/ferramentas`, `/analise-cv`, `/calculadora-clt-vs-pj`, `/salarios` e `/gerador-de-invoice`:

| O que fazem | O que levamos |
| --- | --- |
| Um só público (dev brasileiro) e um só tema (carreira e dinheiro) | Escolher um tema e ficar nele |
| Título responde à busca e leva o ano ("Calculadora CLT x PJ 2026") | Uma página por pergunta real |
| Perguntas frequentes abaixo da ferramenta | Texto útil na mesma página, pré-renderizado |
| Cada ferramenta indica as outras | Ligação interna desde a segunda |
| Simulações prontas com números | Exemplo carregável em um clique |
| Salários: a pessoa contribui para ver tudo | Só com volume e moderação. Fica de fora por ora |
| Análise de currículo: primeira grátis, depois assinatura | Não temos plano pago. Tudo livre e sem login |

Não copiamos os temas deles: competir em CLT x PJ com um site que já tem comunidade, newsletter e base própria de salários é começar perdendo.

## Regras para toda ferramenta

1. **Nada do que a pessoa digita ou abre sai do navegador.** Nem em evento de analytics, nem na URL, nem em gravação de sessão.
2. **Resolve em menos de 1 minuto**, sem cadastro.
3. **Mostra como chegou ao resultado** e diz onde pode errar.
4. **Funciona no celular.**
5. **Não pesa o resto do site.** O WebAssembly só baixa quando a pessoa usa.
6. **Tem exemplo pronto**, para quem não tem um arquivo à mão.
7. **Só entra no ar com testes**, inclusive com arquivos estragados.
