using System.Threading.Tasks;
using System.Collections.Generic;
using System.Linq;
using PortManagement.Domain.Shared;

namespace PortManagement.Domain.StaffMembers
{
    public class StaffMemberService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IStaffMemberRepository _repo;

        public StaffMemberService(IUnitOfWork unitOfWork, IStaffMemberRepository repo)
        {
            _unitOfWork = unitOfWork;
            _repo = repo;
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

            var id = new StaffId(System.Guid.NewGuid().ToString());
            var shortName = new ShortName(dto.ShortName);
            var email = new StaffEmail(dto.Email);
            var phone = new StaffPhone(dto.Phone);
            var window = new OperationalWindow(dto.StartDay, dto.EndDay, dto.StartHour, dto.EndHour);

            var staff = new StaffMember(id, shortName, email, phone, window);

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

        public async Task<List<StaffMemberDto>> SearchAsync(string shortName)
        {
            var list = await _repo.SearchByShortNameAsync(shortName);
            return list.ConvertAll(ToDto);
        }

        private static StaffMemberDto ToDto(StaffMember s)
        {
            var qualifications = s.GetQualifications()
                .Select(q => new PortManagement.Domain.Qualifications.CreatingQualificationDto(q.Code, q.Name?.ToString()))
                .ToList();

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
                Qualifications = qualifications
            };
        }
    }
}
