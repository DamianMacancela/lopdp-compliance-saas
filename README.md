# Pipeline de Cumplimiento LOPDP — Stack Open Source Self-Hosted & SaaS

> **Autor:** Damian Fabricio Macancela  
> **Tech Stack:** Next.js 14 · Supabase · PostgreSQL · n8n · NocoDB · Docker · Caddy

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Next.js](https://img.shields.io/badge/Next.js-14-black?logo=next.js)](saas/)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)](docker-compose.yml)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-336791?logo=postgresql&logoColor=white)](init/)
[![n8n](https://img.shields.io/badge/n8n-Workflows-EA4B71)](arsop_workflow_n8n.json)
[![Python](https://img.shields.io/badge/Python-3.11-3776AB?logo=python&logoColor=white)](discovery_engine.py)

---

## 📋 ¿Qué es este proyecto?

SaaS B2B + infraestructura self-hosted completa para el cumplimiento de la **LOPDP** (Ley Orgánica de Protección de Datos Personales, Ecuador). Cubre el ciclo completo en 5 fases:

```
Fase 1 → Discovery Engine   → Inventario automático de datos personales en tus BDs
Fase 2 → RAT (Art. 40)      → Registro de Actividades de Tratamiento + EIPD auto
Fase 3 → ARSOP+             → Portal ciudadano + cronómetro legal de 15 días
Fase 4 → Brechas            → Triaje de incidentes + alerta SPDP (5 días)
Fase 5 → EIPD               → Calculadora de riesgo P×I según Res. SPDP-2025-0003-R
```

---

## 🏗️ Arquitectura

```
┌──────────────────────────────────────────────────────────┐
│                    CAPA SAAS (Next.js 14)                │
│  Landing Page → Login → Dashboard DPD → Portal Público  │
│  /dashboard/rat | /dashboard/arsop | /dashboard/eipd    │
│  /portal/[tenant_id] ← ciudadanos ejercen derechos ARSOP│
└────────────────────────┬─────────────────────────────────┘
                         │ API Routes
┌────────────────────────▼─────────────────────────────────┐
│              CAPA BASE DE DATOS (Supabase / PostgreSQL)  │
│  rat_actividades | arsop_solicitudes | incidentes_brechas│
│  Row-Level Security → aislamiento total entre tenants    │
└────────────────────────┬─────────────────────────────────┘
                         │ Self-hosted alternative
┌────────────────────────▼─────────────────────────────────┐
│         STACK DOCKER (PostgreSQL + NocoDB + n8n + Caddy) │
│  discovery_engine.py → escanea BDs locales → POST /api  │
└──────────────────────────────────────────────────────────┘
```

---

## 📦 Estructura del Repositorio

```
lopdp-compliance-saas/
│
├── 🐳 SELF-HOSTED STACK
│   ├── docker-compose.yml          # PostgreSQL + NocoDB + n8n + Caddy
│   ├── Caddyfile                   # HTTPS automático (Let's Encrypt)
│   ├── init/01_readonly_role_and_schema.sql  # Esquema + rol auditor_ro
│   ├── discovery_engine.py         # Agente de escaneo Python
│   ├── arsop_workflow_n8n.json     # Flujo: recepción ARSOP+
│   ├── arsop_alerta_plazos_n8n.json # Flujo: cronómetro 15 días
│   └── matriz_riesgos_eipd.csv     # Matriz EIPD (P×I)
│
└── 🌐 SAAS DASHBOARD (Next.js 14 + Supabase)
    ├── package.json
    ├── next.config.js
    ├── middleware.ts               # Auth guard (protege /dashboard)
    └── src/
        ├── app/
        │   ├── page.tsx            # Landing page pública
        │   ├── (auth)/login/       # Autenticación Supabase
        │   ├── dashboard/
        │   │   ├── page.tsx        # KPIs en tiempo real
        │   │   ├── rat/            # RAT: lista + formulario (EIPD auto)
        │   │   ├── arsop/          # Tickets ARSOP+ + cronómetro legal
        │   │   ├── incidentes/     # Brechas + plazo 5 días SPDP
        │   │   └── eipd/           # Calculadora riesgo P×I interactiva
        │   ├── portal/[tenant_id]/ # Portal público para ciudadanos
        │   └── api/
        │       ├── arsop/          # POST: registrar solicitud ARSOP+
        │       └── rat/ingest/     # POST: importar hallazgos del agente
        └── utils/supabase/         # Clientes SSR y browser
```

---

## 🚀 Opción A: SaaS Dashboard (Next.js + Supabase)

### Requisitos
- Node.js 18+
- Cuenta gratuita en [supabase.com](https://supabase.com)

### Instalación

```bash
# 1. Clonar
git clone https://github.com/DamianMacancela/lopdp-compliance-saas.git
cd lopdp-compliance-saas/saas

# 2. Instalar dependencias
npm install

# 3. Configurar variables de entorno
cp .env.example .env.local
# Edita .env.local con tus keys de Supabase

# 4. Crear tablas en Supabase
# Pega el contenido de ../init/01_readonly_role_and_schema.sql
# en el SQL Editor de Supabase y ejecútalo

# 5. Levantar en desarrollo
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) → Landing page lista.

---

## Opción B: Self-Hosted (Docker Open Source)

### Requisitos
- VPS con Docker y Docker Compose
- Dominio apuntando a la IP del servidor

```bash
git clone https://github.com/DamianMacancela/lopdp-compliance-saas.git
cd lopdp-compliance-saas

export DOMAIN=tudominio.com
export DB_PASSWORD=clave-segura

docker compose up -d
```

- **NocoDB (RAT)** → `https://rat.tudominio.com`
- **n8n (ARSOP)** → `https://n8n.tudominio.com`

### Importar flujos n8n
1. `arsop_workflow_n8n.json` → Recepción de solicitudes ARSOP+
2. `arsop_alerta_plazos_n8n.json` → Alerta cron diario (día 10 del plazo)

---

## 🔍 Discovery Engine (Fase 1)

Escanea bases de datos locales sin exponer datos personales (Art. 11 LOPDP - Minimización):

```bash
export AUDIT_DB_NAME=mi_base
export AUDIT_DB_USER=auditor_ro
export AUDIT_DB_PASSWORD=clave
export AUDIT_DB_HOST=localhost
python3 discovery_engine.py
```

Genera `reporte_hallazgos.json` con metadatos (tabla, columna, hash SHA-256). Los valores reales **nunca se exportan**.

---

## 💰 Costo Operativo: $0 en Licencias

| Componente | Herramienta | Licencia |
|---|---|---|
| Base de datos | PostgreSQL 16 | Open Source |
| Interfaz RAT | NocoDB | Open Source |
| Automatización | n8n self-hosted | Open Source |
| Proxy + TLS | Caddy + Let's Encrypt | Open Source |
| SaaS Frontend | Next.js | Open Source |
| SaaS Backend | Supabase (free tier) | Free |
| EIPD | PIA Tool CNIL | Gratuito |

---

## 🔒 Seguridad Implementada

- ✅ **Row-Level Security (RLS)**: aislamiento total entre tenants en Postgres
- ✅ **Hash SHA-256**: cédulas nunca persistidas en claro
- ✅ **Auth middleware**: protección de rutas `/dashboard` sin sesión activa
- ✅ **Rol `auditor_ro`**: Discovery Engine solo puede hacer SELECT
- ✅ **Variables de entorno**: cero credenciales en el código fuente
- ✅ **HTTPS automático**: Caddy + Let's Encrypt
- ✅ **Protección SQL Injection**: `psycopg2.sql.Identifier`

---

## 📄 Marco Legal (Ecuador)

| Norma | Requisito | Implementación |
|---|---|---|
| LOPDP Art. 11 | Minimización de datos | Hash SHA-256 de cédulas |
| LOPDP Art. 31+ | ARSOP+ en 15 días | Cronómetro automático |
| LOPDP Art. 40 | Registro RAT | Módulo RAT completo |
| D.E. 864 Art. 38+ | Brechas → SPDP en 5 días | Alerta automática |
| Res. SPDP-2025-0003-R | Umbral EIPD (P×I ≥ 15) | Calculadora integrada |

---

## 👤 Autor

**Damian Fabricio Macancela**  
📧 [damianmacancela@gmail.com](mailto:damianmacancela@gmail.com)  
🐙 [@DamianMacancela](https://github.com/DamianMacancela)

---

## 📝 Licencia

[MIT](LICENSE) © 2026 Damian Fabricio Macancela
