# Ativar o backend online do ARCANUM

A interface e a integração com Supabase já estão preparadas no código. Para ligar o serviço real:

1. Crie um projeto gratuito em https://supabase.com/.
2. No projeto, abra **SQL Editor**, crie uma consulta e execute todo o conteúdo de `supabase-schema.sql`.
3. Abra **Project Settings → API** e copie:
   - Project URL
   - anon / publishable key (chave pública; nunca use service_role)
4. Edite `backend-config.js` no GitHub e substitua os dois valores de exemplo:
   - `supabaseUrl`
   - `supabaseAnonKey`
5. Salve o arquivo. O GitHub Pages publica a alteração automaticamente após alguns minutos.
6. Abra o ARCANUM, crie uma conta com e-mail e senha e confirme o e-mail caso a confirmação esteja ativada no Supabase.

## O que esta integração habilita

- Cadastro, login e logout por e-mail.
- Perfil público com nome, vitórias, derrotas, pontos e divisão.
- Ranking global dos perfis cadastrados.
- Upload do avatar para o armazenamento público do projeto.
- Sincronização do progresso local com o perfil da conta.

## Limites desta etapa

- Isto ainda não cria partidas multiplayer em tempo real, salas, matchmaking, chat ou sincronização de duelo.
- A pontuação atual é enviada pelo navegador. Antes de abrir um ranking competitivo com recompensas, vitórias e capturas permanentes, a validação de resultados deve migrar para funções confiáveis no servidor.
- O ranking online só aparece depois de configurar o projeto Supabase e iniciar a sessão; antes disso, o jogo continua em modo local.
- Não publique a chave `service_role`. O frontend usa somente a chave pública anon/publishable.
