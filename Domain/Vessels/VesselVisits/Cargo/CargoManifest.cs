using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.RegularExpressions;
using Newtonsoft.Json;
using PortManagement.Domain.Shared;

namespace PortManagement.Domain.Vessels.VesselVisits.Cargo
{
    public class CargoManifest
    {
        private static readonly Regex ISO6346_PATTERN = new Regex(@"^[A-Z]{4}[0-9]{6}[0-9]$", RegexOptions.Compiled);

        public List<string> ContainerISO { get; private set; }
        public int NumberOfContainers { get; private set; }
        public bool IsDangerousCargo { get; private set; }
        public CargoTypeEnum CargoType { get; private set; }

        public CargoManifest()
        {
            // For ORM
            ContainerISO = new List<string>();
        }

        [JsonConstructor]
        public CargoManifest(List<string> containerISO, int numberOfContainers, bool isDangerousCargo, CargoTypeEnum cargoType)
        {
            this.ContainerISO = containerISO;
            this.NumberOfContainers = numberOfContainers;
            this.IsDangerousCargo = isDangerousCargo;
            this.CargoType = cargoType;
        }
        
        public void Validate()
        {
            if (NumberOfContainers <= 0)
                throw new ArgumentException("NumberOfContainers must be greater than zero.");

            if (ContainerISO == null || ContainerISO.Count != NumberOfContainers)
                throw new ArgumentException("ContainerISO list must match NumberOfContainers.");

            ValidateAndSetContainerISOs(ContainerISO, NumberOfContainers);
        }

        public void ChangeContainerISOs(List<string> containerISO)
        {
            ValidateAndSetContainerISOs(containerISO, this.NumberOfContainers); 
        }

        public void ChangeNumberOfContainers(int numberOfContainers)
        {
            if (numberOfContainers <= 0)
                throw new ArgumentException("NumberOfContainers must be greater than zero.");

            // list length of containerISO must match numberOfContainers
            if (this.ContainerISO != null && this.ContainerISO.Count != numberOfContainers)
                throw new ArgumentException($"Number of ContainerISO items ({this.ContainerISO.Count}) must match NumberOfContainers ({numberOfContainers}).");

            this.NumberOfContainers = numberOfContainers;
        }

        public void ChangeIsDangerousCargo(bool isDangerousCargo)
        {
            this.IsDangerousCargo = isDangerousCargo;
        }

        public void ChangeCargoType(CargoTypeEnum cargoType)
        {
            if (CargoTypeExtensions.IsValidCargoType(cargoType.ToString()) == false)
                throw new ArgumentException("Invalid CargoType Enum.");

            this.CargoType = cargoType;
        }

        public void AddContainer(string containerISO)
        {
            ValidateSingleContainerISO(containerISO);
            
            this.ContainerISO.Add(containerISO.Trim().ToUpper());
            this.NumberOfContainers = this.ContainerISO.Count;
        }

        public void RemoveContainer(string containerISO)
        {
            if (string.IsNullOrWhiteSpace(containerISO))
                throw new ArgumentException("Container ISO cannot be null or empty");

            string formatted = containerISO.Trim().ToUpper();
            
            if (!this.ContainerISO.Remove(formatted))
                throw new ArgumentException($"Container ISO '{containerISO}' not found in the manifest");

            this.NumberOfContainers = this.ContainerISO.Count;
        }

        private void ValidateAndSetContainerISOs(List<string> containerISO, int expectedCount)
        {
            if (containerISO == null)
                throw new ArgumentException("Container ISO list cannot be null");

            if (containerISO.Count != expectedCount)
                throw new ArgumentException($"Number of ContainerISO items ({containerISO.Count}) must match NumberOfContainers ({expectedCount}).");

            // Verify no duplicates in the list
            var duplicates = containerISO.GroupBy(x => x?.Trim().ToUpper())
                                       .Where(g => g.Count() > 1)
                                       .Select(g => g.Key)
                                       .ToList();

            if (duplicates.Any())
                throw new ArgumentException($"Duplicate container IDs found: {string.Join(", ", duplicates)}");

            // Validate each container ISO individually
            var validatedContainers = new List<string>();
            foreach (var iso in containerISO)
            {
                ValidateSingleContainerISO(iso);
                validatedContainers.Add(iso.Trim().ToUpper());
            }

            this.ContainerISO = validatedContainers;
        }

        private void ValidateSingleContainerISO(string containerISO)
        {
            if (string.IsNullOrWhiteSpace(containerISO))
                throw new ArgumentException("Container ISO cannot be null or empty");

            string formatted = containerISO.Trim().ToUpper();

            if (!ISO6346_PATTERN.IsMatch(formatted))
                throw new BusinessRuleValidationException($"Container ISO '{containerISO}' must follow ISO 6346:2022 format: 4 letters + 6 digits + 1 check digit. Example: ABCD1234567");

            if (!IsValidCheckDigit(formatted))
                throw new BusinessRuleValidationException($"Container ISO '{containerISO}' has an invalid check digit.");
        }

        private static bool IsValidCheckDigit(string containerId)
        {
            if (containerId.Length != 11)
                return false;

            int sum = 0;
            for (int i = 0; i < 10; i++)
            {
                char c = containerId[i];
                int value = char.IsLetter(c) ? GetLetterValue(c) : (c - '0');
                sum += value * (int)Math.Pow(2, i);
            }

            int calculatedCheckDigit = (sum % 11) % 10;
            int providedCheckDigit = containerId[10] - '0';

            return calculatedCheckDigit == providedCheckDigit;
        }

        private static int GetLetterValue(char letter)
        {
            // ISO 6346 excludes I, O, and Q to avoid confusion with numbers
            return letter switch
            {
                'A' => 10, 'B' => 12, 'C' => 13, 'D' => 14, 'E' => 15,
                'F' => 16, 'G' => 17, 'H' => 18, 'J' => 20, 'K' => 21,
                'L' => 23, 'M' => 24, 'N' => 25, 'P' => 27, 'R' => 29,
                'S' => 30, 'T' => 31, 'U' => 32, 'V' => 34, 'W' => 35,
                'X' => 36, 'Y' => 37, 'Z' => 38,
                // ISO 6346 excludes I (19), O (26), Q (28)
                _ => throw new ArgumentException($"Invalid letter '{letter}' in container ID. ISO 6346 excludes I, O, and Q.")
            };
        }

    }
}