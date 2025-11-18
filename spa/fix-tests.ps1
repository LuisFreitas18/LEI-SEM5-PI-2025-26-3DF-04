#!/usr/bin/env pwsh
# Script para corrigir imports dos testes

Write-Host "🔧 Corrigindo imports dos testes..." -ForegroundColor Yellow

$testFiles = @(
    "src\test\unit\VesselsPage.validation.test.tsx",
    "src\test\unit\QualificationsPage.usability.test.tsx",
    "src\test\integration\api.communication.test.ts"
)

foreach ($file in $testFiles) {
    if (Test-Path $file) {
        Write-Host "  Processando: $file" -ForegroundColor Cyan
        
        $content = Get-Content $file -Raw
        
        # Correções específicas por arquivo
        if ($file -like "*VesselsPage*") {
            $content = $content -replace "import \* as vesselService from '@/services/api/vesselService';", @"
// Mock the vessel service
vi.mock('@/services/api/vesselService', () => ({
  default: {
    getVessels: vi.fn(),
    createVessel: vi.fn(),
    updateVessel: vi.fn(),
    deleteVessel: vi.fn(),
  },
}));

// Mock the vessel type service  
vi.mock('@/services/api/vesselTypeService', () => ({
  default: {
    getAllVesselTypes: vi.fn(),
  },
}));

import vesselService from '@/services/api/vesselService';
import vesselTypeService from '@/services/api/vesselTypeService';
"@
            
            $content = $content -replace "import \* as vesselTypeService from '@/services/api/vesselTypeService';", ""
            $content = $content -replace "vi\.mock\('@/services/api/vesselService'\);", ""
            $content = $content -replace "vi\.mock\('@/services/api/vesselTypeService'\);", ""
            $content = $content -replace "vesselService\.getVessels", "vesselService.getVessels"
            $content = $content -replace "vesselTypeService\.getVesselTypes", "vesselTypeService.getAllVesselTypes"
        }
        
        if ($file -like "*usability*") {
            $content = $content -replace "import \* as qualificationService from '@/services/api/qualificationService';", @"
// Mock the qualification service
vi.mock('@/services/api/qualificationService', () => ({
  default: {
    getAllQualifications: vi.fn(),
    createQualification: vi.fn(),
    updateQualification: vi.fn(),
    deleteQualification: vi.fn(),
  },
}));

import qualificationService from '@/services/api/qualificationService';
"@
            $content = $content -replace "vi\.mock\('@/services/api/qualificationService'\);", ""
            $content = $content -replace "qualificationService\.getQualifications", "qualificationService.getAllQualifications"
        }
        
        if ($file -like "*api.communication*") {
            # Este já usa httpClient diretamente via MSW, deve funcionar
            Write-Host "    API communication test usa MSW, não precisa de correção" -ForegroundColor Green
            continue
        }
        
        Set-Content $file $content -NoNewline
        Write-Host "  ✅ Corrigido!" -ForegroundColor Green
    }
}

Write-Host ""
Write-Host "✅ Testes corrigidos! Execute: npm test" -ForegroundColor Green
