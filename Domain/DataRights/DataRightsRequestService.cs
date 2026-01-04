using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using PortManagement.Domain.Shared;
using PortManagement.Domain.Users;
using PortManagement.Domain.PrivacyPolicies;

namespace PortManagement.Domain.DataRights
{
    public class DataRightsRequestService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IDataRightsRequestRepository _requestRepo;
        private readonly IUserRepository _userRepo;
        private readonly IUserPolicyAcceptanceRepository _acceptanceRepo;

        public DataRightsRequestService(
            IUnitOfWork unitOfWork,
            IDataRightsRequestRepository requestRepo,
            IUserRepository userRepo,
            IUserPolicyAcceptanceRepository acceptanceRepo)
        {
            _unitOfWork = unitOfWork;
            _requestRepo = requestRepo;
            _userRepo = userRepo;
            _acceptanceRepo = acceptanceRepo;
        }

        public async Task<DataRightsRequestDto> CreateRequestAsync(string userExternalId, string userEmail, CreateDataRightsRequestDto dto)
        {
            if (!Enum.TryParse<DataRightsRequestType>(dto.RequestType, true, out var requestType))
                throw new BusinessRuleValidationException($"Invalid request type: {dto.RequestType}");

            if (requestType == DataRightsRequestType.Access)
            {
                if (string.IsNullOrWhiteSpace(dto.ExportFormat))
                    throw new BusinessRuleValidationException("Export format is required for Access requests");

                var format = dto.ExportFormat.ToUpper();
                if (format != "JSON" && format != "PDF")
                    throw new BusinessRuleValidationException("Export format must be either JSON or PDF");
            }

            var request = new DataRightsRequest(
                userExternalId,
                userEmail,
                requestType,
                dto.Details,
                dto.ExportFormat
            );

            await _requestRepo.AddAsync(request);
            await _unitOfWork.CommitAsync();

            return ToDto(request);
        }

        public async Task<List<DataRightsRequestDto>> GetUserRequestsAsync(string userExternalId)
        {
            var requests = await _requestRepo.GetByUserExternalIdAsync(userExternalId);
            return requests.OrderByDescending(r => r.RequestDate).Select(ToDto).ToList();
        }

        public async Task<List<DataRightsRequestDto>> GetAllRequestsAsync()
        {
            var requests = await _requestRepo.GetAllAsync();
            return requests.OrderByDescending(r => r.RequestDate).Select(ToDto).ToList();
        }

