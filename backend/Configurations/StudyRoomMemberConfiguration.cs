using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using StudySphere.Api.Models;

namespace StudySphere.Api.Configurations;

public class StudyRoomMemberConfiguration : IEntityTypeConfiguration<StudyRoomMember>
{
    public void Configure(EntityTypeBuilder<StudyRoomMember> builder)
    {
        builder.ToTable("study_room_members");
        builder.HasKey(x => new { x.StudyRoomId, x.UserId });
        builder.Property(x => x.JoinedAtUtc).IsRequired();

        builder.HasOne(x => x.StudyRoom)
            .WithMany(r => r.Members)
            .HasForeignKey(x => x.StudyRoomId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(x => x.User)
            .WithMany(u => u.StudyRoomMemberships)
            .HasForeignKey(x => x.UserId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
