using System;
using System.Text.RegularExpressions;
using PortManagement.Domain.Shared;

namespace PortManagement.Domain.Cargo
{
    public class CargoManifest
    {
        private static readonly Regex ISO6346_PATTERN = new Regex(@"^[A-Z]{4}[0-9]{6}[0-9]$", RegexOptions.Compiled);

        public string ManifestId { get; private set; }
        public int NumberOfContainers { get; private set; }
        public bool IsDangerousCargo { get; private set; }
        public ManifestType ManifestType { get; private set; }
        public CargoType CargoType { get; private set; }

        public CargoManifest()
        {
            // For ORM
        }

        public CargoManifest(string manifestId, int numberOfContainers, bool isDangerousCargo, ManifestType manifestType, CargoType cargoType)
        {
            ValidateAndSetManifestId(manifestId);

            if (numberOfContainers <= 0)
                throw new ArgumentException("Number of containers must be greater than zero");

            if (!Enum.IsDefined(typeof(ManifestType), manifestType))
                throw new ArgumentException("Invalid manifest type");

            if (!Enum.IsDefined(typeof(CargoType), cargoType))
                throw new ArgumentException("Invalid cargo type");

            this.ManifestId = manifestId;
            this.NumberOfContainers = numberOfContainers;
            this.IsDangerousCargo = isDangerousCargo;
            this.ManifestType = manifestType;
            this.CargoType = cargoType;
        }

        public void ChangeManifestId(string manifestId)
        {
            ValidateAndSetManifestId(manifestId);
        }

        public void ChangeNumberOfContainers(int numberOfContainers)
        {
            if (numberOfContainers <= 0)
                throw new BusinessRuleValidationException("NumberOfContainers must be greater than zero.");

            this.NumberOfContainers = numberOfContainers;
        }

        public void ChangeIsDangerousCargo(bool isDangerousCargo)
        {
            this.IsDangerousCargo = isDangerousCargo;
        }

        public void ChangeManifestType(ManifestType manifestType)
        {
            if (ManifestTypeExtensions.IsValidManifestType(manifestType.ToString()) == false)
                throw new BusinessRuleValidationException("Invalid ManifestType Enum.");

            this.ManifestType = manifestType;
        }

        public void ChangeCargoType(CargoType cargoType)
        {
            if (CargoTypeExtensions.IsValidCargoType(cargoType.ToString()) == false)
                throw new BusinessRuleValidationException("Invalid CargoType Enum.");

            this.CargoType = cargoType;
        }


        private void ValidateAndSetManifestId(string manifestId)
        {
            if (string.IsNullOrWhiteSpace(manifestId))
                throw new ArgumentException("Manifest ID is required");

            string formatted = manifestId.Trim().ToUpper();

            if (!ISO6346_PATTERN.IsMatch(formatted))
                throw new BusinessRuleValidationException($"ManifestId '{manifestId}' must follow ISO 6346:2022 format: 4 letters + 6 digits + 1 check digit. Example: ABCD1234567");

            if (!IsValidCheckDigit(formatted))
                throw new BusinessRuleValidationException($"ManifestId '{manifestId}' has an invalid check digit.");

            this.ManifestId = formatted;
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
            return letter switch
            {
                'A' => 10, 'B' => 12, 'C' => 13, 'D' => 14, 'E' => 15,
                'F' => 16, 'G' => 17, 'H' => 18, 'J' => 20, 'K' => 21,
                'L' => 23, 'M' => 24, 'N' => 25, 'P' => 27, 'R' => 29,
                'S' => 30, 'T' => 31, 'U' => 32, 'V' => 34, 'W' => 35,
                'X' => 36, 'Y' => 37, 'Z' => 38,
                _ => throw new ArgumentException($"Invalid letter '{letter}' in container ID")
            };
        }

    }
}