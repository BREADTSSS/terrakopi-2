# TerraKopi: Indonesian Single-Origin Coffee and Manual Brew Gear

TerraKopi is a lightweight, static B2C e-commerce storefront and client-side demonstration admin dashboard built with plain HTML5, CSS3, and Vanilla JavaScript (ES6+). No frameworks, no package manager, and no build step are required.

## Project Structure

```text
TerraKopi/
├── index.html                  # Public landing page, bento product catalog, microblog, and Brew Bag
├── admin.html                  # Demo Admin login and Product / Microblog CRUD workspace
├── css/
│   └── style.css               # Responsive styles, WCAG AA palette, bento layout, and modal/drawer styles
├── js/
│   ├── sanitize.js             # HTML escaping, input validation, URL allowlisting, and safe JSON parsing
│   ├── store.js                # Namespaced localStorage persistence, schema checks, and seed data
│   ├── components.js           # Reusable DOM-safe UI builders and accessible dialog controllers
│   ├── app.js                  # Public storefront filters, modals, Brew Bag drawer, and cross-tab sync
│   ├── admin.js                # Demo login, Product CRUD, Microblog CRUD, and state test utilities
│   └── scene.js                # Scroll-responsive Three.js scene (WebGPU with WebGL and 2D fallback)
├── assets/
│   └── images/
│       ├── hero-pour-over.jpg
│       ├── product-toraja.jpg
│       ├── product-gayo.jpg
│       ├── product-kintamani.jpg
│       ├── product-dripper.jpg
│       └── product-kettle.jpg
├── vercel.json                 # Vercel static config (cleanUrls + security headers)
├── netlify.toml                # Netlify root publish config + security headers
├── .nojekyll                   # Disables Jekyll processing on GitHub Pages
└── README.md
```

## Running Locally

Because TerraKopi uses plain static files and relative asset paths, you can run it two ways:

1. **Direct file open:** Double-click `index.html` (or `admin.html`) in your file explorer. Core storefront catalog, cart, and localStorage Admin CRUD work directly in the browser.
2. **Any static server (recommended for Three.js ES module loading):**
   - Python: `python -m http.server 8080` then open `http://localhost:8080/`
   - Node (no install): `npx serve .`
   - VS Code: Right-click `index.html` and choose **Open with Live Server**

## Demo Admin Access and Security Baseline

- Open `./admin.html` and enter the public demonstration credentials displayed on screen (`demo@terrakopi.local` / `terrakopi-demo`).
- **Not production authentication:** A prominent warning banner explains that `localStorage` and `sessionStorage` cannot protect sensitive data. Replace this flow with server-side authentication (`HttpOnly` cookies, JWT, or OAuth) before production deployment.
- **XSS and input validation:** All Admin CRUD fields are validated (type, max length, non-negative numeric price, allowlisted local image paths) and rendered strictly with `textContent` instead of raw `innerHTML`. Corrupted `localStorage` JSON triggers a safe Error UI state with one-click recovery.
- **Three.js CDN & headers:** Three.js `0.172.0` is pinned from jsDelivr (`three.webgpu.js` with `three.module.js` WebGL fallback). Strict security headers (`Content-Security-Policy`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, and `Permissions-Policy`) are configured in both `vercel.json` and `netlify.toml`.

## Deployment Instructions

### 1. Deploy to Vercel

1. Push this folder to a GitHub, GitLab, or Bitbucket repository (or drag and drop using the Vercel CLI).
2. Import the repository in the Vercel dashboard.
3. Leave **Framework Preset** as **Other** and leave **Build Command** and **Output Directory** blank.
4. Click **Deploy**. `vercel.json` enables `cleanUrls` and applies all security headers automatically.

### 2. Deploy to Netlify

1. Drag and drop the extracted folder directly onto [app.netlify.com/drop](https://app.netlify.com/drop), or connect your Git repository in Netlify.
2. Netlify reads `netlify.toml`, sets `publish = "."` with no build step, and applies all security headers to `/*`.

### 3. Deploy to GitHub Pages

1. Create a new GitHub repository and upload all extracted files (including `.nojekyll`) to the repository root on the `main` branch.
2. Open **Settings** > **Pages** in your GitHub repository.
3. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
4. Select branch `main` and folder `/ (root)`, then click **Save**.
5. Your site will publish at `https://<username>.github.io/<repo>/`. All asset paths use `./` relative URLs so images, CSS, JS, and `admin.html` work cleanly under the repository sub-path.
