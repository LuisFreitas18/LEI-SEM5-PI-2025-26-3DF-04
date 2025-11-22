# ⚙️ Pipeline de Deployment Automatizado

## 📋 US1: Automated Deployment Process

Este documento descreve o pipeline CI/CD para deployment automatizado do Port Management System.

---

## 🏗️ Arquitetura do Pipeline

```
┌─────────────────┐
│  Git Push       │
│  (main branch)  │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  CI Pipeline    │
│  - Build        │
│  - Unit Tests   │
│  - Integration  │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Artifact       │
│  - DDDNetCore   │
│  - Migrations   │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  CD Pipeline    │
│  - Deploy VM    │
│  - Run Migrations│
│  - Restart App  │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Validation     │
│  - Health Check │
│  - Smoke Tests  │
│  - Log Archive  │
└─────────────────┘
```

---

## 🚀 GitHub Actions Pipeline

### Ficheiro: `.github/workflows/deploy-vm.yml`

```yaml
name: Deploy to VM

on:
  push:
    branches: [main]
  schedule:
    - cron: '0 2 * * *'  # Nightly at 2 AM
  workflow_dispatch:  # Manual trigger

env:
  VM_HOST: 10.9.10.33
  VM_USER: deploy
  DEPLOY_PATH: /var/www/portmanagement
  DOTNET_VERSION: '8.0.x'

jobs:
  build:
    name: Build & Test
    runs-on: ubuntu-latest
    
    steps:
    - name: Checkout code
      uses: actions/checkout@v4
      
    - name: Setup .NET
      uses: actions/setup-dotnet@v4
      with:
        dotnet-version: ${{ env.DOTNET_VERSION }}
        
    - name: Restore dependencies
      run: dotnet restore DDDNetCore.csproj
      
    - name: Build
      run: dotnet build DDDNetCore.csproj --configuration Release --no-restore
      
    - name: Run Unit Tests
      run: dotnet test Tests/Tests.csproj --configuration Release --no-build --verbosity normal --logger "trx;LogFileName=test-results.trx"
      
    - name: Archive Test Results
      if: always()
      uses: actions/upload-artifact@v4
      with:
        name: test-results
        path: '**/test-results.trx'
        retention-days: 30
        
    - name: Publish Application
      run: dotnet publish DDDNetCore.csproj -c Release -o ./publish
      
    - name: Archive Deployment Package
      uses: actions/upload-artifact@v4
      with:
        name: deployment-package
        path: ./publish/
        retention-days: 7

  deploy:
    name: Deploy to VM
    runs-on: ubuntu-latest
    needs: build
    environment: production
    
    steps:
    - name: Download Deployment Package
      uses: actions/download-artifact@v4
      with:
        name: deployment-package
        path: ./publish
        
    - name: Setup SSH Key
      run: |
        mkdir -p ~/.ssh
        echo "${{ secrets.VM_SSH_KEY }}" > ~/.ssh/id_rsa
        chmod 600 ~/.ssh/id_rsa
        ssh-keyscan -H ${{ env.VM_HOST }} >> ~/.ssh/known_hosts
        
    - name: Stop Application
      run: |
        ssh ${{ env.VM_USER }}@${{ env.VM_HOST }} "sudo systemctl stop portmanagement-api"
        
    - name: Backup Current Deployment
      run: |
        ssh ${{ env.VM_USER }}@${{ env.VM_HOST }} "
          if [ -d ${{ env.DEPLOY_PATH }} ]; then
            sudo cp -r ${{ env.DEPLOY_PATH }} ${{ env.DEPLOY_PATH }}.backup.$(date +%Y%m%d_%H%M%S)
          fi
        "
        
    - name: Deploy Files
      run: |
        rsync -avz --delete ./publish/ ${{ env.VM_USER }}@${{ env.VM_HOST }}:${{ env.DEPLOY_PATH }}/
        
    - name: Set Permissions
      run: |
        ssh ${{ env.VM_USER }}@${{ env.VM_HOST }} "
          sudo chown -R deploy:deploy ${{ env.DEPLOY_PATH }}
          sudo chmod +x ${{ env.DEPLOY_PATH }}/DDDNetCore
        "
        
    - name: Apply Database Migrations
      run: |
        ssh ${{ env.VM_USER }}@${{ env.VM_HOST }} "
          cd ${{ env.DEPLOY_PATH }}
          dotnet ef database update --project DDDNetCore.csproj --no-build
        " 2>&1 | tee migration.log
        
    - name: Archive Migration Logs
      uses: actions/upload-artifact@v4
      with:
        name: migration-logs
        path: migration.log
        retention-days: 30
        
    - name: Start Application
      run: |
        ssh ${{ env.VM_USER }}@${{ env.VM_HOST }} "sudo systemctl start portmanagement-api"
        
    - name: Wait for Application Startup
      run: sleep 10
      
    - name: Health Check
      run: |
        ssh ${{ env.VM_USER }}@${{ env.VM_HOST }} "
          curl -f http://localhost:5000/api/values || exit 1
        "
        
    - name: Smoke Tests
      run: |
        ssh ${{ env.VM_USER }}@${{ env.VM_HOST }} "
          # Test Values endpoint
          curl -f http://localhost:5000/api/values
          
          # Test Docks endpoint
          curl -f http://localhost:5000/api/docks
          
          # Test Vessels endpoint
          curl -f http://localhost:5000/api/vessels
        " 2>&1 | tee smoke-tests.log
        
    - name: Archive Smoke Test Results
      if: always()
      uses: actions/upload-artifact@v4
      with:
        name: smoke-test-results
        path: smoke-tests.log
        retention-days: 30
        
    - name: Collect Deployment Logs
      if: always()
      run: |
        ssh ${{ env.VM_USER }}@${{ env.VM_HOST }} "
          sudo journalctl -u portmanagement-api -n 100 --no-pager
        " > deployment-logs.log
        
    - name: Archive Deployment Logs
      if: always()
      uses: actions/upload-artifact@v4
      with:
        name: deployment-logs
        path: deployment-logs.log
        retention-days: 30
        
    - name: Notify Deployment Status
      if: always()
      run: |
        if [ ${{ job.status }} == 'success' ]; then
          echo "✅ Deployment successful!"
        else
          echo "❌ Deployment failed!"
          ssh ${{ env.VM_USER }}@${{ env.VM_HOST }} "
            # Rollback to previous version
            sudo systemctl stop portmanagement-api
            BACKUP=\$(ls -td ${{ env.DEPLOY_PATH }}.backup.* | head -1)
            if [ -n \"\$BACKUP\" ]; then
              sudo rm -rf ${{ env.DEPLOY_PATH }}
              sudo mv \$BACKUP ${{ env.DEPLOY_PATH }}
              sudo systemctl start portmanagement-api
            fi
          "
        fi

  validate:
    name: Post-Deployment Validation
    runs-on: ubuntu-latest
    needs: deploy
    
    steps:
    - name: Checkout code
      uses: actions/checkout@v4
      
    - name: Setup SSH
      run: |
        mkdir -p ~/.ssh
        echo "${{ secrets.VM_SSH_KEY }}" > ~/.ssh/id_rsa
        chmod 600 ~/.ssh/id_rsa
        ssh-keyscan -H ${{ env.VM_HOST }} >> ~/.ssh/known_hosts
        
    - name: Run Integration Tests Against VM
      run: |
        # Set API endpoint to VM
        export API_BASE_URL=http://${{ env.VM_HOST }}:5000
        
        # Run integration tests (adjust as needed)
        dotnet test Tests/Tests.csproj \
          --filter "Category=Integration" \
          --logger "trx;LogFileName=integration-results.trx"
          
    - name: Archive Integration Test Results
      if: always()
      uses: actions/upload-artifact@v4
      with:
        name: integration-test-results
        path: '**/integration-results.trx'
        retention-days: 30
```