        public async Task<UserPersonalDataDto> ExportUserDataAsync(string userExternalId)
        {
            try
            {
                Console.WriteLine($"[DataRightsService] Starting export for user: {userExternalId}");
                
                var user = await _userRepo.GetByExternalUserIdAsync(userExternalId);
                
                // If user doesn't exist in DB yet, return minimal data from auth provider
                if (user == null)
                {
                    Console.WriteLine($"[DataRightsService] User not in database, returning minimal auth data");
                    return new UserPersonalDataDto
                    {
                        ExportDate = DateTime.UtcNow.ToString("yyyy-MM-dd HH:mm:ss UTC"),
                        ExportFormat = "JSON",
                        UserInfo = new UserInfoDto
                        {
                            ExternalUserId = userExternalId,
                            Email = "Not available - authenticated via Auth0",
                            Name = "Not available",
                            Roles = new List<string>(),
                            Status = "Active (Auth0)",
                            RegistrationDate = DateTime.UtcNow,
                            LastLoginDate = null
                        },
                        PrivacyAcceptances = new List<PrivacyAcceptanceDto>(),
                        DataRightsRequests = new List<DataRightsRequestDto>(),
                        SystemUsage = new SystemUsageDto
                        {
                            TotalLogins = 0,
                            LastActivityDate = null,
                            PreferredLanguage = "en"
                        }
                    };
                }

                Console.WriteLine($"[DataRightsService] User found: {user.Email}");

                List<UserPolicyAcceptance> acceptances;
                try
                {
                    acceptances = await _acceptanceRepo.GetByUserAsync(userExternalId) ?? new List<UserPolicyAcceptance>();
                    Console.WriteLine($"[DataRightsService] Found {acceptances.Count} policy acceptances");
                }
                catch (Exception ex)
                {
                    Console.WriteLine($"[DataRightsService] Error loading acceptances: {ex.Message}");
                    acceptances = new List<UserPolicyAcceptance>();
                }

                List<DataRightsRequest> requests;
                try
                {
                    requests = await _requestRepo.GetByUserExternalIdAsync(userExternalId) ?? new List<DataRightsRequest>();
                    Console.WriteLine($"[DataRightsService] Found {requests.Count} data rights requests");
                }
                catch (Exception ex)
                {
                    Console.WriteLine($"[DataRightsService] Error loading requests: {ex.Message}");
                    requests = new List<DataRightsRequest>();
                }

                var result = new UserPersonalDataDto
                {
                    ExportDate = DateTime.UtcNow.ToString("yyyy-MM-dd HH:mm:ss UTC"),
                    ExportFormat = "JSON",
                    UserInfo = new UserInfoDto
                    {
                        ExternalUserId = user.ExternalUserId ?? "",
                        Email = user.Email ?? "",
                        Name = user.Name ?? "",
                        Roles = user.Roles?.Select(r => r.ToString()).ToList() ?? new List<string>(),
                        Status = user.Status.ToString(),
                        RegistrationDate = user.CreatedAt,
                        LastLoginDate = user.LastLoginDate
                    },
                    PrivacyAcceptances = acceptances.Select(a => new PrivacyAcceptanceDto
                    {
                        PolicyVersion = a.PrivacyPolicy?.Version ?? "Unknown",
                        AcceptanceDate = a.AcceptedAt,
                        IpAddress = a.IpAddress ?? "Unknown"
                    }).ToList(),
                    DataRightsRequests = requests.Select(r => new DataRightsRequestDto
                    {
                        Id = r.Id.AsGuid(),
                        UserExternalId = r.UserExternalId,
                        UserEmail = r.UserEmail,
                        RequestType = r.RequestType.ToString(),
                        Status = r.Status.ToString(),
                        Details = r.Details,
                        ResponseMessage = r.ResponseMessage,
                        ExportFormat = r.ExportFormat,
                        RequestDate = r.RequestDate,
                        CompletionDate = r.CompletionDate
                    }).ToList(),
                    SystemUsage = new SystemUsageDto
                    {
                        TotalLogins = user.TotalLogins,
                        LastActivityDate = user.LastLoginDate,
                        PreferredLanguage = "en"
                    }
                };

                Console.WriteLine($"[DataRightsService] Export completed successfully");
                return result;
            }
            catch (Exception ex)
            {
                Console.WriteLine($"[DataRightsService] ERROR in ExportUserDataAsync: {ex.Message}");
                Console.WriteLine($"[DataRightsService] Stack trace: {ex.StackTrace}");
                if (ex.InnerException != null)
                {
                    Console.WriteLine($"[DataRightsService] Inner exception: {ex.InnerException.Message}");
                }
                throw;
            }
        }

        private DataRightsRequestDto ToDto(DataRightsRequest request)
        {
            return new DataRightsRequestDto
            {
                Id = request.Id.AsGuid(),
                UserExternalId = request.UserExternalId,
                UserEmail = request.UserEmail,
                RequestType = request.RequestType.ToString(),
                Status = request.Status.ToString(),
                Details = request.Details,
                ResponseMessage = request.ResponseMessage,
                ExportFormat = request.ExportFormat,
                RequestDate = request.RequestDate,
                CompletionDate = request.CompletionDate
            };
        }

        // Admin methods for processing requests
        public async Task<DataRightsRequestDto> MarkAsInReviewAsync(Guid requestId)
        {
            var id = new DataRightsRequestId(requestId);
            var request = await _requestRepo.GetByIdAsync(id);
            
            if (request == null)
                throw new BusinessRuleValidationException("Data rights request not found.");

            request.MarkAsInReview();
            await _unitOfWork.CommitAsync();

            return ToDto(request);
        }

