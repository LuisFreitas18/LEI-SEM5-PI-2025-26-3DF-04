# 📋 Checklist - Deployment para VM vs922

## ✅ Pré-requisitos

- [x] VM vs922.dei.isep.ipp.pt acessível via SSH
- [x] Chave SSH privada configurada
- [x] Acesso à máquina local com os ficheiros do projeto
- [x] PowerShell ou terminal bash disponível

---

## 🚀 Passos de Deployment

### 1. Preparação (5 minutos)

- [ ] Abrir PowerShell como Administrador
- [ ] Navegar para o diretório do projeto
  ```powershell
  cd "D:\Projeto 3º ano ISEP\LEI-SEM5-PI-2025-26-3DF-04"
  ```

### 2. Deployment Automatizado (15-20 minutos)

- [ ] Executar script de deployment
  ```powershell
  cd deployment\vs922
  .\deploy-to-vs922.ps1
  ```

O script irá automaticamente:
- ✅ Transferir scripts de setup para VM
- ✅ Instalar SWI-Prolog
- ✅ Instalar Node.js 20.x
- ✅ Instalar MongoDB
- ✅ Transferir ficheiros Prolog Server
- ✅ Transferir ficheiros OEM Backend
- ✅ Configurar systemd services
- ✅ Configurar Nginx proxies
- ✅ Iniciar serviços

### 3. Verificação (5 minutos)

- [ ] Conectar à VM
  ```powershell
  ssh -i deployment\vs922\vs922_rsa_key root@vs922.dei.isep.ipp.pt
  ```

- [ ] Verificar status dos serviços
  ```bash
  systemctl status prolog-server
  systemctl status oem-backend
  ```

- [ ] Testar endpoints localmente na VM
  ```bash
  curl http://localhost:8080/health
  curl http://localhost:5100/
  ```

- [ ] Testar endpoints externamente (do Windows)
  ```powershell
  curl http://vs922.dei.isep.ipp.pt:8080/health
  curl http://vs922.dei.isep.ipp.pt:5100/
  ```

### 4. Atualizar Frontend (10 minutos)

- [ ] Conectar à VM 10.9.51.206
  ```bash
  ssh deploy@10.9.51.206
  ```

- [ ] Editar configuração do frontend
  ```bash
  cd /var/www/portmanagement-frontend
  nano .env
  ```

- [ ] Atualizar URLs:
  ```env
  VITE_MDR_API_BASE_URL=http://10.9.51.206:5000
  VITE_OEM_API_BASE_URL=http://vs922.dei.isep.ipp.pt:5100
  VITE_PLANNING_API_BASE_URL=http://vs922.dei.isep.ipp.pt:8080
  ```

- [ ] Rebuild e restart
  ```bash
  npm run build
  sudo systemctl restart portmanagement-frontend
  ```

### 5. Testes End-to-End (10 minutos)

- [ ] Abrir browser e aceder a http://10.9.51.206:3000
- [ ] Fazer login no sistema
- [ ] Testar funcionalidade de scheduling (US 3.4.x)
- [ ] Testar funcionalidade de operation plans (US 4.1.5, 4.1.10)
- [ ] Verificar logs em caso de erro:
  ```bash
  # Na VM vs922
  sudo journalctl -u prolog-server -f
  sudo journalctl -u oem-backend -f
  ```

---

## 🔧 Troubleshooting

### ❌ Prolog Server não inicia

```bash
# Ver logs
sudo journalctl -u prolog-server -n 50

# Testar manualmente
cd /opt/prolog-server
swipl -g "start_server(8080)" -t halt http_server.pl
```

### ❌ OEM Backend não inicia

```bash
# Ver logs
sudo journalctl -u oem-backend -n 50

# Verificar MongoDB
sudo systemctl status mongod

# Testar manualmente
cd /opt/oem-backend
npx tsx src/server.ts
```

### ❌ Não consigo aceder aos serviços externamente

```bash
# Verificar firewall
sudo ufw status

# Permitir portas
sudo ufw allow 8080/tcp
sudo ufw allow 5100/tcp
sudo ufw reload

# Verificar Nginx
sudo nginx -t
sudo systemctl status nginx
```

### ❌ Frontend não consegue comunicar com os serviços

1. Verificar URLs no `.env` do frontend
2. Verificar que os serviços estão acessíveis:
   ```powershell
   curl http://vs922.dei.isep.ipp.pt:8080/health
   curl http://vs922.dei.isep.ipp.pt:5100/
   ```
3. Verificar CORS nos serviços backend
4. Ver logs do browser (F12 → Console)

---

## 📊 Resultado Final

Após completar todos os passos, a arquitetura final será:

### VM 10.9.51.206 ✅
- ✅ Backend .NET (porta 5000)
- ✅ Frontend React (porta 3000)
- ✅ PostgreSQL

### VM vs922.dei.isep.ipp.pt ✅
- ✅ Prolog Server (porta 8080)
- ✅ OEM Backend (porta 5100)
- ✅ MongoDB

### Cliente ✅
- ✅ Acesso via browser: http://10.9.51.206:3000
- ✅ Sem necessidade de IDE
- ✅ Todos os servidores em VMs externas

---

## 📝 Para o Relatório

**Frase para incluir no relatório:**

> "O sistema Port Management foi deployado utilizando uma arquitetura distribuída em duas Virtual Machines Linux. A VM principal (10.9.51.206) hospeda o backend .NET Core e o frontend React, enquanto a VM secundária (vs922.dei.isep.ipp.pt) hospeda o servidor Prolog para algoritmos de scheduling e o backend Node.js para gestão de operation plans. O cliente web é acedido via browser em http://10.9.51.206:3000, não requerendo instalação local ou IDE. Todos os serviços são geridos por systemd e expostos através de Nginx como reverse proxy."

**Arquitetura:**
- Backend .NET Core → VM 10.9.51.206:5000
- Frontend React SPA → VM 10.9.51.206:3000
- Prolog Scheduling Server → VM vs922:8080
- OEM Backend (Node.js) → VM vs922:5100

**Tecnologias de Deployment:**
- Systemd para gestão de serviços
- Nginx para reverse proxy
- SSH/SCP para transferência de ficheiros
- PowerShell scripts para automação

---

## 📚 Documentação

- [Guia Completo de Deployment](./DEPLOYMENT_GUIDE_VS922.md)
- [Quick Start](./QUICK_START_VS922.md)
- [Arquitetura Geral](../ARCHITECTURE_OVERVIEW.md)

---

## ✅ Confirmação Final

- [ ] Todos os serviços estão running
- [ ] Frontend consegue comunicar com todos os backends
- [ ] Testes E2E passam
- [ ] Documentação atualizada
- [ ] Screenshots tirados para o relatório
- [ ] URLs e credenciais guardadas de forma segura

**Data de Deployment:** _____________

**Deployado por:** _____________

**Status:** ✅ Completo / 🔄 Em progresso / ❌ Com problemas
