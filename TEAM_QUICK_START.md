# 🚀 Quick Start - Team Setup Guide

## 👥 New Team Member? Start Here!

### For the Team Lead (Setup Person)
1. Read: [AUTH0_SETUP_GUIDE.md](./AUTH0_SETUP_GUIDE.md)
2. Create Auth0 account and configure everything (15 min)
3. Fill: [TEAM_CONFIGURATION_TEMPLATE.md](./TEAM_CONFIGURATION_TEMPLATE.md)
4. Share credentials with team

### For Team Members (Everyone Else)
1. Get credentials from Team Lead
2. Follow: [TEAM_CONFIGURATION_TEMPLATE.md](./TEAM_CONFIGURATION_TEMPLATE.md)
3. Run the app!

---

## 🛠️ Daily Development

### Start Backend
```bash
cd "d:\Projeto 3º ano ISEP\LEI-SEM5-PI-2025-26-3DF-04"
dotnet run
```
Runs on: `http://localhost:5000`

### Start Frontend
```bash
cd spa
npm run dev
```
Runs on: `http://localhost:3000`

---

## 📚 Documentation Index

- **[AUTH0_SETUP_GUIDE.md](./AUTH0_SETUP_GUIDE.md)** - Complete Auth0 setup (Team Lead)
- **[TEAM_CONFIGURATION_TEMPLATE.md](./TEAM_CONFIGURATION_TEMPLATE.md)** - Quick setup (All members)
- **[MIGRATION_KEYCLOAK_TO_AUTH0.md](./MIGRATION_KEYCLOAK_TO_AUTH0.md)** - What changed from Keycloak
- **[QUICK_START.md](./QUICK_START.md)** - Original quick start guide

---

## ⚠️ IMPORTANT: Git & Credentials

### ❌ NEVER Commit
- `spa/.env` - Has Auth0 credentials
- `appsettings.Development.json` - If it has real credentials

### ✅ Always Safe
- `spa/.env.example` - Template file
- Any `.cs`, `.tsx`, `.ts` code files

### Before Every Commit
```bash
git status
# Make sure spa/.env is NOT listed!
```

---

## 🧪 Test Accounts (Shared by Team)

Ask Team Lead for:
- **Admin account**: Full access
- **Port Operator**: Vessel management
- **Logistics**: Scheduling
- **HR Manager**: Staff management

---

## 🐛 Common Issues

### "Can't start backend - port 5000 in use"
```bash
# Windows - Kill process
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

### "Can't start frontend - port 3000 in use"
```bash
npm run dev -- --port 3001
```

### "Authentication failed"
- Check `.env` has correct Auth0 Domain and Client ID
- Verify credentials with Team Lead
- Clear browser cache and try again

### "CORS error"
- Tell Team Lead to add your port to Auth0 Allowed Origins
- Common ports: 3000, 3001, 5173

---

## 📞 Need Help?

1. Check documentation above
2. Ask in team chat
3. Contact Team Lead

---

## ✅ First Time Setup Checklist

- [ ] Pulled latest code from Git
- [ ] Got credentials from Team Lead  
- [ ] Created `spa/.env` file
- [ ] Configured Auth0 settings
- [ ] Ran `npm install` in spa folder
- [ ] Backend starts successfully (`dotnet run`)
- [ ] Frontend starts successfully (`npm run dev`)
- [ ] Can login with shared test account
- [ ] Can make authenticated API calls

**All checked?** You're ready to code! 🎉
