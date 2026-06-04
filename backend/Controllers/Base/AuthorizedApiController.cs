using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using StudySphere.Api.Exceptions;

namespace StudySphere.Api.Controllers.Base;

[ApiController]
[Authorize]
public abstract class AuthorizedApiController : ControllerBase
{
    protected Guid GetCurrentUserId()
    {
        var userIdValue = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (!Guid.TryParse(userIdValue, out var userId))
        {
            throw new UnauthorizedException("Invalid user token.");
        }

        return userId;
    }
}
