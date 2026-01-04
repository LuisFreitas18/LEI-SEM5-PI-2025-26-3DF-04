# 🔥 Comandos Rápidos - VM vs922

## 🚀 Deployment

```powershell
# Deployment completo automatizado
cd deployment\vs922
.\deploy-to-vs922.ps1
```

## 🔌 Conectar à VM

```powershell
# Windows PowerShell
ssh -i deployment\vs922\vs922_rsa_key root@vs922.dei.isep.ipp.pt
```

```bash
# Linux/Mac
ssh -i deployment/vs922/vs922_rsa_key root@vs922.dei.isep.ipp.pt
```

## 📊 Status dos Serviços

```bash
# Ver status
systemctl status prolog-server
systemctl status oem-backend

# Ver logs em tempo real
sudo journalctl -u prolog-server -f
sudo journalctl -u oem-backend -f

# Ver últimas 50 linhas
sudo journalctl -u prolog-server -n 50
sudo journalctl -u oem-backend -n 50
```

## 🔄 Controlar Serviços

```bash
# Iniciar
sudo systemctl start prolog-server
sudo systemctl start oem-backend

# Parar
sudo systemctl stop prolog-server
sudo systemctl stop oem-backend

# Reiniciar
sudo systemctl restart prolog-server
sudo systemctl restart oem-backend

# Recarregar configuração
sudo systemctl daemon-reload
```

## 🧪 Testar Endpoints

```bash
# Prolog Server
curl http://localhost:8080/health
curl http://vs922.dei.isep.ipp.pt:8080/health

# OEM Backend
curl http://localhost:5100/
curl http://vs922.dei.isep.ipp.pt:5100/

# Teste completo de scheduling
curl -X POST http://localhost:8080/api/scheduling/info

# Teste completo OEM
curl http://localhost:5100/api/operation-plans
```

## 📁 Localização dos Ficheiros

```bash
# Prolog Server
cd /opt/prolog-server
ls -la

# OEM Backend
cd /opt/oem-backend
ls -la

# Logs
sudo journalctl -u prolog-server
sudo journalctl -u oem-backend

# Configuração systemd
sudo cat /etc/systemd/system/prolog-server.service
sudo cat /etc/systemd/system/oem-backend.service

# Configuração nginx
sudo cat /etc/nginx/sites-available/prolog-planning
sudo cat /etc/nginx/sites-available/oem-backend
```

## 🔧 Troubleshooting

```bash
# Verificar portas abertas
sudo netstat -tlnp | grep 8080
sudo netstat -tlnp | grep 5100

# Verificar processos
ps aux | grep swipl
ps aux | grep node

# Verificar firewall
sudo ufw status

# Verificar MongoDB
sudo systemctl status mongod

# Verificar Nginx
sudo nginx -t
sudo systemctl status nginx
```

## 🔨 Reinstalar Serviço

```bash
# Parar serviço
sudo systemctl stop prolog-server

# Editar ficheiros em /opt/prolog-server/
cd /opt/prolog-server
nano http_server.pl

# Reiniciar
sudo systemctl start prolog-server
sudo journalctl -u prolog-server -f
```

## 📤 Transferir Ficheiros

```powershell
# Do Windows para VM (PowerShell)
scp -i deployment\vs922\vs922_rsa_key -r .\PlanningScheduling\prolog\* root@vs922.dei.isep.ipp.pt:/opt/prolog-server/

scp -i deployment\vs922\vs922_rsa_key -r .\OEM_module_backend\* root@vs922.dei.isep.ipp.pt:/opt/oem-backend/
```

```bash
# Da VM para local (na VM)
scp /opt/prolog-server/http_server.pl user@local-machine:/path/to/destination/
```

## 🌐 Configurar Nginx

```bash
# Editar configuração
sudo nano /etc/nginx/sites-available/prolog-planning
sudo nano /etc/nginx/sites-available/oem-backend

# Testar configuração
sudo nginx -t

# Recarregar nginx
sudo systemctl reload nginx

# Reiniciar nginx
sudo systemctl restart nginx
```

