# Rastro: para onde foi o meu dado?

Proposta de 30/12/2026. Implementada em `/rastro`.

## Em uma frase

Você digita um e-mail inventado num site, grava o que o navegador enviou, e a
ferramenta mostra **quais empresas receberam aquele e-mail, mesmo disfarçado**.

## A brecha

- "Roda no navegador" virou comum. No TabNews há suítes com
  [100](https://www.tabnews.com.br/geekecia/criei-uma-suite-com-100-ferramentas-para-devs-onde-tudo-roda-100-por-cento-no-seu-navegador-sem-enviar-dados-pra-backend)
  e [360](https://www.tabnews.com.br/aniruddhaadak/como-rodar-mais-de-360-ferramentas-de-pdf-imagem-e-video-100-por-cento-no-navegador-com-webassembly)
  ferramentas. Fazer mais uma não chama atenção. **Conferir a promessa, sim.**
- O conselho atual é [olhar a aba de rede](https://dev.to/plainguides/how-to-tell-whether-a-web-tool-uploads-your-file-22).
  Isso não funciona quando o dado vai em base64, compactado ou como hash.
- O problema foi medido em 2022: em
  [1.844 sites na coleta da UE e 2.950 na dos EUA](https://www.usenix.org/conference/usenixsecurity22/presentation/senol),
  o e-mail ia a rastreadores antes de a pessoa enviar o formulário.

## Quem chega perto

Li as páginas, não testei os produtos.

| Quem | O que faz | O que falta |
| --- | --- | --- |
| [HARstack](https://harstack.com/) | Procura dados pessoais em HAR por assinaturas | Não menciona procurar um valor seu; fala com jurídico e marketing |
| [Hem and Haw](https://tincangit.github.io/hemandhaw-study/) | Extensão que procura seus dados em hash | É de um estudo e envia as detecções aos pesquisadores |
| [LeakInspector](https://github.com/leaky-forms/leak-inspector) | Extensão que avisa e bloqueia | Prova de conceito, fora das lojas |

A busca também citou um "Har-Analyzer" no GitHub com função parecida. O endereço
dá 404, então não sei o que ele fazia. **A ideia não é inédita; o espaço é fazê-la
bem, para gente comum e em cinco idiomas.**

## O que já foi provado

Uma página de teste enviou o mesmo e-mail de 12 jeitos a outro endereço local. A
gravação foi gerada pelo próprio DevTools do Chrome 159, já sem cookies.

| Envio | Achado como |
| --- | --- |
| Texto, beacon, keepalive, worker, três formas de arquivo | igual |
| Endereço da requisição | url |
| Base64 | base64 |
| SHA-256 | sha256 |
| Gzip | gzip |
| Gzip dentro de base64 | base64 > gzip |

**12 de 12.** O arquivo compactado, que era o maior risco, chega inteiro. O teste
usou arquivos de texto pequenos.

## Em sites reais

Gravado em 30/12/2026 num Chrome automático e descartável, só digitando a marca,
sem enviar formulário.

- **Este portfólio:** limpo. O gravador de sessão recebeu quatro pacotes, e a
  marca não estava em nenhum. A máscara do formulário funciona.
- **Uma loja grande:** o SHA-256 da marca foi a dois terceiros assim que o campo
  perdeu o foco, com o aviso de cookies ainda sem resposta. Repetiu-se numa
  segunda gravação e foi confirmado por um script separado do motor.
- **Outros 12 sites:** cinco recusaram o navegador automático e sete não
  mostraram campo de e-mail na página aberta. Não dizem nada.

É uma loja só: prova que o caso existe, não que é comum.

## O que pode dar errado

1. **Gravar exige computador** e uns cinco passos no DevTools. No celular dá para
   ver o exemplo e abrir uma gravação pronta, não gravar. É a maior fraqueza.
2. **"Não achei" não é "está seguro".** Dado cifrado, hash com sal e o que o
   servidor repassa depois ficam invisíveis. A tela mostra quantos envios não
   conseguiu ler.
3. **Receber não é crime.** Mostrar fatos ("este domínio recebeu"), nunca acusar.
4. **Falta medir:** Firefox, Safari e PDF enviado. O Chrome já grava estragados
   a imagem enviada por formulário e, às vezes, um corpo compactado grande.
5. **Não medi procura.** Ninguém foi entrevistado.

## Primeira versão

- Gerar um e-mail-marca único e guiar a gravação, com exemplo de um clique.
- Resultado: um caminho por empresa, com o disfarce desfeito camada por camada.
  É aí que entra a animação.
- Disfarces: url, base64, hex, gzip, MD5, SHA-1, SHA-256 e combinações.
- O endereço dentro do próprio site separado de terceiros.
- Tudo offline, com a mesma casca do limpa-log.

Fora: extensão, varredura automática de sites, nota de privacidade.

O motor de busca é em Rust. O desenho está em [dominios.md](dominios.md).

## Etapas

1. Motor em Rust e leitura da gravação, sem tela.
2. Você grava **um site seu** e vemos se o resultado te surpreende.
3. Laudo e tela.
4. Idiomas, offline e acabamento.

**Parar** na etapa 2 se gravar for chato demais ou o resultado não interessar.
