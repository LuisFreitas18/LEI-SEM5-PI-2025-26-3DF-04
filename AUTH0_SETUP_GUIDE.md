# 🔐 Auth0 Setup Guide

## 📋 Overview

This guide will help you configure Auth0 for the Port Management System, replacing the previous Keycloak implementation.

**👥 TEAM SETUP**: This project is designed for **collaborative development** with multiple team members. Only **ONE** person needs to create the Auth0 tenant, then share credentials with the team.

---

## 🎯 Team Roles

### 🔧 **Team Lead** (1 person)
- Creates Auth0 account and tenant
- Configures applications, APIs, and roles
- Shares credentials with team via secure channel
- Manages user accounts for testing

### 👨‍💻 **Team Members** (everyone else)
- Receives credentials from Team Lead
- Configures local environment files
- Tests authentication locally
- Does NOT create separate Auth0 tenants

---

## 🚀 Step 1: Create Auth0 Account (TEAM LEAD ONLY)

1. Go to [https://auth0.com/](https://auth0.com/)
2. Click **Sign Up** (it's free for development)
3. Complete the registration process
4. Note your **Auth0 Domain** (e.g., `dev-abc123.auth0.com`)

---

## 🔧 Step 2: Create an API

1. In Auth0 Dashboard, go to **Applications → APIs**
2. Click **+ Create API**
3. Fill in:
   - **Name**: `Port Management API`
   - **Identifier**: `https://port-management-api` (use this exact value)
   - **Signing Algorithm**: `RS256`
4. Click **Create**

### Configure API Settings:
- Go to **Settings** tab
- Enable **RBAC** (Role-Based Access Control)
- Enable **Add Permissions in the Access Token**
- **Save Changes**

---

## 📱 Step 3: Create a Single Page Application

1. Go to **Applications → Applications**
2. Click **+ Create Application**
3. Fill in:
   - **Name**: `Port Management SPA`
   - **Application Type**: **Single Page Web Applications**
4. Click **Create**

### Configure Application Settings:

#### Application URIs (IMPORTANT for team development):
Since multiple developers will run the app on different ports, add ALL possible URLs:

- **Allowed Callback URLs**: 
  ```
  http://localhost:3000,
  http://localhost:3001,
  http://localhost:5173,
  http://127.0.0.1:3000
  ```

- **Allowed Logout URLs**: 
  ```
  http://localhost:3000,
  http://localhost:3001,
  http://localhost:5173,
  http://127.0.0.1:3000
  ```

- **Allowed Web Origins**: 
  ```
  http://localhost:3000,
  http://localhost:3001,
  http://localhost:5173,
  http://127.0.0.1:3000
  ```

- **Allowed Origins (CORS)**: 
  ```
  http://localhost:3000,
  http://localhost:3001,
  http://localhost:5173,
  http://127.0.0.1:3000
  ```

💡 **Tip**: Add more ports if team members use different configurations!

#### Advanced Settings:
- Go to **Advanced Settings → Grant Types**
- Ensure these are enabled:
  - ✅ Authorization Code
  - ✅ Refresh Token
  - ✅ Implicit (optional)

- Go to **Advanced Settings → OAuth**
  - **JsonWebToken Signature Algorithm**: `RS256`

**Save Changes**

---

## 👥 Step 4: Create Roles ✅ DONE

You've already created these 4 roles (based on User Stories):

### ✅ Administrator
- **Name**: `Administrator`
- **Description**: `Full system access - can perform all operations`

### ✅ PortAuthorityOfficer
- **Name**: `PortAuthorityOfficer`
- **Description**: `Port Authority Officer - Manages vessel types, vessels, docks, storage areas, shipping agents, and reviews vessel visit notifications (US 2.2.1-2.2.7)`

### ✅ ShippingAgentRepresentative
- **Name**: `ShippingAgentRepresentative`
- **Description**: `Shipping Agent Representative - Creates and manages vessel visit notifications (US 2.2.8-2.2.10)`

### ✅ LogisticsOperator
- **Name**: `LogisticsOperator`
- **Description**: `Logistics Operator - Manages staff members, physical resources, and qualifications (US 2.2.11-2.2.13)`

---

## 🔗 Step 5: Create Custom Claim for Roles (DO THIS NOW - CRITICAL!) 🎯

This is the MOST IMPORTANT step! Without it, roles won't appear in your token.

### Option A: Actions (New Auth0 - RECOMMENDED)

1. Go to **Auth Pipeline → Actions → Library**
2. Click **+ Build Custom**
3. **Name**: `Add Roles to Access Token`
4. **Trigger**: `Login / Post Login`
5. **Runtime**: `Node 22 (Recommended)`
6. **Paste this code**:

```javascript
exports.onExecutePostLogin = async (event, api) => {
  const namespace = 'https://port-management';
  
  // Add roles to access token
  if (event.authorization && event.authorization.roles) {
    api.accessToken.setCustomClaim(`${namespace}/roles`, event.authorization.roles);
  }
};
```

6. Click **Deploy** (bottom right)
7. After deploying, Auth0 will ask if you want to add it to a flow
8. Click **Add to flow** (or go manually to **Actions** menu on the left sidebar)
9. Click on **Flows** (not Library)
10. Select **Login** flow
11. **Drag** your action from the right panel and drop it between **Start** and **Complete**
12. Click **Apply** (top right)

✅ **You should see**: Start → Add Roles to Access Token → Complete

### Option B: Rules (Old Auth0 - if Actions don't appear)

1. Go to **Auth Pipeline → Rules**
2. Click **+ Create**
3. Choose **Empty rule**
4. **Name**: `Add Roles to Access Token`
5. **Paste this code**:

```javascript
function addRolesToToken(user, context, callback) {
  const namespace = 'https://port-management';
  
  if (context.authorization && context.authorization.roles) {
    context.accessToken[namespace + '/roles'] = context.authorization.roles;
  }
  
  callback(null, user, context);
}
```

6. Click **Save Changes**

⚠️ **IMPORTANT**: The rule/action MUST be deployed/enabled for roles to work!

---

## 👤 Step 6: Create Test Users (DO THIS NOW)

Create ONE user per role for the ENTIRE team to share during development:

**Location**: Auth0 Dashboard → **User Management → Users** → Click **+ Create User**

### 1. 👑 Administrator (Full Access)
```
Email: admin@portmanagement.com
Password: PortAdmin2025!
Connection: Username-Password-Authentication
```
**After creating**: Click on the user → **Roles** tab → Click **Assign Roles** → Select **Administrator**

### 2. 🏛️ Port Authority Officer (US 2.2.1-2.2.7)
```
Email: officer@portmanagement.com
Password: PortOfficer2025!
Connection: Username-Password-Authentication
```
**Assign Role**: `PortAuthorityOfficer`

### 3. 🚢 Shipping Agent Representative (US 2.2.8-2.2.10)
```
Email: agent@portmanagement.com
Password: ShipAgent2025!
Connection: Username-Password-Authentication
```
**Assign Role**: `ShippingAgentRepresentative`

### 4. 📦 Logistics Operator (US 2.2.11-2.2.13)
```
Email: logistics@portmanagement.com
Password: LogOp2025!
Connection: Username-Password-Authentication
```
**Assign Role**: `LogisticsOperator`

⚠️ **IMPORTANT**: After creating each user, you MUST assign the role:
1. Click on the user
2. Go to **Roles** tab
3. Click **Assign Roles**
4. Select the appropriate role
5. Click **Assign**

📢 **Share these credentials** with your team via Discord/Teams (secure channel only!)

---

## 👥 Step 7: Invite Team Members to Auth0 Tenant (RECOMMENDED) 🎯

### Option A: Invite Colleagues to Auth0 Team (BEST APPROACH)

Instead of just sharing credentials, invite your team to the Auth0 tenant so everyone can access the dashboard!

1. Go to **Settings** (bottom left sidebar) → **General**
2. Scroll down to **Team Members** section
3. Click **Invite Member**
4. Enter each colleague's email address
5. Select role: **Administrator** (so they can manage everything)
6. Click **Send Invitation**
7. Repeat for all 4 colleagues

✅ **Benefits**:
- Everyone can see and modify configurations
- No need to share sensitive credentials
- Team members can create their own test users
- Better collaboration and debugging

### Option B: Share Configuration Only (if invites don't work)

**Where to find these values:**

1. **Auth0 Domain**: Top right corner (e.g., `dev-abc123.auth0.com`)
2. **Client ID**: Applications → Port Management SPA → Settings → Client ID
3. **Audience**: Always `https://port-management-api`

**Send to team:**

```
🔐 PORT MANAGEMENT - AUTH0 CREDENTIALS

Auth0 Domain: dev-xxxxx.auth0.com
Auth0 Client ID: YOUR_CLIENT_ID_HERE
Auth0 Audience: https://port-management-api

Test Users (Shared Development Accounts):

👑 Admin: admin@portmanagement.com / PortAdmin2025!
🏛️ Officer: officer@portmanagement.com / PortOfficer2025!
🚢 Agent: agent@portmanagement.com / ShipAgent2025!
📦 Logistics: logistics@portmanagement.com / LogOp2025!

⚠️ DO NOT commit credentials to Git!
```

---

## ⚙️ Step 8: Configure Backend (ALL TEAM MEMBERS)

### ⚠️ IMPORTANT: DO NOT COMMIT CREDENTIALS TO GIT!

The `appsettings.json` file is already in `.gitignore` with placeholder values.

**Option A: Use User Secrets (RECOMMENDED)**

```bash
# Navigate to project root
cd "d:\Projeto 3º ano ISEP\LEI-SEM5-PI-2025-26-3DF-04"

# Initialize user secrets
dotnet user-secrets init

# Set Auth0 configuration (use values from Team Lead)
dotnet user-secrets set "Authentication:Auth0:Domain" "dev-xxxxx.auth0.com"
dotnet user-secrets set "Authentication:Auth0:Audience" "https://port-management-api"
```

**Option B: Edit appsettings.Development.json (LOCAL ONLY)**

1. Open `appsettings.Development.json`
2. Update with team credentials (provided by Team Lead):

```json
{
  "Authentication": {
    "Auth0": {
      "Domain": "dev-xxxxx.auth0.com",
      "Audience": "https://port-management-api",
      "RequireHttpsMetadata": false
    }
  }
}
```

⚠️ **NEVER commit this file with real credentials!**

---

## 🎨 Step 9: Configure Frontend (ALL TEAM MEMBERS)

### Each team member must create their own `.env` file:

```bash
# Navigate to spa folder
cd spa

# Copy example file (Windows PowerShell)
Copy-Item .env.example .env

# OR (Windows CMD)
copy .env.example .env

# OR (Git Bash / Linux)
cp .env.example .env
```

### Edit `spa/.env` with team credentials:

```env
VITE_API_BASE_URL=http://localhost:5000
VITE_AUTH0_DOMAIN=dev-xxxxx.auth0.com
VITE_AUTH0_CLIENT_ID=YOUR_SHARED_CLIENT_ID
VITE_AUTH0_AUDIENCE=https://port-management-api
VITE_REDIRECT_URI=http://localhost:3000
```

**Replace**:
- `dev-xxxxx.auth0.com` → Domain from Team Lead
- `YOUR_SHARED_CLIENT_ID` → Client ID from Team Lead
- `http://localhost:3000` → Your local dev port (if different)

### ✅ Verify `.env` is in `.gitignore`

The `.env` file should NOT be committed to Git. Check:

```bash
# Verify .gitignore includes .env
cat .gitignore | grep .env
```

Expected output: `.env` should be listed

---

## 🧪 Step 10: Test the Integration (ALL TEAM MEMBERS)

Each team member should test independently:

### 1. Start Backend:
```powershell
# Navigate to project root
cd "d:\Projeto 3º ano ISEP\LEI-SEM5-PI-2025-26-3DF-04"

# Run the backend
dotnet run
```

Expected output: `Now listening on: http://localhost:5000`

### 2. Start Frontend (in a new terminal):
```powershell
# Navigate to spa folder
cd "d:\Projeto 3º ano ISEP\LEI-SEM5-PI-2025-26-3DF-04\spa"

# Install dependencies (first time only)
npm install

# Start dev server
npm run dev
```

Expected output: `Local: http://localhost:3000/`

### 3. Test Login Flow:
1. Open browser: `http://localhost:3000`
2. Click **Sign in with Auth0**
3. Use shared credentials:
   - Email: `admin@portmanagement.com`
   - Password: `PortAdmin2025!`
4. You should be redirected back to the app authenticated

### 4. Verify Token (Developer Tools):
Press `F12` → **Console** tab

Look for logs:
```
✅ Token validated for user: admin@portmanagement.com
👤 All claims:
   - https://port-management/roles: Administrator
```

### 5. Test Different Roles:
Logout and login with different users:
- **Port Authority Officer**: `officer@portmanagement.com` / `PortOfficer2025!`
- **Shipping Agent**: `agent@portmanagement.com` / `ShipAgent2025!`
- **Logistics Operator**: `logistics@portmanagement.com` / `LogOp2025!`

Verify role-specific access to different pages (each user should only see features for their US).

---

## 🔍 Debugging

### Check Token Content:
Go to [https://jwt.io/](https://jwt.io/) and paste your access token to decode it.

Expected claims:
- `iss`: Your Auth0 domain
- `aud`: `https://port-management-api`
- `https://port-management/roles`: Array of roles
- `sub`: User ID
- `exp`: Expiration timestamp

### Common Issues:

#### ❌ "Invalid audience"
- Ensure API Audience matches in Auth0 API settings and your config files

#### ❌ Roles not appearing
- Check the Rule/Action is deployed
- Verify roles are assigned to users
- Confirm RBAC is enabled in API settings

#### ❌ CORS errors
- Add `http://localhost:3000` to Allowed Origins in Auth0 Application settings

---

## 📚 Additional Resources

- [Auth0 Documentation](https://auth0.com/docs)
- [Auth0 React SDK](https://github.com/auth0/auth0-react)
- [Auth0 ASP.NET Core Integration](https://auth0.com/docs/quickstart/backend/aspnet-core-webapi)

---

## ✅ Checklist

### 👑 Team Lead Checklist:
- [x] Auth0 account created
- [x] API created with RBAC enabled
- [x] SPA application created and configured
- [x] Multiple callback URLs added (3000, 3001, 5173)
- [x] Roles created (Administrator, PortAuthorityOfficer, ShippingAgentRepresentative, LogisticsOperator)
- [ ] Custom claim rule/action deployed ⬅️ **DO THIS NEXT (Step 5)**
- [ ] Test users created with roles assigned (Step 6)
- [ ] Team members invited to Auth0 tenant (Step 7 - RECOMMENDED)
- [ ] Configuration values shared with team (Domain, Client ID, Audience)

### 👨‍💻 Team Member Checklist (After receiving credentials):
- [ ] Received credentials from Team Lead
- [ ] Cloned/pulled latest code from Git
- [ ] Created `spa/.env` from `.env.example`
- [ ] Configured `spa/.env` with team credentials
- [ ] Configured backend (User Secrets or appsettings.Development.json)
- [ ] Verified `.env` is in `.gitignore`
- [ ] Backend starts without errors
- [ ] Frontend starts without errors
- [ ] Login flow tested successfully
- [ ] Can access protected API endpoints
- [ ] Tested multiple user roles

---

## 🎓 Benefits of Auth0 over Keycloak

✅ **Easier Setup**: No Docker containers or local servers needed  
✅ **Free Tier**: 7,000 active users on free plan  
✅ **Better DX**: Simpler configuration and better documentation  
✅ **Cloud-Native**: No infrastructure management  
✅ **Social Login**: Easy integration with Google, GitHub, etc.  
✅ **Security**: Industry-standard security with automatic updates  

---

**Need help?** Check the Auth0 community forum or documentation.
