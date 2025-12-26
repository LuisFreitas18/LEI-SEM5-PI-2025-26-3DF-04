@echo off
echo ======================================
echo  Reloading OEM Bootstrap Data
echo ======================================
cd OEM_module_backend
set FORCE_BOOTSTRAP=true
npm run dev
