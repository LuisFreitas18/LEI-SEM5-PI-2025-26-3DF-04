# 🔐 Port Management - Authentication & Authorization Setup

## 📋 Overview
This project implements **OAuth 2.0 + OpenID Connect (OIDC)** authentication using **Keycloak** as the Identity Provider (IdP).

---

## 🚀 Quick Start

### 1. Install Dependencies

#### Frontend (React SPA)
```bash
cd spa
npm install
```

The following packages are required:
- `oidc-client-ts` - OIDC client library
- `react-oidc-context` - React integration for OIDC
- `axios` - HTTP client (already installed)

### 2. Start Keycloak (Docker)

```powershell
# Start Keycloak container (Docker Compose V2 - modern syntax)
docker compose -f docker-compose.keycloak.yml up -d

# Or use the setup script (recommended - handles everything)
.\setup-keycloak.ps1
```

**Note:** Modern Docker Desktop uses `docker compose` (without hyphen). If you have an older version, use `docker-compose` instead.

Wait ~30 seconds for Keycloak to start, then access:
- **Admin Console**: http://localhost:8080
- **Username**: `admin`
- **Password**: `admin`

### 3. Configure Keycloak (First Time Only)

#### Create Realm
1. Click **"Create Realm"** (top-left dropdown)
2. Name: `PortManagement`
3. Click **"Create"**

#### Create Client for SPA (Frontend React)

**Purpose:** This client represents your React application. It requests tokens from Keycloak on behalf of users.

**Step-by-step:**

1. Go to **Clients** → **Create Client**

2. **General Settings (Screen 1):**
   - **Client type**: `OpenID Connect`
   - **Client ID**: `port-management-spa`
   - Click **"Next"**

3. **Capability Config (Screen 2):**
   - **Client authentication**: `OFF` 
     - ⚠️ **Important**: SPA is a "public client" (cannot securely store secrets)
   - **Authorization**: `OFF`
   - **Authentication flow**:
     - ✅ **Standard flow**: `ON` (Authorization Code Flow)
     - ❌ **Direct access grants**: `OFF` (optional - for testing with username/password)
     - ❌ **Implicit flow**: `OFF` (deprecated - insecure)
     - ❌ **Service accounts roles**: `OFF`
   - Click **"Next"**

4. **Login Settings (Screen 3):**
   - **Valid redirect URIs**: `http://localhost:5173/*`
     - Where Keycloak redirects after successful login
     - The `*` allows any path (e.g., `/dashboard`, `/callback`)
   - **Valid post logout redirect URIs**: `http://localhost:5173/*`
     - Where to redirect after logout
   - **Web origins**: `http://localhost:5173`
     - ⚠️ **CORS**: Allows your React app to make requests to Keycloak
     - **No `*` at the end** - just the base URL
   - Click **"Save"**

5. **Enable PKCE (Recommended - Extra Security):**
   - After saving, click on the `port-management-spa` client
   - Go to the **"Advanced"** tab
   - Find **"Proof Key for Code Exchange Code Challenge Method"**
   - Select: **`S256`** (SHA-256)
   - Click **"Save"**
   
   **Why PKCE?** Protects against authorization code interception attacks. Modern best practice for SPAs.

---

#### Create Client for API (Backend .NET)

**Purpose:** This client represents your .NET API. It **does NOT request tokens** - it only **validates** tokens sent by the frontend.

**Key Concept:** The API is a **Resource Server**, not an OAuth client that authenticates users.

**Step-by-step:**

1. Go to **Clients** → **Create Client**

2. **General Settings (Screen 1):**
   - **Client type**: `OpenID Connect`
   - **Client ID**: `port-management-api`
   - Click **"Next"**

3. **Capability Config (Screen 2):**
   - **Client authentication**: `OFF`
     - ⚠️ **Why OFF?** The API doesn't authenticate - it only validates tokens
   - **Authorization**: `OFF`
   - **Authentication flow**: ❌ **ALL OFF**
     - The API never redirects users or requests tokens
     - It only receives tokens in the `Authorization: Bearer <token>` header
   - Click **"Next"**

