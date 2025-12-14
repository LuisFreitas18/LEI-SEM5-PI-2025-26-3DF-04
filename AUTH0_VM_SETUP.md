# 🔧 Adicionar VM ao Auth0

## Problema
O login não funciona no site da VM (http://10.9.51.206) porque o Auth0 não reconhece este URL como permitido.

## Solução
Adicionar o URL da VM nas configurações do Auth0.

### Passos:

1. **Aceder ao Auth0 Dashboard**: https://manage.auth0.com/
   - Login com as credenciais da equipa

2. **Ir para Applications → Applications**
   - Selecionar `Port Management SPA`

3. **Na secção "Application URIs", adicionar `http://10.9.51.206` em TODOS os campos:**

   **Allowed Callback URLs** (adicionar ao fim, separado por vírgula):
   ```
   http://localhost:3000,http://localhost:3001,http://localhost:5173,http://127.0.0.1:3000,http://10.9.51.206
   ```

   **Allowed Logout URLs** (adicionar ao fim, separado por vírgula):
   ```
   http://localhost:3000,http://localhost:3001,http://localhost:5173,http://127.0.0.1:3000,http://10.9.51.206
   ```

   **Allowed Web Origins** (adicionar ao fim, separado por vírgula):
   ```
   http://localhost:3000,http://localhost:3001,http://localhost:5173,http://127.0.0.1:3000,http://10.9.51.206
   ```

   **Allowed Origins (CORS)** (adicionar ao fim, separado por vírgula):
   ```
   http://localhost:3000,http://localhost:3001,http://localhost:5173,http://127.0.0.1:3000,http://10.9.51.206
   ```

4. **Clicar em "Save Changes"** no fundo da página

5. **Testar**: Ir a http://10.9.51.206 e tentar fazer login

## Verificação
Após guardar as alterações no Auth0:
1. Limpar cache do browser (Ctrl+F5)
2. Aceder a http://10.9.51.206
3. Clicar em "Login"
4. Deverá redirecionar para Auth0 e voltar com sucesso

---

## Estado Atual
✅ Frontend compilado com variáveis de ambiente corretas
✅ Backend com CORS configurado para aceitar http://10.9.51.206
✅ Nginx a servir frontend na VM
❌ Auth0 precisa de ser atualizado com o URL da VM (fazer manualmente)
