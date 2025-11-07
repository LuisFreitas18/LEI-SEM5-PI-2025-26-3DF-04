# 🚀 Quick Start Guide - Novos Membros

## ⚡ Setup em 5 Minutos

### 1️⃣ Clonar o Repositório
```bash
git clone https://github.com/Departamento-de-Engenharia-Informatica/LEI-SEM5-PI-2025-26-3DF-04.git
cd LEI-SEM5-PI-2025-26-3DF-04
```

### 2️⃣ Iniciar o Keycloak (Autenticação)

**Opção A: Script Automático (Recomendado)**

**Windows:**
```bash
.\setup-keycloak-fresh.bat
```

**Linux/Mac:**
```bash
chmod +x setup-keycloak-fresh.sh
./setup-keycloak-fresh.sh
```

**Opção B: Manual**
```bash
# Se é a PRIMEIRA VEZ ou após git pull com alterações:
docker-compose -f docker-compose.keycloak.yml down -v
docker-compose -f docker-compose.keycloak.yml up -d
```
⏱️ Aguarda ~30 segundos

⚠️ **Importante**: O flag `-v` apaga o volume e força reimportação do realm!

### 3️⃣ Definir Passwords dos Users de Teste

**Os users já existem, mas precisas definir as passwords!**

1. Acede: http://localhost:8080
2. Login: `admin` / `admin`
3. Seleciona realm **PortManagement**
4. **Users** → Seleciona um user (ex: `admin`)
5. Tab **Credentials** → **Reset password**
6. Define password (ex: `admin123`)
7. **Desativa** "Temporary"
8. **Save**
9. Repete para outros users (officer, logistics, agent)

📖 **Ver lista completa:** [KEYCLOAK_CREDENTIALS.md](./KEYCLOAK_CREDENTIALS.md)

### 4️⃣ Iniciar o Backend (.NET)
```bash
dotnet run
```
Backend: `https://localhost:5001`

### 5️⃣ Iniciar o Frontend (SPA)
```bash
cd spa
npm install
npm run dev
```
Frontend: `http://localhost:3000`

---

## ✅ Verificação

1. Abre http://localhost:3000
2. Clica em **Login**
3. Login com um dos users (ex: `admin` / `admin123`)
4. Deve aparecer o emoji da role no header:
   - 👑 Administrator
   - ⚓ PortAuthorityOfficer
   - 📦 LogisticsOperator
   - 🚢 ShippingAgentRepresentative

---

## 📚 Guias Detalhados

- **Keycloak Setup:** [KEYCLOAK_SETUP.md](./KEYCLOAK_SETUP.md)
- **Autenticação:** [AUTHENTICATION_SETUP.md](./AUTHENTICATION_SETUP.md)
- **README Principal:** [README.md](./README.md)

---

## 🆘 Problemas Comuns

### ❌ "Porta 8080 já está em uso"
```bash
# Ver o que está a usar a porta
netstat -ano | findstr :8080

# Mata o processo (Windows)
taskkill /PID <NUMERO_DO_PID> /F
```

### ❌ "Keycloak realm não aparece"
```bash
# Reset completo
docker-compose -f docker-compose.keycloak.yml down -v
docker-compose -f docker-compose.keycloak.yml up -d
```

### ❌ "npm install falha"
```bash
# Limpa cache e reinstala
rm -rf node_modules package-lock.json
npm install
```

---

**Boa sorte! 🎯**
