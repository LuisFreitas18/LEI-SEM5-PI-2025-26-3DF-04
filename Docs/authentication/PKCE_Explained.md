# 🔐 PKCE (Proof Key for Code Exchange) - Detailed Explanation

## 📋 What is PKCE?

**PKCE** (pronounced "pixie") is an extension to OAuth 2.0 that adds an extra layer of security to the Authorization Code Flow, making it safe for **public clients** (like SPAs and mobile apps) that cannot securely store client secrets.

---

## 🎯 The Problem PKCE Solves

### Without PKCE - Vulnerable to Interception Attack

```
┌─────────┐                        ┌──────────┐                    ┌──────────┐
│   SPA   │                        │ Attacker │                    │ Keycloak │
└────┬────┘                        └─────┬────┘                    └────┬─────┘
     │                                   │                              │
     │ 1. Redirect user to /authorize   │                              │
     ├──────────────────────────────────┼─────────────────────────────>│
     │                                   │                              │
     │ 2. User authenticates             │                              │
     │                                   │                              │
     │ 3. Keycloak redirects with code   │                              │
     │<──────────────────────────────────┼──────────────────────────────┤
     │   http://app.com?code=ABC123      │                              │
     │                                   │                              │
     │                          🔴 Attacker intercepts code=ABC123      │
     │                                   │                              │
     │ 4. Exchange code for token        │                              │
     ├──────────────────────────────────>│                              │
     │                                   │                              │
     │                          🔴 Attacker also exchanges code=ABC123  │
     │                                   ├─────────────────────────────>│
     │                                   │                              │
     │                                   │ 5. Tokens issued ❌ (BAD!)   │
     │                                   │<─────────────────────────────┤
     │                                   │                              │
     │                          🔴 Attacker now has access to user data │
```

**Problem:** Authorization codes are vulnerable to interception (e.g., via malicious apps, network sniffing).

---

## ✅ PKCE Solution - Cryptographically Secure

### With PKCE - Attack Prevented

```
┌─────────┐                        ┌──────────┐                    ┌──────────┐
│   SPA   │                        │ Attacker │                    │ Keycloak │
└────┬────┘                        └─────┬────┘                    └────┬─────┘
     │                                   │                              │
     │ 1. Generate random code_verifier  │                              │
     │    code_verifier = "dBjftJeZ4C..." (128 chars)                  │
     │                                   │                              │
     │ 2. Create code_challenge          │                              │
     │    code_challenge = SHA256(code_verifier)                       │
     │    code_challenge = "E9Melhoa2O..."                             │
     │                                   │                              │
     │ 3. Redirect with code_challenge   │                              │
     ├──────────────────────────────────┼─────────────────────────────>│
     │   + code_challenge=E9Melhoa2O...  │                              │
     │   + code_challenge_method=S256    │                              │
     │                                   │                              │
     │ 4. User authenticates             │                              │
     │                                   │                              │
     │ 5. Keycloak stores code_challenge │                              │
     │    and returns authorization code │                              │
     │<──────────────────────────────────┼──────────────────────────────┤
     │   http://app.com?code=ABC123      │                              │
     │                                   │                              │
     │                          🔴 Attacker intercepts code=ABC123      │
     │                                   │                              │
     │ 6. SPA exchanges code + verifier  │                              │
     ├──────────────────────────────────>│                              │
     │   code=ABC123                     │                              │
     │   code_verifier=dBjftJeZ4C...     │                              │
     │                                   │                              │
     │                          🔴 Attacker tries to exchange code      │
     │                                   ├─────────────────────────────>│
     │                                   │ code=ABC123                  │
     │                                   │ code_verifier=??? (UNKNOWN)  │
     │                                   │                              │
     │                                   │ ❌ REJECTED - Invalid verifier│
     │                                   │<─────────────────────────────┤
     │                                   │                              │
     │ 7. Keycloak verifies:             │                              │
     │    SHA256(code_verifier) == stored code_challenge?              │
     │    ✅ YES → tokens issued         │                              │
     │<──────────────────────────────────┼──────────────────────────────┤
     │                                   │                              │
     │ ✅ SPA authenticated securely!    │  🔴 Attacker blocked ✅      │
```

**Key Point:** Even if the attacker intercepts the authorization code, they **cannot** use it because they don't have the original `code_verifier` (which never left the SPA).

---

## 🔑 PKCE Components

### 1. Code Verifier
- **Random secret** generated by the client (SPA)
- **Length**: 43-128 characters
- **Characters**: `[A-Z, a-z, 0-9, -, ., _, ~]`
- **Example**: `dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk`

### 2. Code Challenge
- **SHA-256 hash** of the code verifier
- **Encoding**: Base64-URL (no padding)
- **Example**: `E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM`

### 3. Code Challenge Method
- **`S256`**: Use SHA-256 hashing (recommended, more secure)
- **`plain`**: Send code verifier as-is (not recommended, only for testing)

---

## 🔄 Complete PKCE Flow (Step-by-Step)

### Step 1: Client Preparation (Before Redirect)

```javascript
// In React SPA (handled automatically by oidc-client-ts)
import { UserManager } from 'oidc-client-ts';

// 1. Generate random code_verifier
const codeVerifier = generateRandomString(128);
// Example: "dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk"

// 2. Create code_challenge (SHA-256 hash)
const codeChallenge = base64UrlEncode(sha256(codeVerifier));
// Example: "E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM"

// 3. Store code_verifier in sessionStorage (for later)
sessionStorage.setItem('pkce_code_verifier', codeVerifier);
```

---

### Step 2: Authorization Request (Redirect to Keycloak)

