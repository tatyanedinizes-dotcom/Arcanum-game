# ARCANUM — A Guerra das Entidades

Protótipo web original de duelo estratégico de cartas, em português.

## Como testar

Abra `index.html` em um navegador moderno. Escolha um dos três grimórios e entre na arena contra o Oráculo.

## Conteúdo desta fase

- Três arquétipos iniciais: Arcanos Maiores, Demônios e Deusas.
- Três decks de 22 cartas; cada deck distribui todas as entidades cadastradas antes de repetir cópias para completar as 22 posições. A coleção apresenta apenas personagens únicos, com atributos e habilidade.
- Duelo local contra o Oráculo, uma IA controlada pelo navegador.
- Ficha do adversário na arena: grimório, estilo e nível de desafio.
- Painel tático opcional: ranking e pontos simulados do Oráculo, força total no campo, variação após as jogadas, atributos ATQ/DEF e habilidades de cada entidade revelada.
- Sugestão de confronto: compara o ATQ das suas entidades com a DEF dos alvos visíveis para apontar uma oportunidade ou alertar sobre um ataque arriscado.
- Quadro de classificação demonstrativo com pontos locais; não é ranking online e não reúne jogadores reais.
- Compra, invocação em ataque, posicionamento defensivo, combate e pontos de vida.
- Mercado visual de artefatos específicos para cada grimório, com bônus de ATQ/DEF.

## Ainda não implementado

Contas e ranking global sincronizado em servidor, multiplayer online, regras completas de duelo, magias/armadilhas funcionais, fusões e invocações especiais, missões, captura permanente de cartas, economia persistente, equipamentos, evolução RPG e ranking online entre jogadores.

Este projeto é independente do jogo Imperatriz. A fase atual é uma base inicial para testar o fluxo de duelo; não representa ainda a versão final.

## Sistema de Ressurgimento

- Altar: quando a mão e o deck ficam vazios, recupera três cartas temporárias básicas uma vez por duelo.
- Missão de recuperação: concede dois fragmentos uma vez por duelo; o saldo fica salvo no navegador.
- Forja: consome cinco fragmentos para adicionar uma carta básica ao deck da partida atual.
- Biblioteca dos Arcanos: empresta três cartas para treinamento; são temporárias e não contam para ranking nem captura.
- Cartas de sobrevivência têm atributos modestos e são identificadas separadamente.

## Preparação do backend

O esquema inicial do Supabase está em `supabase/schema.sql`. Siga `SUPABASE_SETUP.md` para criar o projeto e preparar perfis, coleção e a base do ranking. A integração de login, sincronização e validação segura de partidas ainda precisa ser concluída antes de habilitar o ranking competitivo.