4. **Login Settings (Screen 3):**
   - **Valid redirect URIs**: _(leave empty or just add `+` to skip)_
   - **Web origins**: _(leave empty)_
   - Click **"Save"**

**How it works:**
```
Frontend (port-management-spa)  →  Requests tokens from Keycloak
                                →  Sends token to API

API (port-management-api)       →  Receives token in Authorization header
                                →  Validates token signature with Keycloak's public key
                                →  Extracts user roles from token
                                →  Allows/denies request based on roles
```

**Why create this client?**
- The `aud` (audience) claim in the JWT will be set to `port-management-api`
- Your .NET API validates that the token was meant for it (not for another API)
- Provides clear separation in Keycloak's audit logs

---

#### Visual Summary: Two Clients Side-by-Side

```
┌─────────────────────────────────────────────────────────────────────┐
│  KEYCLOAK - Clients Configuration                                   │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  ┌────────────────────────────┐  ┌────────────────────────────┐   │
│  │  port-management-spa       │  │  port-management-api       │   │
│  │  (Frontend / Public Client)│  │  (Backend / Resource Server│   │
│  ├────────────────────────────┤  ├────────────────────────────┤   │
│  │                            │  │                            │   │
│  │ ✅ Client authentication: │  │ ✅ Client authentication:  │   │
│  │    OFF (no secret)         │  │    OFF (not needed)        │   │
│  │                            │  │                            │   │
│  │ ✅ Standard flow: ON       │  │ ❌ Standard flow: OFF      │   │
│  │ ✅ PKCE: S256 (SHA-256)    │  │ ❌ All flows: OFF          │   │
│  │                            │  │                            │   │
│  │ 🌐 Redirect URIs:          │  │ 🌐 Redirect URIs:          │   │
│  │    localhost:5173/*        │  │    (none)                  │   │
│  │                            │  │                            │   │
│  │ 🔓 Web origins:            │  │ 🔓 Web origins:            │   │
│  │    localhost:5173          │  │    (none)                  │   │
│  │                            │  │                            │   │
│  │ 🎫 Requests tokens         │  │ ✅ Validates tokens        │   │
│  │ 👤 Authenticates users     │  │ 🚫 Never authenticates     │   │
│  │ 🔀 Redirects to Keycloak   │  │ 📡 Receives tokens via API │   │
│  │                            │  │                            │   │
│  └────────────────────────────┘  └────────────────────────────┘   │
│                                                                      │
│  Flow:                                                               │
│  1. SPA redirects user to Keycloak ──────────────┐                 │
│  2. User logs in ────────────────────────────────┤                 │
│  3. Keycloak issues tokens to SPA ───────────────┘                 │
│  4. SPA sends token to API ──────────────────────┐                 │
│  5. API validates token ─────────────────────────┘                 │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

---

#### Create Realm Roles
Go to **Realm Roles** → **Create Role** and create:
- `Administrator` - Full system access
- `PortAuthorityOfficer` - Manage vessels, docks, storage areas, shipping agents, review vessel visits
- `ShippingAgentRepresentative` - Submit and manage vessel visit notifications
- `LogisticsOperator` - Manage staff, resources, qualifications

#### Create Test Users
Go to **Users** → **Add User**:

| Username | Email | Password | Role | Responsibilities |
|----------|-------|----------|------|------------------|
| admin | admin@portmanagement.com | admin123 | Administrator | System administration |
| officer | officer@portmanagement.com | officer123 | PortAuthorityOfficer | US 2.2.1-2.2.7: Vessels, Docks, Storage Areas, Shipping Agents, Review Visits |
| agent | agent@portmanagement.com | agent123 | ShippingAgentRepresentative | US 2.2.8-2.2.10: Submit & Manage Vessel Visit Notifications |
| logistics | logistics@portmanagement.com | logistics123 | LogisticsOperator | US 2.2.11-2.2.13: Staff, Resources, Qualifications |

**User Story to Role Mapping:**

- **US 2.2.1** (Vessel Types) → `PortAuthorityOfficer`
- **US 2.2.2** (Vessel Records) → `PortAuthorityOfficer`
- **US 2.2.3** (Docks) → `PortAuthorityOfficer`
- **US 2.2.4** (Storage Areas) → `PortAuthorityOfficer`
- **US 2.2.5** (Shipping Agent Organizations) → `PortAuthorityOfficer`
- **US 2.2.6** (Shipping Agent Representatives) → `PortAuthorityOfficer`
- **US 2.2.7** (Review Vessel Visits) → `PortAuthorityOfficer`
- **US 2.2.8** (Submit Vessel Visit Notification) → `ShippingAgentRepresentative`
- **US 2.2.9** (Update Vessel Visit Notification) → `ShippingAgentRepresentative`
- **US 2.2.10** (View Vessel Visit Status) → `ShippingAgentRepresentative`
- **US 2.2.11** (Manage Staff Members) → `LogisticsOperator`
- **US 2.2.12** (Manage Resources) → `LogisticsOperator`
- **US 2.2.13** (Manage Qualifications) → `LogisticsOperator`

**For each user:**
1. Create user with username and email
2. **Email Verified**: `ON`
3. Click **"Create"**
4. Go to **"Credentials"** tab → Set Password → Enter password → **Temporary**: `OFF` → **Save**
5. Go to **"Role mapping"** tab → **Assign role** → Select appropriate role

---

## 👥 Roles & Responsibilities

### Role Definitions

#### 1. **Administrator**
- **Purpose**: System administration and full access
- **Access**: All endpoints across the system
- **User Stories**: N/A (administrative role)
- **Test User**: `admin` / `admin123`

#### 2. **PortAuthorityOfficer**
- **Purpose**: Port infrastructure and shipping agent management
- **Access**:
  - Vessel Types Management (US 2.2.1)
  - Vessel Records Management (US 2.2.2)
  - Docks Management (US 2.2.3)
  - Storage Areas Management (US 2.2.4)
  - Shipping Agent Organizations (US 2.2.5)
  - Shipping Agent Representatives (US 2.2.6)
  - Vessel Visit Review & Approval (US 2.2.7)
- **Test User**: `officer` / `officer123`

#### 3. **ShippingAgentRepresentative**
- **Purpose**: Submit and manage vessel visit notifications
- **Access**:
  - Create Vessel Visit Notification (US 2.2.8)
  - Update Vessel Visit Notification (US 2.2.9)
  - View Vessel Visit Status (US 2.2.10)
- **Test User**: `agent` / `agent123`

#### 4. **LogisticsOperator**
- **Purpose**: Operational resource and staff management
- **Access**:
  - Staff Members Management (US 2.2.11)
  - Resources Management (US 2.2.12)
  - Qualifications Management (US 2.2.13)
- **Test User**: `logistics` / `logistics123`

### API Endpoints by Role

| Endpoint | HTTP Method | Required Role | User Story |
|----------|-------------|---------------|------------|
| `/api/vesseltypes` | GET, POST, PUT | PortAuthorityOfficer | US 2.2.1 |
| `/api/vessels` | GET, POST, PUT | PortAuthorityOfficer | US 2.2.2 |
| `/api/docks` | GET, POST, PUT | PortAuthorityOfficer | US 2.2.3 |
| `/api/storageareas` | GET, POST, PUT | PortAuthorityOfficer | US 2.2.4 |
| `/api/shippingagentorganizations` | GET, POST, PUT | PortAuthorityOfficer | US 2.2.5 |
| `/api/shippingagentrepresentatives` | GET, POST, PUT, PATCH | PortAuthorityOfficer | US 2.2.6 |
| `/api/vesselvisits/{id}/approve` | PUT | PortAuthorityOfficer | US 2.2.7 |
| `/api/vesselvisits/{id}/reject` | PUT | PortAuthorityOfficer | US 2.2.7 |
| `/api/vesselvisits` | POST | ShippingAgentRepresentative | US 2.2.8 |
| `/api/vesselvisits/{id}` | PUT, PATCH | ShippingAgentRepresentative | US 2.2.9 |
| `/api/vesselvisits` | GET | ShippingAgentRepresentative | US 2.2.10 |
| `/api/staffmembers` | GET, POST, PUT, PATCH | LogisticsOperator | US 2.2.11 |
| `/api/resources` | GET, POST, PUT, PATCH | LogisticsOperator | US 2.2.12 |
| `/api/qualifications` | GET, POST, PUT | LogisticsOperator | US 2.2.13 |

---

## 🏗️ Architecture

### Authorization Code Flow with PKCE

**PKCE** (Proof Key for Code Exchange, pronounced "pixie") is a security extension that protects against authorization code interception attacks. It's **essential for SPAs** (Single Page Applications) and mobile apps.

#### How PKCE Works

1. **SPA generates a random secret** called `code_verifier` (e.g., 128 random bytes)
2. **SPA creates a hash** of it: `code_challenge = SHA256(code_verifier)`
3. **SPA sends** `code_challenge` to Keycloak during authorization request
4. **Keycloak stores** the `code_challenge` and returns an authorization code
5. **SPA exchanges code for tokens** and sends the original `code_verifier`
6. **Keycloak verifies**: `SHA256(code_verifier) == code_challenge` stored earlier
7. If match ✅ → tokens issued; if not ❌ → rejected

**Why it's secure:**
- Even if an attacker intercepts the authorization code, they **cannot use it** without the original `code_verifier` (which never leaves the SPA)
- No secrets stored in the SPA code (unlike traditional client secrets)

#### Complete Flow Diagram

```
┌─────────┐                                ┌─────────────┐
│         │  1. User clicks "Login"        │             │
│  React  │──────────────────────────────>│  Keycloak   │
│   SPA   │                                │   (IdP)     │
│         │  2. Generate code_verifier     │             │
│         │     code_challenge=SHA256(verifier)          │
│         │                                │             │
│         │  3. Redirect to Keycloak       │             │
│         │     + code_challenge           │             │
│         │     + code_challenge_method=S256│            │
└────┬────┘                                └──────┬──────┘
     │                                             │
     │  4. User authenticates                     │
     │     (username/password)                    │
     │                                             │
     │  5. Keycloak stores code_challenge         │
     │     and returns authorization code         │
     │<────────────────────────────────────────────┘
     │
     │  6. SPA exchanges code for tokens
     │     + sends original code_verifier
     ├────────────────────────────────────────────>
     │                                      Keycloak verifies:
     │                                      SHA256(verifier) == challenge?
     │                                             │
     │  7. Tokens returned (if verified)          │
     │     - id_token (user identity)             │
     │     - access_token (API access)            │
     │     - refresh_token (renew tokens)         │
     │<────────────────────────────────────────────┘
     │
     │                                      ┌─────────────┐
     │  8. API calls with Bearer token     │             │
     ├────────────────────────────────────>│  .NET API   │
     │     Authorization: Bearer <token>   │             │
     │                                      └─────────────┘
     │  9. API validates JWT
     │     - Signature check (RSA public key)
     │     - Expiration check (exp claim)
     │     - Issuer check (iss claim)
     │     - Audience check (aud claim)
     │     - Role/claims extraction
