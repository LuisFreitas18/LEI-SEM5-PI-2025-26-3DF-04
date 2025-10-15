#!/usr/bin/env bash
set -euo pipefail

print_help() {
  echo "Usage: $0 [<solution-or-csproj>]"
  echo
  echo "If no argument is provided the script will try to build:" \
       "1) LEI-SEM5-PI-2025-26-3DF-04.sln (if present)" \
       "2) DDDNetCore.csproj (if present)" \
       "3) current directory (dotnet will try to build a project found there)"
}

if [[ "${1-}" == "-h" || "${1-}" == "--help" ]]; then
  print_help
  exit 0
fi

if ! command -v dotnet >/dev/null 2>&1; then
  echo "dotnet CLI not found. Install .NET SDK to build this project." >&2
  exit 2
fi

TARGET=""
if [[ ${#} -ge 1 ]]; then
  TARGET="$1"
elif [[ -f "LEI-SEM5-PI-2025-26-3DF-04.sln" ]]; then
  TARGET="LEI-SEM5-PI-2025-26-3DF-04.sln"
elif [[ -f "DDDNetCore.csproj" ]]; then
  TARGET="DDDNetCore.csproj"
else
  TARGET="."
fi

echo "Building target: $TARGET"

echo "Restoring packages..."
dotnet restore "$TARGET"

echo "Running build..."
dotnet build "$TARGET" --configuration Release

echo "Build finished successfully."
