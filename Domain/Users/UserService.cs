using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.Extensions.Options;
using PortManagement.Domain.Shared;

namespace PortManagement.Domain.Users
{
    public class UserService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IUserRepository _repo;
        private readonly IActivationEmailSender _emailSender;
        private readonly ActivationOptions _activationOptions;

        public UserService(
            IUnitOfWork unitOfWork,
            IUserRepository repo,
            IActivationEmailSender emailSender,
            IOptions<ActivationOptions> activationOptions)
        {
            _unitOfWork = unitOfWork;
            _repo = repo;
            _emailSender = emailSender;
            _activationOptions = activationOptions?.Value ?? new ActivationOptions();
        }

        public async Task<List<UserDto>> GetAllAsync()
        {
            var list = await _repo.GetAllAsync();
            return list.ConvertAll(user => ToDto(user, includeActivationLink: false));
        }

        public async Task<UserDto> GetByExternalIdAsync(string externalUserId)
        {
            if (string.IsNullOrWhiteSpace(externalUserId))
                return null;

            var user = await _repo.GetByExternalUserIdAsync(externalUserId);
            return user == null ? null : ToDto(user, includeActivationLink: false);
        }

        public async Task<UserDto> AssignRolesAsync(AssignUserRolesDto dto)
        {
            if (dto == null)
                throw new BusinessRuleValidationException("Request payload cannot be null.");

            var roles = ParseRoles(dto.Roles);
            if (roles.Count == 0)
                throw new BusinessRuleValidationException("At least one valid role is required.");

            // Try to locate the user by IAM identifier first
            var user = await _repo.GetByExternalUserIdAsync(dto.UserId);
            var userByEmail = await _repo.GetByEmailAsync(dto.Email);

            // Prevent mixing different IAM identities on the same email
            if (user == null && userByEmail != null && !string.IsNullOrWhiteSpace(userByEmail.ExternalUserId) &&
                !string.Equals(userByEmail.ExternalUserId, dto.UserId, StringComparison.OrdinalIgnoreCase))
            {
                throw new BusinessRuleValidationException($"Email '{dto.Email}' is already assigned to another IAM user.");
            }

            // Fallback to email (first time the IAM id is not yet registered)
            if (user == null && userByEmail != null)
            {
                user = userByEmail;
                user.SetExternalUserId(dto.UserId);
            }

            // Prevent email collisions when updating an existing user
            if (user != null && userByEmail != null && userByEmail.Id.AsString() != user.Id.AsString())
            {
                throw new BusinessRuleValidationException($"Email '{dto.Email}' is already assigned to another IAM user.");
            }

            var isNewUser = user == null;
            if (isNewUser)
            {
                var newUser = new User(
                    new UserId(Guid.NewGuid()),
                    dto.UserId,
                    dto.Email,
                    dto.Name,
                    roles);

                var token = newUser.EnsureActivationToken(_activationOptions.TokenTtlHours);
                var activationLink = BuildActivationLink(token);

                await _repo.AddAsync(newUser);
                await _unitOfWork.CommitAsync();

                await _emailSender.SendActivationEmailAsync(newUser.Email, newUser.Name, activationLink);

                return ToDto(newUser, activationLink);
            }

            // Existing user: update metadata and roles
            user.UpdateProfile(dto.Email, dto.Name);
            user.AssignRoles(roles);

            string activationLinkForResponse = null;
            if (user.Status == UserStatus.Deactivated || dto.ResendActivationLink)
            {
                var token = user.EnsureActivationToken(_activationOptions.TokenTtlHours);
                activationLinkForResponse = BuildActivationLink(token);
                await _emailSender.SendActivationEmailAsync(user.Email, user.Name, activationLinkForResponse);
            }

            await _unitOfWork.CommitAsync();
            return ToDto(user, activationLinkForResponse);
        }

        public async Task<UserDto> ResendActivationAsync(string externalUserId)
        {
            var user = await _repo.GetByExternalUserIdAsync(externalUserId);
            if (user == null)
                return null;

            var token = user.EnsureActivationToken(_activationOptions.TokenTtlHours);
            var activationLink = BuildActivationLink(token);

            await _unitOfWork.CommitAsync();
            await _emailSender.SendActivationEmailAsync(user.Email, user.Name, activationLink);

            return ToDto(user, activationLink);
        }

