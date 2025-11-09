# 🔐 Credenciais de Teste - Keycloak

## 👤 Users Pré-configurados

O realm **PortManagement** já vem com users de teste configurados.

⚠️ **IMPORTANTE**: Estas credenciais são apenas para **ambiente de desenvolvimento/teste**. 
**NÃO usar em produção!**

---

## 📋 Lista de Users

### 1. 👑 Administrator (admin)
- **Username:** `admin`
- **Password:** *(definida no Keycloak - verifica com a equipa)*
- **Email:** admin@portmanagement.com
- **Role:** Administrator
- **Acesso:** Todas as funcionalidades

### 2. ⚓ Port Authority Officer (officer)
- **Username:** `officer`
- **Password:** *(definida no Keycloak - verifica com a equipa)*
- **Email:** officer@portmanagement.com
- **Role:** PortAuthorityOfficer
- **Acesso:** Vessels, Docks, Storage Areas (US 2.2.1-2.2.7)

### 3. 📦 Logistics Operator (logistics)
- **Username:** `logistics`
- **Password:** *(definida no Keycloak - verifica com a equipa)*
- **Email:** logistics@portmanagement.com
- **Role:** LogisticsOperator
- **Acesso:** Qualifications, Resources, Staff (US 2.2.11-2.2.13)

### 4. 🚢 Shipping Agent Representative (agent)
- **Username:** `agent`
- **Password:** *(definida no Keycloak - verifica com a equipa)*
- **Email:** agent@portmanagement.com
- **Role:** ShippingAgentRepresentative
- **Acesso:** Vessel Visits (US 2.2.8-2.2.10)

---

## 🔓 Como Descobrir/Redefinir Password

As passwords estão **encriptadas** no ficheiro JSON exportado. Para definir/redefinir:

### Via Keycloak Admin Console:

1. Acede a http://localhost:8080
2. Login: `admin` / `admin` (admin do Keycloak, não do realm)
3. Seleciona o realm **PortManagement**
4. Vai a **Users**
5. Seleciona o user (ex: `admin`)
6. Tab **Credentials**
7. Clica em **Reset password**
8. Define nova password (ex: `admin123`)
9. **Desativa** a opção "Temporary"
10. Clica em **Save**

---

## 🎯 Recomendação para a Equipa

**Opção 1: Passwords Partilhadas (mais simples)**
```
admin     → admin123
officer   → officer123
logistics → logistics123
agent     → agent123
```

**Vantagens:**
- ✅ Todos na equipa conseguem testar
- ✅ Fácil de lembrar
- ✅ Não precisam criar users manualmente

**Desvantagens:**
- ❌ Passwords no Git (má prática)
- ❌ Só para desenvolvimento!

---

**Opção 2: Cada Dev Define as Suas (mais seguro)**

Cada membro da equipa:
1. Faz pull do repo
2. Inicia o Keycloak: `docker-compose -f docker-compose.keycloak.yml down -v && docker-compose -f docker-compose.keycloak.yml up -d`
3. Os users já existem (admin, officer, logistics, agent)
4. Redefine as passwords via Admin Console
5. Usa as passwords locais (não commitar!)

**Vantagens:**
- ✅ Mais seguro
- ✅ Passwords não ficam no Git

**Desvantagens:**
- ❌ Cada dev tem passwords diferentes
- ❌ Mais trabalho inicial

---

## 📝 Como Documentar Passwords para a Equipa

**NÃO commitar** no Git!

Use um dos seguintes métodos:

1. **Discord/Teams/Slack** - Canal privado da equipa
2. **Notion/Confluence** - Documentação interna
3. **Password Manager** - 1Password, Bitwarden (partilhado)
4. **Email** - Enviar para o grupo
5. **README local** - Criar `CREDENTIALS.local.md` e adicionar ao `.gitignore`

---

## 🔒 Segurança

⚠️ **NUNCA** comitar passwords em produção no Git!

Para desenvolvimento, é aceitável ter passwords simples, mas:
- ✅ Use apenas em ambiente local
- ✅ Documente que são apenas para teste
- ✅ Use passwords diferentes em staging/produção
- ✅ Ative 2FA em produção
- ✅ Use secrets managers (Azure Key Vault, AWS Secrets Manager) em produção

---

## 🆘 Troubleshooting

### Problema: "Password não funciona"

**Causa**: O ficheiro JSON tem passwords encriptadas que podem não funcionar após import.

**Solução**: Redefine a password via Admin Console (ver secção acima).

### Problema: "User não tem acesso a página X"

**Causa**: Role não está atribuída.

**Solução**:
1. Admin Console → Users → Seleciona user
2. Tab **Role mapping**
3. **Assign role** → Seleciona a role necessária
4. Faz **logout/login** na aplicação

---

**Última atualização:** 07/11/2025  
**Equipa:** 3DF-04

