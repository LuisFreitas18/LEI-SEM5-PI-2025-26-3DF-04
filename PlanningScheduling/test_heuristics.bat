@echo off
echo ========================================
echo Testing Heuristics Comparison
echo ========================================
echo.

cd /d "%~dp0"
swipl -s prolog/vessel_scheduling.pl -g "compare_all_heuristics" -t halt

echo.
echo ========================================
echo Test completed!
echo ========================================
pause
