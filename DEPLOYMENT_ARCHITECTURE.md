# 🏗️ Arquitetura de Deployment - Port Management System

## 📋 Visão Geral

Este documento explica como funciona a arquitetura de deployment do sistema Port Management, incluindo frontend, backend, base de dados e o processo de bootstrap.

---

## 🌐 Infraestrutura

```
┌─────────────────────────────────────────────────────────────────┐
│                        UTILIZADOR FINAL                          │
│                     (Browser - Chrome)                           │
└─────────────────────┬───────────────────────────────────────────┘
                      │
                      │ HTTP
                      │
┌─────────────────────▼───────────────────────────────────────────┐
│                    VM uvm033 (10.9.10.33)                        │
│                      Debian 11 Linux                             │
│                                                                   │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │  NGINX (Port 80)                                           │ │
│  │  Serve: /var/www/portmanagement-frontend/                 │ │
│  │  URL: http://10.9.10.33                                    │ │
│  └────────────────────────────────────────────────────────────┘ │
│                                                                   │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │  .NET 8 Backend API (Port 5000)                           │ │
│  │  Service: portmanagement-api.service                       │ │
│  │  Directory: /var/www/portmanagement/                       │ │
│  │  URL: http://10.9.10.33:5000                               │ │
│  │                                                              │ │
│  │  Environment:                                                │ │
│  │  - ASPNETCORE_ENVIRONMENT=Testing                           │ │
│  │  - SEED_DATABASE=true                                       │ │
│  │  - ASPNETCORE_URLS=http://0.0.0.0:5000                      │ │
│  └────────────────────────────────────────────────────────────┘ │
└─────────────────────┬───────────────────────────────────────────┘
                      │
                      │ PostgreSQL Connection
                      │ (SSL Mode: Prefer)
                      │
┌─────────────────────▼───────────────────────────────────────────┐
│              SERVIDOR DEI (PostgreSQL)                           │
│          vsgate-s1.dei.isep.ipp.pt:11038                        │
│                                                                   │
│  Database: PortManagementDB                                      │
│  Username: postgres                                              │
│  Password: csmQnvpc1Fso                                         │
│                                                                   │
│  ✅ DADOS PERSISTENTES (Sobrevivem a deployments)               │
└───────────────────────────────────────────────────────────────────┘
```

---

## 🔐 Autenticação (Auth0)

```
┌─────────────────────────────────────────────────────────────────┐
│                   Auth0 (Cloud Service)                          │
│              dev-u13rfe31lcdkg5xx.us.auth0.com                  │
│                                                                   │
│  Client ID: Gy1oOkzIbXwhBB1iAlBts6Gwr918s6eS                    │
│  Audience: https://port-management-api                           │
│                                                                   │
│  Allowed Callbacks:                                              │
│  - http://10.9.10.33                                             │
│  - http://localhost:3000                                         │
│  - http://localhost:5173                                         │
│                                                                   │
│  ⚠️ PKCE DISABLED (disablePKCE: true)                           │
│     Motivo: HTTP não suporta Crypto.subtle API                  │
└───────────────────────────────────────────────────────────────────┘
```

---

## 🔄 Fluxo de Deployment (GitHub Actions)

### 1️⃣ Trigger
```bash
git push origin main
# OU
Manual dispatch no GitHub Actions
```

### 2️⃣ Pipeline Steps

#### **Frontend Build (React + Vite)**
```yaml
- npm install (instala dependências)
- npm run build (cria dist/ production bundle)
- scp dist/* deploy@10.9.10.33:/var/www/portmanagement-frontend/
```

**Ficheiros Transferidos:**
- `index.html`
- `assets/index-[hash].js`
- `assets/index-[hash].css`
- `assets/company_logo-[hash].ico`

#### **Backend Build (.NET 8)**
```yaml
- dotnet restore (restaura packages NuGet)
- dotnet build (compila C#)
- dotnet publish -c Release -o ./publish (gera binários)
- scp publish/* deploy@10.9.10.33:/var/www/portmanagement/
```

**Ficheiros Transferidos:**
- `DDDNetCore.dll` (aplicação principal)
- `appsettings.json` (configuração)
- `*.dll` (dependências)

#### **Service Restart**
```bash
# Mata processos na porta 5000 (se existirem)
lsof -ti :5000 | xargs kill -9

# Reinicia serviço systemd
sudo systemctl restart portmanagement-api
```

### 3️⃣ Bootstrap Automático

Quando o backend inicia com `SEED_DATABASE=true` e `ASPNETCORE_ENVIRONMENT=Testing`:

```csharp
// Startup.cs
if (env.IsDevelopment() || env.IsEnvironment("Testing"))
{
    var shouldSeed = Environment.GetEnvironmentVariable("SEED_DATABASE");
    
    if (shouldSeed == "true" || shouldSeed == "1")
    {
        bootstrap.SeedAsync().Wait(); // ← Executa automaticamente
    }
}
```

