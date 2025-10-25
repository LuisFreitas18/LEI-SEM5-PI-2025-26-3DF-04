using System.Threading.Tasks;
using System.Collections.Generic;
using System.Linq;
using PortManagement.Domain.Shared;
using PortManagement.Domain.Qualifications;

namespace PortManagement.Domain.StaffMembers
{
    public class StaffMemberService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IStaffMemberRepository _repo;
        private readonly IQualificationRepository _qualRepo;

        public StaffMemberService(IUnitOfWork unitOfWork, IStaffMemberRepository repo, IQualificationRepository qualRepo)
        {
            _unitOfWork = unitOfWork;
            _repo = repo;
            _qualRepo = qualRepo;
        }

        public async Task<List<StaffMemberDto>> GetAllAsync()
        {
            var list = await _repo.GetAllAsync();
            return list.ConvertAll(ToDto);
        }

        public async Task<StaffMemberDto> GetByIdAsync(StaffId id)
        {
            var s = await _repo.GetByIdAsync(id);
            return s == null ? null : ToDto(s);
        }

        public async Task<StaffMemberDto> AddAsync(CreatingStaffMemberDto dto)
        {
            if (await _repo.ExistsWithEmailAsync(dto.Email))
                throw new BusinessRuleValidationException($"A staff member with email '{dto.Email}' already exists.");

            // Validate and fetch qualifications
            var qualifications = new List<Qualification>();
            foreach (var qualCode in dto.Qualifications ?? new List<string>())
            {
                var qual = await _qualRepo.GetByCodeAsync(qualCode);
                if (qual == null)
                    throw new BusinessRuleValidationException($"Qualification '{qualCode}' not found.");
                qualifications.Add(qual);
            }

            var id = new StaffId(System.Guid.NewGuid().ToString());
            var shortName = new ShortName(dto.ShortName);
            var email = new StaffEmail(dto.Email);
            var phone = new StaffPhone(dto.Phone);
            var window = new OperationalWindow(dto.StartDay, dto.EndDay, dto.StartHour, dto.EndHour);

            var staff = new StaffMember(id, shortName, email, phone, window);

            // Add qualifications to the staff member
            foreach (var qual in qualifications)
            {
                staff.AddQualification(qual);
            }

            await _repo.AddAsync(staff);
            await _unitOfWork.CommitAsync();

            return ToDto(staff);
        }

        public async Task<StaffMemberDto> UpdateAsync(EditingStaffMemberDto dto)
        {
            var staff = await _repo.GetByIdAsync(new StaffId(dto.Id));
            if (staff == null)
                return null;

            if (dto.Email != null && await _repo.ExistsWithEmailExceptIdAsync(dto.Email, staff.Id))
                throw new BusinessRuleValidationException($"A staff member with email '{dto.Email}' already exists.");

            // update fields through aggregate methods
            staff.ChangeShortName(new ShortName(dto.ShortName));
            staff.ChangeEmail(new StaffEmail(dto.Email));
            staff.ChangePhone(new StaffPhone(dto.Phone));
            staff.ChangeOperationalWindow(new OperationalWindow(dto.StartDay, dto.EndDay, dto.StartHour, dto.EndHour));

            await _unitOfWork.CommitAsync();
            return ToDto(staff);
        }

        public async Task<StaffMemberDto> AddQualificationAsync(string staffId, string qualificationCode)
        {
            var staff = await _repo.GetByIdAsync(new StaffId(staffId));
            if (staff == null)
                throw new BusinessRuleValidationException($"Staff member with ID '{staffId}' not found.");

            var qualification = await _qualRepo.GetByCodeAsync(qualificationCode);
            if (qualification == null)
                throw new BusinessRuleValidationException($"Qualification '{qualificationCode}' not found.");

            staff.AddQualification(qualification);

            await _unitOfWork.CommitAsync();
            return ToDto(staff);
        }

        public async Task<StaffMemberDto> RemoveQualificationAsync(string staffId, string qualificationCode)
        {
            var staff = await _repo.GetByIdAsync(new StaffId(staffId));
            if (staff == null)
                throw new BusinessRuleValidationException($"Staff member with ID '{staffId}' not found.");

            staff.RemoveQualification(new QualificationCode(qualificationCode));

            await _unitOfWork.CommitAsync();
            return ToDto(staff);
        }

        public async Task<List<StaffMemberDto>> SearchAsync(string shortName)
        {
            var list = await _repo.SearchByShortNameAsync(shortName);
            return list.ConvertAll(ToDto);
        }

