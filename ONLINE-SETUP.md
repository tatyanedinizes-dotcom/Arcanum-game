# Ativar o backend online do ARCANUM

A interface e a integração com Supabase já estão preparadas no código. Para ligar o serviço real:

1. Crie um projeto gratuito em https://supabase.com/.
2. No projeto, abra **SQL Editor**, crie uma consulta e execute todo o conteúdo de `supabase-schema.sql`.
3. Em seguida, execute também todo o conteúdo de `multiplayer-schema.sql`. Esse segundo arquivo prepara as tabelas e funções seguras para salas de até quatro jogadores (criar, entrar e sair).
4. Abra **Project Settings → API** e copie:
   - Project URL
   - anon / publishable key (chave pública; nunca use service_role)
5. Edite `backend-config.js` no GitHub e substitua os dois valores de exemplo:
   - `supabaseUrl`
   - `supabaseAnonKey`
6. Salve o arquivo. O GitHub Pages publica a alteração automaticamente após alguns minutos.
7. Abra o ARCANUM, crie uma conta com e-mail e senha e confirme o e-mail caso a confirmação esteja ativada no Supabase.

## O que esta integração habilita

- Cadastro, login e logout por e-mail.
- Perfil público com nome, vitórias, derrotas, pontos e divisão.
- Ranking global dos perfis cadastrados.
- Upload do avatar para o armazenamento público do projeto.
- Sincronização do progresso local com o perfil da conta.

## Limites desta etapa

- O esquema `multiplayer-schema.sql` prepara o banco para salas de quatro jogadores, mas a interface de sala e a sincronização das ações de combate ainda precisam ser ligadas ao banco no frontend. Não anuncie partidas online como jogáveis até essa integração e os testes terminarem.
- O chat e a voz também precisam ser conectados ao canal autenticado da sala.
- A pontuação atual é enviada pelo navegador. Antes de abrir um ranking competitivo com recompensas, vitórias e capturas permanentes, a validação de resultados deve migrar para funções confiáveis no servidor.
- O ranking online só aparece depois de configurar o projeto Supabase e iniciar a sessão; antes disso, o jogo continua em modo local.
- Não publique a chave `service_role`. O frontend usa somente a chave pública anon/publishable.