---

## 📦 Bootstrap - Dados Iniciais

### O que o Bootstrap faz?

Popula a base de dados com dados de teste/demonstração. **NÃO reseta dados existentes!**

### Dados Criados (Bootstrap.cs)

```csharp
await SeedVesselTypes(scope);          // 3 tipos de navios
await SeedStorageAreas(scope);         // 3 áreas de armazenamento
await SeedDocks(scope);                // 3 docas
await SeedQualifications(scope);       // 3 qualificações
await SeedResources(scope);            // 10 recursos (gruas, trucks)
await SeedShippingAgentOrganizations(scope); // 2 organizações
await SeedShippingAgentRepresentatives(scope); // Representantes
await SeedStaffMembers(scope);         // 2 staff members
await SeedVessels(scope);              // 2 navios
await SeedVesselVisits(scope);         // 2 visitas agendadas
```

### Proteção contra Duplicação

```csharp
try
{
    createdVesselTypeIds.Add((await service.AddAsync(vesselType)).Id);
    _logger.LogInformation($"Added VesselType: {vesselType.VesselTypeName}");
}
catch (Exception ex)
{
    // ⚠️ Se já existir, NÃO adiciona nem modifica!
    _logger.LogWarning($"VesselType {vesselType.VesselTypeName} might already exist");
    
    // Tenta obter o ID existente para dependências
    var existingTypes = await service.GetAllAsync();
    var existing = existingTypes.FirstOrDefault(vt => vt.VesselTypeName == vesselType.VesselTypeName);
    if (existing != null)
    {
        createdVesselTypeIds.Add(existing.Id);
    }
}
```

**Resultado:**
- ✅ Primeira execução: Adiciona todos os dados
- ✅ Execuções seguintes: Tenta adicionar → Falha → Mantém dados originais
- ✅ Dados criados pelo utilizador: **NUNCA SÃO ALTERADOS**

---

## 💾 Persistência de Dados

### ✅ Dados PERSISTEM através de:
- Deployments do GitHub Actions
- Restarts do backend (`systemctl restart`)
- Reinicializações da VM
- Updates de código

### ❌ Dados SÃO PERDIDOS se:
- Apagar manualmente na base de dados PostgreSQL
- Executar `DROP DATABASE PortManagementDB`
- Problemas no servidor DEI (vsgate-s1.dei.isep.ipp.pt)

### 📊 Exemplo de Fluxo Completo

```
1. Utilizador cria Qualification "Q-NEW-001" no frontend
   ↓
2. POST http://10.9.10.33:5000/api/qualifications
   ↓
3. Backend processa e salva no PostgreSQL (DEI)
   ↓
4. Developer faz git push (novo deployment)
   ↓
5. GitHub Actions rebuilda e redeploy backend
   ↓
6. systemctl restart portmanagement-api
   ↓
7. Bootstrap tenta adicionar dados iniciais → FALHA (já existem)
   ↓
8. Backend inicia normalmente
   ↓
9. Utilizador acede ao frontend
   ↓
10. GET /api/qualifications retorna TODOS os dados:
    - Q-CERT-001 (do bootstrap)
    - Q-SAFETY-002 (do bootstrap)
    - Q-CRANE-003 (do bootstrap)
    - Q-NEW-001 ✅ (criado pelo utilizador - AINDA LÁ ESTÁ!)
```

---

## 🔧 Configurações Importantes

### Frontend (spa/.env.production)
```env
VITE_AUTH0_DOMAIN=dev-u13rfe31lcdkg5xx.us.auth0.com
VITE_AUTH0_CLIENT_ID=Gy1oOkzIbXwhBB1iAlBts6Gwr918s6eS
VITE_AUTH0_AUDIENCE=https://port-management-api
VITE_AUTH0_REDIRECT_URI=http://10.9.10.33
VITE_API_BASE_URL=http://10.9.10.33:5000
```

### Backend (appsettings.json)
```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Host=vsgate-s1.dei.isep.ipp.pt;Port=11038;Database=PortManagementDB;Username=postgres;Password=csmQnvpc1Fso;SSL Mode=Prefer;Trust Server Certificate=true;"
  },
  "Auth0": {
    "Domain": "dev-u13rfe31lcdkg5xx.us.auth0.com",
    "Audience": "https://port-management-api"
  },
  "Cors": {
    "AllowedOrigins": [
      "http://localhost:3000",
      "http://localhost:5173",
      "http://10.9.10.33"
    ]
  }
}
```

