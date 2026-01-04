# Deployment Guide - VM vs922.dei.isep.ipp.pt

## 📋 Overview
Este guia explica como fazer o deployment dos módulos **PlanningScheduling (Prolog)** e **OEM_module_backend (Node.js)** na VM vs922.

## 🔑 Credenciais de Acesso

### Acesso SSH Interno
```bash
ssh -i vs922_rsa_key root@vs922.dei.isep.ipp.pt -p 22
```

### Acesso SSH Externo
```bash
ssh -i vs922_rsa_key root@vsgate-ssh.dei.isep.ipp.pt -p 10922
```

### Chave Privada RSA
Guardar em `vs922_rsa_key`:
```
-----BEGIN OPENSSH PRIVATE KEY-----
b3BlbnNzaC1rZXktdjEAAAAABG5vbmUAAAAEbm9uZQAAAAAAAAABAAAAMwAAAAtzc2gtZW
QyNTUxOQAAACAG7T9iHDg5xDaz0UTwuGSYNA0+vC9PrSWJQXTMp3xleAAAAKC12+Autdvg
LgAAAAtzc2gtZWQyNTUxOQAAACAG7T9iHDg5xDaz0UTwuGSYNA0+vC9PrSWJQXTMp3xleA
AAAEBJmJ9sXC/VZF3Ef9B/jTOa7Di/dqKiu59m5JUz7oEUGgbtP2IcODnENrPRRPC4ZJg0
DT68L0+tJYlBdMynfGV4AAAAGnJvb3RAdnM5MjIuZGVpLmlzZXAuaXBwLnB0AQID
-----END OPENSSH PRIVATE KEY-----
```

## 🚀 Deployment

### Preparação Local

1. **Configurar chave SSH (Windows PowerShell)**
```powershell
# Salvar a chave
Set-Content -Path ".\vs922_rsa_key" -Value @"
-----BEGIN OPENSSH PRIVATE KEY-----
b3BlbnNzaC1rZXktdjEAAAAABG5vbmUAAAAEbm9uZQAAAAAAAAABAAAAMwAAAAtzc2gtZW
QyNTUxOQAAACAG7T9iHDg5xDaz0UTwuGSYNA0+vC9PrSWJQXTMp3xleAAAAKC12+Autdvg
LgAAAAtzc2gtZWQyNTUxOQAAACAG7T9iHDg5xDaz0UTwuGSYNA0+vC9PrSWJQXTMp3xleA
AAAEBJmJ9sXC/VZF3Ef9B/jTOa7Di/dqKiu59m5JUz7oEUGgbtP2IcODnENrPRRPC4ZJg0
DT68L0+tJYlBdMynfGV4AAAAGnJvb3RAdnM5MjIuZGVpLmlzZXAuaXBwLnB0AQID
-----END OPENSSH PRIVATE KEY-----
"@
```

2. **Executar script de deployment**
```powershell
cd deployment\vs922
.\deploy-to-vs922.ps1
```

### Deployment Manual

Se preferir fazer manualmente, siga os passos abaixo.

---

## 📦 1. Prolog Server (Port 8080)

### 1.1. Transferir ficheiros para a VM
```bash
# No Windows PowerShell
cd PlanningScheduling\prolog
scp -i ..\..\deployment\vs922\vs922_rsa_key -r * root@vs922.dei.isep.ipp.pt:/opt/prolog-server/
```

### 1.2. Instalar SWI-Prolog na VM
```bash
# Conectar à VM
ssh -i deployment/vs922/vs922_rsa_key root@vs922.dei.isep.ipp.pt

# Instalar SWI-Prolog
sudo apt-get update
sudo apt-get install -y software-properties-common
sudo apt-add-repository -y ppa:swi-prolog/stable
sudo apt-get update
sudo apt-get install -y swi-prolog
```

### 1.3. Criar systemd service
```bash
# Na VM, criar /etc/systemd/system/prolog-server.service
sudo nano /etc/systemd/system/prolog-server.service
```

Conteúdo:
```ini
[Unit]
Description=Prolog Scheduling Server
After=network.target

[Service]
Type=simple
User=root
WorkingDirectory=/opt/prolog-server
ExecStart=/usr/bin/swipl -g "start_server(8080)" -t halt /opt/prolog-server/http_server.pl
Restart=always
RestartSec=10
StandardOutput=journal
StandardError=journal

[Install]
WantedBy=multi-user.target
```

### 1.4. Iniciar o serviço
```bash
sudo systemctl daemon-reload
sudo systemctl enable prolog-server
sudo systemctl start prolog-server
sudo systemctl status prolog-server
```

---

## 📦 2. OEM Backend (Node.js - Port 5100)

### 2.1. Transferir ficheiros para a VM
```bash
# No Windows PowerShell
cd OEM_module_backend
scp -i ..\deployment\vs922\vs922_rsa_key -r * root@vs922.dei.isep.ipp.pt:/opt/oem-backend/
```

### 2.2. Instalar Node.js na VM
```bash
# Conectar à VM
ssh -i deployment/vs922/vs922_rsa_key root@vs922.dei.isep.ipp.pt

# Instalar Node.js 20.x
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Verificar instalação
node --version
npm --version
```

