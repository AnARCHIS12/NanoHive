<img src="docs/nanohive-logo.png" width="88" align="right" alt="NanoHive">

# NanoHive Audiobookshelf Theme (Secure Edition)

A hardened, privacy-first reverse proxy that themes **Audiobookshelf Web** for every user.
No Tampermonkey, no per-browser setup: put it in front of your ABS server and it injects the theme into the pages it serves. Nothing touches your ABS container, remove the proxy and you're back to stock.

> [!NOTE]
> **NanoHive Secure Edition**:
> - **100% Offline / Zero External Leaks**: No external font requests (`fonts.googleapis.com` / `fonts.gstatic.com`), no external CDNs (`cdn.jsdelivr.net`), and no third-party cloud syncs.
> - **Attack Surface Reduction**: `abs-tract`, Goodreads background scraping, and Hardcover GraphQL relays have been completely removed.
> - **Privacy First**: Cross-user listening statistics, reading espionage, and inter-user progress scraping have been disabled.
> - **Hardened Container & Nginx**: Strict Content Security Policy (CSP), security headers (`X-Frame-Options`, `X-Content-Type-Options`), pinned dependencies, and non-privileged volume ownership.
> - **Audiobookshelf 3.0.0 & 2.x Compatible**: Actively supports Audiobookshelf `3.0.0` (React/Next.js client with per-visitor HttpOnly cookie Public Mode, theme adapter, saved preferences, Hero Carousel, customizer panel for non-guest accounts, and server-side `/_nh/admin-login` flow) while keeping full `2.x` compatibility.

|  |  |
|:--:|:--:|
| ![Home](docs/main.png) | ![Book details](docs/book.png) |
| ![Series](docs/series.png) | ![Collections](docs/collections.png) |
| ![Narrators](docs/narrators.png) | ![Server ranking](docs/ranking.jpg) |

## What you get

**Look & Personalization**
- Warm cinematic dark look, 12 base themes, any accent colour
- Native system typography with zero external network requests
- Real mobile layout: drawer nav, touch-friendly appbar, nothing overflows
- Home you can rearrange: hero carousel of your in-progress books, expanded Recent Series, a "Rate what you finished" row
- Custom local logo support: upload from settings or mount in `/data/nh/logo.png`

**Local Ratings & Reviews (Self-Hosted)**
- Internal stars and reviews on every book, shared locally on your server only
- Rate whole series
- Full, half or quarter star steps; podcasts excluded; per-library switches
- All data stored locally in `/data/nh/ratings.json`

**Finding things**
- Search all libraries at once
- One Filter & sort panel instead of ABS's two dropdowns: multi-level sort, stackable filters (genre, author, narrator, tag, year, progress, format, rating...), active choices as chips
- Per-user start page and theme preferences

**Rebuilt pages**
- Book page: HD cover, cinematic background, editable finished date
- Collections as instant icon grids, narrators and authors as proper cards
- Series covers show how far through you are

**Public / Guest Mode (Public Instance)**
- Instant guest access: visitors browse and listen to public podcasts/audiobooks immediately without a login screen
- Permission isolated: guests only see libraries explicitly assigned to the guest user in ABS (e.g. Podcasts)
- Instant Admin Sign-in: owners can sign into their private accounts at any time via the "Connexion" appbar button or `/login?admin=1`

## Audiobookshelf 3.0.0 Compatibility

Unlike upstream `v2.8.3` (which pauses the theme on Audiobookshelf `3.0.0` and falls back to stock UI), **`AnARCHIS12/NanoHive` actively supports Audiobookshelf `3.0.0`** through a dedicated React/Next.js-safe adapter (`theme/abs3-theme.js`) and per-visitor HttpOnly cookie authentication.

| Feature | ABS 2.x | ABS 3.0.0 (React / Next.js) |
|:---|:---:|:---:|
| Public / Guest Mode (auto-login) | Supported (`localStorage`) | Supported (fresh per-visitor HttpOnly `refresh_token` cookie + loop guard) |
| Host / port forwarding (e.g. `:13379`) | Supported | Supported (`Host` + `X-Forwarded-Host`) |
| 12 base themes, accent color, ambient gradient, typography | Supported | Supported (`theme/abs3-theme.js` on `--tc-*` variables) |
| Saved user theme preferences (`localStorage` + `/_nh/api/prefs`) | Supported | Supported (automatic reload, live CSS update, `guest` preferences neither written nor applied) |
| Live **Thème** customizer panel (non-guest / admin only) | Supported | Supported (palette, accent, app name, font, scale, Hero Carousel toggle & delay) |
| Admin button **Appliquer à tout le monde** (save the panel as server default) | Settings panel | Supported |
| Custom app name, logo & default favicon (`/_nh/logo.png`) | Supported | Supported (App Router-safe, no `removeChild` crash) |
| Sidebar `NanoHive v2.8.5` version badge | Supported | Supported (2-line compact layout) |
| Cinematic Hero Carousel (API-powered, React-safe) | Supported | Supported (mounted on `document.body`, auto-advance & hover pause) |
| "Connexion" button to admin login | Supported | Supported (server-side `/_nh/admin-login` relative `302`, clears cookies without `Socket disconnected`) |
| Hide private `Playlists` tab for public guest sessions | Supported | Supported (CSS-only via `span.truncate`, keeps tab for signed-in accounts) |
| Stacked series cards, inline ratings, rebuilt filter panel & global search | Supported | Not yet ported (Vue 2.x client removed in ABS 3.0.0) |

