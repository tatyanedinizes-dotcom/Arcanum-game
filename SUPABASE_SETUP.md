# Ativar o multiplayer ARCANUM (uma vez)

A configuração do site e o cliente Supabase já estão gravados no projeto. Falta aplicar as tabelas e funções no banco.

## ÚNICO PASSO NO SUPABASE

1. Abra [o painel do seu projeto Supabase](https://supabase.com/dashboard/project/wvkdtlsqzvgazogxvmoc).
2. No menu esquerdo, entre em **SQL Editor**.
3. Toque em **New query**.
4. Abra este arquivo no GitHub: [setup-complete.sql](https://github.com/tatyanedinizes-dotcom/Arcanum-game/blob/main/setup-complete.sql).
5. Copie o conteúdo inteiro, cole no SQL Editor e toque em **Run**.
6. Aguarde a mensagem de sucesso. Se aparecer erro, envie uma captura de tela da mensagem para eu corrigir.

Esse único script cria os perfis, salas para quatro jogadores, lugares 1–4, chat da sala, estado de jogo compartilhado e funções para criar/entrar/sair/iniciar/sincronizar a partida.

## Como jogar depois da instalação

1. Cada um dos quatro jogadores abre o site e cria a sua própria conta com e-mail e senha.
2. Um jogador abre **Arena Online · 2×2** e toca em **Criar sala**.
3. Compartilha o código de seis caracteres com os outros três.
4. Os outros entram com o código. Lugares 1 e 2 são a Dupla A; 3 e 4 são a Dupla B.
5. Quando os quatro lugares estiverem ocupados, o anfitrião inicia a partida. Cada pessoa escolhe uma entidade e a arena sincroniza turnos, ataques, proteção e poderes.

## Limites importantes

- O modo 2×2 atual é amistoso. O estado é calculado no navegador do anfitrião e sincronizado pelo Supabase; ainda não é um modo competitivo seguro contra trapaças.
- Não use para apostas, torneios com prémios ou ranking competitivo até existir validação autoritativa das jogadas no servidor.
- Nunca coloque senha do banco, `service_role` ou chave `secret` no navegador ou no GitHub. A chave publishable configurada no site é a chave pública apropriada para cliente.
