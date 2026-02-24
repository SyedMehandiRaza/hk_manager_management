import { Timestamp } from "firebase/firestore";

export const getCurrentWeekRange = (date: Date = new Date()): {
  startDate: Date;
  endDate: Date;
  weekRange: string;
} => {
  const currentDate = new Date(date);
  const dayOfWeek = currentDate.getDay();
  const startDate = new Date(currentDate);

  // Calculate start of week (Monday)
  const diff = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  startDate.setDate(currentDate.getDate() + diff);

  // Calculate end of week: Saturday normally, but Friday on 2nd and 4th Saturdays
  let endDate = new Date(startDate);
  // Tentative Saturday for this week (Mon + 5)
  const saturday = new Date(startDate);
  saturday.setDate(startDate.getDate() + 5);
  // Determine if this Saturday is the 2nd or 4th Saturday of the month
  const firstOfMonth = new Date(saturday.getFullYear(), saturday.getMonth(), 1);
  const firstDay = firstOfMonth.getDay(); // 0=Sun ... 6=Sat
  const firstSaturdayDate = ((6 - firstDay + 7) % 7) + 1;
  const nthSaturday = Math.floor((saturday.getDate() - firstSaturdayDate) / 7) + 1;
  endDate = (nthSaturday === 2 || nthSaturday === 4)
    ? new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate() + 4)
    : saturday;

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short'
    });
  };

  const weekRange = `Week (${formatDate(startDate)} - ${formatDate(endDate)})`;

  return { startDate, endDate, weekRange };
};

export const isNewWeek = (lastWeekDate: Date): boolean => {
  const currentWeek = getCurrentWeekRange();
  const lastWeek = getCurrentWeekRange(lastWeekDate);

  return currentWeek.startDate.getTime() !== lastWeek.startDate.getTime();
};

export const isFriday = (date: Date = new Date()): boolean => {
  return date.getDay() === 5;
};

// Generate last 8 weeks in ascending order
export const getLast8Weeks = (): Array<{ startDate: Date; endDate: Date; weekRange: string; }> => {
  const weeks = [];
  const today = new Date();

  for (let i = 7; i >= 0; i--) {
    const weekDate = new Date(today);
    weekDate.setDate(today.getDate() - (i * 7));
    weeks.push(getCurrentWeekRange(weekDate));
  }

  return weeks;
};

// Get all unique years from project dates
export const getAvailableYears = (projects: any[]): number[] => {
  const years = new Set<number>();
  projects.forEach(project => {
    if (project.createdAt) {
      years.add(new Date(project.createdAt).getFullYear());
    }
    if (project.updatedAt) {
      years.add(new Date(project.updatedAt).getFullYear());
    }
  });
  return Array.from(years).sort((a, b) => b - a);
};

// Get all unique months for a given year
export const getAvailableMonths = (projects: any[], year: number): number[] => {
  const months = new Set<number>();
  projects.forEach(project => {
    const dates = [project.createdAt, project.updatedAt].filter(Boolean);
    dates.forEach(date => {
      const d = new Date(date);
      if (d.getFullYear() === year) {
        months.add(d.getMonth());
      }
    });
  });
  return Array.from(months).sort((a, b) => a - b);
};

export const toISO = (date: Date | Timestamp): string => {
  const d = date instanceof Timestamp ? date.toDate() : date;
  return d.toISOString();
};

interface SecondsNano {
  seconds: number;
  nanoseconds: number;
}

export const normalizeDate = (
  value: Date | Timestamp | SecondsNano
): Date => {
  if (value instanceof Timestamp) {
    return value.toDate()
  }

  if ("seconds" in value) {
    return new Date(value.seconds * 1000)
  }

  return value
}