```

### Tokens

#### ID Token (JWT)
- **Purpose**: Identifies the authenticated user
- **Contains**: User profile (username, email, roles)
- **Used by**: Frontend to display user info

#### Access Token (JWT)
- **Purpose**: Authorizes API access
- **Contains**: Scopes, permissions, roles
- **Used by**: Frontend sends to API in `Authorization` header
- **Validated by**: .NET API middleware

---

## 🔧 Configuration

### Backend (.NET 8)

#### appsettings.json
```json
{
  "Authentication": {
    "Keycloak": {
      "Authority": "http://localhost:8080/realms/PortManagement",
      "Audience": "port-management-api",
      "RequireHttpsMetadata": false,
      "ValidIssuer": "http://localhost:8080/realms/PortManagement",
      "MetadataAddress": "http://localhost:8080/realms/PortManagement/.well-known/openid-configuration"
    }
  }
}
```

#### Startup.cs - JWT Authentication
```csharp
services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.Authority = Configuration["Authentication:Keycloak:Authority"];
        options.Audience = Configuration["Authentication:Keycloak:Audience"];
        // ...
    });

// Authorization Policies (add to Startup.cs)
services.AddAuthorization(options =>
{
    options.AddPolicy("RequireAdministrator", policy =>
        policy.RequireRole("Administrator"));
    
    options.AddPolicy("RequirePortAuthorityOfficer", policy =>
        policy.RequireRole("PortAuthorityOfficer", "Administrator"));
    
    options.AddPolicy("RequireShippingAgent", policy =>
        policy.RequireRole("ShippingAgentRepresentative", "Administrator"));
    
    options.AddPolicy("RequireLogisticsOperator", policy =>
        policy.RequireRole("LogisticsOperator", "Administrator"));
});
```

#### Protected Controllers
```csharp
// US 2.2.12 - Resources Management (Logistics Operator)
[Authorize(Policy = "RequireLogisticsOperator")]
public class ResourcesController : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult> GetAll() { ... }
}

