# Deploy Supabase to Render + Connect to Vercel

> ⚠️ **Heads‑up**: Self-hosting the full Supabase stack on Render’s free tier is challenging. Render free services sleep after 15 minutes of inactivity, and each Supabase component (Kong, GoTrue, PostgREST, Realtime, Storage, etc.) must run as its own service. Expect to upgrade to Render’s paid plan (~$7+/service/month) for production reliability. The guide below shows how to prototype on Render using their free tier plus manual wake-ups.

---

## 1. Render Architecture Overview

Render does not support `docker-compose` directly. You must deploy each container as a separate Render service. You will create:

| Supabase Component | Render Service Type | Purpose |
| ------------------ | ------------------- | ------- |
| `db` (Postgres) | **Managed PostgreSQL** | Primary database |
| `kong` | Web Service (Docker) | API gateway (public) |
| `auth` | Private Service (Docker) | GoTrue auth server |
| `rest` | Private Service (Docker) | PostgREST |
| `realtime` | Private Service (Docker) | Realtime server |
| `storage` | Private Service (Docker) | Storage API |
| `imgproxy` | Private Service (Docker) | Image proxy |
| `functions` | Private Service (Docker) | Edge Functions runtime |
| `analytics` | Private Service (Docker) | Logflare |
| `studio` | Web Service (Docker) | Supabase Studio (restricted access)

Because Render free tier sleeps services, expect to:
- Manually wake services when idle
- Lose analytics/log data when services restart
- Handle cold-start latency

For production, consider **Supabase Cloud** or **Railway** where multi-container is simpler.

---

## 2. Prepare Environment Variables

1. Copy `.env.example` to `.env` and generate new secrets:
   ```powershell
   cd c:/Users/EthFR/Downloads/supabase-master/supabase-master/docker
   node generate-keys.js
   ```

2. Record outputs:
   - `JWT_SECRET`
   - `ANON_KEY`
   - `SERVICE_ROLE_KEY`
   - `DASHBOARD_PASSWORD`
   - `SECRET_KEY_BASE`
   - `VAULT_ENC_KEY`
   - `PG_META_CRYPTO_KEY`
   - `LOGFLARE_*`

3. Update `.env` for production:
   - Use your own admin credentials
   - Set `ENABLE_EMAIL_AUTOCONFIRM=true` (until SMTP configured)
   - Replace all `localhost` URLs with placeholders (you’ll update after Render gives domains)

Keep the `.env` handy; you’ll paste values into Render.

---

## 3. Create `render.yaml` Blueprint

Render blueprints define multiple services in a single file. Create **`render.yaml`** in the `docker/` folder:

