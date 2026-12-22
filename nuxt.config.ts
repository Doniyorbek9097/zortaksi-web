// https://nuxt.com/docs/api/configuration/nuxt-config
const isProd = process.env.NODE_ENV === 'production'
const apiProxyTarget =
  process.env.NUXT_API_PROXY_TARGET ||
  (isProd
    ? 'https://api.zortaksi.uz'
    : process.env.NUXT_DEV_API_BACKEND || 'http://127.0.0.1:5000')

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: !isProd },
  modules: ['@pinia/nuxt', '@nuxtjs/tailwindcss', '@vite-pwa/nuxt'],
  css: [
    '@fortawesome/fontawesome-svg-core/styles.css'
  ],
  build: {
    transpile: [
      '@fortawesome/fontawesome-svg-core',
      '@fortawesome/free-solid-svg-icons',
      '@fortawesome/vue-fontawesome'
    ]
  },
  nitro: {
    compressPublicAssets: true,
    // Vercel deployda avtomatik `vercel` preset; lokal preview uchun node-server
    preset: process.env.VERCEL || process.env.NITRO_PRESET === 'vercel' ? 'vercel' : undefined,
  },
  routeRules: {
    /** Production + dev: brauzer same-origin /api/v1 → backend (Telegram WebView CORS muammosiz) */
    '/api/v1/**': {
      proxy: `${apiProxyTarget}/api/v1/**`,
    },
    '/': {
      ssr: true,
      headers: {
        'Cache-Control': 'private, no-store, no-cache, must-revalidate',
        Vary: 'Cookie',
      },
    },
    '/driver/**': {
      ssr: true,
      headers: {
        'Cache-Control': 'private, no-store, no-cache, must-revalidate',
        Vary: 'Cookie',
      },
    },
    '/admin/**': {
      ssr: true,
      headers: {
        'Cache-Control': 'private, no-store, no-cache, must-revalidate',
        Vary: 'Cookie',
      },
    },
    '/auth': {
      ssr: true,
      headers: {
        'Cache-Control': 'private, no-store, no-cache, must-revalidate',
        Vary: 'Cookie',
      },
    },
    '/login': {
      ssr: true,
      headers: { 'Cache-Control': 'private, no-store', Vary: 'Cookie' },
    },
    '/register': {
      ssr: true,
      headers: { 'Cache-Control': 'private, no-store', Vary: 'Cookie' },
    },
    /** Telegram Mini App — initData faqat klientda; SSR hydration fokusni buzadi */
    '/passenger/**': {
      ssr: false,
      headers: { 'Cache-Control': 'private, no-store', Vary: 'Cookie' },
    },
  },

  app: {
    head: {
      htmlAttrs: {
        lang: 'uz-Latn',
      },
      title: "Zo'r Taksi",
      viewport: 'width=device-width, initial-scale=1, maximum-scale=5, user-scalable=yes, viewport-fit=cover',
      meta: [
        { name: 'mobile-web-app-capable', content: 'yes' },
        { name: 'apple-mobile-web-app-capable', content: 'yes' },
        { name: 'color-scheme', content: 'light dark' },
        { name: 'apple-mobile-web-app-title', content: 'ZorTaksi' },
        { name: 'description', content: `🚕 ZorTaksi — Telegramdagi buyurtmalarni bir joyga jamlaydi va haydovchi reklamasini guruhlarga tarqatib beradi` },

      ],
      link: [
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' },
        { rel: 'icon', type: 'image/png', href: '/logo.png' },
        { rel: 'apple-touch-icon', href: '/icons/apple-touch-icon.png' },
        { rel: 'apple-touch-startup-image', href: '/logo.png' },
        // Backup if NuxtPwaManifest is missing from a layout; primary injection is <NuxtPwaManifest />
        { rel: 'manifest', href: '/manifest.webmanifest' },
      ],
      script: [
        {
          key: 'zt-theme-boot',
          tagPriority: 'critical' as const,
          type: 'text/javascript',
          innerHTML: `(function(){try{var mq=window.matchMedia;var pwa=mq('(display-mode: standalone)').matches||mq('(display-mode: fullscreen)').matches||mq('(display-mode: minimal-ui)').matches;var m=document.cookie.match(/(?:^|;\\s*)zt-theme=([^;]+)/);var p=m?decodeURIComponent(m[1]).trim():'system';var tg=window.Telegram&&window.Telegram.WebApp;var tgs='';if(tg){var inTma=!!String(tg.initData||'').trim()||(tg.platform&&String(tg.platform).toLowerCase()!=='unknown');if(inTma)tgs=String(tg.colorScheme||'').toLowerCase();}var host=window.__ZT_HOST_DARK__===true||document.documentElement.dataset.ztHostDark==='1';var sys=mq('(prefers-color-scheme: dark)').matches;var d=p==='dark'||(p==='system'&&(tgs==='dark'||(tgs!=='light'&&(sys||host))));if(p==='light')d=false;var r=document.documentElement;if(d)r.classList.add('dark');else r.classList.remove('dark');r.dataset.ztTheme=d?'dark':'light';r.style.colorScheme='light dark';var bg=d?'#020617':'#f8fafc';if(!pwa){r.style.backgroundColor=bg;if(document.body)document.body.style.backgroundColor=bg;var meta=document.querySelector('meta[name="theme-color"]:not([media])')||document.querySelector('meta[name="theme-color"]');if(!meta){meta=document.createElement('meta');meta.name='theme-color';document.head.appendChild(meta);}meta.setAttribute('content',bg);}else{r.style.backgroundColor='';if(document.body)document.body.style.backgroundColor='';r.dataset.ztPwa='1';var devDark=sys;var tc=devDark?'#020617':'#f8fafc';r.style.colorScheme='light dark';document.querySelectorAll('meta[name=\"theme-color\"]').forEach(function(el){el.remove()});var pm=document.createElement('meta');pm.name='theme-color';pm.id='zt-theme-color-meta';pm.setAttribute('content',tc);document.head.appendChild(pm);}}catch(e){}})();`,
        },
        {
          src: 'https://telegram.org/js/telegram-web-app.js',
          defer: true,
          tagPriority: 1,
        },
      ],
    },
  },
  pwa: {
    strategies: 'injectManifest',
    srcDir: 'service-worker',
    filename: 'sw.ts',
    registerType: 'autoUpdate',
    injectRegister: 'auto',
    // Manifest MIME / cache headers (Vercel/Nitro)
    registerWebManifestInRouteRules: true,
    manifest: {
      id: '/driver/dashboard',
      name: "Zo'r Taksi",
      short_name: 'ZorTaksi',
      description: 'Telegram buyurtmalari — tez kirish',
      theme_color: [
        { color: '#f8fafc', media: '(prefers-color-scheme: light)' },
        { color: '#020617', media: '(prefers-color-scheme: dark)' },
      ],
      background_color: [
        { color: '#f8fafc', media: '(prefers-color-scheme: light)' },
        { color: '#020617', media: '(prefers-color-scheme: dark)' },
      ],
      display: 'standalone',
      display_override: ['standalone', 'minimal-ui'],
      orientation: 'portrait',
      start_url: '/driver/dashboard',
      scope: '/',
      lang: 'uz-Latn',
      // PNG any icons first — required for Chrome installability
      icons: [
        {
          src: '/icons/icon-192x192.png',
          sizes: '192x192',
          type: 'image/png',
          purpose: 'any',
        },
        {
          src: '/icons/icon-512x512.png',
          sizes: '512x512',
          type: 'image/png',
          purpose: 'any',
        },
        {
          src: '/icons/icon-maskable-512x512.png',
          sizes: '512x512',
          type: 'image/png',
          purpose: 'maskable',
        },
      ],
    },
    injectManifest: {
      globPatterns: ['**/*.{js,css,html,png,svg,ico,jpg,woff2,webp}'],
    },
    client: {
      installPrompt: true,
      periodicSyncForUpdates: 3600,
    },
    devOptions: {
      enabled: !isProd,
      type: 'module',
    },
  },
  runtimeConfig: {
    public: {
      // Same-origin proxy (/api/v1) — Telegram WebView CORS muammosiz; SSR to'g'ridan backend
      baseUrl:
        process.env.NUXT_PUBLIC_BASE_URL || '/api/v1',
      socketUrl:
        process.env.NUXT_PUBLIC_SOCKET_URL || 'https://api.zortaksi.uz',
      appUrl: process.env.NUXT_PUBLIC_APP_URL || 'http://localhost:3000',
      adminTelegram: process.env.NUXT_PUBLIC_ADMIN_TELEGRAM || 'zortaksi_admin',
      /** Public «TAXI CHAQIRISH» — bot DM (mini app emas) */
      taxiBotUsername: process.env.NUXT_PUBLIC_TAXI_BOT_USERNAME || 'zortaksi_bot',
      paymentCard1: process.env.NUXT_PUBLIC_PAYMENT_CARD_1 || '4067070007722601',
      paymentCard2: process.env.NUXT_PUBLIC_PAYMENT_CARD_2 || '9860260115547846',
      paymentCard3: process.env.NUXT_PUBLIC_PAYMENT_CARD_3 || '6262570056159900',
      paymentCardOwner: process.env.NUXT_PUBLIC_PAYMENT_CARD_OWNER || 'Doniyor Mirgiyozov',
      /** Vaqtincha: 0 — ilovada Click tugmasi API dan qaytmasa ham yashirin */
      clickPaymentsEnabled: !['0', 'false', 'no', 'off', 'disabled'].includes(
        String(process.env.NUXT_PUBLIC_CLICK_PAYMENTS_ENABLED ?? '0').trim().toLowerCase(),
      ),
    }
  },
})
