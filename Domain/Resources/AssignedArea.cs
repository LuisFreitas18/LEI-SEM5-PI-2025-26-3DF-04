using PortManagement.Domain.Shared;
using System;
using System.Collections.Generic;

namespace PortManagement.Domain.Resources
{
    public class AssignedArea : IValueObject
    {
        public string DockId { get; private set; }
        public string StorageAreaId { get; private set; }

        public AssignedArea(string dockId = null, string storageAreaId = null)
        {
            // Validar que pelo menos um dos IDs foi fornecido
            if (string.IsNullOrWhiteSpace(dockId) && string.IsNullOrWhiteSpace(storageAreaId))
                throw new BusinessRuleValidationException("At least one area (Dock or Storage Area) must be assigned.");

            // Normalizar valores
            DockId = string.IsNullOrWhiteSpace(dockId) ? null : dockId.Trim();
            StorageAreaId = string.IsNullOrWhiteSpace(storageAreaId) ? null : storageAreaId.Trim();
        }

        // For EF Core
        protected AssignedArea() { }

        public string GetDisplayName()
        {
            var areas = new List<string>();
            if (!string.IsNullOrEmpty(DockId))
                areas.Add($"Dock {DockId}");
            if (!string.IsNullOrEmpty(StorageAreaId))
                areas.Add($"Storage {StorageAreaId}");
            
            return string.Join(" + ", areas);
        }

        public bool IsAssignedToDock(string dockId)
        {
            return !string.IsNullOrEmpty(DockId) && 
                   DockId.Equals(dockId, StringComparison.OrdinalIgnoreCase);
        }

        public bool IsAssignedToStorageArea(string storageAreaId)
        {
            return !string.IsNullOrEmpty(StorageAreaId) && 
                   StorageAreaId.Equals(storageAreaId, StringComparison.OrdinalIgnoreCase);
        }

        public override bool Equals(object obj)
        {
            return obj is AssignedArea other &&
                   DockId == other.DockId &&
                   StorageAreaId == other.StorageAreaId;
        }

        public override int GetHashCode()
        {
            return System.HashCode.Combine(DockId, StorageAreaId);
        }

        public override string ToString() => GetDisplayName();
    }
}