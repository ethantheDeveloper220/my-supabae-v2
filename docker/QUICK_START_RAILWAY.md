# 🚀 Quick Start: Railway + Vercel

## Step 1: Generate Production Keys

Run this command to generate secure keys:

```powershell
node generate-keys.js
```

**Save the output!** You'll need:
- `JWT_SECRET`
- `ANON_KEY`
- `SERVICE_ROLE_KEY`
- Other secrets

## Step 2: Deploy to Railway

### Method 1: Railway CLI (Fastest)

```powershell
# Install Railway CLI
npm install -g @railway/cli

# Login
railway login

# Navigate to docker folder
cd c:/Users/EthFR/Downloads/supabase-master/supabase-master/docker

# Initialize project
railway init

# Link to new project
railway link

# Add environment variables (copy from .env and update with generated keys)
railway variables set POSTGRES_PASSWORD=your-new-password
railway variables set JWT_SECRET=your-generated-jwt-secret
railway variables set ANON_KEY=your-generated-anon-key
railway variables set SERVICE_ROLE_KEY=your-generated-service-role-key
# ... add all other variables from .env

# Deploy
railway up
```

### Method 2: GitHub + Railway Dashboard (Easier)

1. **Create GitHub Repo**:
```powershell
cd c:/Users/EthFR/Downloads/supabase-master/supabase-master/docker
git init
git add .
git commit -m "Initial Supabase setup"
git remote add origin https://github.com/YOUR_USERNAME/supabase-self-hosted.git
git push -u origin main
```

2. **Deploy on Railway**:
   - Go to https://railway.app/new
   - Click "Deploy from GitHub repo"
   - Select your repository
   - Railway will detect `docker-compose.yml`

3. **Add Environment Variables**:
   - In Railway dashboard, go to Variables
   - Add all variables from your `.env` file
   - **Update with generated keys from Step 1**

4. **Important Variables to Update**:
```env
# Database
POSTGRES_PASSWORD=your-new-secure-password

# JWT Keys (from generate-keys.js)
JWT_SECRET=your-generated-jwt-secret
ANON_KEY=your-generated-anon-key
SERVICE_ROLE_KEY=your-generated-service-role-key

# URLs (update after Railway gives you a domain)
SITE_URL=https://your-app.vercel.app
API_EXTERNAL_URL=https://your-project.railway.app
SUPABASE_PUBLIC_URL=https://your-project.railway.app

# Dashboard
DASHBOARD_USERNAME=admin
DASHBOARD_PASSWORD=your-secure-password

# Other secrets (from generate-keys.js)
SECRET_KEY_BASE=your-generated-secret
VAULT_ENC_KEY=your-generated-key
PG_META_CRYPTO_KEY=your-generated-key
```

## Step 3: Get Your Railway URL

After deployment:
1. Go to Railway dashboard
2. Click on your project
3. Find the public URL (e.g., `https://supabase-production.up.railway.app`)
4. **Save this URL** - you'll need it for Vercel

## Step 4: Update Railway URLs

Go back to Railway Variables and update:

```env
API_EXTERNAL_URL=https://YOUR-RAILWAY-URL.railway.app
SUPABASE_PUBLIC_URL=https://YOUR-RAILWAY-URL.railway.app
```

## Step 5: Connect to Vercel

### 5.1 Add Environment Variables to Vercel

In your Vercel project dashboard:

1. Go to **Settings** → **Environment Variables**
2. Add these variables:

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR-RAILWAY-URL.railway.app
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-from-step-1
```

For server-side operations (optional):
```env
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-from-step-1
```

### 5.2 Install Supabase in Your Frontend

```bash
npm install @supabase/supabase-js
```

### 5.3 Create Supabase Client

**For Next.js (App Router):**

```typescript
// lib/supabase/client.ts
import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}
```

**For Next.js (Pages Router):**

```typescript
// lib/supabase.ts
import { createClient } from '@supabase/supabase-js'

export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)
```

**For React/Vite:**

```typescript
// src/lib/supabase.ts
import { createClient } from '@supabase/supabase-js'

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
)
```

### 5.4 Test the Connection

```typescript
// Example: Fetch data
const { data, error } = await supabase
  .from('your_table')
  .select('*')

console.log(data, error)
```

### 5.5 Deploy to Vercel

```bash
# Using Vercel CLI
vercel --prod

# Or push to GitHub (if auto-deploy enabled)
git push origin main
```

## Step 6: Access Supabase Studio

1. Go to `https://YOUR-RAILWAY-URL.railway.app`
2. Login with your dashboard credentials
3. Create tables, set up auth, manage storage

## ✅ Verification Checklist

- [ ] Railway deployment successful
- [ ] All services running (check Railway logs)
- [ ] Environment variables set correctly
- [ ] Railway URL accessible
- [ ] Vercel environment variables added
- [ ] Frontend deployed to Vercel
- [ ] Connection test successful
- [ ] Studio dashboard accessible

## 🐛 Common Issues

### Railway deployment fails
- Check Railway logs for errors
- Ensure all required env variables are set
- Verify docker-compose.yml syntax

### Can't access Studio
- Wait 2-3 minutes for all services to start
- Check Railway service status
- Verify DASHBOARD_USERNAME and DASHBOARD_PASSWORD

### Vercel can't connect
- Verify NEXT_PUBLIC_SUPABASE_URL is correct
- Check ANON_KEY matches between Railway and Vercel
- Ensure no trailing slashes in URLs
- Check CORS settings (should be enabled by default)

### 401 Unauthorized
- Verify ANON_KEY is correct
- Ensure JWT_SECRET matches the one used to generate keys
- Check keys were copied correctly (no extra spaces)

## 💡 Pro Tips

1. **Use Railway's PostgreSQL service** instead of the containerized one for better performance
2. **Enable automatic backups** in Railway
3. **Set up monitoring** with Railway's built-in tools
4. **Use environment groups** in Vercel for staging/production
5. **Consider Railway's Pro plan** ($20/month) for better resources

## 🎯 What's Next?

1. ✅ Set up authentication in Studio
2. ✅ Create database tables
3. ✅ Configure storage buckets
4. ✅ Write Edge Functions
5. ✅ Build your app!

## 📚 Resources

- **Railway Docs**: https://docs.railway.app
- **Supabase Docs**: https://supabase.com/docs
- **Vercel Docs**: https://vercel.com/docs
- **Supabase JS Client**: https://supabase.com/docs/reference/javascript

---

Need help? Check the full guide in `RAILWAY_DEPLOYMENT.md`