```yaml
services:
  - type: web
    name: supabase-kong
    env: docker
    dockerfilePath: ./dockerfiles/kong.Dockerfile
    buildCommand: ""
    startCommand: ""
    envVars:
      - key: KONG_HTTP_PORT
        value: "8000"
      - key: KONG_HTTPS_PORT
        value: "8443"
      - fromGroup: supabase-shared
    plan: free
    healthCheckPath: /

  - type: web
    name: supabase-studio
    env: docker
    dockerfilePath: ./dockerfiles/studio.Dockerfile
    envVars:
      - fromGroup: supabase-shared
    plan: free

  - type: private-service
    name: supabase-auth
    env: docker
    dockerfilePath: ./dockerfiles/auth.Dockerfile
    envVars:
      - fromGroup: supabase-shared
    plan: free

  - type: private-service
    name: supabase-rest
    env: docker
    dockerfilePath: ./dockerfiles/rest.Dockerfile
    envVars:
      - fromGroup: supabase-shared
    plan: free

  - type: private-service
    name: supabase-realtime
    env: docker
    dockerfilePath: ./dockerfiles/realtime.Dockerfile
    envVars:
      - fromGroup: supabase-shared
    plan: free

  - type: private-service
    name: supabase-storage
    env: docker
    dockerfilePath: ./dockerfiles/storage.Dockerfile
    envVars:
      - fromGroup: supabase-shared
    plan: free

  - type: private-service
    name: supabase-imgproxy
    env: docker
    dockerfilePath: ./dockerfiles/imgproxy.Dockerfile
    envVars:
      - fromGroup: supabase-shared
    plan: free

  - type: private-service
    name: supabase-functions
    env: docker
    dockerfilePath: ./dockerfiles/functions.Dockerfile
    envVars:
      - fromGroup: supabase-shared
    plan: free

  - type: private-service
    name: supabase-analytics
    env: docker
    dockerfilePath: ./dockerfiles/analytics.Dockerfile
    envVars:
      - fromGroup: supabase-shared
    plan: free

  - type: postgres
    name: supabase-db
    databaseName: postgres
    plan: free

envVarGroups:
  - name: supabase-shared
    envVars:
      - key: POSTGRES_HOST
        fromService: supabase-db
      - key: POSTGRES_PORT
        value: "5432"
      - key: POSTGRES_DB
        value: postgres
      - key: POSTGRES_USER
        value: supabase_admin
      - key: POSTGRES_PASSWORD
        sync: false
      - key: JWT_SECRET
        sync: false
      - key: ANON_KEY
        sync: false
      - key: SERVICE_ROLE_KEY
        sync: false
      - key: DASHBOARD_USERNAME
        value: admin
      - key: DASHBOARD_PASSWORD
        sync: false
      - key: SECRET_KEY_BASE
        sync: false
      - key: VAULT_ENC_KEY
        sync: false
      - key: PG_META_CRYPTO_KEY
        sync: false
      - key: LOGFLARE_PUBLIC_ACCESS_TOKEN
        sync: false
      - key: LOGFLARE_PRIVATE_ACCESS_TOKEN
        sync: false
      - key: SITE_URL
        sync: false
      - key: API_EXTERNAL_URL
        sync: false
      - key: SUPABASE_PUBLIC_URL
        sync: false
      - key: KONG_HTTP_PORT
        value: "8000"
      - key: KONG_HTTPS_PORT
        value: "8443"
      - key: IMGPROXY_ENABLE_WEBP_DETECTION
        value: "true"
      - key: FUNCTIONS_VERIFY_JWT
        value: "false"
      - key: ENABLE_EMAIL_AUTOCONFIRM
        value: "true"
      - key: ENABLE_EMAIL_SIGNUP
        value: "true"
      - key: ENABLE_PHONE_SIGNUP
        value: "false"
      - key: ENABLE_PHONE_AUTOCONFIRM
        value: "false"
      - key: SMTP_ADMIN_EMAIL
        value: admin@example.com
      - key: SMTP_HOST
        value: localhost
      - key: SMTP_PORT
        value: "2500"
      - key: SMTP_USER
        value: null
      - key: SMTP_PASS
        value: null
      - key: SMTP_SENDER_NAME
        value: Supabase
      - key: MAILER_URLPATHS_INVITE
        value: /auth/v1/verify
      - key: MAILER_URLPATHS_CONFIRMATION
        value: /auth/v1/verify
      - key: MAILER_URLPATHS_RECOVERY
        value: /auth/v1/verify
      - key: MAILER_URLPATHS_EMAIL_CHANGE
        value: /auth/v1/verify
      - key: PGRST_DB_SCHEMAS
        value: public,storage,graphql_public
      - key: JWT_EXPIRY
        value: "3600"
```

### Notes
- Render needs Dockerfiles. Copy each official image reference into a lightweight Dockerfile (see Section 4).
- `sync: false` means you’ll set the value manually in the dashboard.
- Free plan can only run a limited number of services concurrently. Expect to upgrade or selectively run core services only (`auth`, `rest`, `realtime`, `storage`, `kong`, `db`).

---

## 4. Create Minimal Dockerfiles

Render pulls from your repository, so create lightweight Dockerfiles that mirror the Compose images. In `docker/dockerfiles/`, create:

Example `kong.Dockerfile`:
```dockerfile
FROM kong:2.8.1
COPY volumes/api/kong.yml /home/kong/temp.yml
ENTRYPOINT ["bash", "-c", "eval \"echo \\\"$$(cat ~/temp.yml)\\\"\" > ~/kong.yml && /docker-entrypoint.sh kong docker-start"]
```

Example `auth.Dockerfile`:
```dockerfile
FROM supabase/gotrue:v2.180.0
```

Repeat for each service (rest, realtime, storage, imgproxy, functions, analytics, studio). Some services need mounted volumes locally (storage, functions). On Render free tier, persistent volumes are not available; expect data loss on redeploy. For production, use Render persistent disks (paid).

---

## 5. Deploy on Render

1. **Push to GitHub** (Render pulls from Git):
   ```powershell
   cd c:/Users/EthFR/Downloads/supabase-master/supabase-master
   git init
   git add docker
   git commit -m "Self-hosted Supabase on Render"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/supabase-render
   git push -u origin main
   ```

2. **Create Render Account**: https://render.com

3. **Launch Blueprint**:
   - Dashboard → "New" → "Blueprint"
   - Connect GitHub repo
   - Select `render.yaml`
   - Render will create services

