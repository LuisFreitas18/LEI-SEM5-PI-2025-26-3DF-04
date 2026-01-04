# 🎯 RESUMO EXECUTIVO - Deployment VM vs922

## 📋 Situação Atual

### ✅ Já Configurado (VM 10.9.51.206)
- Backend .NET Core (porta 5000)
- Frontend React SPA (porta 3000)
- PostgreSQL Database

### 🔄 A Configurar (VM vs922.dei.isep.ipp.pt)
- Prolog Server (porta 8080)
- OEM Backend Node.js (porta 5100)
- MongoDB

---

## 🚀 Como Fazer o Deployment

### 1️⃣ Comando Único (15-20 minutos)

```powershell
cd "D:\Projeto 3º ano ISEP\LEI-SEM5-PI-2025-26-3DF-04\deployment\vs922"
.\deploy-to-vs922.ps1
```

**Isto vai fazer:**
- ✅ Conectar à VM vs922
- ✅ Instalar SWI-Prolog, Node.js, MongoDB
- ✅ Transferir ficheiros do Prolog Server
- ✅ Transferir ficheiros do OEM Backend
- ✅ Criar systemd services
- ✅ Configurar Nginx
- ✅ Iniciar serviços automaticamente

### 2️⃣ Verificar (5 minutos)

```bash
# Conectar à VM
ssh -i deployment\vs922\vs922_rsa_key root@vs922.dei.isep.ipp.pt

# Ver status
systemctl status prolog-server
systemctl status oem-backend

# Testar
curl http://localhost:8080/health
curl http://localhost:5100/
```

### 3️⃣ Atualizar Frontend (5 minutos)

```bash
# Na VM 10.9.51.206
ssh deploy@10.9.51.206

cd /var/www/portmanagement-frontend
nano .env

# Adicionar:
VITE_OEM_API_BASE_URL=http://vs922.dei.isep.ipp.pt:5100
VITE_PLANNING_API_BASE_URL=http://vs922.dei.isep.ipp.pt:8080

npm run build
sudo systemctl restart portmanagement-frontend
```

---

## 📊 Arquitetura Final

```
┌─────────────────────────────────────────────────────────────┐
│                    VM 10.9.51.206                           │
│  ┌─────────────────┐         ┌──────────────────┐           │
│  │  Backend .NET   │         │  Frontend React  │           │ 
│  │   (porta 5000)  │◄────────│   (porta 3000)   │           │
│  └────────┬────────┘         └──────────────────┘           │
│           │                                                 │
│           │                                                 │
│  ┌────────▼────────┐                                        │
│  │   PostgreSQL    │                                        │
│  └─────────────────┘                                        │
└────────────────────┬────────────────────────────────────────┘
                     │
                     │  REST API calls
                     │
┌────────────────────▼────────────────────────────────────────┐
│              VM vs922.dei.isep.ipp.pt                       │
│  ┌─────────────────┐         ┌──────────────────┐          │
│  │ Prolog Server   │         │   OEM Backend    │          │
│  │  (porta 8080)   │         │   (porta 5100)   │          │
│  └────────┬────────┘         └────────┬─────────┘          │
│           │                           │                     │
│           │ Scheduling                │ Operation Plans     │
│           │ Algorithms                │                     │
│           │                  ┌────────▼─────────┐          │
│           │                  │     MongoDB      │          │
│           │                  └──────────────────┘          │
└─────────────────────────────────────────────────────────────┘
```

---

## ✅ Conformidade com Critério

| Requisito | Status | Evidência |
|-----------|--------|-----------|
| Todos os servidores em VMs | ✅ | 4 serviços em 2 VMs |
| Cliente sem IDE | ✅ | Browser apenas |
| Cliente obtido de servidor | ✅ | http://10.9.51.206:3000 |

---

## 📝 Para o Relatório

### Texto Sugerido

**Deployment em Máquinas Externas**

O sistema Port Management foi deployado utilizando uma arquitetura distribuída em duas Virtual Machines Linux hospedadas em infraestrutura do ISEP:

1. **VM Principal (10.9.51.206):**
   - Backend .NET Core (porta 5000): API principal do sistema
   - Frontend React SPA (porta 3000): Interface web do utilizador
   - PostgreSQL: Base de dados relacional principal

2. **VM Secundária (vs922.dei.isep.ipp.pt):**
   - Prolog Server (porta 8080): Algoritmos de scheduling e otimização
   - OEM Backend Node.js (porta 5100): Gestão de operation plans
   - MongoDB: Base de dados documental para operation plans

**Cliente Web:**
A aplicação cliente é acedida via browser através da URL http://10.9.51.206:3000, não requerendo qualquer instalação local ou IDE. Todos os assets são servidos pela VM através de Nginx.

**Gestão de Serviços:**
Todos os serviços são geridos através de systemd (Linux service manager) e expostos através de Nginx como reverse proxy, garantindo alta disponibilidade e facilidade de manutenção.

**Automação:**
O deployment foi automatizado através de scripts PowerShell e Bash, permitindo deployment rápido e consistente em novas máquinas.

### Screenshots Recomendados

1. `systemctl status` dos 4 serviços
2. Output de `curl` nos endpoints
3. Browser acedendo http://10.9.51.206:3000
4. Diagrama de arquitetura (disponível em [ARCHITECTURE_OVERVIEW.md](../ARCHITECTURE_OVERVIEW.md))

---

## 🔗 Links Úteis

- [Checklist Completo](./DEPLOYMENT_CHECKLIST.md)
- [Guia Detalhado](./DEPLOYMENT_GUIDE_VS922.md)
- [Quick Start](./QUICK_START_VS922.md)
- [Arquitetura Geral](../ARCHITECTURE_OVERVIEW.md)

---

## 📞 Contactos de Emergência

### Problemas com VM vs922
- Acesso SSH interno: `root@vs922.dei.isep.ipp.pt:22`
- Acesso SSH externo: `root@vsgate-ssh.dei.isep.ipp.pt:10922`

### Problemas com VM 10.9.51.206
- Ver documentação em [DEPLOYMENT_VM.md](../../DEPLOYMENT_VM.md)

---

**Tempo Estimado Total:** 30-40 minutos
**Dificuldade:** ⭐⭐☆☆☆ (Médio-Baixo)
**Requisitos:** Acesso SSH às VMs, PowerShell, Chave privada

---

**Criado:** Janeiro 2026  
**Equipa:** 3DF-04  
**Versão:** 1.0
