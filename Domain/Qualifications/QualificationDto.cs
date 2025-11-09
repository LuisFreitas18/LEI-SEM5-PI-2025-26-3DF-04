using System;

namespace PortManagement.Domain.Qualifications
{
    public class QualificationDto
    {
        public Guid InternalId { get; set; }
        public string Code { get; set; }
        public string Name { get; set; }

        public QualificationDto() { }

        public QualificationDto(Guid internalId, string code, string name)
        {
            InternalId = internalId;
            Code = code;
            Name = name;
        }
    }

    public class CreatingQualificationDto
    {
        public string Code { get; set; }
        public string Name { get; set; }

        public CreatingQualificationDto() { }

        public CreatingQualificationDto(string code, string name)
        {
            Code = code;
            Name = name;
        }
    }
}