        public async Task<DataRightsRequestDto> CompleteRequestAsync(Guid requestId, string responseMessage)
        {
            var id = new DataRightsRequestId(requestId);
            var request = await _requestRepo.GetByIdAsync(id);
            
            if (request == null)
                throw new BusinessRuleValidationException("Data rights request not found.");

            if (string.IsNullOrWhiteSpace(responseMessage))
                throw new BusinessRuleValidationException("Response message is required.");

            // If Access request, generate export automatically (silently)
            if (request.RequestType == DataRightsRequestType.Access)
            {
                try
                {
                    Console.WriteLine($"[DataRightsService] Generating automatic export for Access request {requestId}");
                    var exportData = await ExportUserDataAsync(request.UserExternalId);
                    Console.WriteLine($"[DataRightsService] Export generated successfully for user {request.UserExternalId}");
                }
                catch (Exception ex)
                {
                    Console.WriteLine($"[DataRightsService] Error generating export: {ex.Message}");
                    // Don't modify response message - export will be available via retry or manual request
                }
            }
            // If Rectification request, apply the changes to user data
            else if (request.RequestType == DataRightsRequestType.Rectification)
            {
                try
                {
                    Console.WriteLine($"[DataRightsService] Applying rectification changes for request {requestId}");
                    await ApplyRectificationChangesAsync(request);
                    Console.WriteLine($"[DataRightsService] Rectification applied successfully");
                }
                catch (Exception ex)
                {
                    Console.WriteLine($"[DataRightsService] Error applying rectification: {ex.Message}");
                    // Continue - admin can manually apply changes
                }
            }
            // If Erasure request, delete the requested data fields
            else if (request.RequestType == DataRightsRequestType.Erasure)
            {
                try
                {
                    Console.WriteLine($"[DataRightsService] Applying erasure changes for request {requestId}");
                    await ApplyErasureChangesAsync(request);
                    Console.WriteLine($"[DataRightsService] Erasure applied successfully");
                }
                catch (Exception ex)
                {
                    Console.WriteLine($"[DataRightsService] Error applying erasure: {ex.Message}");
                    // Continue - admin can manually apply changes
                }
            }

            request.MarkAsCompleted(responseMessage);
            await _unitOfWork.CommitAsync();

            return ToDto(request);
        }

