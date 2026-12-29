# Raio-X de fluxo (Power Automate)

A pessoa solta o pacote `.zip` exportado do fluxo. Sem enviar nada, recebe **o que pode dar errado** e **a documentação pronta**.

## Para quem

Hipóteses, ainda sem entrevista.

| Quem | Momento | Hoje faz |
| --- | --- | --- |
| Quem criou o fluxo sem ser dev | "Rodou com sucesso e faltou dado" | Procura em fórum |
| Dev ou consultor | Vai revisar ou assumir o fluxo de outra pessoa | Abre ação por ação |
| Quem entrega para um cliente | Precisa documentar | Escreve à mão ou usa o PowerDocu no Windows |

## O que entrega

1. **Problemas**, do mais grave ao menor, cada um com a ação, o motivo e como corrigir, em português.
2. **Mapa do fluxo**: gatilho, ações, ramos e conectores.
3. **Documentação** em Markdown ou PDF.

## Primeiras regras

Cada uma precisa ser conferida na documentação da Microsoft antes de virar código.

| Regra | Por que importa |
| --- | --- |
| Lista sem paginação | Traz só parte dos itens sem avisar |
| Sem tratamento de erro | Falha e ninguém fica sabendo |
| Segredo ou token escrito numa ação HTTP | Vaza para quem vê o fluxo |
| E-mail, URL ou ID fixo | Quebra ao mudar de ambiente |
| Laços aninhados | Lentidão e limite de chamadas |
| Ação com nome padrão ("Compose 2") | Ninguém entende depois |

A regra de segredo reaproveita o motor do [limpa-log](limpa-log.md).

## Como funciona

Rust abre o `.zip`, lê o JSON da definição e aplica as regras. React mostra o resultado. Há dois formatos de pacote (fluxo avulso e solução), e os dois precisam de exemplo de teste **inventado por nós**.

## Diferencial

Online sem instalar, em português, e diz o que corrigir. O risco é o verificador embutido da Microsoft já bastar: **comparar primeiro**.

## Antes de construir

1. Exportar um fluxo de teste nos dois formatos.
2. Rodar o verificador embutido e anotar o que ele não pega.
3. Perguntar em uma comunidade de Power Platform se usariam.

**Seguir** se o verificador deixar passar ao menos 4 das 6 regras **e** algumas pessoas disserem que usariam. **Parar** caso contrário.

## Cuidado

Não usar fluxo nem dado de empresa ou cliente como exemplo.