        public async Task<UserDto> ActivateAsync(string token, string externalUserId, string email)
        {
            if (string.IsNullOrWhiteSpace(token))
                throw new BusinessRuleValidationException("Activation token is required.");

            var user = await _repo.GetByActivationTokenAsync(token);
            if (user == null)
                throw new BusinessRuleValidationException("Invalid activation link.");

            if (!user.ActivationTokenExpiresAt.HasValue || user.ActivationTokenExpiresAt <= DateTime.UtcNow)
                throw new BusinessRuleValidationException("Activation link has expired.");

            Console.WriteLine($"[ACTIVATION] Token belongs to user {user.Email} (ExternalUserId={user.ExternalUserId}). Authenticated sub={externalUserId}, email claim={email}");

            if (string.IsNullOrWhiteSpace(externalUserId) || !string.Equals(user.ExternalUserId, externalUserId, StringComparison.Ordinal))
            {
                var detail = $"Expected '{user.ExternalUserId}' but got '{externalUserId ?? "<null>"}'";
                throw new BusinessRuleValidationException($"Authenticated user does not match the activation link. {detail}");
            }

            if (!string.IsNullOrWhiteSpace(email) && !string.Equals(user.Email, email, StringComparison.OrdinalIgnoreCase))
                throw new BusinessRuleValidationException("Email does not match the activation link.");

            user.Activate();
            await _unitOfWork.CommitAsync();
            return ToDto(user, includeActivationLink: false);
        }

        public async Task<UserDto> ManualActivateAsync(string externalUserId)
        {
            if (string.IsNullOrWhiteSpace(externalUserId))
                throw new BusinessRuleValidationException("User ID is required.");

            var user = await _repo.GetByExternalUserIdAsync(externalUserId);
            if (user == null)
                throw new BusinessRuleValidationException("User not found.");

            if (user.Status == UserStatus.Active)
                throw new BusinessRuleValidationException("User is already active.");

            user.Activate();
            await _unitOfWork.CommitAsync();
            return ToDto(user, includeActivationLink: false);
        }

        private List<UserRole> ParseRoles(IEnumerable<string> roles)
        {
            var invalidRoles = new List<string>();
            var parsed = new List<UserRole>();

            foreach (var role in roles ?? Enumerable.Empty<string>())
            {
                if (Enum.TryParse<UserRole>(role, true, out var parsedRole))
                {
                    parsed.Add(parsedRole);
                }
                else
                {
                    invalidRoles.Add(role);
                }
            }

            if (invalidRoles.Count > 0)
            {
                throw new BusinessRuleValidationException($"Invalid roles: {string.Join(", ", invalidRoles)}");
            }

            return parsed.Distinct().ToList();
        }

        private string BuildActivationLink(string token)
        {
            var baseUrl = string.IsNullOrWhiteSpace(_activationOptions.BaseActivationUrl)
                ? "http://10.9.51.206:5173/activate"
                : _activationOptions.BaseActivationUrl.TrimEnd('/');

            var separator = baseUrl.Contains("?") ? "&" : "?";
            return $"{baseUrl}{separator}token={token}";
        }

        public async Task<UserDto> GetOrCreateFromAuth0Async(string externalUserId, string email, string name)
        {
            if (string.IsNullOrWhiteSpace(externalUserId))
                throw new BusinessRuleValidationException("External user ID is required.");

            Console.WriteLine($"[UserService] GetOrCreateFromAuth0 - ID: {externalUserId}, Email: {email ?? "null"}, Name: {name ?? "null"}");

            // Try to get existing user
            var user = await _repo.GetByExternalUserIdAsync(externalUserId);
            if (user != null)
            {
                Console.WriteLine($"[UserService] Existing user found: {user.Email}");
                
                // Update profile if email or name changed
                bool profileChanged = false;
                if (!string.IsNullOrWhiteSpace(email) && user.Email != email)
                {
                    profileChanged = true;
                    Console.WriteLine($"[UserService] Updating email from {user.Email} to {email}");
                }
                if (!string.IsNullOrWhiteSpace(name) && user.Name != name)
                {
                    profileChanged = true;
                    Console.WriteLine($"[UserService] Updating name from {user.Name} to {name}");
                }
                
                if (profileChanged)
                {
                    user.UpdateProfile(email, name);
                }
                
                // Update last login
                user.UpdateLastLogin();
                await _unitOfWork.CommitAsync();
                
                return ToDto(user, includeActivationLink: false);
            }

            // Create new user from Auth0 data
            Console.WriteLine($"[UserService] Creating new user");
            var newUser = new User(externalUserId, email, name);
            newUser.UpdateLastLogin();
            
            await _repo.AddAsync(newUser);
            await _unitOfWork.CommitAsync();

            Console.WriteLine($"[UserService] User created successfully: {newUser.Email}");
            return ToDto(newUser, includeActivationLink: false);
        }

        private UserDto ToDto(User user, bool includeActivationLink)
        {
            return ToDto(user, includeActivationLink ? BuildActivationLink(user.ActivationToken) : null);
        }

        private static UserDto ToDto(User user, string activationLink)
        {
            return new UserDto
            {
                Id = user.Id.AsString(),
                UserId = user.ExternalUserId,
                Email = user.Email,
                Name = user.Name,
                Roles = user.Roles.Select(r => r.ToString()).ToList(),
                Status = user.Status.ToString(),
                ActivationLink = activationLink
            };
        }
    }
}
