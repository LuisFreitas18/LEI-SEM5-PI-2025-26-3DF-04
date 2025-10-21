using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.RegularExpressions;
using PortManagement.Domain.Shared;
using PortManagement.Domain.Vessels.VesselTypes;
using PortManagement.Domain.Vessels.VesselVisits;

namespace PortManagement.Domain.Vessels.VesselRecords
{
    public class Vessel : Entity<VesselId>, IAggregateRoot
    {
        // Regex para validar IMO Number (7 dígitos)
        private static readonly Regex IMO_PATTERN = new Regex(@"^[0-9]{7}$", RegexOptions.Compiled);

        public string VesselName { get; private set; }
        public string IMONumber { get; private set; }
        public string Owner { get; private set; }
        public VesselPersonnel Captain { get; private set; }
        public List<VesselPersonnel> Crew { get; private set; }
        public List<VesselPersonnel> SafetyCrew { get; private set; } // Optional

        // Navigation : Vessel MANY-TO-ONE VesselType
        public VesselType VesselType { get; private set; }
        public VesselTypeId VesselTypeId { get; private set; }

        // Navigation : Vessel ONE-TO-MANY VesselVisits
        public List<VesselVisit> VesselVisits { get; private set; }

        public Vessel()
        {
            // For EF
            Crew = new List<VesselPersonnel>();
            SafetyCrew = new List<VesselPersonnel>();
            VesselVisits = new List<VesselVisit>();
        }

        public Vessel(string vesselName, string imoNumber, string owner, VesselPersonnel captain,
                     List<VesselPersonnel> crew, List<VesselPersonnel> safetyCrew, VesselTypeId vesselTypeId)
        {
            // Validate required fields
            ValidateVesselName(vesselName);
            ValidateIMONumber(imoNumber);
            ValidateOwner(owner);
            ValidateCaptain(captain);
            ValidateCrew(crew);
            ValidateVesselTypeId(vesselTypeId);

            this.Id = new VesselId(Guid.NewGuid());
            this.VesselName = vesselName;
            this.IMONumber = imoNumber;
            this.Owner = owner;
            this.Captain = captain;
            this.Crew = new List<VesselPersonnel>(crew);


            // SafetyCrew is optional
            this.SafetyCrew = safetyCrew != null ? new List<VesselPersonnel>(safetyCrew) : new List<VesselPersonnel>();
            
            this.VesselTypeId = vesselTypeId;

            // Validate all personnel
            this.Captain.Validate();
            foreach (var crewMember in this.Crew)
            {
                crewMember.Validate();
            }
            foreach (var safetyMember in this.SafetyCrew)
            {
                safetyMember.Validate();
            }

            this.VesselVisits = new List<VesselVisit>();
        }

        // Change methods for all properties
        public void ChangeVesselName(string vesselName)
        {
            ValidateVesselName(vesselName);
            this.VesselName = vesselName;
        }

        public void ChangeIMONumber(string imoNumber)
        {
            ValidateIMONumber(imoNumber);
            this.IMONumber = imoNumber;
        }

        public void ChangeOwner(string owner)
        {
            ValidateOwner(owner);
            this.Owner = owner;
        }

        public void ChangeCaptain(VesselPersonnel captain)
        {
            ValidateCaptain(captain);
            captain.Validate();
            this.Captain = captain;
        }

        public void ChangeCrew(List<VesselPersonnel> crew)
        {
            ValidateCrew(crew);
            foreach (var crewMember in crew)
            {
                crewMember.Validate();
            }
            this.Crew = new List<VesselPersonnel>(crew);
        }

        public void ChangeSafetyCrew(List<VesselPersonnel> safetyCrew)
        {
            // SafetyCrew can be null or empty (optional)
            if (safetyCrew != null)
            {
                foreach (var safetyMember in safetyCrew)
                {
                    safetyMember.Validate();
                }
                this.SafetyCrew = new List<VesselPersonnel>(safetyCrew);
            }
            else
            {
                this.SafetyCrew = new List<VesselPersonnel>();
            }
        }

        public void ChangeVesselType(VesselTypeId vesselTypeId)
        {
            ValidateVesselTypeId(vesselTypeId);
            this.VesselTypeId = vesselTypeId;
        }


