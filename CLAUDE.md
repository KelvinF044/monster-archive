@AGENTS.md

# Monster Archive

Site de fã do BABYMONSTER, sem ligação com a YG Entertainment: https://www.themonsterarchive.com. Next.js, Supabase e Vercel. O dono do projeto é o Kelvin; fale com ele em português do Brasil, de forma simples.

## Regras para todos

- Preserve o que já funciona e altere só o que foi pedido.
- Trabalhe em branch separada e teste em homologação. O endereço fixo é https://monster-archive-preview.vercel.app.
- **Nunca faça push ou merge na `main` sem o ok explícito do Kelvin.** Isso publica o site.
- **Mudanças no banco, de homologação ou oficial, só com o ok do Kelvin.**
- Não invente fatos, datas, números ou estado de publicação. Conteúdo tem fonte e revisão humana.
- Textos do site saem em português e inglês juntos (`docs/languages.md`).
- O repositório é público: nada de senhas, chaves, dados de visitantes ou pesquisas de marketing no Git.

## Agentes por área

Os agentes ficam em `.claude/agents/`. O `diretor` conversa com o Kelvin e chama os outros: `claude --agent diretor`.

Numa conversa do projeto no claude.ai não existe `--agent`. Quando o Kelvin pedir o diretor, o Claude da conversa assume o papel: segue `.claude/agents/diretor.md`, não edita código e chama os outros agentes. Não chame o `diretor` como subagente, porque assim ele não consegue fazer perguntas ao Kelvin.

- O dono de cada arquivo está em `.claude/areas.json`. Um arquivo novo fora das pastas listadas precisa entrar lá.
- Nunca dois agentes editam ao mesmo tempo os mesmos arquivos. Os que editam trabalham um de cada vez.
- Arquivos comuns (configuração, pacotes, agentes) precisam do ok do Kelvin.
- Monster Stage, quiz e ranking estão bloqueados para os agentes por enquanto.
- Com os agentes, toda alteração passa pelo `testador` antes de chegar ao Kelvin.
- Nas conversas da nuvem, quem faz o papel de diretor mantém o quadro da equipe em dia. A regra está em `diretor.md`, em "Quadro da equipe".
- `.claude/hooks/guarda.mjs` recusa, só para os agentes, edições fora da área e push na `main`. É um reforço: não tente contornar. Só roda no terminal; nas conversas da nuvem, quem confere é o testador, com `--conferir`. Não ponha `hooks` nos arquivos dos agentes: a nuvem deixa de carregá-los.
