# 🚀 Deployment na VM (PostgreSQL)

## ⚠️ Informações Importantes

**Projeto**: `DDDNetCore.csproj` (não há projetos separados Infrastructure/API)  
**Database**: PostgreSQL 14 (interno: vs1038.dei.isep.ipp.pt:22300)

---

## 📋 Pré-requisitos na VM

1. **PostgreSQL client instalado**:
   ```bash
   # Instalar cliente PostgreSQL
   sudo apt update
   sudo apt install -y postgresql-client
   
   # Verificar instalação
   psql --version
   # Deve mostrar: psql (PostgreSQL) 14.x ou superior
   ```

2. **.NET 8 Runtime** instalado:
   ```bash
   dotnet --version
   # Deve mostrar 8.0.x
   ```

3. **Entity Framework CLI** instalado:
   ```bash
   # Instalar globalmente
   dotnet tool install --global dotnet-ef
   
   # OU atualizar se já existir
   dotnet tool update --global dotnet-ef
   
   # Verificar instalação
   dotnet ef --version
   # Deve mostrar: Entity Framework Core .NET Command-line Tools 9.0.x
   ```

4. **Adicionar ao PATH** (se necessário):
   ```bash
   # Verificar se ~/.dotnet/tools está no PATH
   echo $PATH | grep -q ".dotnet/tools" && echo "OK" || echo "NOT FOUND"
   
   # Se NOT FOUND, adicionar ao ~/.bashrc
   echo 'export PATH="$PATH:$HOME/.dotnet/tools"' >> ~/.bashrc
   source ~/.bashrc
   ```

---

## 🔧 Passos para Deployment

### 1️⃣ Criar/Editar appsettings.Production.json

Na VM, criar o ficheiro de configuração de produção:

```bash
sudo nano /var/www/portmanagement/appsettings.Production.json
```

Conteúdo:

```json
{
  "Logging": {
    "LogLevel": {
      "Default": "Information",
      "System": "Warning",
      "Microsoft": "Warning",
      "PortManagement.Infrastructure.Bootstrap": "Information"
    }
  },
  "AllowedHosts": "*",
  "ConnectionStrings": {
    "DefaultConnection": "Host=vs1038.dei.isep.ipp.pt;Port=22300;Database=PortManagementDB;Username=postgres;Password=SUA_SENHA_AQUI;SSL Mode=Prefer;Trust Server Certificate=true;"
  },
  "Authentication": {
    "Auth0": {
      "Domain": "dev-u13rfe31lcdkg5xx.us.auth0.com",
      "Audience": "https://port-management-api",
      "RequireHttpsMetadata": false
    }
  },
  "Cors": {
    "AllowedOrigins": [
      "*"
    ]
  }
}
```

**⚠️ Substituir**:
- `SUA_SENHA_AQUI` → Senha do PostgreSQL de produção

**📝 Notas**:
- `RequireHttpsMetadata: false` → Permite testar API sem HTTPS (mudar para `true` em produção final)
- `AllowedOrigins: ["*"]` → Aceita pedidos de qualquer origem temporariamente
- **⚠️ IMPORTANTE**: Quando tiverem o frontend, mudar para domínios específicos!

---

### 2️⃣ Aplicar Migrations

**⚠️ IMPORTANTE**: Se fizeste `dotnet publish`, os ficheiros `.csproj` **não estão** na VM (só as DLLs compiladas).

**Opção A: Migrations já aplicadas durante o build/deploy** (Recomendado)
```bash
# As migrations devem ser aplicadas ANTES do deploy
# ou durante o pipeline de CI/CD
```

**Opção B: Deploy incluir código-fonte** (Para desenvolvimento)
```bash
# No teu PC, fazer deploy com código-fonte:
rsync -avz --exclude 'bin/' --exclude 'obj/' \
  ./ deploy@10.9.10.33:/var/www/portmanagement-source/

# Na VM, aplicar migrations:
cd /var/www/portmanagement-source
dotnet ef migrations list
dotnet ef database update
```