// US 2.2.1 - Vessel Types (Port Authority Officer)
[Authorize(Policy = "RequirePortAuthorityOfficer")]
public class VesselTypesController : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult> GetAll() { ... }
}

// US 2.2.8-2.2.10 - Vessel Visit Notifications (Shipping Agent)
[Authorize(Policy = "RequireShippingAgent")]
public class VesselVisitsController : ControllerBase
{
    [HttpPost]
    public async Task<ActionResult> SubmitNotification() { ... }
}
```

### Frontend (React)

#### Main App Wrapper
```tsx
import { AuthProvider } from './contexts/AuthContext';

function App() {
  return (
    <AuthProvider>
      {/* Your app components */}
    </AuthProvider>
  );
}
```

#### Using Authentication
```tsx
import { useAuth } from './contexts/AuthContext';

function MyComponent() {
  const { user, isAuthenticated, login, logout, hasRole } = useAuth();

  if (!isAuthenticated) {
    return <button onClick={login}>Login</button>;
  }

  return (
    <div>
      <p>Welcome, {user?.profile?.preferred_username}</p>
      {hasRole('Administrator') && <AdminPanel />}
      <button onClick={logout}>Logout</button>
    </div>
  );
}
```

#### Making API Calls with Token
```tsx
import { useResourcesApi } from './hooks/useApiClient';

