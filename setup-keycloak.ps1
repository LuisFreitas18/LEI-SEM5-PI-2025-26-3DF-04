# Port Management System - Keycloak Setup Script
# Run this after starting Keycloak container

Write-Host "Port Management - Keycloak Configuration" -ForegroundColor Cyan
Write-Host "=========================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "Starting Keycloak container..." -ForegroundColor Yellow
docker compose -f docker-compose.keycloak.yml up -d

Write-Host ""
Write-Host "Waiting for Keycloak to start (30 seconds)..." -ForegroundColor Yellow
Start-Sleep -Seconds 30

Write-Host ""
Write-Host "Keycloak is running!" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "1. Access Keycloak Admin Console: http://localhost:8080" -ForegroundColor White
Write-Host "   Username: admin" -ForegroundColor White
Write-Host "   Password: admin" -ForegroundColor White
Write-Host ""
Write-Host "2. Create a new Realm:" -ForegroundColor Yellow
Write-Host "   - Click 'Create Realm' (top-left dropdown)" -ForegroundColor White
Write-Host "   - Name: PortManagement" -ForegroundColor White
Write-Host "   - Click 'Create'" -ForegroundColor White
Write-Host ""
Write-Host "3. Create a Client:" -ForegroundColor Yellow
Write-Host "   - Go to Clients → Create Client" -ForegroundColor White
Write-Host "   - Client ID: port-management-spa" -ForegroundColor White
Write-Host "   - Client Protocol: openid-connect" -ForegroundColor White
Write-Host "   - Click 'Next'" -ForegroundColor White
Write-Host ""
Write-Host "4. Configure Client:" -ForegroundColor Yellow
Write-Host "   - Client authentication: OFF (public client)" -ForegroundColor White
Write-Host "   - Authorization: OFF" -ForegroundColor White
Write-Host "   - Authentication flow:" -ForegroundColor White
Write-Host "     ✓ Standard flow (Authorization Code)" -ForegroundColor White
Write-Host "     ✓ Direct access grants" -ForegroundColor White
Write-Host "   - Click 'Next'" -ForegroundColor White
Write-Host ""
Write-Host "5. Set Valid Redirect URIs:" -ForegroundColor Yellow
Write-Host "   - Valid redirect URIs: http://localhost:5173/*" -ForegroundColor White
Write-Host "   - Valid post logout redirect URIs: http://localhost:5173/*" -ForegroundColor White
Write-Host "   - Web origins: http://localhost:5173" -ForegroundColor White
Write-Host "   - Click 'Save'" -ForegroundColor White
Write-Host ""
Write-Host "6. Create another Client for the API:" -ForegroundColor Yellow
Write-Host "   - Client ID: port-management-api" -ForegroundColor White
Write-Host "   - Client Protocol: openid-connect" -ForegroundColor White
Write-Host "   - Client authentication: OFF" -ForegroundColor White
Write-Host "   - Click 'Save'" -ForegroundColor White
Write-Host ""
Write-Host "7. Create Realm Roles:" -ForegroundColor Yellow
Write-Host "   - Go to Realm Roles → Create Role" -ForegroundColor White
Write-Host "   - Create these roles:" -ForegroundColor White
Write-Host "     • Administrator" -ForegroundColor Green
Write-Host "     • PortOperator" -ForegroundColor Green
Write-Host "     • LogisticsOperator" -ForegroundColor Green
Write-Host "     • HRManager" -ForegroundColor Green
Write-Host ""
Write-Host "8. Create Test Users:" -ForegroundColor Yellow
Write-Host "   - Go to Users → Add User" -ForegroundColor White
Write-Host "   - Username: admin" -ForegroundColor White
Write-Host "   - Email: admin@portmanagement.com" -ForegroundColor White
Write-Host "   - Email Verified: ON" -ForegroundColor White
Write-Host "   - Click 'Create'" -ForegroundColor White
Write-Host "   - Go to 'Credentials' tab → Set Password → 'admin123' (Temporary: OFF)" -ForegroundColor White
Write-Host "   - Go to 'Role mapping' tab → Assign role 'Administrator'" -ForegroundColor White
Write-Host ""
Write-Host "   Repeat for:" -ForegroundColor White
Write-Host "   - operator / operator123 → PortOperator" -ForegroundColor White
Write-Host "   - logistics / logistics123 → LogisticsOperator" -ForegroundColor White
Write-Host "   - hr / hr123 → HRManager" -ForegroundColor White
Write-Host ""
Write-Host "9. Configure Client Scopes (for API access):" -ForegroundColor Yellow
Write-Host "   - Go to port-management-spa client → Client scopes → Add client scope" -ForegroundColor White
Write-Host "   - Add 'roles' scope" -ForegroundColor White
Write-Host ""
Write-Host "✅ Configuration complete!" -ForegroundColor Green
Write-Host ""
Write-Host "🔗 Important URLs:" -ForegroundColor Cyan
Write-Host "   Keycloak Admin: http://localhost:8080" -ForegroundColor White
Write-Host "   Realm: PortManagement" -ForegroundColor White
Write-Host "   OIDC Discovery: http://localhost:8080/realms/PortManagement/.well-known/openid-configuration" -ForegroundColor White
Write-Host ""