---

## Quick start

```yaml
services:
  audiobookshelf:
    image: ghcr.io/advplyr/audiobookshelf:latest
    restart: unless-stopped
    expose:
      - "80"

  abs-theme:
    image: ghcr.io/anarchis12/nanohive:latest
    # Or build locally: build: .
    restart: unless-stopped
    depends_on:
      - audiobookshelf
    ports:
      - "13379:80"
    volumes:
      - nh_theme_data:/data/nh
    environment:
      ABS_UPSTREAM: "http://audiobookshelf:80"
      # NH_APP_NAME: "My Library"
      # NH_ACCENT_COLOR: "#e0c27a"
      # NH_BASE_THEME: "warm"

volumes:
  nh_theme_data:
```

Direct your reverse proxy (or browser) to port `13379` instead of ABS directly.

---

## Environment Variables

| Variable | Default | Description |
|:---|:---:|:---|
| `ABS_UPSTREAM` | **required** | Address of your Audiobookshelf server, e.g. `http://audiobookshelf:80` |
| `NH_APP_NAME` | *(empty)* | App title in the top-left corner |
| `NH_LOGO_URL` | *(empty)* | Custom logo image path or URL |
| `NH_SHOW_LOGO_TEXT` | `true` | Show the app name beside the logo |
| `NH_COLORIZE_LOGO` | `false` | Tint the logo with the accent |
| `NH_ACCENT_COLOR` | `#e0c27a` | Any hex colour |
| `NH_BASE_THEME` | `warm` | `warm` `slate` `black` `navy` `mocha` `pine` `plum` `crimson` `ocean` `sand` `steel` `wine` |
| `NH_MAIN_FONT` | `system-ui` | Typography stack (defaults to system UI font) |
| `NH_FONT_SCALE` | `1.0` | Global text scale |
| `NH_CAROUSEL_TIMING` | `15` | Seconds per hero slide, `0` = no auto-advance |
| `NH_SHOW_HERO_CAROUSEL` | `true` | Home hero carousel |
| `NH_SHOW_RECENT_SERIES` | `true` | Expanded Recent Series shelf |
| `NH_RECENT_SERIES_COUNT` | `12` | Series in that shelf |
| `NH_CUSTOM_SERIES_CARDS` | `true` | Stacked series covers, `false` = stock cards |
| `NH_SHOW_RATINGS` | `true` | Local book ratings |
| `NH_PUBLIC_MODE` | `false` | Enable guest mode for public instances |
| `NH_GUEST_USERNAME` | `guest` | Audiobookshelf username for public visitors |
| `NH_GUEST_PASSWORD` | *(empty)* | Password for the guest user account |
| `NH_FOUC_BG` | `#181512` | Background before the theme loads, match your base theme |
| `NH_PROXY_BUFFER_SIZE` | `16k` | Nginx upstream header buffer |

---

## Setting up a Public Instance (Podcast / Audiobooks)

If you run a public instance (such as sharing podcasts or selected audiobooks with the world) while keeping your personal libraries private:

1. **Create the Guest User in Audiobookshelf**:
   - Go to your Audiobookshelf Admin Settings → **Users** → **Add User**.
   - Set username to `guest` (or any username you choose) and a password.
   - Under **Permissions**, grant access **only** to the libraries you want public (e.g. your Podcasts library). Leave all other checkboxes (delete, update, download, etc.) unchecked.

2. **Enable Public Mode in NanoHive**:
   - In `docker-compose.yml`:
     ```yaml
     environment:
       - NH_PUBLIC_MODE=true
       - NH_GUEST_USERNAME=guest
       - NH_GUEST_PASSWORD=your_guest_password
     ```
   - *Alternatively*, log in as admin, open the Customization Panel (`Theme` button) → **Administration** tab → **Public / Guest Mode**, and toggle it on directly from the UI.

3. **Visitor Experience & Admin Sign-in**:
   - Any visitor opening your site is immediately granted a guest session and lands on your beautiful public podcast/audiobook catalog without seeing a login form.
   - When you (the owner/admin) visit the site, click the amber **Connexion** / **Sign in** button in the top bar (or visit `/login?admin=1`) to sign into your private account.

---

## Security & Architecture

- **No Remote Calls**: The client browser never contacts Google Fonts, third-party CDNs, or external tracking services.
- **Server Authentication Verification**: Every request to `/_nh/api/` replays the client's Bearer token against Audiobookshelf's `/api/me` internal endpoint via Nginx `auth_request`.
- **Administrative Endpoints Protection**: Endpoints modifying global data (avatars, reports, server settings) are verified by checking against ABS's `/api/users` endpoint.
