# 3. Privacidade garantida pelo navegador

A promessa é "o site não envia". Extensões do navegador continuam podendo ler a
página, e isso não há como impedir.

**Opções**

- Só não escrever código que envie.
- Política de segurança por cabeçalho na Vercel, só nessa rota.
- Política em `<meta>` no próprio documento, somada à do site.

**Escolha:** `<meta>`, porque as duas políticas valem juntas (vence a mais dura)
e dá para testar localmente:

```
default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; worker-src 'self' blob:;
style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self';
connect-src 'none'; form-action 'none'; base-uri 'none'
```

(Somada ao hash do script de tema, que roda antes da primeira pintura.)

**Consequências**

- O Worker é criado a partir de um blob, para herdar a política, e leva o WASM
  embutido, porque buscar o arquivo exigiria `connect-src`. O pedaço é carregado
  depois da primeira pintura.
- O cabeçalho atual do site precisa ganhar `worker-src 'self' blob:`.
- `script-src 'self'` e `img-src 'self'` ainda permitem pedidos ao próprio
  domínio. O teste de requisições cobre isso: depois de colar, nenhuma.
- Nada em cookie, armazenamento ou URL. A leitura do tema salvo continua.

## Sem internet e instalável

Um service worker (`presentation/redactor/offline/sw.js`) guarda os arquivos da
ferramenta, nos cinco idiomas. A política da página ganhou `worker-src 'self'`
para registrá-lo; `connect-src 'none'` continua.

O service worker não obedece à política da página, e sim aos cabeçalhos do
site. Por isso ele não recebe mensagens: a página não tem como entregar texto a
ele. Também só responde pelos arquivos listados no build; o portfólio segue
direto para a rede. Um teste confere as duas coisas.

Cada idioma tem seu manifesto (`limpa-log-<idioma>.webmanifest`), com o mesmo
`id`: é um aplicativo só.
