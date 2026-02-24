import { WeeklyData, Project } from "@/types/project";

// Helper function to calculate scores based on 1.25 per section (max 5)
const calculateWeeklyRating = (weeklyCall: number, weeklyUpdate: number, testing: number, codeReview: number) => {
  const total = weeklyCall + weeklyUpdate + testing + codeReview;
  return {
    weeklyUpdate: weeklyUpdate * 1.25,
    weeklyCall: weeklyCall * 1.25,
    testing: testing * 1.25,
    codeReview: codeReview * 1.25,
    averageRating: total * 1.25
  };
};

// Helper function to get dates for previous weeks
const getPreviousWeekRange = (weeksBack: number): { startDate: Date; endDate: Date; weekRange: string } => {
  const today = new Date();
  const currentDay = today.getDay();
  const diff = currentDay === 0 ? -6 : 1 - currentDay; // Get Monday of current week
  
  const currentWeekStart = new Date(today);
  currentWeekStart.setDate(today.getDate() + diff);
  
  // Go back the specified number of weeks
  const targetWeekStart = new Date(currentWeekStart);
  targetWeekStart.setDate(currentWeekStart.getDate() - (weeksBack * 7));
  
  const targetWeekEnd = new Date(targetWeekStart);
  targetWeekEnd.setDate(targetWeekStart.getDate() + 6);
  
  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-GB', { 
      day: '2-digit', 
      month: 'short' 
    });
  };
  
  return {
    startDate: targetWeekStart,
    endDate: targetWeekEnd,
    weekRange: `${formatDate(targetWeekStart)} - ${formatDate(targetWeekEnd)}`
  };
};

export const generateDummyHistoryData = (): WeeklyData[] => {
  const historyData: WeeklyData[] = [];
  
  // Generate 8 weeks of dummy data
  for (let weekIndex = 1; weekIndex <= 8; weekIndex++) {
    const { startDate, endDate, weekRange } = getPreviousWeekRange(weekIndex);
    
    // Create projects for this week (varying number 5-12 projects per week)
    const projectCount = Math.floor(Math.random() * 8) + 5;
    const projects: Project[] = [];
    
    for (let i = 0; i < projectCount; i++) {
      const projectNames = [
        "E-Commerce Platform", "Mobile Banking App", "Customer Portal", "Inventory Management",
        "HR Management Portal", "Analytics Dashboard", "Content Management System", "Learning Management System",
        "Event Management Platform", "AI Chatbot Integration", "Blockchain Wallet App", "IoT Dashboard",
        "Video Streaming Platform", "Supply Chain Tracker", "Digital Marketing Platform", "Healthcare Portal",
        "Financial Planning App", "Social Media Dashboard", "Real Estate CRM", "Food Delivery System"
      ];
      
      const categories = ["TNM", "Fixed Bid", "Maintenance", "R&D", "Internal"] as const;
      const stages = ["Development", "Testing", "UAT", "Deployment", "Maintenance", "On Hold"] as const;
      const managers = ["Rithik", "Yash", "Murtuza", "Pratham", "Neethu", "Shazia"] as const;
      const techStacks = [
        ["React", "Node.js", "MongoDB"],
        ["Vue.js", "Laravel", "MySQL"],
        ["Angular", "Spring Boot", "PostgreSQL"],
        ["React Native", "Express", "Redis"],
        ["Python", "Django", "PostgreSQL"],
        ["Next.js", "Strapi", "MongoDB"]
      ];
      
      // Random scoring (0-4 for each section, then * 1.25 to get max 5)
      const weeklyCallScore = Math.floor(Math.random() * 5);
      const weeklyUpdateScore = Math.floor(Math.random() * 5);
      const testingScore = Math.floor(Math.random() * 5);
      const codeReviewScore = Math.floor(Math.random() * 5);
      
      const project: Project = {
        id: `week-${weekIndex}-project-${i}`,
        name: `${projectNames[i % projectNames.length]} (W-${weekIndex})`,
        description: `Historical project data from ${weekRange}`,
        category: categories[Math.floor(Math.random() * categories.length)],
        stage: stages[Math.floor(Math.random() * stages.length)],
        manager: managers[Math.floor(Math.random() * managers.length)],
        role: Math.random() > 0.5 ? "Project Manager" : "Project Coordinator",
        developers: [`Dev ${String.fromCharCode(65 + i)}`, `Dev ${String.fromCharCode(66 + i)}`],
        testers: i % 3 === 0 ? ["Sarah Wilson"] : i % 3 === 1 ? ["Alex Rodriguez"] : [],
        techStack: techStacks[Math.floor(Math.random() * techStacks.length)],
        
        // Status based on scores
        weeklyCall: { 
          status: weeklyCallScore >= 3 ? "done" : weeklyCallScore >= 1 ? "pending" : "not-done",
          remarks: weeklyCallScore < 2 ? "Client unavailable" : undefined
        },
        weeklyUpdatesNew: { 
          status: weeklyUpdateScore >= 3 ? "done" : weeklyUpdateScore >= 1 ? "task-updates-done" : "not-done",
          remarks: weeklyUpdateScore < 2 ? "Delayed updates" : undefined
        },
        codeReviewTesting: { 
          status: codeReviewScore >= 3 && testingScore >= 3 ? "code-review-done" : 
                  codeReviewScore >= 3 ? "code-review-done" : 
                  testingScore >= 3 ? "code-review-not-needed" : "code-review-not-needed"
        },
        testing: { 
          status: testingScore >= 3 ? "testing-done" : testingScore >= 1 ? "testing-not-done" : "testing-not-needed",
          testedBy: testingScore >= 3 ? "Sarah Wilson" : undefined
        },
        
        // Rating with 1.25 multiplier system
        weeklyRating: calculateWeeklyRating(weeklyCallScore, weeklyUpdateScore, testingScore, codeReviewScore),
        
        remarks: `Historical project status from ${weekRange}`,
        isArchived: true,
        createdAt: new Date(startDate.getTime() - (Math.random() * 30 * 24 * 60 * 60 * 1000)), // Random date within past month
        updatedAt: endDate
      };
      
      projects.push(project);
    }
    
    historyData.push({
      weekRange,
      startDate,
      endDate,
      projects,
      isActive: false
    });
  }
  
  return historyData.reverse(); // Most recent first
};