        private async Task ApplyRectificationChangesAsync(DataRightsRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.Details))
                return;

            var user = await _userRepo.GetByExternalUserIdAsync(request.UserExternalId);
            if (user == null)
            {
                Console.WriteLine($"[DataRightsService] User not found for rectification: {request.UserExternalId}");
                return;
            }

            Console.WriteLine($"[DataRightsService] Parsing rectification details:\n{request.Details}");

            // Parse structured details from modal submission
            // Format: "SPECIFIC FIELDS TO CORRECT:\n\n• Email Address:\n  Current: \"old@example.com\"\n  Correct to: \"new@example.com\"\n\n• Full Name:\n  Current: \"Old Name\"\n  Correct to: \"New Name\""
            
            string newEmail = null;
            string newName = null;

            var lines = request.Details.Split('\n');
            for (int i = 0; i < lines.Length; i++)
            {
                var line = lines[i].Trim();
                
                // Check if this is an Email Address field (must start with bullet)
                if (line.StartsWith("•") && line.Contains("Email"))
                {
                    Console.WriteLine($"[DataRightsService] Found Email field at line {i}");
                    // Find the "Correct to:" line
                    for (int j = i + 1; j < Math.Min(i + 5, lines.Length); j++)
                    {
                        var checkLine = lines[j].Trim();
                        if (checkLine.Contains("Correct to:"))
                        {
                            Console.WriteLine($"[DataRightsService] Found 'Correct to:' at line {j}: {checkLine}");
                            // Extract value between quotes
                            var startIdx = checkLine.IndexOf('"');
                            if (startIdx >= 0)
                            {
                                var endIdx = checkLine.IndexOf('"', startIdx + 1);
                                if (endIdx > startIdx)
                                {
                                    newEmail = checkLine.Substring(startIdx + 1, endIdx - startIdx - 1);
                                    Console.WriteLine($"[DataRightsService] ✅ Parsed new email: {newEmail}");
                                }
                                else
                                {
                                    Console.WriteLine($"[DataRightsService] ❌ Could not find closing quote for email");
                                }
                            }
                            else
                            {
                                Console.WriteLine($"[DataRightsService] ❌ Could not find opening quote for email");
                            }
                            break;
                        }
                    }
                }
                
                // Check if this is a Full Name field (must start with bullet)
                if (line.StartsWith("•") && line.Contains("Full Name"))
                {
                    Console.WriteLine($"[DataRightsService] Found Full Name field at line {i}");
                    // Find the "Correct to:" line
                    for (int j = i + 1; j < Math.Min(i + 5, lines.Length); j++)
                    {
                        var checkLine = lines[j].Trim();
                        if (checkLine.Contains("Correct to:"))
                        {
                            Console.WriteLine($"[DataRightsService] Found 'Correct to:' at line {j}: {checkLine}");
                            // Extract value between quotes
                            var startIdx = checkLine.IndexOf('"');
                            if (startIdx >= 0)
                            {
                                var endIdx = checkLine.IndexOf('"', startIdx + 1);
                                if (endIdx > startIdx)
                                {
                                    newName = checkLine.Substring(startIdx + 1, endIdx - startIdx - 1);
                                    Console.WriteLine($"[DataRightsService] ✅ Parsed new name: {newName}");
                                }
                                else
                                {
                                    Console.WriteLine($"[DataRightsService] ❌ Could not find closing quote for name");
                                }
                            }
                            else
                            {
                                Console.WriteLine($"[DataRightsService] ❌ Could not find opening quote for name");
                            }
                            break;
                        }
                    }
                }
            }

            // Apply changes
            if (!string.IsNullOrWhiteSpace(newEmail) || !string.IsNullOrWhiteSpace(newName))
            {
                Console.WriteLine($"[DataRightsService] Applying changes - Email: '{newEmail ?? "(unchanged)"}', Name: '{newName ?? "(unchanged)"}'");
                user.UpdateProfile(newEmail, newName);
                Console.WriteLine($"[DataRightsService] ✅ Successfully updated user profile");
            }
            else
            {
                Console.WriteLine($"[DataRightsService] ❌ No parseable changes found in rectification request");
            }
        }

        private async Task ApplyErasureChangesAsync(DataRightsRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.Details))
                return;

            var user = await _userRepo.GetByExternalUserIdAsync(request.UserExternalId);
            if (user == null)
            {
                Console.WriteLine($"[DataRightsService] User not found for erasure: {request.UserExternalId}");
                return;
            }

            Console.WriteLine($"[DataRightsService] Parsing erasure details:\n{request.Details}");

            // Parse structured details from modal submission
            // Format: "SPECIFIC FIELDS TO DELETE:\n\n• Full Name: Auth0 User\n• System Usage Statistics: 2 logins\n"
            
            bool deleteName = false;
            bool deleteSystemUsage = false;

            var lines = request.Details.Split('\n');
            foreach (var line in lines)
            {
                var trimmed = line.Trim();
                
                // Check if this is a Full Name deletion request
                if (trimmed.StartsWith("•") && trimmed.Contains("Full Name"))
                {
                    deleteName = true;
                    Console.WriteLine($"[DataRightsService] ✅ Marked for deletion: Full Name");
                }
                
                // Check if this is a System Usage deletion request
                if (trimmed.StartsWith("•") && (trimmed.Contains("System Usage") || trimmed.Contains("logins")))
                {
                    deleteSystemUsage = true;
                    Console.WriteLine($"[DataRightsService] ✅ Marked for deletion: System Usage");
                }
            }

            // Apply deletions
            if (deleteName)
            {
                Console.WriteLine($"[DataRightsService] Deleting name (current: '{user.Name}')");
                user.UpdateProfile(null, "[Deleted by user request]");
                Console.WriteLine($"[DataRightsService] ✅ Name deleted (new value: '{user.Name}')");
            }

            if (deleteSystemUsage)
            {
                Console.WriteLine($"[DataRightsService] Resetting login stats (current: {user.TotalLogins} logins)");
                user.ResetLoginStatistics();
                Console.WriteLine($"[DataRightsService] ✅ Login stats reset (new: {user.TotalLogins} logins)");
            }

            if (!deleteName && !deleteSystemUsage)
            {
                Console.WriteLine($"[DataRightsService] ❌ No parseable deletion requests found");
            }
        }

        public async Task<DataRightsRequestDto> RejectRequestAsync(Guid requestId, string reason)
        {
            var id = new DataRightsRequestId(requestId);
            var request = await _requestRepo.GetByIdAsync(id);
            
            if (request == null)
                throw new BusinessRuleValidationException("Data rights request not found.");

            if (string.IsNullOrWhiteSpace(reason))
                throw new BusinessRuleValidationException("Rejection reason is required.");

            request.MarkAsRejected(reason);
            await _unitOfWork.CommitAsync();

            return ToDto(request);
        }

        public async Task<DataRightsRequestDto> GetRequestByIdAsync(Guid requestId)
        {
            var id = new DataRightsRequestId(requestId);
            var request = await _requestRepo.GetByIdAsync(id);
            
            if (request == null)
                throw new BusinessRuleValidationException("Data rights request not found.");

            return ToDto(request);
        }
    }
}