**Opção C: Usar migrations embebidas na DLL** (Produção)
```bash
# Na VM, executar migrations via código
cd /var/www/portmanagement

# Criar script simples para aplicar migrations
cat > apply-migrations.sh << 'EOF'
#!/bin/bash
/usr/bin/dotnet /var/www/portmanagement/DDDNetCore.dll migrate
EOF

chmod +x apply-migrations.sh
./apply-migrations.sh
```

**⚠️ Nota**: Se as migrations não forem aplicadas automaticamente, precisas configurar o deployment para:
1. Aplicar migrations **antes** de copiar ficheiros (no pipeline)
2. OU incluir código-fonte no deploy (não recomendado para produção)
3. OU implementar migration automática no Startup.cs (ver abaixo)

---

### 💡 Migrations Automáticas no Startup (Alternativa)

Se quiseres que as migrations sejam aplicadas automaticamente ao arrancar:

**Editar Startup.cs** (no código-fonte do projeto):
```csharp
public void Configure(IApplicationBuilder app, IWebHostEnvironment env)
{
    // ... código existente ...
    
    // Aplicar migrations automaticamente em Produção
    if (env.IsProduction())
    {
        using (var scope = app.ApplicationServices.CreateScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<PortManagementDbContext>();
            db.Database.Migrate(); // Aplica migrations pendentes
        }
    }
    
    // ... resto do código ...
}
```

Depois de adicionar isto, rebuild e redeploy:
```bash
# No teu PC
dotnet publish DDDNetCore.csproj -c Release -o ./publish
rsync -avz ./publish/ deploy@10.9.10.33:/var/www/portmanagement/
```

---

### 2️⃣ (ALTERNATIVA) Se tens código-fonte na VM

Se fizeste deploy com código-fonte completo:

```bash
cd /var/www/portmanagement

# Verificar migrations disponíveis
dotnet ef migrations list --project DDDNetCore.csproj

# Aplicar todas as migrations
dotnet ef database update --project DDDNetCore.csproj
```

**Saída esperada**:
```
Applying migration '20251120200740_InitialPostgreSQL'.
Applying migration '20251120203546_MoveShippingAgentsToSingleSchema'.
Done.
```

---

### 3️⃣ Verificar se Schema foi criado

Conectar ao PostgreSQL:

```bash
psql -h vs1038.dei.isep.ipp.pt -p 22300 -U postgres -d PortManagementDB
```

Verificar schemas e tabelas:

```sql
-- Ver schemas
\dn

-- Ver tabelas do schema ddd
\dt ddd.*

-- Deve mostrar 18+ tabelas no schema 'ddd'
```

---

### 4️⃣ Configurar Variáveis de Ambiente (Opcional)

Se não quiser expor credenciais no appsettings.json:

```bash
sudo nano /etc/systemd/system/portmanagement-api.service
```

Adicionar na secção `[Service]`:

```ini
[Service]
Environment="ConnectionStrings__DefaultConnection=Host=vs1038.dei.isep.ipp.pt;Port=22300;Database=PortManagementDB;Username=postgres;Password=SENHA;SSL Mode=Prefer;Trust Server Certificate=true"
Environment="ASPNETCORE_ENVIRONMENT=Production"
Environment="SEED_DATABASE=false"
```

**⚠️ IMPORTANTE**: Em produção, **desligar seeding** (`SEED_DATABASE=false`)

---

### 5️⃣ Restart do Serviço

**⚠️ Se o serviço não existir ainda, criar primeiro!**

#### Criar o serviço systemd:

```bash
sudo nano /etc/systemd/system/portmanagement-api.service
```

Conteúdo:

```ini
[Unit]
Description=Port Management API
After=network.target

[Service]
Type=notify
WorkingDirectory=/var/www/portmanagement
ExecStart=/usr/bin/dotnet /var/www/portmanagement/DDDNetCore.dll
Restart=always
RestartSec=10
KillSignal=SIGINT
SyslogIdentifier=portmanagement-api
User=deploy
Environment=ASPNETCORE_ENVIRONMENT=Production
Environment=ASPNETCORE_URLS=http://0.0.0.0:5000
Environment=SEED_DATABASE=false
Environment=DOTNET_PRINT_TELEMETRY_MESSAGE=false

[Install]
WantedBy=multi-user.target
```

#### Ativar e iniciar:

```bash
# Recarregar configuração do systemd
sudo systemctl daemon-reload

# Ativar para iniciar no boot
sudo systemctl enable portmanagement-api

# Iniciar o serviço
sudo systemctl start portmanagement-api

# Verificar status
sudo systemctl status portmanagement-api
```

**Saída esperada**:
```
● portmanagement-api.service - Port Management API
   Active: active (running)
```

---

### 6️⃣ Verificar Logs

```bash
# Ver logs em tempo real
sudo journalctl -u portmanagement-api -f

# Ver últimas 50 linhas
sudo journalctl -u portmanagement-api -n 50
```

**Logs esperados**:
- ✅ `Now listening on: http://0.0.0.0:5000`
- ✅ `Configuring Auth0: Domain=...`
- ❌ **NÃO** deve aparecer: `Starting database seeding...` (se SEED_DATABASE=false)
- ❌ **NÃO** deve aparecer warnings de DockId

---

## 🔒 Segurança em Produção

### ⚠️ Configuração Temporária (Sem Frontend):

**Enquanto não tiverem frontend em produção**, usar:
```json
{
  "Authentication": {
    "Auth0": {
      "RequireHttpsMetadata": false
    }
  },
  "Cors": {
    "AllowedOrigins": ["*"]
  }
}
```

**Isto permite**:
- Testar API com Postman/Insomnia/curl
- Desenvolvimento local sem CORS blocking
- Frontend em localhost conectar-se à API

### ✅ Quando tiverem Frontend em Produção:

**MUDAR PARA**:

1. **CORS específico**:
   ```json
   "Cors": {
     "AllowedOrigins": [
       "https://portmanagement-frontend.azurewebsites.net",
       "https://seu-dominio.com"
     ]
   }
   ```

2. **HTTPS obrigatório**:
   ```json
   "Authentication": {
     "Auth0": {
       "RequireHttpsMetadata": true
     }
   }
   ```

### ✅ Outras Boas Práticas:

1. **Não usar password hardcoded**:
   ```bash
   # Usar variáveis de ambiente ou Azure Key Vault
   Environment="ConnectionStrings__DefaultConnection=..."
   ```

2. **SSL Mode = Require** (se o servidor PostgreSQL suportar):
   ```
   SSL Mode=Require;Trust Server Certificate=false
   ```

3. **Criar user específico** (não usar `postgres`):
   ```sql
   CREATE USER portmanagement_app WITH PASSWORD 'senha_forte';
   GRANT CONNECT ON DATABASE PortManagementDB TO portmanagement_app;
   GRANT USAGE ON SCHEMA ddd TO portmanagement_app;
   GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA ddd TO portmanagement_app;
   ```

4. **Desligar seeding**: `SEED_DATABASE=false`

5. **CORS restritivo quando tiverem frontend**:
   ```json
   "Cors": {
     "AllowedOrigins": ["https://seu-frontend.com"]
   }
   ```

6. **HTTPS obrigatório em produção final**: `RequireHttpsMetadata=true`

7. **Logs em nível Warning/Error**:
   ```json
   "LogLevel": {
     "Default": "Warning",
     "Microsoft.EntityFrameworkCore": "Error"
   }
   ```

---

## 🧪 Testar API em Produção