        public async Task<List<StaffMemberDto>> SearchByFiltersAsync(string id, string name, string status, string qualificationCode)
        {
            var list = await _repo.SearchAsync(id, name, status, qualificationCode);
            return list.ConvertAll(ToDto);
        }

        public async Task<List<StaffMemberDto>> SearchByMultipleQualificationsAsync(string id, string name, string status, List<string> qualificationCodes, bool matchAll)
        {
            var list = await _repo.SearchByMultipleQualificationsAsync(id, name, status, qualificationCodes, matchAll);
            return list.ConvertAll(ToDto);
        }

        public async Task<StaffMemberDto> PatchAsync(PatchingStaffMemberDto dto)
        {
            var staff = await _repo.GetByIdAsync(new StaffId(dto.Id));
            if (staff == null)
                return null;

            if (!string.IsNullOrWhiteSpace(dto.Email) && await _repo.ExistsWithEmailExceptIdAsync(dto.Email, staff.Id))
                throw new BusinessRuleValidationException($"A staff member with email '{dto.Email}' already exists.");

            if (!string.IsNullOrWhiteSpace(dto.ShortName))
                staff.ChangeShortName(new ShortName(dto.ShortName));
            if (!string.IsNullOrWhiteSpace(dto.Email))
                staff.ChangeEmail(new StaffEmail(dto.Email));
            if (!string.IsNullOrWhiteSpace(dto.Phone))
                staff.ChangePhone(new StaffPhone(dto.Phone));
            if (dto.StartDay.HasValue && dto.EndDay.HasValue && dto.StartHour.HasValue && dto.EndHour.HasValue)
                staff.ChangeOperationalWindow(new OperationalWindow(dto.StartDay.Value, dto.EndDay.Value, dto.StartHour.Value, dto.EndHour.Value));

            // Qualifications: null = não mexe, [] = remove todas, lista = substitui
            if (dto.Qualifications != null)
            {
                if (dto.Qualifications.Count == 0)
                {
                    // Remove todas
                    staff.UpdateQualifications(new List<Qualification>());
                }
                else
                {
                    // Substitui pelas novas
                    var qualifications = new List<Qualification>();
                    foreach (var qualCode in dto.Qualifications)
                    {
                        var qual = await _qualRepo.GetByCodeAsync(qualCode);
                        if (qual == null)
                            throw new BusinessRuleValidationException($"Qualification '{qualCode}' not found.");
                        qualifications.Add(qual);
                    }
                    staff.UpdateQualifications(qualifications);
                }
            }

            // Status: null = não mexe
            if (!string.IsNullOrWhiteSpace(dto.Status))
            {
                var statusStr = dto.Status.Trim().ToLower();
                if (statusStr == "available") staff.SetAvailable();
                else if (statusStr == "unavailable") staff.SetUnavailable();
                else if (statusStr == "inactive") staff.Deactivate("Patched via API");
                else throw new BusinessRuleValidationException($"Invalid status '{dto.Status}'");
            }

            await _unitOfWork.CommitAsync();
            return ToDto(staff);
        }

        public async Task<bool> DeleteAsync(StaffId id)
        {
            var staff = await _repo.GetByIdAsync(id);
            if (staff == null)
                return false;

            _repo.Remove(staff);
            await _unitOfWork.CommitAsync();
            return true;
        }

        private static StaffMemberDto ToDto(StaffMember s)
        {
            var qualifications = s.GetQualifications()
                ?.Select(q => new PortManagement.Domain.Qualifications.CreatingQualificationDto(q.Code, q.Name?.ToString()))
                .ToList() ?? new List<PortManagement.Domain.Qualifications.CreatingQualificationDto>();

            return new StaffMemberDto
            {
                Id = s.Id.AsString(),
                ShortName = s.ShortName?.ToString(),
                Email = s.Email?.ToString(),
                Phone = s.Phone?.ToString(),
                StartDay = s.OperationalWindow?.StartDay ?? System.DayOfWeek.Monday,
                EndDay = s.OperationalWindow?.EndDay ?? System.DayOfWeek.Friday,
                StartHour = s.OperationalWindow?.StartHour ?? System.TimeSpan.Zero,
                EndHour = s.OperationalWindow?.EndHour ?? System.TimeSpan.Zero,
                Status = s.Status.ToString(),
                AuditTimestamp = s.AuditRecord?.DeactivationDate,
                AuditReason = s.AuditRecord?.Reason,
                Qualifications = qualifications,
                VesselVisitIds = s.VesselVisits.Select(vv => vv.Id.AsString()).ToList()
            };
        }
    }
}
