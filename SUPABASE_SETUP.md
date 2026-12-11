# Configuração do multiplayer ARCANUM

## Configuração inicial (uma vez)

1. Abra o projeto Supabase correto.
2. Entre em **SQL Editor** → **New query**.
3. No GitHub, abra `supabase-schema.sql`, copie o arquivo inteiro e execute primeiro. Ele cria perfis, coleção e ranking-base.
4. Abra `multiplayer-schema.sql`, copie o arquivo inteiro e execute em outra consulta. Ele cria salas 2×2, lugares, chat, estado compartilhado e funções RPC.
5. Em **Project Settings → API Keys**, confirme a **Project URL** e a **Publishable key** (ou chave pública anon). A configuração do cliente já está em `backend-config.js`.

Arquivos:
- [Esquema de perfis](https://github.com/tatyanedinizes-dotcom/Arcanum-game/blob/main/supabase-schema.sql)
- [Esquema multiplayer 2×2](https://github.com/tatyanedinizes-dotcom/Arcanum-game/blob/main/multiplayer-schema.sql)
- [Configuração pública](https://github.com/tatyanedinizes-dotcom/Arcanum-game/blob/main/backend-config.js)

## Como jogar

1. Cada jogador abre o site do ARCANUM e cria a sua própria conta com e-mail e senha.
2. Um jogador abre **Arena Online · 2×2** e toca em **Criar sala**.
3. Compartilha o código de seis caracteres com os outros três.
4. Os outros três entram com o código. Os lugares 1 e 2 são a Dupla A; 3 e 4 são a Dupla B.
5. Quando os quatro lugares estiverem ocupados, o anfitrião inicia a partida. Cada pessoa escolhe uma entidade e a arena sincroniza os turnos, ataques, proteção e poderes.

## Importante

- Execute os dois arquivos SQL na ordem indicada; guardar apenas a URL e a chave no site não cria as tabelas no banco.
- Use uma conta diferente por jogador.
- Esta implementação é uma sala amistosa 2×2. O estado do duelo é processado pelo navegador do anfitrião e sincronizado pelo Supabase; não use este modo para apostas, torneios com prémios ou ranking competitivo até existir validação autoritativa no servidor.
- Nunca coloque a senha do banco, `service_role` ou qualquer chave `secret` no navegador ou no GitHub.
- Se o Supabase exigir confirmação de e-mail, cada jogador deve confirmar o endereço antes de entrar.
