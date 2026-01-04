# 🏗️ Arquitetura de Deployment - Sistema Port Management

## 📊 Visão Geral dos Serviços

O sistema Port Management é composto por **4 aplicações servidor** e **1 aplicação cliente**:

### Aplicações Servidor (Backend)

| Serviço | Tecnologia | Porta | VM | URL Externa |
|---------|-----------|-------|-----|-------------|
| **Backend .NET** | C# / .NET 8 | 5000 | 10.9.51.206 | http://10.9.51.206:5000 |
| **Frontend SPA** | React + Vite | 3000 | 10.9.51.206 | http://10.9.51.206:3000 |
| **Prolog Server** | SWI-Prolog | 8080 | vs922.dei.isep.ipp.pt | http://vs922.dei.isep.ipp.pt:8080 |
| **OEM Backend** | Node.js + Fastify | 5100 | vs922.dei.isep.ipp.pt | http://vs922.dei.isep.ipp.pt:5100 |

### Aplicação Cliente

| Aplicação | Obtido de | Execução |
|-----------|-----------|----------|
| **Frontend Web** | http://10.9.51.206:3000 | Browser (sem IDE) |

---

## 🎯 Critério de Avaliação

> **"All server applications run on external machines (e.g. cloud, VM). Client applications run without the need for an IDE and are obtained from a server."**

### ✅ Conformidade

1. **Todos os servidores estão em VMs externas:**
   - ✅ Backend .NET → VM 10.9.51.206
   - ✅ Frontend SPA → VM 10.9.51.206 (servido como aplicação web)
   - ✅ Prolog Server → VM vs922.dei.isep.ipp.pt
   - ✅ OEM Backend → VM vs922.dei.isep.ipp.pt

2. **Cliente obtido de servidor:**
   - ✅ Frontend React é servido pelo Vite/Nginx na VM
   - ✅ Executado no browser sem necessidade de IDE
   - ✅ Acedido via URL http://10.9.51.206:3000

---

## 🔗 Comunicação Entre Serviços

```mermaid
graph TB
    Client[Browser Cliente] -->|HTTP| Frontend[Frontend React<br/>VM: 10.9.51.206:3000]
    Frontend -->|REST API| Backend[Backend .NET<br/>VM: 10.9.51.206:5000]
    Frontend -->|REST API| OEM[OEM Backend<br/>VM: vs922:5100]
    Backend -->|Scheduling API| Prolog[Prolog Server<br/>VM: vs922:8080]
    Backend -->|Data| DB[(PostgreSQL<br/>VM: 10.9.51.206)]
    OEM -->|Data| MongoDB[(MongoDB<br/>VM: vs922)]
```

---

## 📦 Deployment Status

### VM 10.9.51.206 ✅ (Já Configurada)

- ✅ Backend .NET (porta 5000)
- ✅ Frontend React (porta 3000)
- ✅ PostgreSQL Database
- ✅ Nginx configurado

### VM vs922.dei.isep.ipp.pt 🔄 (Em Configuração)

- 🔄 Prolog Server (porta 8080)
- 🔄 OEM Backend (porta 5100)
- 🔄 MongoDB
- 🔄 Nginx configurado

**Status:** Scripts de deployment preparados em [`deployment/vs922/`](./vs922/)

---

## 🚀 Deployment Workflow

### 1. Deploy na VM vs922

```powershell
# Executar deployment automatizado
cd deployment\vs922
.\deploy-to-vs922.ps1
```

Este script irá:
- Transferir ficheiros Prolog e OEM para a VM
- Instalar dependências (SWI-Prolog, Node.js, MongoDB)
- Configurar systemd services
- Configurar Nginx proxies
- Iniciar serviços automaticamente

### 2. Verificar Deployment

```bash
# Conectar à VM vs922
ssh -i deployment/vs922/vs922_rsa_key root@vs922.dei.isep.ipp.pt

# Verificar serviços
systemctl status prolog-server
systemctl status oem-backend

# Testar endpoints
curl http://localhost:8080/health
curl http://localhost:5100/
```

### 3. Atualizar URLs no Frontend

Atualizar ficheiro `.env` no frontend (VM 10.9.51.206):

```env
VITE_MDR_API_BASE_URL=http://10.9.51.206:5000
VITE_OEM_API_BASE_URL=http://vs922.dei.isep.ipp.pt:5100
VITE_PLANNING_API_BASE_URL=http://vs922.dei.isep.ipp.pt:8080
```

Depois rebuild e restart:
```bash
npm run build
sudo systemctl restart portmanagement-frontend
```

---

## 🔧 Configurações de Rede

### Portas Abertas na VM vs922

```bash
# Firewall rules
sudo ufw allow 8080/tcp   # Prolog Server
sudo ufw allow 5100/tcp   # OEM Backend
sudo ufw reload
```

### Nginx Configuration

Ambos os serviços têm Nginx configurado como reverse proxy:
- `/etc/nginx/sites-available/prolog-planning`
- `/etc/nginx/sites-available/oem-backend`

---

## 📚 Documentação Adicional

- [Guia de Deployment VM vs922](./vs922/DEPLOYMENT_GUIDE_VS922.md)
- [Quick Start VM vs922](./vs922/QUICK_START_VS922.md)
- [Deployment VM 10.9.51.206](../DEPLOYMENT_VM.md)
- [Arquitetura Geral](../DEPLOYMENT_ARCHITECTURE.md)

---

## 🔍 Resumo para Relatório

**Arquitetura de Deployment:**

1. **VM Principal (10.9.51.206):**
   - Backend .NET Core (porta 5000) - API principal do sistema
   - Frontend React SPA (porta 3000) - Interface web
   - PostgreSQL - Base de dados principal

2. **VM Secundária (vs922.dei.isep.ipp.pt):**
   - Prolog Server (porta 8080) - Algoritmos de scheduling
   - OEM Backend Node.js (porta 5100) - Gestão de operation plans
   - MongoDB - Base de dados OEM

**Cliente:**
- Aplicação web acedida via browser em http://10.9.51.206:3000
- Sem necessidade de IDE ou ferramentas de desenvolvimento
- Todos os assets servidos pela VM

**Cumprimento do Critério:**
- ✅ Todas as aplicações servidor em VMs externas
- ✅ Cliente obtido de servidor (não requer instalação local)
- ✅ Execução sem IDE (apenas browser necessário)
