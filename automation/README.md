# Thinglhang Post — Solo Telegram + n8n Newsroom Setup

Use a private **Telegram bot** (zero ban risk, no 2nd SIM) as your intake desk, and copy/forward the polished ZNN-style reply to your public WhatsApp groups.

## 1. Create Your Private Telegram Bot
1. Open Telegram and message `@BotFather` → `/newbot`.
2. Copy the **Bot Token**.
3. Message `@userinfobot` to copy your numeric **Chat ID**.

## 2. Set Environment Variables in n8n
Add these environment variables to your n8n instance:

| Variable | Example / Source |
| :--- | :--- |
| `ADMIN_TELEGRAM_CHAT_ID` | Your numeric Telegram ID from `@userinfobot` |
| `SUPABASE_URL` | Same as `NEXT_PUBLIC_SUPABASE_URL` |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase Project Settings → API → `service_role` key |
| `GEMINI_API_KEY` | Google AI Studio API key (`gemini-2.5-flash`) |
| `THINGLHANG_SITE_URL` | e.g. `https://thinglhangpost.com` (no trailing slash) |
| `WHATSAPP_WEBHOOK_SECRET` | Must match `WHATSAPP_WEBHOOK_SECRET` in your Next.js app |

> Keep `SUPABASE_SERVICE_ROLE_KEY` and `WHATSAPP_WEBHOOK_SECRET` inside n8n only — never commit them to git.

## 3. Import the Workflow
1. In n8n: **Workflows → Import from File** → select [`n8n-telegram-workflow.json`](./n8n-telegram-workflow.json).
2. Open the **Telegram Trigger**, **Download Telegram Photo**, and **Reply with WhatsApp Caption** nodes and attach your Telegram Bot credential.
3. Toggle the workflow to **Active**.

## 4. Daily Workflow
1. Forward raw news text + optional photo to your private Telegram bot.
2. Within a few seconds, n8n:
   - Uploads the photo to Supabase Storage (`news-images/whatsapp/`).
   - Rewrites the update into ZNN-style wire-service English (`headline`, `excerpt`, `body`, `whatsapp_caption`).
   - Sends it to `POST /api/whatsapp/ingest` (`status: "pending"`).
   - Replies to you with the formatted `*bold*` / `_*italic*_` WhatsApp caption.
3. Tap **Publish** in `/admin` → **WhatsApp Intake** tab, and paste/forward the bot's caption into your public WhatsApp group or channel.