function ResourcesList() {
  const resourcesApi = useResourcesApi();
  
  const fetchResources = async () => {
    try {
      const data = await resourcesApi.getAll();
      console.log(data);
    } catch (error) {
      console.error('API call failed:', error);
    }
  };
}
```

---

## 🧪 Testing

### 1. Test Authentication Flow

1. **Start Backend**:
   ```bash
   dotnet run
   ```

2. **Start Frontend**:
   ```bash
   cd spa
   npm run dev
   ```

3. **Access App**: http://localhost:5173

4. **Click Login** → Redirects to Keycloak

5. **Enter credentials** (e.g., admin/admin123)

6. **Redirected back** to app with tokens

### 2. Test API Authorization

Using **Postman** or **curl**:

#### Get Token Manually (for testing)

**Port Authority Officer Token:**
```bash
POST http://localhost:8080/realms/PortManagement/protocol/openid-connect/token

Body (x-www-form-urlencoded):
client_id: port-management-spa
username: officer
password: officer123
grant_type: password
scope: openid profile email
```

**Shipping Agent Representative Token:**
```bash
POST http://localhost:8080/realms/PortManagement/protocol/openid-connect/token

Body (x-www-form-urlencoded):
client_id: port-management-spa
username: agent
password: agent123
grant_type: password
scope: openid profile email
```

**Logistics Operator Token:**
```bash
POST http://localhost:8080/realms/PortManagement/protocol/openid-connect/token

Body (x-www-form-urlencoded):
client_id: port-management-spa
username: logistics
password: logistics123
grant_type: password
scope: openid profile email
```

#### Test Role-Based Access Control

**Test 1: Port Authority Officer can manage vessels**
```bash
GET http://localhost:5000/api/vessels
Authorization: Bearer <officer_token>

