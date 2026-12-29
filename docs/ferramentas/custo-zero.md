# Dá para continuar gastando zero?

**Sim para as ferramentas planejadas**, porque rodam no navegador. Há condições.

## Limites do plano grátis (Hobby) do Vercel

Conferido na documentação em 29/12/2026: [plano Hobby](https://vercel.com/docs/plans/hobby), [Web Analytics](https://vercel.com/docs/analytics/limits-and-pricing), [termos](https://vercel.com/legal/terms).

| Item | Incluído por mês |
| --- | --- |
| Transferência de dados | 100 GB |
| Invocações de função | 1 milhão |
| Web Analytics | 50 mil eventos, histórico de 1 mês |
| Eventos personalizados | **Não disponíveis** |

Estourar o limite pausa o recurso. Não gera cobrança.

## O único risco real: uso comercial

Os termos limitam o Hobby a uso "pessoal ou não comercial" (seção 4). A documentação não diz se um portfólio com formulário de contato conta.

- **Portfólio com ferramentas grátis:** parece uso pessoal, mas é minha leitura, não uma garantia.
- **Anúncios, doações, plano pago ou venda de serviço pela ferramenta:** tratar como comercial. Não fazer sem antes resolver a hospedagem (Vercel Pro, ou outro serviço cujos termos gratuitos permitam).

## Backend

Nenhuma ferramenta precisa de um. O site já tem uma função (`api/contact.ts`, com Resend) para o formulário, e ela continua como está.

Fica **fora** tudo que exigiria servidor ou banco: ranking, conta de usuário, histórico entre aparelhos, base de salários, IA por chamada de API.

## Como medir sem eventos

- Contar páginas vistas. Ao gerar um resultado, a ferramenta pode mudar o endereço para `…/resultado`, sem nenhum dado nele. **Testar** se o Analytics conta essa mudança.
- Search Console para buscas.
- Guardar um resumo por semana no repositório, porque o histórico é de 1 mês.

## Custos que já existem fora disto

O registro do domínio, se for pago anualmente, continua igual.
