export interface ProjectTag {
  id: string;
  name: string;
  color: string;
  type: "category" | "stage" | "priority" | "custom";
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface TaggedProject {
  projectId: string;
  tagId: string;
  assignedAt: Date;
  assignedBy: string;
}

// Predefined system tags
export const SYSTEM_TAGS: Omit<ProjectTag, "id" | "createdAt" | "updatedAt">[] = [
  // Category Tags
  { name: "TNM", color: "#3B82F6", type: "category", isActive: true },
  { name: "Fixed Bid", color: "#10B981", type: "category", isActive: true },
  { name: "Maintenance", color: "#F59E0B", type: "category", isActive: true },
  { name: "R&D", color: "#8B5CF6", type: "category", isActive: true },
  { name: "Internal", color: "#6B7280", type: "category", isActive: true },
  
  // Stage Tags
  { name: "Design Phase", color: "#EC4899", type: "stage", isActive: true },
  { name: "Development", color: "#3B82F6", type: "stage", isActive: true },
  { name: "Testing", color: "#F59E0B", type: "stage", isActive: true },
  { name: "UAT", color: "#8B5CF6", type: "stage", isActive: true },
  { name: "Deployment", color: "#10B981", type: "stage", isActive: true },
  { name: "Maintenance", color: "#6B7280", type: "stage", isActive: true },
  { name: "On Hold", color: "#EF4444", type: "stage", isActive: true },
  
  // Priority Tags
  { name: "High Priority", color: "#EF4444", type: "priority", isActive: true },
  { name: "Medium Priority", color: "#F59E0B", type: "priority", isActive: true },
  { name: "Low Priority", color: "#10B981", type: "priority", isActive: true },
];