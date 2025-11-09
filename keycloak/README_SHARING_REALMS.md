# 🔑 Guia: Partilhar Realms do Keycloak com a Equipa

## 📋 **Situação Atual**
Já tens um `docker-compose.keycloak.yml` configurado. Vamos adicionar a capacidade de partilhar realms com os teus colegas.

---

## ✅ **Solução Recomendada: Export/Import com Git**

### **Passo 1: Exportar o Realm Atual**

#### **Método 1: Via Admin Console (Mais Fácil)**

1. Acede ao Keycloak: http://localhost:8080
2. Login: `admin` / `admin`
3. Seleciona o **Realm** que criaste (ex: "PortManagement")
4. Vai a **Realm Settings** (menu lateral)
5. Clica no botão **"Action"** (canto superior direito)
6. Escolhe **"Partial Export"**
7. Marca as opções:
   ```
   ✅ Export groups and roles
   ✅ Export clients
   ```
8. Clica em **"Export"**
9. Guarda o ficheiro como `port-management-realm.json` na pasta `keycloak/`

#### **Método 2: Via Docker CLI**

```bash
# 1. Exportar o realm do container
docker exec -it port-management-keycloak /opt/keycloak/bin/kc.sh export --dir /tmp/export --realm PortManagement --users realm_file

# 2. Copiar para o teu computador
docker cp port-management-keycloak:/tmp/export/PortManagement-realm.json ./keycloak/port-management-realm.json
```

---

### **Passo 2: Criar Estrutura no Repositório**

Cria a seguinte estrutura de pastas:

```
d:\Projeto 3º ano ISEP\LEI-SEM5-PI-2025-26-3DF-04\
├── docker-compose.keycloak.yml
└── keycloak/
    ├── imports/
    │   └── port-management-realm.json    ← Realm exportado
    └── README.md                          ← Instruções para a equipa
```

**Comandos:**
```bash
cd "d:\Projeto 3º ano ISEP\LEI-SEM5-PI-2025-26-3DF-04"
mkdir keycloak
mkdir keycloak\imports
```

---

### **Passo 3: Atualizar o Docker Compose**

Modifica o `docker-compose.keycloak.yml` para importar automaticamente:

```yaml
services:
  keycloak:
    image: quay.io/keycloak/keycloak:23.0.0
    container_name: port-management-keycloak
    environment:
      KEYCLOAK_ADMIN: admin
      KEYCLOAK_ADMIN_PASSWORD: admin
      KC_HTTP_PORT: 8080
    ports:
      - "8080:8080"
    command:
      - start-dev
      - --import-realm                    # ← ADICIONAR ESTA LINHA
    volumes:
      - keycloak_data:/opt/keycloak/data
      - ./keycloak/imports:/opt/keycloak/data/import  # ← ADICIONAR ESTA LINHA

volumes:
  keycloak_data:
    driver: local
```

---

### **Passo 4: Mover o Realm Exportado**

```bash
# Mover o ficheiro exportado para a pasta imports
move port-management-realm.json keycloak\imports\
```

---

### **Passo 5: Fazer Commit no Git**

```bash
git add keycloak/imports/port-management-realm.json
git add docker-compose.keycloak.yml
git commit -m "Add Keycloak realm export for team sharing"
git push
```

---

## 👥 **Instruções para os Colegas**

Os teus colegas devem:

### **1. Fazer Pull do Repositório**
```bash
git pull
```

### **2. Iniciar o Keycloak com Docker Compose**
```bash
cd "d:\Projeto 3º ano ISEP\LEI-SEM5-PI-2025-26-3DF-04"
docker-compose -f docker-compose.keycloak.yml up -d
```

### **3. Verificar se o Realm foi Importado**
1. Aceder a http://localhost:8080
2. Login: `admin` / `admin`
3. Clicar no dropdown do Realm (canto superior esquerdo)
4. O realm **"PortManagement"** (ou o nome que deste) deve aparecer! ✅

---

## 🔄 **Quando Fizer Alterações ao Realm**

### **Re-exportar o Realm:**

**Opção A: Via Admin Console**
1. Realm Settings → Action → Partial Export
2. Substituir o ficheiro em `keycloak/imports/port-management-realm.json`

**Opção B: Via CLI**
```bash
# Exportar
docker exec -it port-management-keycloak /opt/keycloak/bin/kc.sh export --dir /tmp/export --realm PortManagement --users realm_file

# Copiar (vai sobrescrever)
docker cp port-management-keycloak:/tmp/export/PortManagement-realm.json ./keycloak/imports/port-management-realm.json

# Commit
git add keycloak/imports/port-management-realm.json
git commit -m "Update Keycloak realm configuration"
git push
```

### **Os colegas importam as alterações:**

