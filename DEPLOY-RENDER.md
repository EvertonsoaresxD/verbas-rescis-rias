# 🚀 Guia de Deploy — Verbas Rescisórias no Render.com (GRATUITO)

## Por que Render.com?
- **Plano gratuito permanente** para Web Services (não expira)
- HTTPS automático (SSL grátis)
- Deploy automático via GitHub (push → deploy)
- PostgreSQL gratuito por 90 dias (depois ~$7/mês ou migrar para Supabase free)
- Sem necessidade de cartão de crédito para o plano Free

---

## PASSO 1 — Subir o código no GitHub

### 1.1 — Criar conta no GitHub (se não tiver)
Acesse: https://github.com/signup

### 1.2 — Criar um repositório novo
1. Clique em **New repository**
2. Nome: `verbas-rescisórias` (ou qualquer nome)
3. Deixe **privado** (Private) — seu sistema terá login/senha
4. Clique em **Create repository**

### 1.3 — Enviar o código para o GitHub
Abra o terminal (CMD ou PowerShell) na pasta do projeto:

```bash
# Acesse a pasta do projeto
cd "C:\Users\evert\Downloads\Verbas Rescisórias — Sistema Gamificado (1)"

# Iniciar repositório Git (se ainda não existir)
git init

# Adicionar todos os arquivos
git add .

# Primeiro commit
git commit -m "Verbas Rescisórias — Sistema Gamificado v1.0"

# Conectar ao GitHub (substitua SEU_USUARIO pelo seu usuário GitHub)
git remote add origin https://github.com/SEU_USUARIO/verbas-rescisórias.git

# Enviar código
git push -u origin main
```

> **Dica:** Se pedir autenticação, use seu usuário e um **Personal Access Token**
> (GitHub → Settings → Developer settings → Personal access tokens → Generate new token)

---

## PASSO 2 — Criar conta no Render.com

1. Acesse: https://render.com
2. Clique em **Get Started for Free**
3. Escolha **Sign up with GitHub** (mais fácil — conecta automaticamente)
4. Autorize o Render.com a acessar seus repositórios

---

## PASSO 3 — Criar o Web Service

1. No painel do Render, clique em **New +** → **Web Service**
2. Na lista de repositórios, encontre `verbas-rescisórias`
3. Clique em **Connect**

### 3.1 — Configurações do serviço

| Campo | Valor |
|-------|-------|
| **Name** | verbas-rescisórias |
| **Region** | Ohio (US East) ou São Paulo (se disponível) |
| **Branch** | main |
| **Runtime** | Node |
| **Build Command** | `npm install && npm run build` |
| **Start Command** | `node dist/index.cjs` |
| **Plan** | **Free** |

### 3.2 — Variáveis de ambiente (OBRIGATÓRIO)

Na seção **Environment Variables**, adicione:

| Key | Value |
|-----|-------|
| `NODE_ENV` | `production` |
| `JWT_SECRET` | Clique em **Generate** (o Render cria um valor seguro automaticamente) |
| `PORT` | `10000` |

> ⚠️ **IMPORTANTE:** O `JWT_SECRET` deve ser forte e único. Use o botão **Generate** do Render.

### 3.3 — Criar o serviço
Clique em **Create Web Service**

O Render vai:
1. Clonar seu código do GitHub
2. Rodar `npm install && npm run build`
3. Iniciar o servidor
4. Fornecer uma URL como: `https://verbas-rescisórias.onrender.com`

---

## PASSO 4 — Aguardar o deploy (3–5 minutos)

Você verá os logs em tempo real. Quando aparecer:
```
Server listening on port 10000
```
O sistema está online!

---

## PASSO 5 — Acessar o sistema

Sua URL será algo como:
```
https://verbas-rescisórias.onrender.com
```

O sistema abrirá direto na **tela de login**. 

### Criar o primeiro usuário:
1. Clique em **Criar conta**
2. Preencha nome, e-mail institucional (ex: seu e-mail FACCAT), senha
3. Pronto! Você está dentro do sistema.

---

## ⚠️ Limitações do Plano Gratuito

| Limitação | Detalhe |
|-----------|---------|
| **Sleep após 15 min** | O servidor "dorme" se não houver acessos. O primeiro acesso após inatividade demora ~30s para "acordar". |
| **750h/mês** | Suficiente para uso acadêmico (24h × 31 dias = 744h) |
| **Sem banco de dados permanente** | Dados são em memória — reiniciar o servidor apaga usuários/histórico |
| **Sem domínio customizado grátis** | URL fica como `.onrender.com` |

### Solução para dados permanentes (recomendado futuro):
Criar um PostgreSQL no Render (gratuito por 90 dias) ou usar **Supabase** (free tier ilimitado):
1. Render: New + → PostgreSQL → Free → Copiar **Internal Database URL**
2. Adicionar `DATABASE_URL` nas variáveis de ambiente do serviço
3. Código já preparado para aceitar PostgreSQL (basta configurar o `DATABASE_URL`)

---

## PASSO 6 — Deploy automático (todo push atualiza o site)

Com o Render conectado ao GitHub, sempre que você fizer:
```bash
git add .
git commit -m "atualização"
git push
```
O Render detecta automaticamente e faz novo deploy. Incrível!

---

## 🔄 Atualizar localmente e re-fazer deploy

Se precisar atualizar o sistema localmente:
```bash
# 1. Fazer as alterações nos arquivos

# 2. Testar localmente
npm run dev

# 3. Enviar para o GitHub
git add .
git commit -m "descrição da atualização"
git push

# O Render faz o resto automaticamente!
```

---

## 🆘 Problemas comuns

### "Build failed" no Render
- Verifique se o `package.json` tem os scripts `build` e `start`
- Verifique os logs de build no painel do Render

### "Application error" após deploy
- Verifique se `JWT_SECRET` está configurado nas variáveis de ambiente
- Verifique se `PORT=10000` está configurado

### "Service unavailable" (demora para responder)
- Normal no plano Free — o servidor dormiu. Aguarde 30 segundos e tente de novo.

---

## 📊 Alternativas gratuitas ao Render.com

| Plataforma | Vantagens | Desvantagens |
|-----------|-----------|--------------|
| **Railway.app** | Sem sleep, $5 free credits/mês | Créditos podem acabar |
| **Fly.io** | Rápido, sem sleep, 3 VMs grátis | Mais complexo de configurar |
| **Vercel** | Ultra rápido, sem sleep | Apenas serverless (não ideal para este projeto) |
| **Supabase** | BD gratuito permanente | Apenas banco de dados |

**Recomendação:** Render.com + Supabase (banco gratuito permanente).

---

*Sistema desenvolvido para FACCAT — Prática de Processo do Trabalho 2026/1*
*Prof.ª Me. Angela Kirschner*