4. **Set Environment Variables**:
   - After creation, go to **Environment Groups** → `supabase-shared`
   - Fill in blank values from `.env`
   - Save and redeploy services that depend on them

5. **Provision Managed PostgreSQL**:
   - Render will create `supabase-db`
   - Copy connection string if needed

6. **Order of Startup**:
   - Start `supabase-db`
   - Start private services (`auth`, `rest`, `realtime`, etc.)
   - Start `supabase-kong`
   - Start `supabase-studio`

7. **Set Public URL**:
   - `supabase-kong` public domain: `https://supabase-kong.onrender.com`
   - `supabase-studio` public domain: `https://supabase-studio.onrender.com`

---

## 6. Update URLs and Keys

After Render assigns domains:

1. Update environment group values:
   ```env
   SITE_URL=https://your-frontend.vercel.app
   API_EXTERNAL_URL=https://supabase-kong.onrender.com
   SUPABASE_PUBLIC_URL=https://supabase-kong.onrender.com
   ADDITIONAL_REDIRECT_URLS=https://your-frontend.vercel.app/**
   ```

2. Restart `auth`, `rest`, `storage`, `functions`, `studio`, and `kong` so they pick up new values.

---

## 7. Connect Vercel Frontend

1. In Vercel project **Environment Variables**:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://supabase-kong.onrender.com
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key   # optional, server-side only
   ```

2. Install Supabase client and configure as usual (see `SETUP_GUIDE.md`).

3. Deploy Vercel project (`vercel --prod` or Git push).

---

## 8. Rendering Supabase Studio

- Access: `https://supabase-studio.onrender.com`
- Log in with `DASHBOARD_USERNAME` and `DASHBOARD_PASSWORD`
- Invite yourself manually if email isn’t configured

If invites fail due to SMTP, enable auto-confirm and use password auth.

---

## 9. Limitations & Tips

- **Sleeping Services**: Free web/private services sleep after 15 minutes; wake via Render dashboard or HTTP request (curl)
- **No persistent volumes** on free tier → Storage buckets and analytics reset on deploy; use paid persistent disks for reliability
- **Resource Limits**: Each free service = 512MB RAM; consider disabling non-essential services (analytics, imgproxy) for testing
- **Manual Scaling**: Monitor CPU/memory usage in Render dashboard
- **Backups**: Render free PostgreSQL drops data after 90 days; upgrade or schedule exports
- **HTTPS**: Render handles TLS automatically for `onrender.com` domains

---

## 10. Troubleshooting

| Issue | Fix |
| ----- | --- |
| `dial tcp: lookup ... no such host` | Ensure dependent services are running and environment group has correct host values |
| `JWT verification failed` | Regenerate `JWT_SECRET`, `ANON_KEY`, `SERVICE_ROLE_KEY` via `generate-keys.js` |
| `503 Service Unavailable (Kong)` | Target private services still waking up; warm them by hitting `/health` endpoints |
| Storage uploads fail | Free tier lacks persistent disk. Allocate Render Persistent Disk (paid) or use S3-backed storage |
| Emails not sending | Configure real SMTP provider and update `SMTP_*` variables |

---

## 11. Recommended Paid Setup

For serious projects on Render:
- Use **Render Pro plan** for web/private services (no sleeping)
- Attach **Persistent Disks** to storage and analytics services
- Enable **Background Workers** for cron tasks/log processing
- Configure **Render Managed Redis** for rate limiting if needed

Cost estimate (monthly):
- 6 essential services × $7 (Standard) ≈ $42
- Managed Postgres (starter) ≈ $7
- Persistent disk (storage) ≈ $5+
- Total ≈ $55–$60/month

At this price range, compare with Supabase Pro or other managed providers.

---

## 12. Alternative: Minimal Supabase on Render

If resource constrained, deploy only core services:
- `supabase-db` (Postgres)
- `supabase-auth`
- `supabase-rest`
- `supabase-realtime`
- `supabase-kong`

Disable storage, analytics, imgproxy, functions, and rely on external equivalents. Update Kong routes accordingly (remove storage, analytics routes in `volumes/api/kong.yml`).

---

## 13. Summary

1. Generate secrets with `node generate-keys.js`
2. Create `render.yaml` + Dockerfiles per service
3. Push to GitHub and deploy via Render blueprint
4. Fill environment variables using Render Environment Group
5. Start services in order, test endpoints
6. Update Vercel env vars with Render domains + keys
7. Remember Render free services sleep — ping them before use

For production-ready hosting with fewer moving parts, consider Supabase Cloud or Railway. Render works for experimentation if you can manage multiple services and accept sleeping behavior.