**Se o Docker já está a correr:**
```bash
git pull

# Parar e remover o container (mantém o volume)
docker-compose -f docker-compose.keycloak.yml down

# Reiniciar (vai reimportar o realm atualizado)
docker-compose -f docker-compose.keycloak.yml up -d
```

---

## 🎯 **Método Alternativo: Importação Manual**

Se preferires que os colegas importem manualmente:

### **1. Partilha o Ficheiro JSON**
- Coloca `port-management-realm.json` no repositório Git
- OU envia via Teams/Email/Drive

### **2. Os colegas importam via Admin Console:**
1. Aceder ao Keycloak (http://localhost:8080)
2. Login: `admin` / `admin`
3. Clicar no dropdown do Realm (canto superior esquerdo)
4. Clicar em **"Create Realm"**
5. Clicar em **"Browse"** e selecionar o ficheiro JSON
6. Clicar em **"Create"**

---

## 📦 **Estrutura de Ficheiros Recomendada**

```
keycloak/
├── imports/
│   └── port-management-realm.json         # Realm exportado
├── themes/                                 # (Opcional) Temas customizados
│   └── port-management/
│       ├── login/
│       └── account/
└── README.md                               # Instruções para a equipa
```

---

## 🚨 **Notas Importantes**

### **⚠️ Users e Passwords**
Por padrão, o export **NÃO inclui passwords dos utilizadores** (por segurança).

**Opções:**
1. **Não exportar users** - Cada dev cria os seus próprios users de teste
2. **Exportar com users (sem passwords)** - Depois cada dev define passwords manualmente
3. **Usar seed script** - Criar script para popular users automaticamente

### **⚠️ Client Secrets**
Client secrets são exportados **mas podem ser regenerados**.

**Recomendação:**
- Usa secrets diferentes para cada ambiente
- Não comites secrets de produção no Git!
- Para desenvolvimento, pode usar secrets fixos no realm exportado

### **⚠️ Volume Persistente**
O volume `keycloak_data` persiste entre restarts. Para forçar reimportação:

```bash
# Remover volume (APAGA TUDO!)
docker-compose -f docker-compose.keycloak.yml down -v

# Recriar (reimporta o realm)
docker-compose -f docker-compose.keycloak.yml up -d
```

---

## 🔧 **Troubleshooting**

### **Problema: Realm não importa automaticamente**

**Solução 1: Verificar logs**
```bash
docker logs port-management-keycloak
```

**Solução 2: Verificar nome do ficheiro**
O ficheiro **deve terminar com `-realm.json`** para ser detetado automaticamente.

Exemplos válidos:
- `port-management-realm.json` ✅
- `PortManagement-realm.json` ✅
- `my-config.json` ❌ (não será importado)

**Solução 3: Verificar path do volume**
```bash
# Verificar se a pasta está mapeada corretamente
docker exec -it port-management-keycloak ls /opt/keycloak/data/import
```

### **Problema: Realm já existe (erro ao importar)**

Se o realm já existe, o Keycloak **não sobrescreve** por padrão.

**Solução:**
```bash
# Apagar o realm existente manualmente via Admin Console
# OU remover o volume e recriar:
docker-compose -f docker-compose.keycloak.yml down -v
docker-compose -f docker-compose.keycloak.yml up -d
```

---

## 📚 **Exemplo Completo de Workflow**

### **Tu (que já tens o realm configurado):**
```bash
# 1. Exportar o realm
docker exec -it port-management-keycloak /opt/keycloak/bin/kc.sh export --dir /tmp/export --realm PortManagement

# 2. Copiar para o projeto
docker cp port-management-keycloak:/tmp/export/PortManagement-realm.json ./keycloak/imports/

# 3. Fazer commit
git add keycloak/imports/PortManagement-realm.json
git add docker-compose.keycloak.yml
git commit -m "Add Keycloak realm for automatic import"
git push
```

### **Os teus colegas:**
```bash
# 1. Fazer pull
git pull

# 2. Iniciar o Keycloak (importa automaticamente)
docker-compose -f docker-compose.keycloak.yml up -d

# 3. Aceder ao Keycloak
# http://localhost:8080
# Login: admin / admin
# O realm "PortManagement" já está lá! ✅
```

---

## ✅ **Vantagens desta Abordagem**

- ✅ **Automático**: Importa o realm no startup
- ✅ **Versionado**: Realm no Git = todos têm a mesma versão
- ✅ **Reproduzível**: Qualquer dev pode ter o ambiente igual
- ✅ **Simples**: Só precisam fazer `docker-compose up`

---

## 🎓 **Recursos Adicionais**

- [Keycloak Import/Export Documentation](https://www.keycloak.org/server/importExport)
- [Keycloak Docker Documentation](https://www.keycloak.org/server/containers)

---

**Autor:** Equipa 3DF  
**Data:** 05/11/2025  
**Status:** ✅ Pronto para implementar
