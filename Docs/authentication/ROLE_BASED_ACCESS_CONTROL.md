# 🔐 Role-Based Access Control (RBAC) - Guia Completo

## 📋 Como Funciona a Autorização

### **Conceito:**
Uma **role** é apenas uma "etiqueta" no Keycloak. Para funcionar, precisas **configurar no código** o que cada role pode fazer.

---

## 🎯 Fluxo Completo de Autorização

```
┌─────────────────────────────────────────────────────────────────────────┐
│  1. USER FAZ LOGIN                                                       │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  User: officer                                                           │
│  Password: officer123                                                    │
│                                                                          │
│  ↓ Login no Keycloak                                                    │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│  2. KEYCLOAK EMITE TOKEN JWT                                            │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  {                                                                       │
│    "sub": "officer-uuid-123",                                           │
│    "preferred_username": "officer",                                     │
│    "email": "officer@portmanagement.com",                               │
│    "realm_access": {                                                    │
│      "roles": ["PortAuthorityOfficer"]  ← 🔑 ROLES AQUI!              │
│    }                                                                    │
│  }                                                                      │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│  3. FRONTEND - MOSTRAR/ESCONDER MENUS                                   │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  Header.tsx:                                                             │
│                                                                          │
│  {hasRole('PortAuthorityOfficer') && (                                  │
│    <>                                                                    │
│      <li><Link to="/vessels">Vessels</Link></li>                        │
│      <li><Link to="/docks">Docks</Link></li>                            │
│    </>                                                                   │
│  )}                                                                      │
│                                                                          │
│  ✅ Officer VÊ os links de Vessels e Docks                              │
│  ❌ Logistics Operator NÃO VÊ (hasRole retorna false)                   │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│  4. FRONTEND - PROTEGER ROTAS                                           │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  AppRoutes.tsx:                                                          │
│                                                                          │
│  <Route                                                                  │
│    path="vessels"                                                        │
│    element={                                                             │
│      <RoleProtectedRoute                                                │
│        requiredRoles={['PortAuthorityOfficer', 'Administrator']}       │
│      >                                                                   │
│        <VesselsPage />                                                   │
│      </RoleProtectedRoute>                                              │
│    }                                                                     │
│  />                                                                      │
│                                                                          │
│  ✅ Officer pode aceder a /vessels                                      │
│  ❌ Logistics Operator é redirecionado com mensagem "Access Denied"     │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│  5. BACKEND - API ENDPOINTS PROTEGIDOS                                  │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  VesselsController.cs:                                                   │
│                                                                          │
│  [Authorize(Roles = "PortAuthorityOfficer,Administrator")]              │
│  public class VesselsController : ControllerBase                        │
│  {                                                                       │
│      [HttpGet]                                                           │
│      public async Task<ActionResult> GetAll() { ... }                   │
│  }                                                                       │
│                                                                          │
│  Request do Frontend:                                                    │
│  GET /api/vessels                                                        │
│  Authorization: Bearer eyJhbGciOiJSUzI1NiIsInR5cC...                    │
│                                                                          │
│  Backend:                                                                │
│  1. ✅ Valida o token JWT (assinatura, expiração, issuer)               │
│  2. ✅ Extrai roles: ["PortAuthorityOfficer"]                           │
│  3. ✅ Verifica: "PortAuthorityOfficer" está na lista permitida?        │
│  4. ✅ Permite acesso → 200 OK                                          │
│                                                                          │
│  Se fosse Logistics Operator:                                            │
│  1. ✅ Token válido                                                      │
│  2. ✅ Extrai roles: ["LogisticsOperator"]                              │
│  3. ❌ Verifica: "LogisticsOperator" NÃO está permitido                 │
│  4. ❌ Nega acesso → 403 Forbidden                                      │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 📊 Mapeamento de Roles para Funcionalidades

### **1. PortAuthorityOfficer**
| Funcionalidade | User Story | Frontend | Backend |
|----------------|-----------|----------|---------|
| Vessel Types | US 2.2.1 | `/vessel-types` | `[Authorize(Roles = "PortAuthorityOfficer,Administrator")]` |
| Vessels | US 2.2.2 | `/vessels` | `VesselsController` |
| Docks | US 2.2.3 | `/docks` | `DocksController` |
| Storage Areas | US 2.2.4 | `/storage-areas` | `StorageAreasController` |
| Shipping Agents | US 2.2.5-2.2.6 | `/shipping-agents` | `ShippingAgentsController` |
| Review Vessel Visits | US 2.2.7 | `/vessel-visits/review` | `PUT /api/vesselvisits/{id}/approve` |

### **2. ShippingAgentRepresentative**
| Funcionalidade | User Story | Frontend | Backend |
|----------------|-----------|----------|---------|
| Submit Vessel Visit | US 2.2.8 | `/vessel-visits/create` | `POST /api/vesselvisits` |
| Update Vessel Visit | US 2.2.9 | `/vessel-visits/{id}/edit` | `PUT /api/vesselvisits/{id}` |
| View Visit Status | US 2.2.10 | `/vessel-visits` | `GET /api/vesselvisits` |

### **3. LogisticsOperator**
| Funcionalidade | User Story | Frontend | Backend |
|----------------|-----------|----------|---------|
| Staff Members | US 2.2.11 | `/staff` | `StaffMembersController` |
| Resources | US 2.2.12 | `/resources` | `ResourcesController` |
| Qualifications | US 2.2.13 | `/qualifications` | `QualificationsController` |

### **4. Administrator**
| Funcionalidade | Acesso |
|----------------|--------|
| **TODOS** | Full access to all endpoints and pages |

---

## 💻 Exemplos de Código

### **Frontend - Mostrar botões condicionalmente**

```tsx
import { useAuth } from '@/contexts/AuthContext';

