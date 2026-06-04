using Microsoft.EntityFrameworkCore;
using StudySphere.Api.Data;
using StudySphere.Api.Interfaces;
using StudySphere.Api.Models;

namespace StudySphere.Api.Repositories;

public class AuthRepository(AppDbContext dbContext) : IAuthRepository
{
    public Task<AppUser?> GetByEmailAsync(string email, CancellationToken cancellationToken = default)
    {
        return dbContext.Users.FirstOrDefaultAsync(
            u => u.Email == email.Trim().ToLowerInvariant(),
            cancellationToken);
    }

    public async Task AddAsync(AppUser user, CancellationToken cancellationToken = default)
    {
        await dbContext.Users.AddAsync(user, cancellationToken);
    }

    public Task SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        return dbContext.SaveChangesAsync(cancellationToken);
    }
}
