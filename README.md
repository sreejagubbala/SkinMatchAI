# SkinMatch AI

Personalized product discovery for skin, hair, and body concerns. The project combines a React interface with a FastAPI recommendation API and a product image coverage report.

## Live demo

<https://skinmatchai-083a.netlify.app>

> The API runs on the Render free plan and sleeps when it is idle, so the first request can take up to a minute.

## Highlights

- Guided recommendations for skincare, hair care, and body care.
- Filters for concerns, budget, and ingredients to avoid.
- Product cards with photo-source labels and expandable product information.
- Browse and search across 8,494 catalogue items.
- Responsive layout, accessible form controls, branded favicon, social metadata, and a web app manifest.
- GitHub Actions build checks and deployment configuration for a Netlify frontend plus Render API.

## Run locally on Windows

Requirements: Python 3.12, Node.js 22.20 or later, and VS Code.

1. Open this project folder in VS Code.
2. In the project-root PowerShell terminal, install dependencies once:

   ```powershell
   .\setup.ps1
   ```

3. Choose **Terminal → Run Task → Start SkinMatch AI**.
4. Open the frontend address printed in its terminal, usually `http://127.0.0.1:5173`.

Keep the backend and frontend terminals open. The backend health check is `http://127.0.0.1:8000/api/health`.

To start them manually, run the backend from the project root:

```powershell
.\.venv\Scripts\python.exe -m uvicorn backend.app.main:app --reload --host 127.0.0.1 --port 8000
```

Then run the frontend from the `frontend` folder:

```powershell
npm run dev -- --host 127.0.0.1
```

## Product photo coverage

The catalogue has 8,494 products. There are 171 bundled product-ID photo mappings: 14 local photos and 157 Sephora image URLs. The app also attempts an attributed, name-and-brand match against Open Beauty Facts for cards without a bundled exact photo. Unmatched items show a category illustration rather than an unrelated product.

See [`data/reports/product_image_coverage.csv`](data/reports/product_image_coverage.csv) for the status of every catalogue item, and [`IMAGE_SOURCES.md`](IMAGE_SOURCES.md) for attribution and licensing notes. The Sephora research images are enabled in local development. Production builds leave them disabled unless `VITE_ENABLE_SEPHORA_RESEARCH_IMAGES=true` is set after photo rights are confirmed. Open Beauty Facts lookups require an internet connection. Exact photos are not available for every product in the current data sources.

## Push to GitHub

Create an empty repository on GitHub, then run these commands from this project folder. Replace the example remote with your repository address:

```powershell
git init
git add .
git commit -m "Prepare SkinMatch AI portfolio project"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
git push -u origin main
```

The Git ignore rules keep local environments, secrets, and large raw exports out of Git while explicitly including the small catalogue and feature files the API needs at runtime. Do not commit `.env` files or credentials.

## Deploy free from GitHub

The repository is configured for a free Render API and a Netlify static site. Both providers' free plans have usage limits; Render's free API sleeps after 15 minutes without traffic, so its first request after a quiet period can take longer. Netlify's current free tier has a monthly credit limit. [Render free-service limits](https://render.com/docs/free), [Netlify pricing](https://www.netlify.com/pricing/).

### 1. Deploy the API on Render

1. Sign in to Render and choose **New → Blueprint**.
2. Connect the GitHub repository you just created. Render reads [`render.yaml`](render.yaml) and installs the Python requirements.
3. After deploy, open the API service URL and confirm `/api/health` returns a healthy status. Keep this URL for the frontend setup.

### 2. Deploy the website on Netlify

1. In Netlify, choose **Add new project → Import an existing project** and select the same GitHub repository.
2. Netlify reads [`netlify.toml`](netlify.toml), which sets the Vite build and publish folder.
3. In the Netlify site's environment variables, add `VITE_API_BASE_URL` with the Render API URL followed by `/api`, for example `https://skinmatch-ai-api.onrender.com/api`.
4. Leave `VITE_ENABLE_SEPHORA_RESEARCH_IMAGES` unset or set it to `false` unless you have permission to display those retailer photos publicly.
5. Deploy and copy the Netlify site URL.

### 3. Allow the hosted site to call the API

In Render, open the API service's environment settings and set `FRONTEND_ORIGINS` to the exact Netlify site origin, for example `https://your-site.netlify.app` (no path or trailing slash). Save and redeploy the API. Then redeploy the Netlify site if you changed its environment variables.

The backend health check is `/api/health`. Product recommendations, catalogue search, product details, and image matching all use the configurable API base URL; no local machine address is embedded in production calls.

## Technical notes

- Skin recommendations use the available product features and review sentiment.
- Hair and body recommendations use catalogue text and ratings; review-sentiment features are not available for those categories.
- Price conversion from USD to INR is approximate and is not a live exchange rate.
- Recommendations are informational and do not diagnose conditions or establish product safety.
- `.github/workflows/ci.yml` runs the frontend production build and a backend syntax check on pushes and pull requests.

## Data and photo rights

The sample catalogue and retailer-hosted photos have separate terms from this app's code. The current photo-source caveats are recorded in [`IMAGE_SOURCES.md`](IMAGE_SOURCES.md). Do not add a repository-wide open-source license until you have confirmed the rights to all included data and images; the original rights for 13 supplied photos are not documented here.