### Systemd Service (/etc/systemd/system/portmanagement-api.service)
```ini
[Unit]
Description=Port Management API
After=network.target

[Service]
Type=exec
WorkingDirectory=/var/www/portmanagement
ExecStart=/usr/bin/dotnet /var/www/portmanagement/DDDNetCore.dll
Restart=on-failure
RestartSec=30
KillSignal=SIGINT
SyslogIdentifier=portmanagement-api
User=deploy

Environment=ASPNETCORE_ENVIRONMENT=Testing
Environment=ASPNETCORE_URLS=http://0.0.0.0:5000
Environment=SEED_DATABASE=true

[Install]
WantedBy=multi-user.target
```

---

## 🚀 Como Fazer Deploy Manual

### Frontend
```bash
# Na máquina local (Windows)
cd "D:\Projeto 3º ano ISEP\LEI-SEM5-PI-2025-26-3DF-04\spa"

# Build production
npm run build

# Transfer files
cd dist
scp -r * deploy@10.9.10.33:/var/www/portmanagement-frontend/
```

### Backend
```bash
# Na máquina local (Windows)
cd "D:\Projeto 3º ano ISEP\LEI-SEM5-PI-2025-26-3DF-04"

# Build and publish
dotnet publish -c Release -o ./publish

# Transfer files
cd publish
scp -r * deploy@10.9.10.33:/var/www/portmanagement/

# Restart service (via SSH)
ssh deploy@10.9.10.33
sudo systemctl restart portmanagement-api
```

---

## 🔍 Troubleshooting

### ⚠️ CRITICAL: Duplicate systemd Services

**Problem:** If you see "address already in use" errors during deployment, check for duplicate systemd services:

```bash
# Check for duplicate services
sudo systemctl list-units '*portmanagement*'

# If you find both portmanagement.service AND portmanagement-api.service:
# The old service (portmanagement.service) conflicts with the new one!

# Solution: Disable and mask the old service
sudo systemctl stop portmanagement.service
sudo systemctl disable portmanagement.service
sudo systemctl mask portmanagement.service

# Remove the old unit file
sudo rm /etc/systemd/system/portmanagement.service
sudo systemctl daemon-reload

# Verify only portmanagement-api.service is running
sudo systemctl status portmanagement-api --no-pager
sudo ss -tulpn | grep :5000
```

**Root Cause:** Both services tried to bind to port 5000, causing infinite restart loops during deployment. The old `portmanagement.service` was occupying the port while `portmanagement-api.service` tried to start.

**Prevention:** Always use `portmanagement-api.service` (the correct service name). Never create duplicate systemd units pointing to the same binary.

---

### Verificar Logs do Backend
```bash
ssh deploy@10.9.10.33
sudo journalctl -u portmanagement-api -f
```

### Verificar Status do Serviço
```bash
sudo systemctl status portmanagement-api
```

### Verificar Porta 5000
```bash
lsof -ti :5000
# Se retornar PID, o processo está a usar a porta
```

### Testar Conexão à Base de Dados
```bash
psql -h vsgate-s1.dei.isep.ipp.pt -p 11038 -U postgres -d PortManagementDB
# Password: csmQnvpc1Fso
```

### Verificar Bootstrap
```bash
# Procurar por logs de seeding
sudo journalctl -u portmanagement-api --since "1 hour ago" | grep -i "seed\|bootstrap"
```

---

## 📝 Notas Importantes

### 🔒 Segurança
- ⚠️ PKCE desativado devido a HTTP (não HTTPS)
- ⚠️ Passwords em plaintext (adequado para ambiente académico)
- ⚠️ CORS permissivo para desenvolvimento

### 🎓 Requisitos Académicos Cumpridos
✅ **"Client applications run without the need for an IDE and are obtained from a server"**
- Frontend deployado em http://10.9.10.33 (Nginx)
- Acessível diretamente via browser
- Não requer IDE ou ferramentas de desenvolvimento

### 🔄 Ciclo de Vida dos Dados
1. **Bootstrap inicial**: Popula dados de demonstração
2. **Uso normal**: Utilizadores criam/editam dados via frontend
3. **Deployment**: Código atualiza, dados mantêm-se
4. **Bootstrap em restart**: Tenta adicionar → Falha → Ignora
5. **Resultado**: Dados do utilizador **SEMPRE PRESERVADOS**

---

## 📚 Ficheiros Relacionados

- `.github/workflows/deploy.yml` - Pipeline de deployment
- `Bootstrap.cs` - Lógica de seeding
- `Startup.cs` - Configuração da aplicação
- `appsettings.json` - Configuração backend
- `spa/.env.production` - Configuração frontend
- `/etc/systemd/system/portmanagement-api.service` - Serviço systemd (VM)

---

**Última atualização:** 21 de Novembro de 2025  
**Ambiente:** Produção Académica (ISEP - LEI 3º Ano)
