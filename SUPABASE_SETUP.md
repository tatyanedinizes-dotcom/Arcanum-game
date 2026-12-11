# Configuração do backend (Supabase)

1. Crie um projeto gratuito em https://supabase.com/dashboard.
2. Escolha um nome para o projeto e guarde a senha do banco num lugar seguro.
3. No painel do projeto, abra **SQL Editor**, crie uma consulta, cole o conteúdo de `supabase/schema.sql` e execute.
4. Em **Project Settings → API**, copie:
   - **Project URL**
   - **Publishable key** (ou a chave pública `anon`, se o painel ainda mostrar esse nome).
5. Envie esses dois valores para configurar o cliente do ARCANUM.

**Nunca envie** a senha do banco, a `service_role` key, access tokens ou códigos de recuperação. A chave pública é própria para uso no navegador; a segurança depende das políticas RLS criadas no esquema.

## O que este primeiro esquema prepara

- perfis de jogadores;
- coleção individual de cartas e evolução;
- histórico de partidas;
- estrutura de consulta para ranking global.

## O que ainda exige implementação antes de abrir o competitivo

O cliente do jogo precisa integrar cadastro/login, carregar e salvar perfil e coleção, e consultar o ranking. Resultados de partidas ranqueadas não devem ser aceitos diretamente do navegador: precisam de uma função segura no servidor que valide a partida e atualize pontos/vitórias. Multiplayer em tempo real também exige canal de sala e validação de jogadas no servidor. Até isso estar pronto, o modo atual continua sendo uma demonstração local contra IA; não anuncie partidas ranqueadas como competitivas.
