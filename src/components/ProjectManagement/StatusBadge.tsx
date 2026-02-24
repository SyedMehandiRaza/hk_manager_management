import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

import { StatusType } from "@/types/project";

export type { StatusType };

interface StatusBadgeProps {
  status: StatusType;
  children: React.ReactNode;
}

const statusConfig = {
  completed: {
    className: "bg-success text-success-foreground hover:bg-success/90",
    label: "Completed"
  },
  "in-progress": {
    className: "bg-status-in-progress text-white hover:bg-status-in-progress/90",
    label: "In Progress"
  },
  pending: {
    className: "bg-warning text-warning-foreground hover:bg-warning/90",
    label: "Pending"
  },
  "on-hold": {
    className: "bg-status-on-hold text-white hover:bg-status-on-hold/90",
    label: "On Hold"
  }
};

export const StatusBadge = ({ status, children }: StatusBadgeProps) => {
  const config = statusConfig[status];
  
  return (
    <Badge className={cn("font-medium", config.className)}>
      {children}
    </Badge>
  );
};