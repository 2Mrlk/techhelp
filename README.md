# 🖥️ TechHelp Lab — Projeto Final Mobile II (Aluno 27)

Técnicos de informática da escola registram rapidamente mensagens de erro das telas dos computadores dos laboratórios, com foto.

**Stack:** React + Vite + Tailwind + Capacitor 8 (`@capacitor/camera`) + Supabase (Auth + PostgreSQL)

## Telas (Mobile-First / Thumb Zone)
1. **Login** — entrar / criar conta (Supabase Auth)
2. **Chamados** — lista com filtro por status; editar status/resumo; excluir os seus
3. **Fotografar Erro** — câmera nativa + laboratório, máquina e resumo

| Login | Chamados | Fotografar Erro |
|---|---|---|
| ![Login](docs/login.jpeg) | ![Chamados](docs/chamados.jpeg) | ![Fotografar Erro](docs/fotografar-erro.jpeg) |

## CRUD — tabela `tickets_ti`
| Operação | Onde |
|---|---|
| Create | Fotografar Erro → Abrir chamado |
| Read | Chamados |
| Update | Lápis (status Aberto / Em andamento / Resolvido, resumo) |
| Delete | Lixeira (só o autor) |

## 1. Supabase
1. Crie um projeto em https://supabase.com
2. **SQL Editor → New query**: cole `supabase/schema.sql` → **Run**
3. **Authentication → Providers → Email**: desative **Confirm email** (teste rápido)
4. **Project Settings → API**: copie *Project URL* e *anon public key*
5. `cp .env.example .env` e preencha

## 2. Rodar
```bash
npm install
npm run dev
```

## 3. Android
```bash
npm run build
npx cap sync android
npx cap open android
```
APK: `android/app/build/outputs/apk/debug/app-debug.apk`

## 4. GitHub (First Commit + APK automático)
```bash
git init && git add . && git commit -m "feat: first commit TechHelp Lab"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/mvp-aluno27-techhelp.git
git push -u origin main
```
Crie os secrets `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` em Settings → Secrets and variables → Actions. O APK sai em Actions → `techhelp-apk`.
