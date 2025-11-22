# 🚨 Frontend Não Atualiza - Troubleshooting

## Problema
O deployment do GitHub Actions correu sem erros, mas o frontend não atualizou na VM.

## 🔍 Diagnóstico Rápido

### Na VM, execute:

```bash
# 1. Copiar e executar script de diagnóstico
cd /home/deploy
chmod +x deployment/diagnose-frontend.sh
./deployment/diagnose-frontend.sh
```

Este script vai verificar **TUDO** e mostrar exatamente o que está errado.

## 🎯 Causas Mais Comuns

### 1. **Nginx não está instalado/rodando**

```bash
# Verificar
sudo systemctl status nginx

# Se não estiver rodando
sudo apt-get install nginx -y
sudo systemctl enable nginx
sudo systemctl start nginx
```

### 2. **Arquivos não foram copiados**

```bash
# Verificar se existem arquivos
ls -la /var/www/portmanagement-spa/

# Se estiver vazio ou não existir, o deployment falhou silenciosamente
# Verificar logs do GitHub Actions
```

### 3. **Nginx não está configurado**

```bash
# Verificar se config existe
ls -la /etc/nginx/sites-available/portmanagement-frontend
ls -la /etc/nginx/sites-enabled/portmanagement-frontend

# Se não existir, copiar manualmente
sudo cp ~/LEI-SEM5-PI-2025-26-3DF-04/spa/portmanagement-frontend.conf \
       /etc/nginx/sites-available/portmanagement-frontend

# Habilitar
sudo ln -sf /etc/nginx/sites-available/portmanagement-frontend \
            /etc/nginx/sites-enabled/portmanagement-frontend

# Testar e recarregar
sudo nginx -t
sudo systemctl reload nginx
```

### 4. **Porta 80 conflito**

```bash
# Verificar o que está na porta 80
sudo lsof -i :80
sudo netstat -tulpn | grep :80

# Se outro serviço estiver usando, pode ter conflito
```

### 5. **Permissões erradas**

```bash
# Corrigir permissões
sudo chown -R www-data:www-data /var/www/portmanagement-spa
sudo chmod -R 755 /var/www/portmanagement-spa
```

### 6. **Cache do browser**

Mesmo que o servidor atualize, o browser pode estar mostrando cache:

- **Chrome/Edge:** `Ctrl + Shift + R`
- **Firefox:** `Ctrl + Shift + R`
- **Safari:** `Cmd + Shift + R`

Ou abrir em aba anónima/privada.

## 🛠️ Solução Passo-a-Passo

### Opção A: Deploy Manual (rápido)

Se o GitHub Actions não está funcionando corretamente, faça deploy manual:

```bash
# Na sua máquina local
cd c:\Users\zeraf\LEI-SEM5-PI-2025-26-3DF-04\spa
npm run build

# Copiar para a VM (ajustar IP/user conforme necessário)
scp -r dist/* deploy@10.9.10.33:/tmp/spa-deploy/

# Na VM
ssh deploy@10.9.10.33

# Fazer backup e copiar
sudo mkdir -p /var/www/portmanagement-spa.backup.$(date +%Y%m%d_%H%M%S)
sudo cp -r /var/www/portmanagement-spa/* /var/www/portmanagement-spa.backup.$(date +%Y%m%d_%H%M%S)/ 2>/dev/null || true

sudo rm -rf /var/www/portmanagement-spa/*
sudo cp -r /tmp/spa-deploy/* /var/www/portmanagement-spa/

# Corrigir permissões
sudo chown -R www-data:www-data /var/www/portmanagement-spa
sudo chmod -R 755 /var/www/portmanagement-spa

# Recarregar nginx
sudo systemctl reload nginx

# Verificar
curl http://localhost/ | head -20
```

### Opção B: Corrigir Workflow

O problema pode estar no workflow. Vamos garantir que o runner tem permissões:

```bash
# Na VM, verificar se o usuário deploy tem permissões sudo
sudo visudo

# Deve ter algo como:
# deploy ALL=(ALL) NOPASSWD: ALL
```

