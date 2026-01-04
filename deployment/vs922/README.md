# Deployment para VM vs922.dei.isep.ipp.pt

Este diretório contém todos os scripts e documentação necessários para fazer o deployment dos serviços **Prolog Server** e **OEM Backend** na VM vs922.

---

## 🚀 Quick Start

### Opção 1: Deployment Automatizado (Recomendado)

```powershell
# No Windows PowerShell
cd deployment\vs922
.\deploy-to-vs922.ps1
```

### Opção 2: Deployment Manual

Siga o guia: [DEPLOYMENT_GUIDE_VS922.md](./DEPLOYMENT_GUIDE_VS922.md)

---

## 📁 Ficheiros Neste Diretório

| Ficheiro | Descrição |
|----------|-----------|
| [DEPLOYMENT_CHECKLIST.md](./DEPLOYMENT_CHECKLIST.md) | ✅ Checklist passo-a-passo |
| [DEPLOYMENT_GUIDE_VS922.md](./DEPLOYMENT_GUIDE_VS922.md) | 📚 Guia completo de deployment |
| [QUICK_START_VS922.md](./QUICK_START_VS922.md) | ⚡ Guia rápido |
| `deploy-to-vs922.ps1` | 🤖 Script automatizado de deployment |
| `setup-vm-vs922.sh` | 🔧 Setup inicial da VM |
| `setup-prolog-service.sh` | 🐦 Configurar serviço Prolog |
| `setup-oem-service.sh` | 📦 Configurar serviço OEM |
| `setup-nginx-proxies.sh` | 🌐 Configurar Nginx |
| `vs922_rsa_key` | 🔑 Chave SSH (gerada automaticamente) |

---

## 📊 Serviços a Deployer

### 1. Prolog Server (Porta 8080)
- **Função:** Algoritmos de scheduling de navios
- **Tecnologia:** SWI-Prolog HTTP Server
- **Localização:** `/opt/prolog-server/`
- **Serviço:** `prolog-server.service`

### 2. OEM Backend (Porta 5100)
- **Função:** Gestão de Operation Plans (US 4.1.5, 4.1.10)
- **Tecnologia:** Node.js + Fastify + MongoDB
- **Localização:** `/opt/oem-backend/`
- **Serviço:** `oem-backend.service`

---

## 🔑 Credenciais de Acesso

### SSH Interno
```bash
ssh -i vs922_rsa_key root@vs922.dei.isep.ipp.pt -p 22
```

### SSH Externo
```bash
ssh -i vs922_rsa_key root@vsgate-ssh.dei.isep.ipp.pt -p 10922
```

---

## ✅ Status do Deployment

- [ ] Prolog Server deployado
- [ ] OEM Backend deployado
- [ ] Nginx configurado
- [ ] Firewall configurado
- [ ] Frontend atualizado com novos URLs
- [ ] Testes E2E realizados

---

## 🆘 Suporte

### Comandos Úteis

```bash
# Verificar status dos serviços
systemctl status prolog-server
systemctl status oem-backend

# Ver logs em tempo real
sudo journalctl -u prolog-server -f
sudo journalctl -u oem-backend -f

# Reiniciar serviços
sudo systemctl restart prolog-server
sudo systemctl restart oem-backend
```

### Testar Endpoints

```bash
# Prolog Server
curl http://localhost:8080/health

# OEM Backend
curl http://localhost:5100/
```

---

## 📚 Documentação Relacionada

- [Arquitetura Geral](../ARCHITECTURE_OVERVIEW.md)
- [Deployment VM Principal (10.9.51.206)](../../DEPLOYMENT_VM.md)
- [README Principal do Projeto](../../README.md)

---

## 🎯 Objetivo

Cumprir o critério de avaliação:

> **"All server applications run on external machines (e.g. cloud, VM). Client applications run without the need for an IDE and are obtained from a server."**

**Resultado:**
- ✅ Backend .NET → VM 10.9.51.206
- ✅ Frontend React → VM 10.9.51.206
- ✅ Prolog Server → VM vs922
- ✅ OEM Backend → VM vs922
- ✅ Cliente web sem IDE → http://10.9.51.206:3000

---

**Última atualização:** Janeiro 2026  
**Equipa:** 3DF-04