function VesselsPage() {
  const { hasRole } = useAuth();

  return (
    <div>
      <h1>Vessels Management</h1>
      
      {/* Apenas Port Authority Officers podem criar vessels */}
      {(hasRole('PortAuthorityOfficer') || hasRole('Administrator')) && (
        <button onClick={handleCreateVessel}>
          ➕ Create New Vessel
        </button>
      )}
      
      {/* Todos podem ver a lista */}
      <VesselsList />
    </div>
  );
}
```

### **Frontend - Proteger rotas inteiras**

```tsx
// AppRoutes.tsx
<Route 
  path="vessels" 
  element={
    <RoleProtectedRoute 
      requiredRoles={['PortAuthorityOfficer', 'Administrator']}
      fallbackPath="/"
    >
      <VesselsPage />
    </RoleProtectedRoute>
  } 
/>
```

**O que acontece:**
- ✅ Officer acede normalmente
- ❌ Logistics Operator vê: "Access Denied - Required roles: PortAuthorityOfficer, Administrator"
- 🔀 Botão "Return to Home" redireciona para `/`

### **Backend - Proteger controller inteiro**

```csharp
[Authorize(Roles = "PortAuthorityOfficer,Administrator")]
public class VesselsController : ControllerBase
{
    // TODOS os endpoints deste controller exigem a role
    [HttpGet]
    public async Task<ActionResult> GetAll() { ... }
    
    [HttpPost]
    public async Task<ActionResult> Create() { ... }
}
```

### **Backend - Proteger endpoints específicos**

```csharp
public class VesselVisitsController : ControllerBase
{
    // Shipping Agents podem criar
    [HttpPost]
    [Authorize(Roles = "ShippingAgentRepresentative,Administrator")]
    public async Task<ActionResult> Create() { ... }
    
    // Apenas Port Officers podem aprovar
    [HttpPut("{id}/approve")]
    [Authorize(Roles = "PortAuthorityOfficer,Administrator")]
    public async Task<ActionResult> Approve(Guid id) { ... }
}
```

---

## 🧪 Como Testar

### **1. Criar Users no Keycloak (se ainda não tens)**

```
Username: officer
Password: officer123
Role: PortAuthorityOfficer

