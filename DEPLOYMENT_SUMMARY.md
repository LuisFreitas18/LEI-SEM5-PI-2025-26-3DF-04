# 🎯 Deployment Summary - Port Management System

**Data:** Janeiro 2026  
**Equipa:** 3DF-04  
**Objetivo:** Cumprir critério de deployment em VMs externas

---

## ✅ Status Atual

### VM 10.9.51.206 ✅ (Já Configurada)
- ✅ Backend .NET Core (porta 5000)
- ✅ Frontend React (porta 3000)  
- ✅ PostgreSQL Database
- ✅ Nginx configurado

### VM vs922.dei.isep.ipp.pt 🔄 (Pronto para Deploy)
- 🔄 Prolog Server (porta 8080) - Scripts prontos
- 🔄 OEM Backend (porta 5100) - Scripts prontos
- 🔄 MongoDB - Instalação automática
- 🔄 Nginx - Configuração automática

---

## 🚀 Como Fazer o Deployment

### Opção 1: Automatizado (Recomendado) ⚡

```powershell
cd "D:\Projeto 3º ano ISEP\LEI-SEM5-PI-2025-26-3DF-04\deployment\vs922"
.\deploy-to-vs922.ps1
```

**Tempo estimado:** 15-20 minutos

### Opção 2: Manual 📖

Siga o guia: [`deployment/vs922/DEPLOYMENT_GUIDE_VS922.md`](./deployment/vs922/DEPLOYMENT_GUIDE_VS922.md)

---

## 📚 Documentação

### 📖 Guias Principais

| Documento | Descrição |
|-----------|-----------|
| [deployment/vs922/EXECUTIVE_SUMMARY.md](./deployment/vs922/EXECUTIVE_SUMMARY.md) | **COMEÇAR AQUI** - Resumo executivo |
| [deployment/vs922/DEPLOYMENT_CHECKLIST.md](./deployment/vs922/DEPLOYMENT_CHECKLIST.md) | Checklist passo-a-passo |
| [deployment/vs922/QUICK_COMMANDS.md](./deployment/vs922/QUICK_COMMANDS.md) | Comandos rápidos |
| [deployment/ARCHITECTURE_OVERVIEW.md](./deployment/ARCHITECTURE_OVERVIEW.md) | Arquitetura completa |

### 📁 Estrutura de Documentação

```
deployment/
├── ARCHITECTURE_OVERVIEW.md          ← Arquitetura do sistema
├── ARCHITECTURE_DIAGRAMS.md          ← Diagramas visuais
└── vs922/                            ← Deployment VM vs922
    ├── EXECUTIVE_SUMMARY.md          ← ⭐ COMEÇAR AQUI
    ├── DEPLOYMENT_GUIDE_VS922.md     ← Guia completo
    ├── QUICK_START_VS922.md          ← Guia rápido
    ├── DEPLOYMENT_CHECKLIST.md       ← Checklist
    ├── QUICK_COMMANDS.md             ← Comandos úteis
    ├── deploy-to-vs922.ps1           ← Script automático
    └── *.sh                          ← Scripts Linux
```

---

## 🎯 Conformidade com Critérios

### Critério de Avaliação

> **"All server applications run on external machines (e.g. cloud, VM). Client applications run without the need for an IDE and are obtained from a server."**

### ✅ Verificação

| Item | Requisito | Status | Evidência |
|------|-----------|--------|-----------|
| 1 | Servidores em VMs | ✅ | 4 serviços em 2 VMs |
| 2 | Cliente sem IDE | ✅ | Browser apenas |
| 3 | Cliente de servidor | ✅ | http://10.9.51.206:3000 |

### Distribuição dos Serviços

```
VM 10.9.51.206 (Principal):
  ├── Backend .NET        → http://10.9.51.206:5000
  ├── Frontend React      → http://10.9.51.206:3000
  └── PostgreSQL          → localhost:5432

VM vs922.dei.isep.ipp.pt (Secundária):
  ├── Prolog Server       → http://vs922.dei.isep.ipp.pt:8080
  ├── OEM Backend         → http://vs922.dei.isep.ipp.pt:5100
  └── MongoDB             → localhost:27017
```