```http
GET /realms/PortManagement/protocol/openid-connect/auth?
    response_type=code&
    client_id=port-management-spa&
    redirect_uri=http://localhost:5173/&
    scope=openid profile email&
    code_challenge=E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM&
    code_challenge_method=S256

Host: localhost:8080
```

**What Keycloak does:**
1. Shows login page
2. User authenticates
3. **Stores** `code_challenge` associated with the authorization code
4. Redirects back with authorization code

---

### Step 3: Authorization Response (Keycloak → SPA)

```http
HTTP/1.1 302 Found
Location: http://localhost:5173/?code=ABC123XYZ&state=...
```

---

### Step 4: Token Request (SPA → Keycloak)

```javascript
// Retrieve stored code_verifier
const codeVerifier = sessionStorage.getItem('pkce_code_verifier');

// Exchange code for tokens
fetch('http://localhost:8080/realms/PortManagement/protocol/openid-connect/token', {
  method: 'POST',
  headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  body: new URLSearchParams({
    grant_type: 'authorization_code',
    code: 'ABC123XYZ',
    redirect_uri: 'http://localhost:5173/',
    client_id: 'port-management-spa',
    code_verifier: codeVerifier // ← Proof that client initiated the flow
  })
});
```

---

### Step 5: Token Validation (Keycloak)

```javascript
// What Keycloak does internally:
const storedChallenge = "E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM";
const receivedVerifier = "dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk";

const computedChallenge = base64UrlEncode(sha256(receivedVerifier));

if (computedChallenge === storedChallenge) {
  // ✅ Valid - issue tokens
  return {
    access_token: "eyJhbGciOiJSUzI1NiIs...",
    id_token: "eyJhbGciOiJSUzI1NiIs...",
    refresh_token: "..."
  };
} else {
  // ❌ Invalid - reject request
  return { error: "invalid_grant" };
}
```

---

## 🛡️ Security Benefits

### 1. Protection Against Authorization Code Interception
- Even if an attacker steals the code, they cannot use it without the `code_verifier`
- `code_verifier` never leaves the client (not sent in URL parameters)

### 2. No Client Secret Required
- SPAs cannot securely store secrets (JavaScript code is visible)
- PKCE provides security without needing a secret

### 3. Defense Against CSRF Attacks
- The `state` parameter (separate from PKCE) prevents cross-site request forgery
- Combined with PKCE, provides robust security

### 4. Protection Against Replay Attacks
- Authorization codes can only be used once
- Code verifier must match the challenge exactly

---

## 📊 PKCE vs Client Secret

| Aspect | PKCE | Client Secret |
|--------|------|---------------|
| **Storage** | Generated per-request (not stored) | Must be stored securely |
| **Suitable for SPAs** | ✅ Yes | ❌ No (can't hide secrets) |
| **Security** | ✅ Dynamic (unique per flow) | ⚠️ Static (same secret always) |
| **If leaked** | ✅ Only that session affected | ❌ All users affected |
| **OAuth 2.0 Type** | Public Client | Confidential Client |

---

## 🔧 Implementation in Your Project

### Frontend (React SPA)

The `oidc-client-ts` library handles PKCE automatically:

```typescript
// spa/src/contexts/AuthContext.tsx
const oidcConfig: AuthProviderProps = {
  authority: 'http://localhost:8080/realms/PortManagement',
  client_id: 'port-management-spa',
  redirect_uri: window.location.origin,
  response_type: 'code', // ← Authorization Code Flow
  scope: 'openid profile email roles',
  
  // PKCE is AUTOMATIC with response_type='code'
  // Library generates code_verifier and code_challenge internally
};
```

### Keycloak Configuration

Enable PKCE explicitly in Keycloak:

1. Go to **Clients** → `port-management-spa`
2. Click **Advanced** tab
3. Find **"Proof Key for Code Exchange Code Challenge Method"**
4. Select: **`S256`** (SHA-256)
5. Click **Save**

---

## 🧪 Testing PKCE

### 1. Verify PKCE Parameters in Authorization Request

Open browser dev tools → Network tab:

```
Request URL:
http://localhost:8080/realms/PortManagement/protocol/openid-connect/auth?
  ...
  code_challenge=E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM&
  code_challenge_method=S256
```

### 2. Verify Code Verifier in Token Request

```
Request Payload:
grant_type=authorization_code
code=ABC123XYZ
code_verifier=dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk
```

### 3. Test Invalid Verifier (Should Fail)

```bash
# Manually try to exchange code with wrong verifier
curl -X POST http://localhost:8080/realms/PortManagement/protocol/openid-connect/token \
  -d "grant_type=authorization_code" \
  -d "code=ABC123XYZ" \
  -d "code_verifier=WRONG_VERIFIER" \
  -d "client_id=port-management-spa" \
  -d "redirect_uri=http://localhost:5173/"

# Expected response:
{
  "error": "invalid_grant",
  "error_description": "PKCE verification failed"
}
```

---

## 📚 Additional Resources

- **RFC 7636** (PKCE Specification): https://tools.ietf.org/html/rfc7636
- **OAuth 2.0 for Browser-Based Apps**: https://datatracker.ietf.org/doc/html/draft-ietf-oauth-browser-based-apps
- **Keycloak PKCE Docs**: https://www.keycloak.org/docs/latest/securing_apps/#_javascript_adapter

---

## ✅ PKCE Checklist

- [ ] Keycloak client has "Code Challenge Method" set to `S256`
- [ ] Frontend uses `response_type=code` (Authorization Code Flow)
- [ ] Library (oidc-client-ts) handles PKCE automatically
- [ ] Authorization request includes `code_challenge` parameter
- [ ] Token request includes `code_verifier` parameter
- [ ] Token validation succeeds (verifier matches challenge)
- [ ] Invalid verifier is rejected by Keycloak

---

**Last Updated**: November 5, 2025  
**Version**: 1.0
