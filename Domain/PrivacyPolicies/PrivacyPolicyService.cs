using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using PortManagement.Domain.Shared;
using PortManagement.Domain.PrivacyPolicies;

namespace PortManagement.Domain.PrivacyPolicies
{
    public class PrivacyPolicyService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IPrivacyPolicyRepository _policyRepo;
        private readonly IUserPolicyAcceptanceRepository _acceptanceRepo;

        public PrivacyPolicyService(
            IUnitOfWork unitOfWork,
            IPrivacyPolicyRepository policyRepo,
            IUserPolicyAcceptanceRepository acceptanceRepo)
        {
            this._unitOfWork = unitOfWork;
            this._policyRepo = policyRepo;
            this._acceptanceRepo = acceptanceRepo;
        }

        public async Task<PrivacyPolicyDto> GetCurrentPolicyAsync()
        {
            var policy = await _policyRepo.GetActiveAsync();
            return policy != null ? ToDto(policy) : null;
        }

        public async Task<List<PrivacyPolicyDto>> GetHistoryAsync()
        {
            var policies = await _policyRepo.GetHistoryAsync();
            return policies.Select(ToDto).ToList();
        }

        public async Task<PrivacyPolicyDto> CreatePolicyAsync(CreatePrivacyPolicyDto dto, string createdBy)
        {
            // Check if version already exists
            var existing = await _policyRepo.GetByVersionAsync(dto.Version);
            if (existing != null)
                throw new BusinessRuleValidationException($"Policy version {dto.Version} already exists.");

            // Deactivate current active policy
            var currentActive = await _policyRepo.GetActiveAsync();
            if (currentActive != null)
            {
                currentActive.Deactivate();
                await _policyRepo.UpdateAsync(currentActive);
            }

            // Create new policy
            var policy = new PrivacyPolicy(
                new PrivacyPolicyId(Guid.NewGuid()),
                dto.Version,
                dto.Content,
                dto.EffectiveDate,
                createdBy
            );

            await _policyRepo.AddAsync(policy);
            await _unitOfWork.CommitAsync();

            return ToDto(policy);
        }

        public async Task<PolicyAcceptanceStatusDto> CheckAcceptanceAsync(string userId)
        {
            var activePolicy = await _policyRepo.GetActiveAsync();
            if (activePolicy == null)
            {
                return new PolicyAcceptanceStatusDto
                {
                    HasAccepted = true, // No policy = no need to accept
                    ActivePolicyId = null,
                    ActivePolicyVersion = null,
                    AcceptedAt = null
                };
            }

            var acceptance = await _acceptanceRepo.GetByUserAndPolicyAsync(userId, activePolicy.Id);
            
            return new PolicyAcceptanceStatusDto
            {
                HasAccepted = acceptance != null,
                ActivePolicyId = activePolicy.Id.AsGuid(),
                ActivePolicyVersion = activePolicy.Version,
                AcceptedAt = acceptance?.AcceptedAt
            };
        }

        public async Task<bool> AcceptPolicyAsync(string userId, AcceptPolicyDto dto)
        {
            var policyId = new PrivacyPolicyId(dto.PrivacyPolicyId);
            var policy = await _policyRepo.GetByIdAsync(policyId);
            
            if (policy == null)
                throw new BusinessRuleValidationException("Privacy policy not found.");

            if (!policy.IsActive)
                throw new BusinessRuleValidationException("This policy is no longer active.");

            // Check if already accepted
            var existing = await _acceptanceRepo.GetByUserAndPolicyAsync(userId, policyId);
            if (existing != null)
                return true; // Already accepted

            // Create acceptance record
            var acceptance = new UserPolicyAcceptance(
                new UserPolicyAcceptanceId(Guid.NewGuid()),
                userId,
                policyId,
                dto.IpAddress
            );

            await _acceptanceRepo.AddAsync(acceptance);
            await _unitOfWork.CommitAsync();

            return true;
        }

        private PrivacyPolicyDto ToDto(PrivacyPolicy policy)
        {
            return new PrivacyPolicyDto
            {
                Id = policy.Id.AsGuid(),
                Version = policy.Version,
                Content = policy.Content,
                EffectiveDate = policy.EffectiveDate,
                CreatedBy = policy.CreatedBy,
                CreatedAt = policy.CreatedAt,
                IsActive = policy.IsActive
            };
        }
    }
}