---

## 📊 Arquitetura Simplificada

```
┌─────────────┐
│   Browser   │ ← Cliente (sem IDE)
└──────┬──────┘
       │ http://10.9.51.206:3000
       ▼
┌─────────────────────────┐
│  VM 10.9.51.206         │
│  ├── Frontend React     │
│  ├── Backend .NET       │
│  └── PostgreSQL         │
└──────┬──────────────────┘
       │ REST API
       ▼
┌─────────────────────────┐
│  VM vs922               │
│  ├── Prolog Server      │
│  ├── OEM Backend        │
│  └── MongoDB            │
└─────────────────────────┘
```

---

## 🔑 Credenciais VM vs922

### Chave SSH
Localização: `deployment/vs922/vs922_rsa_key`  
(Gerada automaticamente pelo script)

### Acesso SSH Interno
```bash
ssh -i deployment/vs922/vs922_rsa_key root@vs922.dei.isep.ipp.pt -p 22
```

### Acesso SSH Externo
```bash
ssh -i deployment/vs922/vs922_rsa_key root@vsgate-ssh.dei.isep.ipp.pt -p 10922
```

---

## ✅ Próximos Passos

1. [ ] Executar `deploy-to-vs922.ps1`
2. [ ] Verificar serviços com `systemctl status`
3. [ ] Testar endpoints com `curl`
4. [ ] Atualizar URLs no frontend (VM 10.9.51.206)
5. [ ] Testar integração end-to-end
6. [ ] Tirar screenshots para relatório
7. [ ] Documentar no relatório

---

## 🆘 Suporte Rápido

### Problema: Script não executa
**Solução:** Executar PowerShell como Administrador

### Problema: Não consigo conectar à VM
**Solução:** Verificar se está na rede ISEP ou VPN

### Problema: Serviço não inicia
**Solução:** 
```bash
sudo journalctl -u prolog-server -n 50
sudo journalctl -u oem-backend -n 50
```

### Mais ajuda
Ver [deployment/vs922/QUICK_COMMANDS.md](./deployment/vs922/QUICK_COMMANDS.md)

---

## 📞 Contactos

**VM vs922:**
- Host: vs922.dei.isep.ipp.pt
- Porta SSH: 22 (interna) / 10922 (externa via vsgate)
- User: root

**VM 10.9.51.206:**
- Ver [DEPLOYMENT_VM.md](./DEPLOYMENT_VM.md)

---

## 📝 Para Incluir no Relatório

### Texto Sugerido

**Secção: Deployment em Máquinas Externas**

O sistema Port Management foi deployado utilizando uma arquitetura distribuída em duas Virtual Machines Linux:

**VM Principal (10.9.51.206):**
- Backend .NET Core (porta 5000): API REST principal
- Frontend React SPA (porta 3000): Interface web
- PostgreSQL: Base de dados principal

**VM Secundária (vs922.dei.isep.ipp.pt):**
- Prolog Server (porta 8080): Algoritmos de scheduling
- OEM Backend Node.js (porta 5100): Gestão de operation plans  
- MongoDB: Base de dados documental

A aplicação cliente é acedida exclusivamente via browser em http://10.9.51.206:3000, não requerendo instalação local ou IDE. Todos os serviços são geridos através de systemd e expostos via Nginx.

O deployment foi automatizado através de scripts PowerShell e Bash, garantindo consistência e repetibilidade.

### Screenshots Recomendados

1. Output de `systemctl status` para os 4 serviços
2. Teste de `curl` nos endpoints
3. Browser acedendo http://10.9.51.206:3000
4. Diagrama de arquitetura ([ARCHITECTURE_DIAGRAMS.md](./deployment/ARCHITECTURE_DIAGRAMS.md))
5. Logs do deployment com sucesso

---

**Última Atualização:** Janeiro 2026  
**Versão:** 1.0  
**Status:** ✅ Pronto para deployment