## 🔥 Firewall

```bash
# Ver regras
sudo ufw status numbered

# Permitir porta
sudo ufw allow 8080/tcp
sudo ufw allow 5100/tcp

# Negar porta
sudo ufw deny 8080/tcp

# Recarregar
sudo ufw reload
```

## 💾 Backup

```bash
# Backup Prolog Server
tar -czf prolog-server-backup-$(date +%Y%m%d).tar.gz /opt/prolog-server/

# Backup OEM Backend
tar -czf oem-backend-backup-$(date +%Y%m%d).tar.gz /opt/oem-backend/

# Download backup para Windows
scp -i deployment\vs922\vs922_rsa_key root@vs922.dei.isep.ipp.pt:/root/prolog-server-backup-*.tar.gz .
```

## 📊 Monitorização

```bash
# CPU e Memória
top
htop  # se instalado

# Espaço em disco
df -h

# Uso de memória
free -h

# Processos por memória
ps aux --sort=-%mem | head -10

# Processos por CPU
ps aux --sort=-%cpu | head -10

# Ver tráfego de rede
sudo iftop  # se instalado
```

## 🔄 Atualizar Código

```bash
# 1. Parar serviço
sudo systemctl stop prolog-server

# 2. Backup
cd /opt
tar -czf prolog-server-backup.tar.gz prolog-server/

# 3. Atualizar ficheiros (via SCP do Windows ou editar direto)

# 4. Testar manualmente
cd /opt/prolog-server
swipl -g "start_server(8080)" -t halt http_server.pl

# 5. Se OK, iniciar serviço
sudo systemctl start prolog-server
sudo journalctl -u prolog-server -f
```

## 🆘 Emergência - Reset Completo

```bash
# ATENÇÃO: Isto vai apagar tudo!

# Parar serviços
sudo systemctl stop prolog-server oem-backend

# Remover serviços
sudo rm /etc/systemd/system/prolog-server.service
sudo rm /etc/systemd/system/oem-backend.service
sudo systemctl daemon-reload

# Remover aplicações
sudo rm -rf /opt/prolog-server
sudo rm -rf /opt/oem-backend

# Remover configurações nginx
sudo rm /etc/nginx/sites-enabled/prolog-planning
sudo rm /etc/nginx/sites-enabled/oem-backend
sudo rm /etc/nginx/sites-available/prolog-planning
sudo rm /etc/nginx/sites-available/oem-backend
sudo systemctl reload nginx

# Depois pode correr o deployment novamente
```

## 📝 Editar .env do OEM Backend

```bash
cd /opt/oem-backend
nano .env

# Editar:
PORT=5100
MDR_API_BASE_URL=http://10.9.51.206:5000
PLANNING_API_BASE_URL=http://localhost:8080
INTERNAL_API_KEY=PMGMT-INT-2025-7f8a9b2c4d6e1a3f5b9c8d7e6a4b2c1d

# Guardar (Ctrl+O, Enter, Ctrl+X)

# Reiniciar
sudo systemctl restart oem-backend
```

## 🎯 Comandos Mais Usados

```bash
# Status rápido
systemctl status prolog-server oem-backend

# Logs ao vivo
sudo journalctl -u prolog-server -u oem-backend -f

# Reiniciar tudo
sudo systemctl restart prolog-server oem-backend nginx

# Testar tudo
curl http://localhost:8080/health && curl http://localhost:5100/
```

---

**💡 Dica:** Adicione um alias no `.bashrc` da VM para facilitar:

```bash
echo "alias logs='sudo journalctl -u prolog-server -u oem-backend -f'" >> ~/.bashrc
echo "alias status='systemctl status prolog-server oem-backend'" >> ~/.bashrc
echo "alias restart='sudo systemctl restart prolog-server oem-backend nginx'" >> ~/.bashrc
source ~/.bashrc

# Agora pode usar:
logs
status
restart
```