```bash
# 1. Verificar se o serviço está a correr
sudo systemctl status portmanagement-api

# 2. Ver logs em tempo real
sudo journalctl -u portmanagement-api -f

# 3. Verificar portas abertas
sudo netstat -tlnp | grep 5000

# 4. Teste básico (deve retornar algo)
curl -v http://localhost:5000/api/values

# 5. Se não responder, verificar bind address
# A aplicação pode estar a ouvir em 127.0.0.1 em vez de 0.0.0.0
```

### ⚠️ Problema: API não responde

Se `curl http://localhost:5000/api/values` não retornar nada:

**Causa**: A aplicação está a ouvir apenas em `localhost` (127.0.0.1) em vez de todas as interfaces (0.0.0.0).

**Solução 1: Configurar Kestrel no appsettings.Production.json**

Adicionar no ficheiro:

```json
{
  "Kestrel": {
    "Endpoints": {
      "Http": {
        "Url": "http://0.0.0.0:5000"
      }
    }
  },
  "ConnectionStrings": {
    "DefaultConnection": "..."
  }
}
```

**Solução 2: Usar variável de ambiente**

No ficheiro `/etc/systemd/system/portmanagement-api.service`:

```ini
[Service]
Environment="ASPNETCORE_URLS=http://0.0.0.0:5000"
Environment="ASPNETCORE_ENVIRONMENT=Production"
```

Depois:
```bash
sudo systemctl daemon-reload
sudo systemctl restart portmanagement-api
```

**Verificar se funcionou**:
```bash
# Deve mostrar: 0.0.0.0:5000 (não 127.0.0.1:5000)
sudo netstat -tlnp | grep 5000

# Deve retornar resposta
curl http://localhost:5000/api/values
```

---

## 📊 Diferenças vs SQL Server

| Aspecto | SQL Server (Antigo) | PostgreSQL (Novo) |
|---------|---------------------|-------------------|
| Driver | `Microsoft.EntityFrameworkCore.SqlServer` | `Npgsql.EntityFrameworkCore.PostgreSQL` |
| Connection String | `Server=...;Database=...;User Id=...` | `Host=...;Port=...;Database=...;Username=...` |
| Schema padrão | `dbo` | `public` (usa `ddd`) |
| Tipos | `nvarchar(max)` | `text` |
| Computed Columns | `HasComputedColumnSql()` | `HasComputedColumnSql(..., stored: true)` |

---

## 🆘 Troubleshooting

### ❌ API não responde mas processo está a correr

**Sintomas**:
- `ps aux | grep DDDNetCore` → mostra processo ✅
- `netstat -tlnp | grep 5000` → mostra `0.0.0.0:5000` ✅  
- `curl http://localhost:5000/api/values` → **sem resposta** ❌
- `journalctl -u portmanagement-api` → `-- No entries --` ❌

**Causa**: Aplicação não está gerida pelo systemd, foi iniciada manualmente.

**Solução**:

1. **Matar o processo atual**:
   ```bash
   sudo pkill -f DDDNetCore
   ```

2. **Criar/verificar serviço systemd**:
   ```bash
   sudo nano /etc/systemd/system/portmanagement-api.service
   ```
   
   Conteúdo (ver secção 5️⃣ acima)

3. **Iniciar via systemd**:
   ```bash
   sudo systemctl daemon-reload
   sudo systemctl start portmanagement-api
   sudo systemctl status portmanagement-api
   ```

4. **Agora os logs devem aparecer**:
   ```bash
   sudo journalctl -u portmanagement-api -f
   ```

5. **Testar API**:
   ```bash
   curl http://localhost:5000/api/values
   # Deve retornar: ["value1","value2"]
   ```

### ❌ API não responde (curl não retorna nada)

**Diagnóstico**:
```bash
# 1. Verificar se processo está a correr
ps aux | grep DDDNetCore

# 2. Verificar porta
sudo netstat -tlnp | grep 5000

# 3. Ver logs
sudo journalctl -u portmanagement-api -n 100 --no-pager
```

**Causas comuns**:

