# O que os dados de acesso mostram e o que melhorar

Período analisado: 11/nov a 16/dez de 2026 (site publicado, superagentskill.com). Busca do Google: 16/nov a 13/dez.

## O que os dados mostram

1. **A maior parte das visitas não parece ser de pessoas.** De 2.821 visitas registradas:
   - 393 abriram só `/play`, quase todas de Singapura e Hong Kong, em computador, sem nenhum clique. 340 delas vieram entre 19 e 27/nov.
   - 1.533 visitas sem origem vieram de China, Hong Kong e Singapura; 1.342 abriram uma única página de pacote do Marketplace. Só 2 clicaram em algo.
   - Outras 473 visitas sem origem, de outros países, também abriram uma única página de pacote e saíram.
   - Esse padrão (uma página, zero cliques, zero tempo de leitura) é típico de robôs que não se identificam. Os dados não permitem provar isso visita a visita.
2. **O público que se comporta como gente é pequeno, mas bom.** 189 visitas vieram de busca ou de outro site (165 de busca, 24 de links). Metade ficou mais de 15 segundos, 54 clicaram em algo e 46 viram mais de uma página.
3. **A página inicial segura a leitura, mas não leva ao próximo passo.** De 87 visitas que chegaram por busca ou link na página inicial, 49 ficaram mais de 10 segundos e 20 mais de 1 minuto, mas 60 saíram sem abrir outra página. Só 24 clicaram em algo, e os cliques se espalham por vários links, sem um caminho dominante.
4. **Páginas de pacote e de agente são becos sem saída.** Das 44 visitas que chegaram por busca ou link numa página de pacote, 31 leram por mais de 10 segundos e só 4 foram para outra página. Das 18 que chegaram numa página de agente, só 2 continuaram.
5. **Poucas visitas chegam a preços ou cadastro.** Entre as visitas que não se encaixam no padrão automatizado (895), 28 viram preços e 11 abriram o cadastro. No mesmo período o banco registra 25 contas novas, 16 delas na semana de 16/nov.
6. **O site demora a abrir.** Para visitas de busca e links, o servidor leva 2,1 s (mediana) para responder e o conteúdo principal aparece em 3,0 s (mediana) e 4,6 s (1 em cada 4 visitas). O recomendado é até 0,8 s e 2,5 s.
7. **No celular quase ninguém avança.** Das 895 visitas fora do padrão automatizado, 140 foram em celular e 12 delas viram uma segunda página.
8. **O Google mostra mais, mas clica pouco.** 3.765 exibições (eram 2.426 no período anterior), 76 cliques, posição média 15. "super agent" teve 105 exibições e 1 clique (posição 24). `/agents/google-ads` teve 96 exibições e 1 clique. `/marketplace/viral-short-video-writer` é a segunda página que mais traz gente (13 cliques, posição 7,7).
9. **Não há marcos de conversão medidos nas visitas.** Nenhum evento próprio (cadastro concluído, token criado, checkout iniciado) chega ao painel de visitas, então o caminho até a conversão só pode ser lido por páginas abertas.

## Melhorias propostas, em ordem

1. **Dar um próximo passo claro às páginas de pacote e de agente.** Um bloco fixo "Instalar este pacote grátis" que leva ao Quick connect já com o pacote escolhido, mais 3 pacotes relacionados. Hoje é onde mais gente de busca chega e para.
2. **Um único botão principal na página inicial.** Manter o botão que leva a `/connect` como ação principal e rebaixar os que levam a `/agents` e `/agents/new` para links secundários; repetir o botão depois de cada bloco de prova.
3. **Acelerar a abertura das páginas.** Primeiro passo: medir no servidor o que consome os 2 segundos de resposta na página inicial e nas páginas de pacote (consultas ao banco em cada visita são a hipótese a confirmar). Depois, guardar em memória por alguns minutos os dados públicos e adiar o que não aparece na primeira tela.
4. **Tirar `/play` e o tráfego automatizado da conta.** Marcar `/play` para não ser indexada nem seguida e mostrar no painel `/admin/funnel` os números separados por "com origem" e "sem origem", para as decisões não se basearem em visitas de robôs.
5. **Medir os marcos de conversão.** Registrar no painel de visitas: cadastro concluído, token criado, primeiro pacote instalado, checkout iniciado e pago. Sem isso não dá para dizer em que etapa as pessoas param.
6. **Revisar a experiência no celular** da página inicial e das páginas de pacote (botão principal visível sem rolar, blocos de código que não estouram a tela).
7. **Melhorar títulos e descrições para a busca.** Reescrever o título e a descrição da página inicial para "super agent skills", e das páginas `/agents/google-ads` e `/community`, que aparecem bastante e quase não recebem cliques. Criar mais páginas no formato de `viral-short-video-writer`, que é a que melhor converte exibição em clique.

## Detalhes técnicos

- Itens 1 e 2: `src/routes/marketplace.$packageId.tsx`, `src/routes/agents.$slug.tsx`, `src/components/site/home/Hero.tsx`; passar o pacote ao Quick connect por parâmetro de busca na URL.
- Item 3: medir com `Server-Timing` nos loaders de `/`, `/marketplace/$packageId` e `/agents/$slug`; reaproveitar `createTtlCache` já usado em `src/lib/marketplace/list.functions.ts`; cabeçalhos de cache para páginas públicas sem sessão.
- Item 4: `head()` de `src/routes/play.tsx` com `noindex, nofollow`; filtro por `referrer_host` no painel de funil.
- Item 5: eventos `project.*` registrados em `.lovable/events.json` (o arquivo ainda não existe) e disparados nos pontos de cadastro, token, instalação e checkout.
- Item 7: `head()` das rotas citadas; nenhuma mudança de banco.
- Nenhuma mudança de preços, regras de acesso ou banco de dados.

## Não verificado

- Se as visitas sem origem são de fato robôs; a conclusão vem do padrão de comportamento.
- A causa da lentidão do servidor; o item 3 começa por medi-la.
- Quais das 25 contas novas são de clientes e quais são de teste.
