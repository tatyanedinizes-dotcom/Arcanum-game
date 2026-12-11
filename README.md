# ARCANUM — A Guerra das Entidades

Protótipo web original de duelo estratégico de cartas, em português.

## Como testar

Abra `index.html` em um navegador moderno. Escolha um dos três grimórios, selecione sua equipe e entre na arena contra o Oráculo.

## Os 66 personagens

- **22 Arcanos Maiores:** O Louco, O Mago, A Sacerdotisa, A Imperatriz, O Imperador, O Hierofante, Os Enamorados, O Carro, A Justiça, O Eremita, A Roda da Fortuna, A Força, O Enforcado, A Morte, A Temperança, O Diabo, A Torre, A Estrela, A Lua, O Sol, O Julgamento e O Mundo.
- **22 Demônios:** Belial, Astaroth, Lilith, Abaddon, Baal, Mammon, Asmodeus, Samael, Leviatã, Belzebu, Azazel, Paimon, Aamon, Andras, Buer, Furfur, Gremory, Marchosias, Raum, Sitri, Valak e Agares.
- **22 Deusas:** Sekhmet, Ísis, Hécate, Atena, Kali, Perséfone, Iemanjá, Freyja, Inanna, Amaterasu, Morrigan, Brigid, Ártemis, Deméter, Afrodite, Bastet, Nut, Maat, Tiamat, Ereshkigal, Oxum e Durga.

Cada personagem possui descrição, ATQ, DEF e uma habilidade exclusiva. As habilidades incluem fortalecimento, dano direto, efeitos em área, enfraquecimento, cura, drenagem e compra de cartas. O deck de jogo mantém 22 cartas e distribui as entidades antes de repetir cópias; a coleção apresenta os 66 personagens sem duplicatas.

## Identidade visual

- 18 personagens principais usam ilustrações SVG dedicadas já presentes em `characters.svg`.
- Os demais retratos são vetoriais gerados no navegador, com variações de paleta, silhueta, adereços e símbolos por grimório.
- As cartas e a coleção exibem o nome e a descrição da habilidade.

## Sistemas existentes

- Duelo local contra o Oráculo, uma IA controlada pelo navegador.
- Ficha do adversário na arena: grimório, estilo e nível de desafio.
- Painel tático opcional com força no campo, variação após as jogadas, atributos ATQ/DEF e habilidades reveladas.
- Sugestão de confronto baseada no ATQ das suas entidades e na DEF dos alvos visíveis.
- Quadro de classificação demonstrativo com pontos locais; não é ranking online e não reúne jogadores reais.
- Mercado visual de artefatos específicos para cada grimório, com bônus de ATQ/DEF.
- Sistema de Ressurgimento com altar, missões, forja e cartas emprestadas.

## Regras de duração

O duelo tem duração mínima de 40 minutos e não possui limite máximo de tempo. Os efeitos de estado são exibidos junto ao combatente, mostram os turnos restantes e expiram restaurando exatamente os atributos reduzidos. Cada entidade também possui recarga individual de habilidade: poderes de controle e congelamento levam normalmente 4 turnos (5 quando atingem múltiplos alvos), efeitos de silêncio/maldição 4, efeitos de dano contínuo ou enfraquecimento 3 e habilidades comuns 2–3. A recarga avança apenas nos turnos do próprio dono da carta, aparece na carta da arena e desativa o botão até o poder voltar. A carta continua podendo atacar enquanto a habilidade recarrega.

## Ainda não implementado

Multiplayer online validado em servidor, ranking global competitivo, captura permanente de cartas, progressão completa de personagem, missões de campanha, fusões e invocações especiais. O backend Supabase tem estrutura inicial, mas precisa de configuração e validação segura antes de habilitar partidas competitivas.

Este projeto é independente do jogo Imperatriz.

## Efeitos de personalidade e controle

As 66 entidades possuem um efeito de estado adicional, além da habilidade principal. Os efeitos incluem encantamento, embriaguez, medo, paralisia, sono, congelamento, veneno, queimadura, silêncio, cegueira, raízes, lentidão e exposição. Os estados têm duração e alvos definidos, podem impedir ataques ou habilidades, reduzir atributos e causar dano ao longo dos turnos. Exemplos: Os Enamorados inebriam até duas entidades inimigas; Afrodite encanta até duas e impede seus ataques por dois turnos; Iemanjá congela e enfraquece até duas cartas com o Redemoinho da Rainha. As marcas aumentam em 250 a força do próximo confronto contra o alvo, efeitos de veneno/queimadura/ maldição causam dano por turno, e silêncio bloqueia habilidades.


## Configuração do multiplayer 2×2 (Supabase)

1. Crie um projeto no Supabase (ou abra um projeto existente).
2. No painel do projeto, copie **Project URL** e a chave **anon/public** em Project Settings → API.
3. No SQL Editor, execute primeiro `supabase-schema.sql` (raiz do repositório).
4. Em seguida, execute `supabase/multiplayer-2v2.sql`.
5. Em Project Settings → API, confirme que a API está habilitada. O script adiciona salas, lugares, eventos e tabelas à publicação `supabase_realtime`.
6. Edite `backend-config.js` e substitua os dois textos `COLE_AQUI...` pela Project URL e pela chave **anon/public**. Nunca use `service_role` no navegador.
7. Aguarde o GitHub Pages publicar e abra o jogo. Crie uma conta, faça login, abra **ARENA ONLINE · 2×2**, crie uma sala e compartilhe o código com mais três jogadores.

A sala aceita quatro contas autenticadas. Os lugares 1 e 2 formam a Dupla A; os lugares 3 e 4 formam a Dupla B. O anfitrião inicia quando os quatro lugares estiverem ocupados. O painel oferece atualização em tempo real da sala e chat persistido.

**Estado honesto da implementação:** esta entrega prepara a infraestrutura de sala 2×2, lugares, início, chat e API de sincronização (`window.ArcanumOnline.publishState` / `onGameState`). A lógica atual do duelo contra o Oráculo ainda não foi convertida integralmente para um motor de partida autoritativo compartilhado entre os quatro navegadores. Portanto, não anuncie partidas competitivas sincronizadas como prontas até essa integração e os testes com quatro contas serem concluídos.
