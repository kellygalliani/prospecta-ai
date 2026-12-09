# Design · Prospecta AI

O app segue o **design system da Viver de IA** (https://viver-de-ia-ds.vercel.app). Os tokens oficiais estão
copiados em `src/styles/via/` (plugin `viver-de-ia-design`, commit `d717c35` do repo `viver-de-ia-ds`) e os
nomes do shadcn (`primary`, `card`, `muted`, `accent`...) apontam para eles em `src/index.css`. Um componente
shadcn novo herda o DS sem ajuste.

A referência visual do painel foi gerada no AIDesigner (modo inspire sobre o site do DS, run
`5f5c2b50-ed86-40d4-b8a3-68f8107fe50c`) e portada para `src/pages/Dashboard.tsx` e o shell.

## Regras que não se negociam

1. **Claro primeiro.** Branco e off-white (`#F7F8FA`) são a tela. Navy `#0A1F3B` é a única cor de marca. O
   escuro é escolha do usuário (botão no cabeçalho, `data-theme="dark"`), nunca o ponto de partida.
2. **Paleta restrita.** Sem dourado, âmbar, amarelo, roxo, ciano, magenta ou neon, em nenhum nível. Coral
   (`destructive`) só para erro e ação destrutiva. Verde (`success`) só para status ao vivo e check.
   Aviso fica na família navy (`warning` é azul-aço). Categorias usam a rampa `chart-1..5`
   (navy → azul-aço → névoa), sempre com rótulo.
3. **Geist** como família única; **Geist Mono** em números, horários, eyebrows e cabeçalho de tabela. Sem itálico.
4. **Vidro sobre claro.** A página tem atmosfera radial (no `body`); o card de vidro (`glass-card`, e o
   `<Card>` do shadcn já é um) tem gradiente, hairline, linha de luz no topo e sombra pela tinta navy.
   Vidro não vai em tabela densa nem empilha sobre vidro.
5. **Pill canônica**: 11px, minúscula, peso 500, sem bolinha decorativa (`<Badge>`, `.badge-status`, `.pill`).
   Bolinha só em status ao vivo real (`.pulse-dot`).
6. **Um destaque navy por tela** (`.via-hero-navy`), para o próximo passo.
7. **Banidos**: barra lateral colorida em card ou item, anel colorido em avatar, Sparkles, emoji decorativo,
   exclamação, CAPS em botão, sombra preta genérica, borda grossa como contorno de card.

## Peças prontas

| Uso | Onde |
| --- | --- |
| Cabeçalho de página (eyebrow, título, ações) | `components/layout/PageHeader.tsx` |
| Métrica em vidro | `components/layout/MetricCard.tsx` |
| Marca (monograma oficial) | `components/layout/BrandLogo.tsx` · `public/brand/` |
| Busca Cmd+K e tema | `components/layout/AppHeader.tsx` · `lib/theme.ts` |
| Menu (fonte única para sidebar e Cmd+K) | `lib/navigation.ts` |
| Card clicável que sobe 2px | `lift` |
| Linha de lista que lava de navy | `row-wash` (`data-selected="true"` para a selecionada) |
| Rótulo de seção | `eyebrow` |

| Elemento | Classe |
| --- | --- |
| Título de página | `PageHeader` (30px, peso 500, tracking -0.032em) |
| Título de card | `text-[14px] font-semibold tracking-[-0.012em]` |
| Número de métrica | `text-[32px] font-medium tracking-[-0.035em] tabular-nums` |
| Meta / data | `font-mono text-[12px] text-[var(--via-ink-3)]` |
| Corpo | `text-[13.5px]` a `text-[14px]`, `text-muted-foreground` para o secundário |

Raios: botão e pill `rounded-full`, input `rounded-[10px]`, menu `rounded-[14px]`, card `rounded-[20px]`,
herói `rounded-[28px]`; filho um degrau abaixo do pai. Movimento 180–260 ms em `ease-snap`, só
`transform` e `opacity`; `prefers-reduced-motion` desliga tudo (já nos tokens).

## Atualizar os tokens

Quando o DS mudar, copie de novo `colors_and_type.css` (como `tokens.css`), `surfaces.css` e `data.css` de
`viver-de-ia-ds/plugins/viver-de-ia/skills/viver-de-ia-design/` para `src/styles/via/` e confira os valores
HSL em `src/index.css` contra `--via-*`.