1. **App está a ouvir em 127.0.0.1 (localhost) em vez de 0.0.0.0**
   
   ✅ **Solução**: Adicionar ao `appsettings.Production.json`:
   ```json
   {
     "Kestrel": {
       "Endpoints": {
         "Http": {
           "Url": "http://0.0.0.0:5000"
         }
       }
     }
   }
   ```

2. **ASPNETCORE_ENVIRONMENT não está definido**
   
   ✅ **Solução**: No ficheiro do systemd:
   ```ini
   Environment="ASPNETCORE_ENVIRONMENT=Production"
   Environment="ASPNETCORE_URLS=http://0.0.0.0:5000"
   ```

3. **App crashou ao arrancar**
   
   ✅ **Ver erro**:
   ```bash
   sudo journalctl -u portmanagement-api -xe
   ```

4. **Controllers não estão registados**
   
   ✅ **Verificar** se `Startup.cs` tem:
   ```csharp
   services.AddControllers();
   app.UseRouting();
   app.UseEndpoints(endpoints => endpoints.MapControllers());
   ```

### ❌ Erro: "dotnet-ef does not exist"

**Causa**: Entity Framework CLI tools não instalado.

**Solução**:
```bash
# Como root ou com sudo
dotnet tool install --global dotnet-ef

# Verificar
dotnet ef --version

# Se ainda não funcionar, adicionar ao PATH
export PATH="$PATH:$HOME/.dotnet/tools"

# Para tornar permanente
echo 'export PATH="$PATH:$HOME/.dotnet/tools"' >> ~/.bashrc
source ~/.bashrc

# Testar novamente
dotnet ef --version
```

**Se der erro "Settings file 'DotnetToolSettings.xml' was not found"**:
```bash
# Limpar cache do NuGet
dotnet nuget locals all --clear

# Reinstalar com versão compatível com .NET 8
dotnet tool install --global dotnet-ef --version 8.0.11

# Verificar
dotnet ef --version
```

**Alternativa**: Se o user `deploy` instalou mas `root` não encontra:
```bash
# Instalar para o user deploy também
su - deploy
dotnet tool install --global dotnet-ef
exit

# OU usar o caminho completo
/home/deploy/.dotnet/tools/dotnet-ef database update
```

### ❌ Erro: "No such file or directory"
```bash
# Verificar se a DLL existe
ls -la /var/www/portmanagement/DDDNetCore.dll
```

### ❌ Erro: "Connection refused" (PostgreSQL)
```bash
# Testar conexão direta
psql -h vs1038.dei.isep.ipp.pt -p 22300 -U postgres

# Verificar firewall
sudo ufw status
```

### ❌ Erro: "A network-related error occurred"
- Verificar se `vs1038.dei.isep.ipp.pt` é acessível da VM
- Pode precisar usar `vsgate-s1.dei.isep.ipp.pt` (gateway externo)

### ❌ Erro: "Table does not exist"
```bash
# Aplicar migrations novamente
dotnet ef database update --project DDDNetCore.csproj --verbose
```

### ❌ Serviço não inicia
```bash
# Ver erros detalhados
sudo journalctl -u portmanagement-api -xe

# Verificar permissões
sudo chown -R www-data:www-data /var/www/portmanagement
```

---

## 📝 Checklist de Deployment

- [ ] appsettings.Production.json criado com credenciais corretas
- [ ] `dotnet ef database update` executado com sucesso
- [ ] Schema `ddd` criado com 18+ tabelas
- [ ] `SEED_DATABASE=false` em produção
- [ ] `RequireHttpsMetadata=true` em produção
- [ ] Logs em nível Warning/Error
- [ ] systemd service configurado e ativo
- [ ] API responde em http://localhost:5000
- [ ] CORS configurado para domínios de produção
- [ ] Credenciais em variáveis de ambiente (não hardcoded)

---

**Última atualização**: 20 de Novembro de 2025  
**PostgreSQL**: 14 (vs1038.dei.isep.ipp.pt:22300)  
**Projeto**: DDDNetCore.csproj (single project structure)
