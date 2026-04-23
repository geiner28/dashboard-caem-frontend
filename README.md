# Dashboard CAEM — Frontend

Frontend estático del dashboard de oficios CAEM. Listo para desplegar en **Netlify**.

## Stack
- HTML + CSS + JavaScript vanilla
- Chart.js 4.4.4 (vía CDN)
- SVG real de Colombia con 33 departamentos
- Sin build step

## Estructura
```
.
├── index.html          # Vista única
├── css/styles.css      # Diseño (paleta amarillo/naranja, dark)
├── js/dashboard.js     # Lógica + fetchers a la API
├── img/colombia.svg    # Mapa de Colombia (departamentos)
└── netlify.toml        # Configuración Netlify (proxy + headers)
```

## Despliegue en Netlify

### Opción A — desde la UI (recomendado para primera vez)
1. Login en https://app.netlify.com
2. **Add new site → Import an existing project → GitHub**
3. Selecciona el repo `dashboard-caem-frontend`
4. Build command: *(vacío)* · Publish directory: `.`
5. Deploy site

### Opción B — Netlify CLI
```bash
npm install -g netlify-cli
netlify login
netlify init
netlify deploy --prod
```

## Conexión con el backend (API)

El frontend consume `/api/*` desde **el mismo dominio** y Netlify lo proxea al backend.
Para activarlo, edita `netlify.toml`:

```toml
[[redirects]]
  from = "/api/*"
  to   = "https://TU-BACKEND.example.com/api/:splat"   # ← reemplazar
  status = 200
  force = true
```

> Beneficio: no hay CORS — el navegador solo habla con tu dominio Netlify.

### Alternativa: apuntar directo al backend
En `index.html`, antes de cargar `dashboard.js`, agrega:
```html
<script>window.__API_BASE__ = 'https://api.tudominio.com';</script>
```
(Tu backend deberá tener CORS habilitado para el dominio Netlify.)

## Endpoints que consume el frontend
- `/api/kpis` · `/api/montos` · `/api/oficios-breakdown`
- `/api/distribucion-diaria` · `/api/coactivos-judiciales-mensual`
- `/api/top-ubicacion` · `/api/mapa-departamentos`
- `/api/concentracion-bancos` · `/api/concentracion-entidades`
- `/api/demandados-tipo` · `/api/top-demandados`
- `/api/meses-disponibles` · `/api/lista-bancos` · `/api/lista-entidades`

Documentación detallada de cada consulta SQL: ver el repositorio del backend.

## Desarrollo local
```bash
# Cualquier servidor estático funciona:
python3 -m http.server 5500
# → http://localhost:5500
```
Para probar contra un backend local, edita `netlify.toml` o usa
`window.__API_BASE__ = 'http://127.0.0.1:8000'` en `index.html`.