        public void AddCrewMember(VesselPersonnel crewMember)
        {
            if (crewMember == null)
                throw new ArgumentException("Crew member cannot be null");

            crewMember.Validate();

            if (this.Crew.Any(c => c.Name.Equals(crewMember.Name, StringComparison.OrdinalIgnoreCase)))
                throw new BusinessRuleValidationException($"Crew member with name '{crewMember.Name}' already exists");

            this.Crew.Add(crewMember);
        }

        public void RemoveCrewMember(string memberName)
        {
            if (string.IsNullOrWhiteSpace(memberName))
                throw new ArgumentException("Member name cannot be null or empty");

            var member = this.Crew.FirstOrDefault(c => c.Name.Equals(memberName.Trim(), StringComparison.OrdinalIgnoreCase));
            if (member == null)
                throw new BusinessRuleValidationException($"Crew member with name '{memberName}' not found");

            this.Crew.Remove(member);
        }

        public void AddSafetyCrewMember(VesselPersonnel safetyMember)
        {
            if (safetyMember == null)
                throw new ArgumentException("Safety crew member cannot be null");

            safetyMember.Validate();

            if (this.SafetyCrew.Any(s => s.Name.Equals(safetyMember.Name, StringComparison.OrdinalIgnoreCase)))
                throw new BusinessRuleValidationException($"Safety crew member with name '{safetyMember.Name}' already exists");

            this.SafetyCrew.Add(safetyMember);
        }

        public void RemoveSafetyCrewMember(string memberName)
        {
            if (string.IsNullOrWhiteSpace(memberName))
                throw new ArgumentException("Member name cannot be null or empty");

            var member = this.SafetyCrew.FirstOrDefault(s => s.Name.Equals(memberName.Trim(), StringComparison.OrdinalIgnoreCase));
            if (member == null)
                throw new BusinessRuleValidationException($"Safety crew member with name '{memberName}' not found");

            this.SafetyCrew.Remove(member);
        }


        private static void ValidateVesselName(string vesselName)
        {
            if (string.IsNullOrWhiteSpace(vesselName))
                throw new BusinessRuleValidationException("Vessel name is required and cannot be empty");
        }

        private static void ValidateIMONumber(string imoNumber)
        {
            if (string.IsNullOrWhiteSpace(imoNumber))
                throw new BusinessRuleValidationException("IMO Number is required and cannot be empty");

            string formatted = imoNumber.Trim();
            if (!IMO_PATTERN.IsMatch(formatted))
                throw new BusinessRuleValidationException("IMO Number must be exactly 7 digits");

            if (!IsValidIMOCheckDigit(formatted))
                throw new BusinessRuleValidationException("IMO Number has an invalid check digit");
        }

        private static bool IsValidIMOCheckDigit(string imoNumber)
        {
            if (imoNumber.Length != 7)
                return false;

            // The first 6 digits are multiplied by 7, 6, 5, 4, 3, 2 respectively
            int sum = 0;
            for (int i = 0; i < 6; i++)
            {
                int digit = imoNumber[i] - '0';
                int multiplier = 7 - i; // 7, 6, 5, 4, 3, 2
                sum += digit * multiplier;
            }

            // The check digit is the last digit of the sum
            int calculatedCheckDigit = sum % 10;
            int providedCheckDigit = imoNumber[6] - '0';

            return calculatedCheckDigit == providedCheckDigit;
        }

        private static void ValidateOwner(string owner)
        {
            if (string.IsNullOrWhiteSpace(owner))
                throw new BusinessRuleValidationException("Owner is required and cannot be empty");
        }

        private static void ValidateCaptain(VesselPersonnel captain)
        {
            if (captain == null)
                throw new BusinessRuleValidationException("Captain is required");
        }

        private static void ValidateCrew(List<VesselPersonnel> crew)
        {
            if (crew == null)
                throw new BusinessRuleValidationException("Crew list is required");

            if (crew.Count == 0)
                throw new BusinessRuleValidationException("At least one crew member is required");
        }

        private static void ValidateVesselTypeId(VesselTypeId vesselTypeId)
        {
            if (vesselTypeId == null)
                throw new BusinessRuleValidationException("VesselType is required");
        }

        public IReadOnlyList<VesselPersonnel> GetCrew()
        {
            return this.Crew.AsReadOnly();
        }

        public IReadOnlyList<VesselPersonnel> GetSafetyCrew()
        {
            return this.SafetyCrew.AsReadOnly();
        }
    }
}