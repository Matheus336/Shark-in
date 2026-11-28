# Shark-In app

## Rodar no Expo Go

1. Instale as dependências com `bun install`.
2. Crie `.env` a partir de `.env.example` e preencha as variáveis públicas do Supabase.
3. No terminal, dentro da pasta `app`, rode `bun run start` e leia o QR code com o app Expo Go no celular. O computador e o celular devem estar na mesma rede Wi-Fi.

O login e o cadastro usam e-mail e senha. O login com Google está temporariamente desativado no app.

## Supabase e dados

O app usa Supabase Auth, Postgres Data API e Storage diretamente. Configure `EXPO_PUBLIC_SUPABASE_URL` e `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` em `.env`. No SQL Editor do Supabase, execute as migrações em `supabase/migrations` conforme indicado em [supabase/README.md](./supabase/README.md). Reinicie o Expo após alterar `.env`.

Não adicione chaves secretas ou `service_role` ao app ou ao bundle Expo.
