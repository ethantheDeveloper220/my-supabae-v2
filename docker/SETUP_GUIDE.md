# Supabase Self-Hosting Setup Guide

## ✅ Installation Complete!

Your Supabase instance is now running locally with Docker Compose.

## 🌐 Access URLs

### Supabase Studio (Dashboard)
- **URL**: http://localhost:8000 (served through Kong API gateway)
- **Username**: `supabase`
- **Password**: `this_password_is_insecure_and_should_be_updated`

**Note**: The Studio UI is accessed through the Kong API gateway on port 8000, not directly on port 3000. Port 3000 is only internal to the Docker network.

### API Gateway (Kong)
- **HTTP**: http://localhost:8000
- **HTTPS**: http://localhost:8443
- **API Endpoints**: http://localhost:8000/rest/v1/, http://localhost:8000/auth/v1/, etc.

### Analytics (Logflare)
- **URL**: http://localhost:4000

### Direct Database Access
- **Host**: localhost
- **Port**: 5432 (via Supavisor pooler) or 6543 (transaction pooling)
- **Database**: postgres
- **User**: postgres
- **Password**: Check your `.env` file for `POSTGRES_PASSWORD`

## 🔑 API Keys

Your API keys are stored in the `.env` file:

- **Anon Key**: Used for client-side requests (public)
- **Service Role Key**: Used for server-side requests (keep secret!)

To view your keys:
```powershell
Get-Content .env | Select-String "ANON_KEY|SERVICE_ROLE_KEY"
```

## 📦 Running Services

All services are running as Docker containers:

- **supabase-studio**: Web dashboard
- **supabase-kong**: API gateway
- **supabase-auth**: Authentication (GoTrue)
- **supabase-rest**: REST API (PostgREST)
- **supabase-db**: PostgreSQL database
- **supabase-storage**: File storage
- **supabase-realtime**: Realtime subscriptions
- **supabase-meta**: Database management API
- **supabase-functions**: Edge functions runtime
- **supabase-analytics**: Logs and analytics
- **supabase-vector**: Log collection
- **supabase-imgproxy**: Image optimization
- **supabase-pooler**: Connection pooler (Supavisor)

## 🛠️ Common Commands

### Check service status
```powershell
docker compose ps
```

### View logs
```powershell
# All services
docker compose logs -f

# Specific service
docker compose logs -f studio
docker compose logs -f db
docker compose logs -f auth
```

### Stop services
```powershell
docker compose down
```

### Start services
```powershell
docker compose up -d
```

### Restart services
```powershell
docker compose restart
```

### Reset everything (⚠️ destroys all data)
```powershell
docker compose down -v --remove-orphans
```

## 🔒 Security Recommendations

### Before Going to Production:

1. **Update all secrets in `.env`**:
   - `POSTGRES_PASSWORD`
   - `JWT_SECRET` (at least 32 characters)
   - `DASHBOARD_PASSWORD`
   - `SECRET_KEY_BASE`
   - `VAULT_ENC_KEY`
   - `PG_META_CRYPTO_KEY`
   - `LOGFLARE_PUBLIC_ACCESS_TOKEN`
   - `LOGFLARE_PRIVATE_ACCESS_TOKEN`

2. **Generate new JWT keys**:
   ```powershell
   # You can use online tools or generate them programmatically
   # The JWT_SECRET is used to sign your ANON_KEY and SERVICE_ROLE_KEY
   ```

3. **Update URLs**:
   - Change `SITE_URL` to your production domain
   - Update `API_EXTERNAL_URL` to your production API URL
   - Update `SUPABASE_PUBLIC_URL` to your production URL

4. **Configure email**:
   - Set up proper SMTP settings in the `.env` file
   - Update `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`
   - Set `SMTP_ADMIN_EMAIL` to your email

5. **Enable SSL/TLS**:
   - Use a reverse proxy (nginx, Caddy, Traefik) in front of Kong
   - Configure SSL certificates

## 📚 Next Steps

1. **Access the Studio Dashboard**: http://localhost:8000
2. **Create your first table** in the Table Editor
3. **Set up authentication** in the Auth section
4. **Configure storage buckets** for file uploads
5. **Write Edge Functions** for custom backend logic

## 🔗 Connect Your Application

### JavaScript/TypeScript
```javascript
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'http://localhost:8000'
const supabaseAnonKey = 'YOUR_ANON_KEY_FROM_ENV'

const supabase = createClient(supabaseUrl, supabaseAnonKey)
```

### Python
```python
from supabase import create_client, Client

url = "http://localhost:8000"
key = "YOUR_ANON_KEY_FROM_ENV"
supabase: Client = create_client(url, key)
```

## 📖 Documentation

- **Official Docs**: https://supabase.com/docs
- **Self-Hosting Guide**: https://supabase.com/docs/guides/hosting/docker
- **API Reference**: https://supabase.com/docs/reference

## 🐛 Troubleshooting

### Services not starting?
```powershell
# Check logs
docker compose logs

# Check if ports are already in use
netstat -ano | findstr "8000 3000 5432"
```

### Database connection issues?
- Ensure the database is healthy: `docker compose ps`
- Check database logs: `docker compose logs db`

### Can't access Studio?
- Studio is accessed through Kong on port 8000, not port 3000
- Wait a minute for all services to be healthy
- Check if port 8000 is available
- Try accessing http://127.0.0.1:8000 instead

## 🎉 Success!

Your self-hosted Supabase instance is ready to use. Start building your application with the full power of Supabase on your own infrastructure!
