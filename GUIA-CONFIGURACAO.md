# Semester Planner ADS 3.0

HTML, CSS e JavaScript puros. Não precisa de Node.js, npm ou terminal.

## Estrutura
- index.html: entrada
- css/styles.css: identidade Lavender Tech
- js/config.js: chaves do Supabase
- js/modules.js: módulos e campos
- js/app.js: telas, login e cadastro
- supabase/schema.sql: banco e segurança
- manifest.webmanifest, sw.js, icons/: PWA

## 1. Supabase
1. Crie um projeto em supabase.com.
2. Em SQL Editor, cole o conteúdo de `supabase/schema.sql` e execute.
3. Copie a Project URL e a chave pública (publishable ou anon) para `js/config.js`.

## 2. GitHub Pages
1. Crie um repositório no GitHub.
2. Em "Add file > Upload files", envie o CONTEÚDO desta pasta (index.html na raiz).
3. Em Settings > Pages, escolha "Deploy from a branch", branch main, pasta / (root).
4. Aguarde e copie o endereço `https://usuario.github.io/repositorio/`.

## 3. Login
1. No Supabase, em Authentication > URL Configuration, coloque esse endereço em Site URL e Redirect URLs.
2. Abra o site, crie sua conta e confirme o e-mail.
3. Depois, desative novos cadastros nas configurações de Authentication (Allow new users to sign up).

## 4. Celular
- Android (Chrome): menu > Instalar app ou Adicionar à tela inicial.
- iPhone (Safari): Compartilhar > Adicionar à Tela de Início.

## Limites
- Precisa de internet para entrar, ler e salvar dados.
- Não há recuperação de senha na tela.
- As metas não zeram sozinhas a cada semana: edite o campo "Feito".
