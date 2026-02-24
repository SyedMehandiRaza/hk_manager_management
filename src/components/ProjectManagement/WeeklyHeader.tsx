import { getCurrentWeekRange } from "@/utils/dateUtils";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface WeeklyHeaderProps {
  currentDate?: Date;
  onWeekChange?: (direction: 'prev' | 'next') => void;
  showNavigation?: boolean;
  title?: string;
  subtitle?: string;
}

export const WeeklyHeader = ({ 
  currentDate = new Date(), 
  onWeekChange,
  showNavigation = false,
  title,
  subtitle
}: WeeklyHeaderProps) => {
  const { weekRange } = getCurrentWeekRange(currentDate);
  
  const displayTitle = title || weekRange;
  const displaySubtitle = subtitle || "Weekly project status tracking";
  
  return (
    <div className="bg-gradient-primary text-primary-foreground rounded-lg p-6 mb-6 shadow-lg">
      <div className="flex items-center justify-between">
        {showNavigation && (
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => onWeekChange?.('prev')}
            className="text-primary-foreground hover:bg-primary-foreground/20"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
        )}
        
        <div className="flex items-center justify-center gap-3 flex-1">
          <Calendar className="h-6 w-6" />
          <h2 className="text-2xl font-bold">
            {displayTitle}
          </h2>
        </div>
        
        {showNavigation && (
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => onWeekChange?.('next')}
            className="text-primary-foreground hover:bg-primary-foreground/20"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        )}
      </div>
      
      <p className="text-center text-primary-foreground/80 mt-2">
        {displaySubtitle}
      </p>
    </div>
  );
};