### Opção C: Verificar GitHub Actions

1. Ir para: https://github.com/Departamento-de-Engenharia-Informatica/LEI-SEM5-PI-2025-26-3DF-04/actions

2. Abrir o último workflow run

3. Verificar o step "Deploy React SPA":
   - Se tiver ❌ erro, ver a mensagem
   - Se tiver ✅ sucesso, verificar os logs:
     ```
     === Deploying React SPA ===
     Creating SPA backup...
     Copying SPA files...
     ✅ SPA deployed successfully
     ```

4. Verificar o step "Run smoke tests":
   - Deve mostrar: `✅ Frontend index.html OK`

## 🔧 Script de Deploy Manual

Criei um script para fazer deploy manual rápido:

```bash
# Na VM
cd /home/deploy
cat > deploy-frontend-manual.sh << 'EOF'
#!/bin/bash
set -e

echo "🚀 Manual Frontend Deployment"

SPA_PATH="/var/www/portmanagement-spa"
REPO_PATH="/home/deploy/LEI-SEM5-PI-2025-26-3DF-04"

# Pull latest code
cd $REPO_PATH
git pull origin main

# Build SPA
cd $REPO_PATH/spa
npm ci
npm run build

# Deploy
echo "Deploying to $SPA_PATH..."
sudo mkdir -p $SPA_PATH
sudo rm -rf $SPA_PATH/*
sudo cp -r dist/* $SPA_PATH/

# Permissions
sudo chown -R www-data:www-data $SPA_PATH
sudo chmod -R 755 $SPA_PATH

# Nginx config
sudo cp portmanagement-frontend.conf /etc/nginx/sites-available/portmanagement-frontend
sudo ln -sf /etc/nginx/sites-available/portmanagement-frontend /etc/nginx/sites-enabled/

# Reload
sudo nginx -t
sudo systemctl reload nginx

echo "✅ Deployment complete!"
echo "Test: curl http://localhost/"
EOF

chmod +x deploy-frontend-manual.sh
./deploy-frontend-manual.sh
```

## 📊 Verificações Finais

Depois de qualquer fix, verificar:

```bash
# 1. Arquivos existem?
ls -lh /var/www/portmanagement-spa/

# 2. index.html tem conteúdo?
head /var/www/portmanagement-spa/index.html

# 3. Nginx responde?
curl -I http://localhost/

# 4. HTML correto?
curl http://localhost/ | grep "<!doctype html>"

# 5. Assets acessíveis?
curl -I http://localhost/assets/ 2>&1 | grep "HTTP"

# 6. Timestamp recente?
stat /var/www/portmanagement-spa/index.html
```

## 🎯 Resultado Esperado

Quando tudo estiver OK, você deve ver:

```bash
$ curl http://localhost/ | head
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/vite.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Port Management System</title>
    <script type="module" crossorigin src="/assets/index-XXXXXXXX.js"></script>
    <link rel="stylesheet" crossorigin href="/assets/index-XXXXXXXX.css">
  </head>
```

## 📞 Se Nada Funcionar

1. **Verificar logs completos:**
   ```bash
   sudo journalctl -u nginx -n 100
   sudo tail -100 /var/log/nginx/error.log
   ```

2. **Verificar se self-hosted runner está rodando:**
   ```bash
   ps aux | grep runner
   ```

3. **Verificar estrutura do projeto:**
   ```bash
   cd ~/LEI-SEM5-PI-2025-26-3DF-04/spa
   npm run build
   ls -la dist/
   ```

4. **Testar localmente na VM:**
   ```bash
   cd ~/LEI-SEM5-PI-2025-26-3DF-04/spa
   npm run preview
   # Aceder em http://localhost:4173
   ```

## 💡 Dica Final

O problema mais comum é **Nginx não estar instalado/configurado**. Execute:

```bash
sudo apt-get install nginx -y
sudo systemctl enable nginx
sudo systemctl start nginx
```

E depois rode o script de diagnóstico!

