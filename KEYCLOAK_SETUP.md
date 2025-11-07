# 🔑 Keycloak Setup - Guia Rápido

## 📋 **Para Novos Membros da Equipa**

Se acabaste de clonar o repositório e precisas configurar o Keycloak:

### **1. Iniciar o Keycloak**

```bash
docker-compose -f docker-compose.keycloak.yml up -d
```

Aguarda ~30 segundos para o Keycloak iniciar.

### **2. Aceder ao Keycloak Admin Console**

- URL: http://localhost:8080
- Username: `admin`
- Password: `admin`

### **3. Verificar o Realm**

O realm **PortManagement** deve estar automaticamente importado com:

✅ **Roles:**
- `Administrator` - Acesso total
- `PortAuthorityOfficer` - Vessels, Docks, Storage Areas
- `LogisticsOperator` - Qualifications, Resources, Staff
- `ShippingAgentRepresentative` - Vessel Visits

✅ **Clients:**
- `port-management-spa` - Frontend SPA
- `port-management-api` - Backend API

✅ **User de Teste:**
- Username: `admin`
- Password: (tens que definir - ver secção abaixo)

---

## 👤 **Criar Utilizadores de Teste**

### **Via Admin Console:**

1. Acede a http://localhost:8080
2. Login: `admin` / `admin`
3. Seleciona o realm **PortManagement**
4. Vai a **Users** → **Add user**
5. Preenche:
   - Username: `test-admin` (ou outro nome)
   - Email: `admin@test.com`
   - First name: `Test`
   - Last name: `Administrator`
6. Clica em **Create**
7. Vai ao tab **Credentials**
8. Define uma password (ex: `admin123`)
9. Desativa **Temporary** (para não pedir mudança de password)
10. Clica em **Set password**
11. Vai ao tab **Role mapping**
12. Clica em **Assign role**
13. Seleciona a role desejada (ex: `Administrator`)
14. Clica em **Assign**

---

## 🔄 **Se Houve Alterações no Realm**

Quando alguém da equipa atualiza o realm (adiciona roles, users, etc.):

### **1. Fazer Pull do Repo**
```bash
git pull
```

### **2. IMPORTANTE: Reset Completo do Keycloak**

⚠️ **O Keycloak NÃO reimporta automaticamente se o realm já existe!**

Tens que fazer **reset completo** (apaga o volume Docker):

**Windows:**
```bash
docker-compose -f docker-compose.keycloak.yml down -v
docker-compose -f docker-compose.keycloak.yml up -d
```

**Linux/Mac:**
```bash
docker-compose -f docker-compose.keycloak.yml down -v
docker-compose -f docker-compose.keycloak.yml up -d
```

O flag `-v` **apaga o volume** e força o Keycloak a reimportar do ficheiro JSON!

### **Alternativa: Importação Manual**

Se não quiseres apagar tudo:

1. Acede a http://localhost:8080
2. Login: `admin` / `admin`
3. Seleciona o realm **PortManagement**
4. **Realm Settings** → **Action** → **Partial Import**
5. Clica em **Browse** e seleciona `keycloak/imports/PortManagement-realm.json`
6. Marca:
   - ✅ **If a resource exists**: `Overwrite`
7. Clica em **Import**

⚠️ **Nota**: Importação manual pode não importar users corretamente. Reset completo é mais confiável.

---

## 🔧 **Exportar Alterações (Para Quem Fez Mudanças)**

Se fizeste alterações ao realm (novas roles, clients, etc.) e queres partilhar com a equipa:

### **Windows:**
```bash
.\export-keycloak-realm.bat
```

### **Linux/Mac:**
```bash
./export-keycloak-realm.sh
```

Depois:
```bash
git add keycloak/imports/PortManagement-realm.json
git commit -m "Update Keycloak realm configuration"
git push
```

---

## 🎯 **Configuração da Aplicação SPA**

A aplicação já está configurada para usar o Keycloak em `http://localhost:8080`.

**Ficheiro:** `spa/src/contexts/AuthContext.tsx`

```typescript
authority: 'http://localhost:8080/realms/PortManagement',
client_id: 'port-management-spa',
redirect_uri: 'http://localhost:3000',
```

Se mudares a porta da SPA, atualiza também no Keycloak:
1. Admin Console → Clients → `port-management-spa`
2. Settings → Valid redirect URIs
3. Adiciona: `http://localhost:NOVA_PORTA/*`

---

## 📦 **Estrutura de Ficheiros**

```
LEI-SEM5-PI-2025-26-3DF-04/
├── docker-compose.keycloak.yml        # Docker Compose do Keycloak
├── export-keycloak-realm.bat          # Script para exportar (Windows)
├── export-keycloak-realm.sh           # Script para exportar (Linux/Mac)
└── keycloak/
    ├── imports/
    │   └── PortManagement-realm.json  # Realm exportado (versionado no Git)
    └── README_SHARING_REALMS.md       # Documentação detalhada
```

---

## 🚨 **Troubleshooting**

### **Problema: "Realm PortManagement não aparece"**

**Solução:**
```bash
# Verificar logs
docker logs port-management-keycloak

# Se necessário, reset completo
docker-compose -f docker-compose.keycloak.yml down -v
docker-compose -f docker-compose.keycloak.yml up -d
```

### **Problema: "Porta 8080 já está em uso"**

**Solução 1:** Para o processo que está a usar a porta 8080

**Solução 2:** Muda a porta no `docker-compose.keycloak.yml`:
```yaml
ports:
  - "8081:8080"  # Usar porta 8081 em vez de 8080
```

E depois atualiza as URLs na aplicação.

### **Problema: "Cannot login - Invalid redirect_uri"**

**Causa:** A porta da SPA mudou mas o Keycloak ainda tem a antiga.

**Solução:**
1. Admin Console → Clients → `port-management-spa`
2. Settings → Valid redirect URIs
3. Adiciona a nova URL: `http://localhost:NOVA_PORTA/*`
4. Clica em **Save**

---

## 🎓 **Roles e Permissões**

| Role | Acesso | User Stories |
|------|--------|--------------|
| 👑 **Administrator** | Acesso total a todas as funcionalidades | Todas |
| ⚓ **PortAuthorityOfficer** | Vessels, Docks, Storage Areas | US 2.2.1 - 2.2.7 |
| 📦 **LogisticsOperator** | Qualifications, Resources, Staff | US 2.2.11 - 2.2.13 |
| 🚢 **ShippingAgentRepresentative** | Vessel Visits | US 2.2.8 - 2.2.10 |

---

## ✅ **Checklist de Setup**

- [ ] Docker instalado e a correr
- [ ] `docker-compose -f docker-compose.keycloak.yml up -d` executado
- [ ] Keycloak acessível em http://localhost:8080
- [ ] Realm "PortManagement" visível
- [ ] User de teste criado e role atribuída
- [ ] Login na SPA funciona
- [ ] Emoji da role aparece no header (👑⚓📦🚢)

---

**Última atualização:** 07/11/2025  
**Equipa:** 3DF-04