// Archive data structure: Years > Months > Weeks
export interface ArchiveMonth {
  month: string;
  monthNumber: number;
  year: number;
  weeks: WeeklyData[];
}

export interface ArchiveYear {
  year: number;
  months: ArchiveMonth[];
  totalProjects: number;
}

export const generateArchiveData = (): ArchiveYear[] => {
  const archiveData: ArchiveYear[] = [];
  const currentYear = new Date().getFullYear();
  
  // Generate data starting from August 2025 to current date
  const startYear = 2025;
  const startMonth = 7; // August (0-indexed)
  
  for (let year = startYear; year <= currentYear; year++) {
    const months: ArchiveMonth[] = [];
    let yearTotalProjects = 0;
    
    // Determine start and end months for this year
    const monthStart = year === startYear ? startMonth : 0;
    const monthEnd = year === currentYear ? new Date().getMonth() : 11;
    
    // Generate data for each month
    for (let monthIndex = monthStart; monthIndex <= monthEnd; monthIndex++) {
      const monthNames = [
        "January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December"
      ];
      
      const weeks: WeeklyData[] = [];
      let monthTotalProjects = 0;
      
      // Generate 4-5 weeks per month
      const weeksInMonth = Math.floor(Math.random() * 2) + 4; // 4 or 5 weeks
      
      for (let weekIndex = 0; weekIndex < weeksInMonth; weekIndex++) {
        const weekStart = new Date(year, monthIndex, (weekIndex * 7) + 1);
        const weekEnd = new Date(year, monthIndex, (weekIndex * 7) + 7);
        
        const formatDate = (date: Date) => {
          return date.toLocaleDateString('en-GB', { 
            day: '2-digit', 
            month: 'short' 
          });
        };
        
        // Generate projects for this week (3-8 projects)
        const projectCount = Math.floor(Math.random() * 6) + 3;
        const projects: Project[] = [];
        
        for (let projectIndex = 0; projectIndex < projectCount; projectIndex++) {
          const projectId = `${year}-${monthIndex + 1}-${weekIndex + 1}-${projectIndex + 1}`;
          
          // Generate project similar to history data but for archive
          const project: Project = {
            id: projectId,
            name: `Archive Project ${projectId}`,
            description: `Archived project from ${monthNames[monthIndex]} ${year}`,
            category: ["TNM", "Fixed Bid", "Maintenance", "R&D", "Internal"][Math.floor(Math.random() * 5)] as any,
            stage: ["Development", "Testing", "UAT", "Deployment", "Maintenance"][Math.floor(Math.random() * 5)] as any,
            manager: ["Rithik", "Yash", "Murtuza", "Pratham", "Neethu"][Math.floor(Math.random() * 5)],
            role: Math.random() > 0.5 ? "Project Manager" : "Project Coordinator",
            developers: [`Dev ${projectIndex + 1}`, `Dev ${projectIndex + 2}`],
            testers: Math.random() > 0.5 ? ["Tester A"] : [],
            techStack: ["React", "Node.js", "MongoDB"],
            
            weeklyCall: { status: "done" },
            weeklyUpdatesNew: { status: "done" },
            codeReviewTesting: { status: "code-review-done" },
            testing: { status: "testing-done" },
                        
            weeklyRating: calculateWeeklyRating(4, 4, 4, 4), // All high scores for archived
            
            remarks: `Completed project from ${monthNames[monthIndex]} ${year}`,
            isArchived: true,
            createdAt: weekStart,
            updatedAt: weekEnd
          };
          
          projects.push(project);
        }
        
        weeks.push({
          weekRange: `${formatDate(weekStart)} - ${formatDate(weekEnd)}`,
          startDate: weekStart,
          endDate: weekEnd,
          projects,
          isActive: false
        });
        
        monthTotalProjects += projectCount;
      }
      
      months.push({
        month: monthNames[monthIndex],
        monthNumber: monthIndex + 1,
        year,
        weeks
      });
      
      yearTotalProjects += monthTotalProjects;
    }
    
    archiveData.push({
      year,
      months,
      totalProjects: yearTotalProjects
    });
  }
  
  return archiveData;
};