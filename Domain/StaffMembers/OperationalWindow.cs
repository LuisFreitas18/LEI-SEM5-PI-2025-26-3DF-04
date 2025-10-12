using System;
using PortManagement.Domain.Shared;

namespace PortManagement.Domain.StaffMembers
{
    public class OperationalWindow : IValueObject
    {
        public DayOfWeek StartDay { get; private set; }
        public DayOfWeek EndDay { get; private set; }
        public TimeSpan StartHour { get; private set; }
        public TimeSpan EndHour { get; private set; }

        public OperationalWindow(DayOfWeek startDay, DayOfWeek endDay, TimeSpan startHour, TimeSpan endHour)
        {
            if (endDay < startDay)
                throw new BusinessRuleValidationException("End day cannot be before start day.");
            if (endHour <= startHour)
                throw new BusinessRuleValidationException("End hour must be after start hour.");

            StartDay = startDay;
            EndDay = endDay;
            StartHour = startHour;
            EndHour = endHour;
        }

        public override string ToString()
            => $"{StartDay}-{EndDay}: {StartHour:hh\\:mm}-{EndHour:hh\\:mm}";
    }
}
