# Deploy Supabase to Railway + Connect to Vercel

This guide will help you deploy your self-hosted Supabase to Railway and connect it to your Vercel frontend.

## 🚂 Step 1: Deploy to Railway

### Prerequisites
- Railway account (sign up at https://railway.app)
- GitHub account (to connect your repository)

### Option A: Deploy via Railway CLI (Recommended)

1. **Install Railway CLI**:
```powershell
# Using npm
npm install -g @railway/cli

# Or using Scoop (Windows)
scoop install railway
```

2. **Login to Railway**:
```powershell
railway login
```

3. **Initialize Railway project**:
```powershell
cd c:/Users/EthFR/Downloads/supabase-master/supabase-master/docker
railway init
```

4. **Deploy**:
```powershell
railway up
```

### Option B: Deploy via Railway Dashboard (Easier)

1. **Push to GitHub**:
   - Create a new GitHub repository
   - Push the `docker` folder to GitHub

2. **Create Railway Project**:
   - Go to https://railway.app/new
   - Click "Deploy from GitHub repo"
   - Select your repository
   - Railway will auto-detect the Docker Compose file

3. **Configure Environment Variables**:
   - Railway will prompt you to set environment variables
   - Copy all variables from your `.env` file
   - **Important**: Update these values:
     - `POSTGRES_PASSWORD`: Generate a strong password
     - `JWT_SECRET`: Generate a 32+ character secret
     - `ANON_KEY` and `SERVICE_ROLE_KEY`: Generate new JWT tokens (see below)

### Generate New JWT Keys for Production

You need to generate new JWT keys for production. Use this online tool or script:

**Online Tool**: https://supabase.com/docs/guides/self-hosting/docker#generate-api-keys

Or use this Node.js script:

```javascript
// generate-keys.js
const jwt = require('jsonwebtoken');

const JWT_SECRET = 'your-super-secret-jwt-token-with-at-least-32-characters-long';

// Generate ANON key
const anonToken = jwt.sign(
  {
    role: 'anon',
    iss: 'supabase',
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + (10 * 365 * 24 * 60 * 60) // 10 years
  },
  JWT_SECRET
);

// Generate SERVICE_ROLE key
const serviceToken = jwt.sign(
  {
    role: 'service_role',
    iss: 'supabase',
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + (10 * 365 * 24 * 60 * 60) // 10 years
  },
  JWT_SECRET
);

console.log('ANON_KEY:', anonToken);
console.log('SERVICE_ROLE_KEY:', serviceToken);
```

Run with: `node generate-keys.js`

## 🌐 Step 2: Get Your Railway URLs

After deployment, Railway will provide you with:

1. **Public URL** (e.g., `https://your-project.railway.app`)
   - This is your API endpoint
   - Access Studio at: `https://your-project.railway.app`

2. **Database URL** (in Railway dashboard under PostgreSQL service)
   - Format: `postgresql://user:password@host:port/database`

## 📝 Step 3: Update Environment Variables

In Railway dashboard, update these URLs:

```env
# Replace localhost with your Railway domain
SITE_URL=https://your-frontend-app.vercel.app
API_EXTERNAL_URL=https://your-project.railway.app
SUPABASE_PUBLIC_URL=https://your-project.railway.app

# Add your Railway domain to allowed hosts
ADDITIONAL_REDIRECT_URLS=https://your-frontend-app.vercel.app/**
```

## ▲ Step 4: Connect Vercel Frontend

### 4.1 Create Environment Variables in Vercel

Go to your Vercel project settings → Environment Variables:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project.railway.app
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-from-railway

# Optional: Service role key (for server-side operations)
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-from-railway
```

### 4.2 Update Your Frontend Code

**For Next.js:**

```typescript
// lib/supabase.ts
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
```

**For React/Vite:**

```typescript
// src/lib/supabase.ts
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
```

### 4.3 Install Supabase Client

```bash
npm install @supabase/supabase-js
```

### 4.4 Deploy to Vercel

```bash
# If using Vercel CLI
vercel --prod

# Or push to GitHub (if auto-deploy is enabled)
git push origin main
```

## 🔒 Step 5: Configure CORS (Important!)

In Railway, ensure Kong is configured to allow your Vercel domain:

The `volumes/api/kong.yml` already has CORS enabled, but verify your Vercel domain is allowed.

## ✅ Step 6: Test the Connection

1. **Test API Connection**:
```bash
curl https://your-project.railway.app/rest/v1/
```

2. **Test from Frontend**:
```typescript
// Test in your Vercel app
const { data, error } = await supabase.from('your_table').select('*')
console.log(data, error)
```

3. **Access Studio Dashboard**:
   - URL: `https://your-project.railway.app`
   - Login with your dashboard credentials

## 💰 Railway Pricing

- **Free Tier**: $5 credit/month (enough for testing)
- **Hobby Plan**: $5/month + usage
- **Pro Plan**: $20/month + usage

Supabase typically uses:
- ~$5-10/month for small projects
- ~$20-50/month for medium projects

## 🐛 Troubleshooting

### Railway deployment fails
- Check logs in Railway dashboard
- Ensure all environment variables are set
- Verify Docker Compose syntax

### Can't connect from Vercel
- Check CORS settings in Kong
- Verify environment variables in Vercel
- Check Railway service is running
- Ensure URLs don't have trailing slashes

### Database connection issues
- Check PostgreSQL service is running in Railway
- Verify database credentials
- Check connection pooler (Supavisor) is healthy

### 401 Unauthorized errors
- Verify ANON_KEY matches in Railway and Vercel
- Check JWT_SECRET is correct
- Ensure keys were generated with the same secret

## 📚 Alternative: Use Supabase Cloud

If Railway seems complex, consider using Supabase Cloud instead:

1. **Sign up**: https://supabase.com
2. **Create project**: Free tier available
3. **Get credentials**: Automatically provided
4. **Connect to Vercel**: Just copy the URL and keys

Benefits:
- ✅ Fully managed (no DevOps)
- ✅ Automatic backups
- ✅ Built-in CDN
- ✅ Free tier: 500MB database, 1GB file storage
- ✅ Better performance and reliability

## 🎯 Next Steps

1. Deploy to Railway
2. Get your Railway URL and API keys
3. Add environment variables to Vercel
4. Test the connection
5. Start building! 🚀

## 📖 Resources

- Railway Docs: https://docs.railway.app
- Supabase Self-Hosting: https://supabase.com/docs/guides/self-hosting
- Vercel Environment Variables: https://vercel.com/docs/concepts/projects/environment-variables