---

## 🔐 Secrets a Configurar no GitHub

No repositório GitHub: **Settings → Secrets and variables → Actions**

Adicionar:

1. **`VM_SSH_KEY`** - Chave SSH privada para acesso à VM
   ```bash
   # Gerar no teu PC:
   ssh-keygen -t rsa -b 4096 -f ~/.ssh/deploy_key
   
   # Copiar chave pública para VM:
   ssh-copy-id -i ~/.ssh/deploy_key.pub deploy@10.9.10.33
   
   # Copiar conteúdo da chave privada para o GitHub Secret:
   cat ~/.ssh/deploy_key
   ```

2. **`VM_HOST`** (opcional, já está no env)
3. **`POSTGRES_PASSWORD`** (se quiserem migrations automáticas)

---

## 📅 Configuração de Schedule

O pipeline pode ser acionado de 3 formas:

### 1. **Automaticamente (Push)**
```yaml
on:
  push:
    branches: [main]
```

### 2. **Agendado (Nightly/Weekly)**
```yaml
on:
  schedule:
    # Nightly at 2 AM
    - cron: '0 2 * * *'
    
    # Weekly on Sunday at 3 AM
    # - cron: '0 3 * * 0'
```

### 3. **Manual (Workflow Dispatch)**
```yaml
on:
  workflow_dispatch:
```

