import { Timestamp } from "firebase/firestore";

export type StatusType = "completed" | "in-progress" | "pending" | "on-hold";
export type ProjectCategory = "TNM" | "Fixed Bid" | "Maintenance" | "R&D" | "Internal";
export type ProjectStage = "Design Phase" | "Development" | "Testing" | "UAT" | "Deployment" | "Maintenance" | "On Hold";

// Enhanced status types for new requirements
export interface WeeklyCallStatus {
  status: "done" | "not-done" | "pending" | "call-not-needed" | "client-not-available" | "usually-call-not-happen" | "daily-call";
  remarks?: string;
  meetingDate?: string;
  date?: Date
}

export interface WeeklyUpdatesStatus {
  status: "done" | "not-done" | "task-updates-done" | "no-work" | "work-pending";
  remarks?: string;
}

export interface CodeReviewTestingStatus {
  status: "code-review-done" | "code-review-not-done" | "code-review-not-needed";
  codeReviewRemarks?: string;
  testingRemarks?: string;
  reviewedBy?: string;
  testedBy?: string;
}

export interface TestingStatus {
  status: "testing-done" | "testing-not-done" | "testing-not-needed";
  remarks?: string;
  testedBy?: string;
}

export interface Employee {
  id: string;
  employee_name: string;
  email?: string | null;
  type: "Developer" | "Project_manager" | "Tester";
  techstack: string;
  status: "active" | "not active";
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  tags?: string[]; // added new field tags array to keep array 
  category: ProjectCategory; // TODO - Reference category collection
  stage: ProjectStage; // TODO - Reference category collection
  manager: string;
  role: "Project Manager" | "Project Coordinator";
  developers: string[]; // TODO - Reference employees collection
  testers: string[]; // TODO - Reference employees collection
  techStack: string[];

  // Enhanced status fields
  weeklyCall: WeeklyCallStatus;
  weeklyUpdatesNew: WeeklyUpdatesStatus;
  codeReviewTesting: CodeReviewTestingStatus;
  testing: TestingStatus;

  // Rating system (1-5 scale)
  weeklyRating: {
    weeklyUpdate: number;
    weeklyCall: number;
    testing: number;
    codeReview: number;
    averageRating: number;
  };

  remarks: string;
  adminRemarks?: string;
  isArchived: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Developer pool for searchable dropdown
export const DEVELOPER_POOL = [
  "John Smith", "Sarah Johnson", "Mike Chen", "Emma Davis", "Alex Rodriguez",
  "Lisa Kim", "David Park", "Anna Wilson", "Chris Brown", "Maya Patel",
  "Ryan Garcia", "Sophie Martin", "Kevin Lee", "Jessica Taylor",
  "Dev A", "Dev B", "Dev C", "Dev D", "Dev E", "Dev F", "Dev G",
  "Dev H", "Dev I", "Dev J", "Dev K", "Dev L", "Dev M", "Dev N",
  "Dev O", "Dev P", "Dev Q", "Dev R", "Dev S", "Dev T", "Dev U"
];

export type DeveloperName = typeof DEVELOPER_POOL[number];

export interface ProjectHistory {
  id: string;
  projectId: string;
  changes: {
    field: string;
    oldValue: any;
    newValue: any;
  }[];
  timestamp: Date;
  editedBy: string;
}

// Rating system using 1.25 per section (max 5)
export const calculateNewWeeklyRating = (scores: {
  weeklyCall: number; // 0-4
  weeklyUpdate: number; // 0-4  
  testing: number; // 0-4
  codeReview: number; // 0-4
}) => {
  const { weeklyCall, weeklyUpdate, testing, codeReview } = scores;

  return {
    weeklyUpdate: weeklyUpdate * 1.25,
    weeklyCall: weeklyCall * 1.25,
    testing: testing * 1.25,
    codeReview: codeReview * 1.25,
    averageRating: (weeklyCall + weeklyUpdate + testing + codeReview) * 1.25
  };
};

export interface WeeklyData {
  id?: string;
  weekRange: string;
  startDate: Date;
  endDate: Date;
  projects: Project[];
  isActive: boolean;
}

export const PM_PC_NAMES = [
  "Rithik",
  "Yash",
  "Murtuza",
  "Pratham",
  "Neethu",
  "Shazia"
] as const;

export type PMPCName = typeof PM_PC_NAMES[number];

export type GetAllProjectsOptions = {
  showArchived?: Boolean;
  employee_name?: string | null;
}

export type GetAllEmployeesOptions = {
  inactive?: Boolean
}

export type GetWeeklyDataOptions = {
  isActive?: Boolean;
  loggedInEmployeeName?: string
}

export type PartialKey<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;