Username: logistics
Password: logistics123
Role: LogisticsOperator
```

### **2. Testar no Frontend**

1. **Login como Officer:**
   - ✅ Vês links: Vessels, Docks, Storage Areas
   - ❌ NÃO vês: Qualifications, Resources, Staff

2. **Logout e Login como Logistics:**
   - ✅ Vês links: Qualifications, Resources, Staff
   - ❌ NÃO vês: Vessels, Docks

3. **Tentar aceder diretamente:**
   - Logistics tenta ir para `/vessels` → "Access Denied"

### **3. Testar no Backend (Postman)**

**Obter Token do Officer:**
```
POST http://localhost:8080/realms/PortManagement/protocol/openid-connect/token

Body (x-www-form-urlencoded):
client_id: port-management-spa
username: officer
password: officer123
grant_type: password
scope: openid
```

**Copiar o `access_token`**

**Chamar API:**
```
GET http://localhost:5000/api/vessels
Authorization: Bearer <access_token_do_officer>

✅ Resultado: 200 OK (tem a role certa)
```

**Agora com token do Logistics:**
```
GET http://localhost:5000/api/vessels
Authorization: Bearer <access_token_do_logistics>

❌ Resultado: 403 Forbidden (não tem a role)
```

---

## 🔍 Verificar Roles no Token (Debug)

### **No Frontend (Browser Console):**

```javascript
// Ver o token decodificado
const auth = JSON.parse(localStorage.getItem('oidc.user:http://localhost:8080/realms/PortManagement:port-management-spa'));
console.log('User roles:', auth.profile.realm_access.roles);
```

### **Decodificar JWT Online:**
1. Copia o `access_token`
2. Vai para https://jwt.io
3. Cola o token
4. Vê o payload decodificado:

```json
{
  "realm_access": {
    "roles": ["PortAuthorityOfficer"]
  },
  "preferred_username": "officer",
  "email": "officer@portmanagement.com"
}
```

---

## 📝 Checklist de Implementação

### **Keycloak:**
- [x] Realm `PortManagement` criado
- [x] Roles criadas:
  - [x] Administrator
  - [x] PortAuthorityOfficer
  - [x] ShippingAgentRepresentative
  - [x] LogisticsOperator
- [ ] Users criados e com roles atribuídas
- [ ] Clients configurados (`port-management-spa` e `port-management-api`)

### **Frontend:**
- [x] `AuthContext.tsx` com função `hasRole()`
- [x] `RoleProtectedRoute.tsx` criado
- [x] `Header.tsx` atualizado com controlo de menus por role
- [x] `AppRoutes.tsx` com rotas protegidas
- [ ] Testar login com diferentes users

### **Backend:**
- [x] `VesselsController` protegido: `[Authorize(Roles = "PortAuthorityOfficer,Administrator")]`
- [x] `QualificationsController` protegido: `[Authorize(Roles = "LogisticsOperator,Administrator")]`
- [ ] `DocksController` protegido
- [ ] `StorageAreasController` protegido
- [ ] `ResourcesController` protegido
- [ ] `StaffMembersController` protegido
- [ ] Testar com Postman/curl

---

## ❓ FAQ

### **P: A role sozinha faz alguma coisa?**
**R:** ❌ NÃO! A role é apenas uma etiqueta no token JWT. Tens que **configurar no código** (frontend e backend) o que cada role pode fazer.

### **P: Onde está definido se a role X tem acesso à página Y?**
**R:** Em 2 sítios:
1. **Frontend**: `AppRoutes.tsx` - `<RoleProtectedRoute requiredRoles={[...]}>`
2. **Backend**: Controller - `[Authorize(Roles = "...")]`

### **P: O que acontece se só proteger o backend?**
**R:** O user ainda vê os menus no frontend, mas quando clicar recebe 403 Forbidden. **Melhor prática:** Proteger ambos!

### **P: E se eu quiser que 2 roles possam aceder?**
**R:**
- **Backend**: `[Authorize(Roles = "Role1,Role2")]` (vírgula = OR)
- **Frontend**: `requiredRoles={['Role1', 'Role2']}` (array = OR logic no código)

### **P: Como dar acesso a TODOS os autenticados (independente da role)?**
**R:**
- **Backend**: `[Authorize]` (sem especificar Roles)
- **Frontend**: `<ProtectedRoute>` (sem RoleProtectedRoute)

---

**Última Atualização:** 7 de Novembro de 2025  
**Versão:** 2.0