---

## 🗂️ Artifacts Arquivados

O pipeline arquiva automaticamente:

| Artifact | Retenção | Conteúdo |
|----------|----------|----------|
| `test-results` | 30 dias | Resultados dos unit tests |
| `deployment-package` | 7 dias | Binários compilados |
| `migration-logs` | 30 dias | Output das migrations |
| `smoke-test-results` | 30 dias | Testes de smoke |
| `deployment-logs` | 30 dias | Logs do journalctl |
| `integration-test-results` | 30 dias | Testes de integração |

Acesso: **Actions → Workflow run → Artifacts**

---

## 🔄 Processo de Rollback

Se o deployment falhar, o pipeline **automaticamente**:

1. Para o serviço
2. Restaura o backup anterior
3. Reinicia o serviço
4. Notifica no log

**Rollback manual**:
```bash
ssh deploy@10.9.10.33
cd /var/www
ls -la portmanagement.backup.*
sudo systemctl stop portmanagement-api
sudo rm -rf portmanagement
sudo mv portmanagement.backup.20251120_220000 portmanagement
sudo systemctl start portmanagement-api
```

---

## ✅ Checklist de Aceitação (US1)

- [x] **Deployment executado através de pipeline automatizado** (GitHub Actions)
- [x] **Validação automatizada usando test plan** (unit + integration + smoke tests)
- [x] **Logs e resultados arquivados** (artifacts com retenção de 30 dias)
- [x] **Ambiente reprodutível e isolado** (VM com systemd service)
- [x] **Schedule configurável** (nightly/weekly/manual via cron)

---

## 🧪 Testar o Pipeline Localmente

Antes de fazer commit, testar localmente:

```bash
# 1. Build
dotnet build DDDNetCore.csproj -c Release

# 2. Tests
dotnet test Tests/Tests.csproj -c Release

# 3. Publish
dotnet publish DDDNetCore.csproj -c Release -o ./publish

# 4. Deploy simulado (rsync)
rsync -avz --dry-run ./publish/ deploy@10.9.10.33:/var/www/portmanagement/
```

---

## 📊 Monitorização do Pipeline

**Ver execuções**: Repository → Actions → Deploy to VM

**Ver logs de um job específico**: Click no job → Expand steps

**Download de artifacts**: Actions → Workflow run → Artifacts (no fundo)

---

## 🔧 Troubleshooting Pipeline

### ❌ SSH Connection Failed
```yaml
# Verificar se SSH key está correto no GitHub Secrets
# Testar localmente:
ssh deploy@10.9.10.33 "echo OK"
```

### ❌ Permission Denied
```bash
# Na VM, dar permissões ao user deploy:
sudo usermod -aG sudo deploy
sudo visudo
# Adicionar: deploy ALL=(ALL) NOPASSWD: /bin/systemctl * portmanagement-api
```

### ❌ Migration Failed
```bash
# Ver logs detalhados:
ssh deploy@10.9.10.33
cd /var/www/portmanagement
dotnet ef database update --verbose
```

---

**Última atualização**: 20 de Novembro de 2025  
**Status**: ✅ Pipeline pronto para configuração  
**Próximo passo**: Adicionar `.github/workflows/deploy-vm.yml` ao repositório
