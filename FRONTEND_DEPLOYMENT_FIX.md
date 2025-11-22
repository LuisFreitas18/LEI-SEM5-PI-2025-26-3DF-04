# Frontend Deployment Fix

## 🔍 Problema Identificado

O frontend React (SPA) não estava sendo atualizado no deployment porque:

1. **Workflow CI/CD React estava desabilitado** - O arquivo `.github/workflows/CI&CD-react.yml` estava totalmente comentado
2. **Workflow principal só fazia deploy do backend** - O `deploy.yml` apenas construía e deployava a aplicação .NET, ignorando completamente o frontend
3. **Sem build do SPA** - Nenhum passo de `npm build` era executado
4. **Sem deploy dos arquivos estáticos** - Os arquivos compilados do React não eram copiados para o servidor

## ✅ Solução Implementada

### 1. Adicionado Build do Frontend ao Workflow Principal

**Arquivo:** `.github/workflows/deploy.yml`

Adicionado após o checkout, antes do build do .NET:

```yaml
- name: Setup Node.js for SPA
  uses: actions/setup-node@v4
  with:
    node-version: '18.x'
    cache: 'npm'
    cache-dependency-path: spa/package-lock.json

- name: Build React SPA
  run: |
    echo "=== Building React SPA ==="
    cd spa
    npm ci
    npm run build
    echo "✅ SPA build completed"
    ls -la dist/
```

### 2. Adicionado Deploy do Frontend

**Novo passo no workflow:**

```yaml
- name: Deploy React SPA
  run: |
    # Cria diretório /var/www/portmanagement-spa
    # Faz backup da versão anterior
    # Copia arquivos do build (spa/dist/*) para o servidor
    # Configura permissões (www-data:www-data)
    # Copia e ativa configuração do Nginx
    # Recarrega Nginx
```

### 3. Corrigido Path na Configuração do Nginx

**Arquivo:** `spa/portmanagement-frontend.conf`

```diff
- root /var/www/portmanagement-frontend;
+ root /var/www/portmanagement-spa;
```

### 4. Adicionados Smoke Tests para o Frontend

```yaml
- name: Run smoke tests
  run: |
    # Testa endpoints do backend API
    curl -f http://localhost:5000/api/values
    curl -f http://localhost:5000/api/docks
    
    # Testa se o frontend está acessível
    curl -f -s http://localhost:80/ | grep -q "<!doctype html>"
```

## 📋 Estrutura de Deployment

### Backend (.NET API)
- **Path:** `/var/www/portmanagement`
- **Service:** `portmanagement-api.service`
- **Port:** 5000

### Frontend (React SPA)
- **Path:** `/var/www/portmanagement-spa`
- **Server:** Nginx
- **Port:** 80
- **Config:** `/etc/nginx/sites-available/portmanagement-frontend`

## 🚀 Como Usar

### Deployment Automático

1. **Commit e push para main:**
   ```bash
   git add .
   git commit -m "feat: enable frontend deployment"
   git push origin main
   ```

2. **GitHub Actions irá:**
   - ✅ Build do backend (.NET)
   - ✅ Build do frontend (React + Vite)
   - ✅ Deploy do backend
   - ✅ Deploy do frontend
   - ✅ Configurar Nginx
   - ✅ Executar smoke tests

### Verificar Configuração da VM

Execute o script de verificação na VM:

```bash
cd /home/deploy
chmod +x deployment/verify-spa-setup.sh
./deployment/verify-spa-setup.sh
```

### Verificação Manual na VM

```bash
# 1. Verificar se o Nginx está instalado e rodando
sudo systemctl status nginx

# 2. Verificar diretório do SPA
ls -la /var/www/portmanagement-spa/

# 3. Verificar configuração do Nginx
sudo nginx -t
cat /etc/nginx/sites-available/portmanagement-frontend

# 4. Verificar se o site está habilitado
ls -la /etc/nginx/sites-enabled/

# 5. Recarregar Nginx (se necessário)
sudo systemctl reload nginx

# 6. Testar o frontend
curl http://localhost/
curl http://10.9.10.33/
```

## 🔧 Requisitos na VM

### Software Necessário

- ✅ Nginx (instalado e configurado)
- ✅ .NET 8 Runtime (já instalado)
- ✅ Permissões corretas em `/var/www/`

### Instalar Nginx (se necessário)

```bash
sudo apt-get update
sudo apt-get install nginx -y
sudo systemctl enable nginx
sudo systemctl start nginx
```

### Criar Diretório e Permissões

```bash
sudo mkdir -p /var/www/portmanagement-spa
sudo chown -R www-data:www-data /var/www/portmanagement-spa
sudo chmod -R 755 /var/www/portmanagement-spa
```

## 🌐 Acessar a Aplicação

Após o deployment bem-sucedido:

- **Frontend:** http://10.9.10.33/
- **Backend API:** http://10.9.10.33:5000/api/

## 📝 Arquivos Modificados

1. `.github/workflows/deploy.yml` - Adicionado build e deploy do frontend
2. `spa/portmanagement-frontend.conf` - Corrigido path do diretório
3. `deployment/verify-spa-setup.sh` - Novo script de verificação (criado)

## 🐛 Troubleshooting

### Frontend não carrega

```bash
# Verificar se os arquivos existem
ls -la /var/www/portmanagement-spa/

# Verificar logs do Nginx
sudo tail -f /var/log/nginx/error.log

# Verificar se Nginx está rodando
sudo systemctl status nginx
```

### Erro 403 Forbidden

```bash
# Verificar permissões
sudo chown -R www-data:www-data /var/www/portmanagement-spa
sudo chmod -R 755 /var/www/portmanagement-spa
```

### Erro 502 Bad Gateway

```bash
# Verificar se o backend está rodando
sudo systemctl status portmanagement-api.service

# Verificar se a porta 5000 está aberta
sudo lsof -i :5000
```

### Alterações não aparecem

```bash
# Forçar limpeza do cache do navegador
# Ctrl + Shift + R (Chrome/Firefox)

# Verificar timestamp dos arquivos
ls -la /var/www/portmanagement-spa/

# Verificar logs do deployment
# No GitHub Actions: Actions > último workflow > Deployment logs
```

## 📊 Workflow Summary

O deployment agora inclui no resumo do GitHub Actions:

```
🚀 Deployment Summary

Backend API Endpoints:
- http://10.9.10.33:5000/api/values
- http://10.9.10.33:5000/api/docks
- http://10.9.10.33:5000/api/vessels

Frontend SPA:
- http://10.9.10.33/ (Main Application)
```

## ✨ Próximos Passos

1. ✅ Fazer commit das alterações
2. ✅ Push para main
3. ✅ Aguardar GitHub Actions completar
4. ✅ Verificar se o frontend atualiza
5. ✅ Testar a aplicação completa

## 📚 Documentação Relacionada

- [DEPLOYMENT_GUIDE.md](Docs/DEPLOYMENT_GUIDE.md) - Guia geral de deployment
- [QUICK_START.md](QUICK_START.md) - Início rápido
- [spa/README.md](spa/README.md) - Documentação do frontend