### 2.3. Configurar e instalar dependências
```bash
cd /opt/oem-backend

# Copiar configuração de exemplo
cp .env.example .env

# Editar .env para apontar para os serviços corretos
nano .env
```

Atualizar em `.env`:
```env
PORT=5100
MDR_API_BASE_URL=http://10.9.51.206:5000
PLANNING_API_BASE_URL=http://localhost:8080
INTERNAL_API_KEY=PMGMT-INT-2025-7f8a9b2c4d6e1a3f5b9c8d7e6a4b2c1d
DISABLE_AUTH=false
```

```bash
# Instalar dependências
npm install --production

# Instalar tsx globalmente
npm install -g tsx
```

### 2.4. Criar systemd service
```bash
sudo nano /etc/systemd/system/oem-backend.service
```

Conteúdo:
```ini
[Unit]
Description=OEM Backend (Node.js)
After=network.target mongodb.service

[Service]
Type=simple
User=root
WorkingDirectory=/opt/oem-backend
Environment=NODE_ENV=production
ExecStart=/usr/bin/npx tsx src/server.ts
Restart=always
RestartSec=10
StandardOutput=journal
StandardError=journal

[Install]
WantedBy=multi-user.target
```

### 2.5. Iniciar o serviço
```bash
sudo systemctl daemon-reload
sudo systemctl enable oem-backend
sudo systemctl start oem-backend
sudo systemctl status oem-backend
```

---

## 🔧 3. Configurar Nginx

### 3.1. Criar configurações de proxy reverso
```bash
sudo nano /etc/nginx/sites-available/prolog-planning
```

Conteúdo:
```nginx
server {
    listen 8080;
    server_name vs922.dei.isep.ipp.pt;

    location / {
        proxy_pass http://localhost:8080;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

```bash
sudo nano /etc/nginx/sites-available/oem-backend
```

Conteúdo:
```nginx
server {
    listen 5100;
    server_name vs922.dei.isep.ipp.pt;

    location / {
        proxy_pass http://localhost:5100;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### 3.2. Ativar sites e reiniciar nginx
```bash
sudo ln -s /etc/nginx/sites-available/prolog-planning /etc/nginx/sites-enabled/
sudo ln -s /etc/nginx/sites-available/oem-backend /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

---

## 🔥 4. Configurar Firewall

```bash
# Permitir tráfego nas portas necessárias
sudo ufw allow 8080/tcp
sudo ufw allow 5100/tcp
sudo ufw reload
```

---

## ✅ 5. Verificação

### 5.1. Verificar status dos serviços
```bash
sudo systemctl status prolog-server
sudo systemctl status oem-backend
```

### 5.2. Testar endpoints
```bash
# Prolog Server
curl http://localhost:8080/health

# OEM Backend
curl http://localhost:5100/

# Do exterior (se firewall permitir)
curl http://vs922.dei.isep.ipp.pt:8080/health
curl http://vs922.dei.isep.ipp.pt:5100/
```

### 5.3. Ver logs
```bash
# Prolog Server
sudo journalctl -u prolog-server -f

# OEM Backend
sudo journalctl -u oem-backend -f
```

---

## 📝 6. Atualizar Configurações do Frontend

O frontend (React SPA) precisa ser atualizado para apontar para os novos endpoints na VM vs922:

```env
# No .env do frontend
VITE_MDR_API_BASE_URL=http://10.9.51.206:5000
VITE_OEM_API_BASE_URL=http://vs922.dei.isep.ipp.pt:5100
VITE_PLANNING_API_BASE_URL=http://vs922.dei.isep.ipp.pt:8080
```

---

## 🔄 7. Reiniciar Serviços

```bash
# Reiniciar todos os serviços
sudo systemctl restart prolog-server
sudo systemctl restart oem-backend
sudo systemctl restart nginx
```

---

## 📊 Resumo dos Serviços

| Serviço | VM | Porta | URL |
|---------|-----|-------|-----|
| Backend .NET | 10.9.51.206 | 5000 | http://10.9.51.206:5000 |
| Frontend React | 10.9.51.206 | 3000 | http://10.9.51.206:3000 |
| Prolog Server | vs922 | 8080 | http://vs922.dei.isep.ipp.pt:8080 |
| OEM Backend | vs922 | 5100 | http://vs922.dei.isep.ipp.pt:5100 |

---

## 🆘 Troubleshooting

### Prolog Server não inicia
```bash
# Verificar logs
sudo journalctl -u prolog-server -n 50

# Testar manualmente
cd /opt/prolog-server
swipl -g "start_server(8080)" -t halt http_server.pl
```

### OEM Backend não inicia
```bash
# Verificar logs
sudo journalctl -u oem-backend -n 50

# Testar manualmente
cd /opt/oem-backend
npx tsx src/server.ts
```

### Problemas de conexão MongoDB
```bash
# Verificar se MongoDB está rodando
sudo systemctl status mongod

# Se não estiver instalado
sudo apt-get install -y mongodb
sudo systemctl start mongod
sudo systemctl enable mongod
```

---

## 📚 Próximos Passos

1. ✅ Deploy do Prolog Server na vs922
2. ✅ Deploy do OEM Backend na vs922
3. 🔄 Atualizar URLs no frontend para apontar para vs922
4. 🔄 Testar integração entre todos os serviços
5. 📝 Documentar arquitetura final para relatório