Expected: ✅ 200 OK
```

**Test 2: Shipping Agent cannot manage vessels**
```bash
GET http://localhost:5000/api/vessels
Authorization: Bearer <agent_token>

Expected: ❌ 403 Forbidden
```

**Test 3: Logistics Operator can manage resources**
```bash
GET http://localhost:5000/api/resources
Authorization: Bearer <logistics_token>

Expected: ✅ 200 OK
```

**Test 4: Shipping Agent can submit vessel visit notifications**
```bash
POST http://localhost:5000/api/vesselvisits
Authorization: Bearer <agent_token>
Content-Type: application/json

{
  "vesselId": "...",
  "expectedArrival": "2025-11-10T08:00:00Z",
  "expectedDeparture": "2025-11-11T18:00:00Z"
}

Expected: ✅ 201 Created
```

**Test 5: Port Authority Officer can approve vessel visits**
```bash
PUT http://localhost:5000/api/vesselvisits/{id}/approve
Authorization: Bearer <officer_token>
Content-Type: application/json

{
  "dockId": "DOCK-001",
  "officerId": "officer-uuid"
}

Expected: ✅ 200 OK
```

**Expected responses:**
- ✅ `200 OK` / `201 Created` - Valid token with correct role
- ❌ `401 Unauthorized` - No token or invalid token
- ❌ `403 Forbidden` - Valid token but insufficient permissions

---

## 📊 Authorization Policies

| Policy | Required Role(s) | Endpoints | User Stories |
|--------|------------------|-----------|--------------|
| `RequireAdministrator` | Administrator | All operations | Full system access |
| `RequirePortAuthorityOfficer` | PortAuthorityOfficer, Administrator | Vessels, Vessel Types, Docks, Storage Areas, Shipping Agents, Vessel Visit Reviews | US 2.2.1-2.2.7 |
| `RequireShippingAgent` | ShippingAgentRepresentative, Administrator | Vessel Visit Notifications (submit, update, view status) | US 2.2.8-2.2.10 |
| `RequireLogisticsOperator` | LogisticsOperator, Administrator | Staff Members, Resources, Qualifications | US 2.2.11-2.2.13 |

---

## 🔑 JWT Token Structure

### Decoded Access Token Examples

#### Example 1: Port Authority Officer Token
```json
{
  "exp": 1699999999,
  "iat": 1699999999,
  "iss": "http://localhost:8080/realms/PortManagement",
  "aud": "port-management-api",
  "sub": "officer-uuid",
  "preferred_username": "officer",
  "email": "officer@portmanagement.com",
  "realm_access": {
    "roles": ["PortAuthorityOfficer"]
  }
}
```

#### Example 2: Shipping Agent Representative Token
```json
{
  "exp": 1699999999,
  "iat": 1699999999,
  "iss": "http://localhost:8080/realms/PortManagement",
  "aud": "port-management-api",
  "sub": "agent-uuid",
  "preferred_username": "agent",
  "email": "agent@portmanagement.com",
  "realm_access": {
    "roles": ["ShippingAgentRepresentative"]
  }
}
```

#### Example 3: Logistics Operator Token
```json
{
  "exp": 1699999999,
  "iat": 1699999999,
  "iss": "http://localhost:8080/realms/PortManagement",
  "aud": "port-management-api",
  "sub": "logistics-uuid",
  "preferred_username": "logistics",
  "email": "logistics@portmanagement.com",
  "realm_access": {
    "roles": ["LogisticsOperator"]
  }
}
```

---

## ❓ Frequently Asked Questions

### **Q: Why do we need TWO clients (`port-management-spa` and `port-management-api`)?**

**A:** They serve different purposes:

| Aspect | `port-management-spa` (Frontend) | `port-management-api` (Backend) |
|--------|----------------------------------|--------------------------------|
| **Role** | Requests tokens from Keycloak | Validates tokens received from frontend |
| **OAuth 2.0 Role** | Client (Public) | Resource Server |
| **Authentication** | Yes - redirects users to Keycloak | No - never authenticates users |
| **Client Secret** | None (public client, uses PKCE) | None (doesn't need to authenticate) |
| **Redirect URIs** | Yes - where Keycloak sends users back | No - doesn't redirect users |
| **Web Origins (CORS)** | Yes - allows CORS to Keycloak | No - doesn't call Keycloak |
| **Token Flow** | Obtains `access_token` + `id_token` | Receives and validates `access_token` |

**Analogy:**
- **SPA client** = Your passport office (issues documents)
- **API client** = Border control (checks documents are valid)

---

### **Q: Why is "Client authentication OFF" for both clients?**

**A:** Different reasons:

- **SPA (`port-management-spa`)**: Because JavaScript code runs in the browser and **cannot securely store secrets**. Anyone can view the source code. That's why we use **PKCE** instead.
  
- **API (`port-management-api`)**: Because the API **doesn't authenticate** with Keycloak. It only **receives** tokens from the frontend and **validates** them using Keycloak's public keys.

---

### **Q: What is PKCE and why do we need it?**

**A:** PKCE (Proof Key for Code Exchange) protects against authorization code interception:

**Without PKCE:**
```
1. Attacker intercepts authorization code
2. Attacker exchanges code for tokens ❌
3. Attacker accesses user's data
```

**With PKCE:**
```
1. SPA generates secret code_verifier (never leaves the browser)
2. SPA sends SHA256(code_verifier) to Keycloak
3. Attacker intercepts authorization code
4. Attacker tries to exchange code → fails ✅
   (doesn't have original code_verifier)
```

---

### **Q: Can I use the same client for both SPA and API?**

**A:** Technically yes, but **not recommended**:

❌ **Bad (one client):**
- Harder to audit (all requests mixed)
- Less granular permissions
- Violates separation of concerns

✅ **Good (two clients):**
- Clear audit trail (`aud` claim shows intent)
- API can validate token was meant for it
- Better security boundaries
- Follows OAuth 2.0 best practices

---

### **Q: What happens if I configure the redirect URI wrong?**

**A:** Keycloak will reject the login:

```
Error: Invalid parameter: redirect_uri
```

**Common mistakes:**
- ❌ `http://localhost:5173` (missing `/*`)
- ❌ `http://localhost:5173/callback` (too specific, app might redirect to `/dashboard`)
- ✅ `http://localhost:5173/*` (allows any path)

---

### **Q: How does the API validate tokens without calling Keycloak every time?**

**A:** The API uses **asymmetric cryptography**:

1. **Keycloak signs tokens** with its **private key** (only Keycloak has this)
2. **Keycloak publishes public keys** at: `http://localhost:8080/realms/PortManagement/protocol/openid-connect/certs`
3. **API downloads public keys** (once, then caches)
4. **API verifies token signature** using public key (offline, no network call)

**Result:** Token validation is **fast** (milliseconds) and **scalable** (no network dependency).

---

### **Q: What's the difference between `id_token` and `access_token`?**

**A:**

| Token | Purpose | Contains | Used by | Example Claims |
|-------|---------|----------|---------|---------------|
| **id_token** | Identify the user | User profile | Frontend (display name, avatar) | `preferred_username`, `email`, `name` |
| **access_token** | Access APIs | Permissions, roles, scopes | Backend (authorization) | `realm_access.roles`, `scope`, `aud` |

**Analogy:**
- **id_token** = Your driver's license (proves who you are)
- **access_token** = Your ticket to enter the stadium (proves you can access)

---

### **Q: Why do tokens expire? Can I make them last longer?**

**A:** Security vs. Convenience trade-off:

**Default: 5 minutes** (access_token)

| Lifetime | Security | Convenience |
|----------|----------|-------------|
| Short (1-5 min) | ✅ High - stolen tokens expire quickly | ❌ Low - user re-authenticates often |
| Long (24h+) | ❌ Low - stolen tokens valid for hours | ✅ High - user stays logged in |

**Best practice:**
- **Short-lived access_token** (5-15 minutes)
- **Long-lived refresh_token** (days/weeks) to silently renew access_token
- Library `react-oidc-context` handles automatic renewal

**To change in Keycloak:**
1. Go to **Realm Settings** → **Tokens** tab
2. Adjust **Access Token Lifespan**

---

## 🐛 Troubleshooting

### Frontend: "Cannot reach Keycloak"
- Check Keycloak is running: `docker ps`
- Verify URL: http://localhost:8080
- Check browser console for CORS errors

### Backend: "Unauthorized 401"
- Verify token is being sent in `Authorization: Bearer <token>` header
- Check token expiration (default: 5 minutes)
- Verify Keycloak Authority URL in `appsettings.json`

### Backend: "Forbidden 403"
- User authenticated but lacks required role
- Check user's role mapping in Keycloak
- Verify policy requirements match assigned roles

### Token Validation Fails
- Check JWT signature (asymmetric keys from Keycloak)
- Verify `issuer` and `audience` match configuration
- Ensure clocks are synchronized (time skew tolerance)

---

## 📚 Additional Resources

### Internal Documentation
- **[PKCE Detailed Explanation](./Docs/authentication/PKCE_Explained.md)** - Deep dive into PKCE security mechanism
- **[Authentication Architecture Diagram](./Docs/authentication/Authentication_Architecture.puml)** - Visual architecture

### External Resources
- **OAuth 2.0 RFC**: https://oauth.net/2/
- **OpenID Connect**: https://openid.net/connect/
- **PKCE RFC 7636**: https://tools.ietf.org/html/rfc7636
- **Keycloak Docs**: https://www.keycloak.org/documentation
- **Microsoft JWT Bearer Docs**: https://learn.microsoft.com/en-us/aspnet/core/security/authentication/

---

## ✅ Checklist

### Keycloak Configuration
- [ ] Keycloak running and accessible (`docker ps` shows container)
- [ ] Realm `PortManagement` created
- [ ] Client `port-management-spa` configured:
  - [ ] Client authentication: OFF
  - [ ] Standard flow: ON
  - [ ] Valid redirect URIs: `http://localhost:5173/*`
  - [ ] Web origins: `http://localhost:5173`
  - [ ] PKCE enabled: Code Challenge Method = `S256`
- [ ] Client `port-management-api` configured:
  - [ ] Client authentication: OFF
  - [ ] All authentication flows: OFF
- [ ] Realm Roles created:
  - [ ] Administrator
  - [ ] PortAuthorityOfficer
  - [ ] ShippingAgentRepresentative
  - [ ] LogisticsOperator
- [ ] Test users created with roles assigned:
  - [ ] admin / admin123 → Administrator
  - [ ] officer / officer123 → PortAuthorityOfficer (US 2.2.1-2.2.7)
  - [ ] agent / agent123 → ShippingAgentRepresentative (US 2.2.8-2.2.10)
  - [ ] logistics / logistics123 → LogisticsOperator (US 2.2.11-2.2.13)

### Backend Configuration
- [ ] NuGet package installed: `Microsoft.AspNetCore.Authentication.JwtBearer` (v8.0.11)
- [ ] `appsettings.json` configured with Keycloak URLs
- [ ] `Startup.cs` has JWT authentication middleware
- [ ] Authorization policies defined (RequireAdministrator, RequirePortOperator, etc.)
- [ ] Controllers protected with `[Authorize]` attributes
- [ ] CORS configured for frontend origin

### Frontend Configuration
- [ ] Dependencies installed: `npm install` (oidc-client-ts, react-oidc-context)
- [ ] `AuthContext.tsx` configured with Keycloak URLs
- [ ] PKCE enabled in AuthContext (automatic with oidc-client-ts)
- [ ] Login/logout components created
- [ ] API client with Bearer token interceptor

### Testing
- [ ] Backend starts successfully: `dotnet run`
- [ ] Frontend starts successfully: `npm run dev`
- [ ] Can access Keycloak admin console: http://localhost:8080
- [ ] Login flow works end-to-end (redirect → authenticate → redirect back)
- [ ] Tokens are issued (check browser dev tools → Application → Local Storage)
- [ ] API calls with Bearer token succeed (200 OK)
- [ ] API calls without token fail (401 Unauthorized)
- [ ] API calls with wrong role fail (403 Forbidden)

---

**Last Updated**: November 5, 2025  
**Version**: 1.0
