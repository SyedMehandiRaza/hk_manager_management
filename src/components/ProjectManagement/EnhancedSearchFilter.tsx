import { useState } from "react";
import { Search, Filter, X, Calendar, User, Building, Tags } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { ProjectCategory, ProjectStage, PM_PC_NAMES } from "@/types/project";

interface FilterOptions {
  searchTerm: string;
  categories: ProjectCategory[];
  stages: ProjectStage[];
  managers: string[];
  ratings: number[];
  dateRange: {
    start: Date | null;
    end: Date | null;
  };
}

interface EnhancedSearchFilterProps {
  onFiltersChange: (filters: FilterOptions) => void;
  projectCount: number;
}

const CATEGORIES: { value: ProjectCategory; label: string }[] = [
  { value: "TNM", label: "TNM" },
  { value: "Fixed Bid", label: "Fixed Bid" },
  { value: "Maintenance", label: "Maintenance" },
  { value: "R&D", label: "R&D" },
  { value: "Internal", label: "Internal" }
];

const STAGES: { value: ProjectStage; label: string }[] = [
  { value: "Design Phase", label: "Design Phase" },
  { value: "Development", label: "Development" },
  { value: "Testing", label: "Testing" },
  { value: "UAT", label: "UAT" },
  { value: "Deployment", label: "Deployment" },
  { value: "Maintenance", label: "Maintenance" },
  { value: "On Hold", label: "On Hold" }
];

const RATING_OPTIONS = [1, 2, 3, 4, 5];

export const EnhancedSearchFilter = ({ onFiltersChange, projectCount }: EnhancedSearchFilterProps) => {
  const [filters, setFilters] = useState<FilterOptions>({
    searchTerm: "",
    categories: [],
    stages: [],
    managers: [],
    ratings: [],
    dateRange: { start: null, end: null }
  });

  const [showFilters, setShowFilters] = useState(false);

  const updateFilters = (newFilters: Partial<FilterOptions>) => {
    const updatedFilters = { ...filters, ...newFilters };
    setFilters(updatedFilters);
    onFiltersChange(updatedFilters);
  };

  const clearAllFilters = () => {
    const emptyFilters: FilterOptions = {
      searchTerm: "",
      categories: [],
      stages: [],
      managers: [],
      ratings: [],
      dateRange: { start: null, end: null }
    };
    setFilters(emptyFilters);
    onFiltersChange(emptyFilters);
  };

  const activeFilterCount = filters.categories.length + filters.stages.length + 
    filters.managers.length + filters.ratings.length + 
    (filters.dateRange.start ? 1 : 0) + (filters.searchTerm ? 1 : 0);

  const toggleCategory = (category: ProjectCategory) => {
    const newCategories = filters.categories.includes(category)
      ? filters.categories.filter(c => c !== category)
      : [...filters.categories, category];
    updateFilters({ categories: newCategories });
  };

  const toggleStage = (stage: ProjectStage) => {
    const newStages = filters.stages.includes(stage)
      ? filters.stages.filter(s => s !== stage)
      : [...filters.stages, stage];
    updateFilters({ stages: newStages });
  };

  const toggleManager = (manager: string) => {
    const newManagers = filters.managers.includes(manager)
      ? filters.managers.filter(m => m !== manager)
      : [...filters.managers, manager];
    updateFilters({ managers: newManagers });
  };

  const toggleRating = (rating: number) => {
    const newRatings = filters.ratings.includes(rating)
      ? filters.ratings.filter(r => r !== rating)
      : [...filters.ratings, rating];
    updateFilters({ ratings: newRatings });
  };

  return (
    <div className="space-y-4">
      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
        <Input
          placeholder="Search projects by name, description, or tech stack..."
          value={filters.searchTerm}
          onChange={(e) => updateFilters({ searchTerm: e.target.value })}
          className="pl-10 pr-4 h-12 text-base bg-gradient-card border-2 focus:shadow-glow-primary transition-all duration-300"
        />
      </div>

      {/* Filter Controls */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Popover open={showFilters} onOpenChange={setShowFilters}>
            <PopoverTrigger asChild>
              <Button 
                variant="outline" 
                className="gap-2 bg-gradient-card hover:shadow-glow-primary transition-all duration-300"
              >
                <Filter className="h-4 w-4" />
                Advanced Filters
                {activeFilterCount > 0 && (
                  <Badge variant="secondary" className="ml-1 bg-primary text-primary-foreground">
                    {activeFilterCount}
                  </Badge>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-96 p-0" align="start">
              <Card className="border-0 shadow-lg">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Filter className="h-5 w-5" />
                    Filter Projects
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Categories */}
                  <div>
                    <h4 className="flex items-center gap-2 font-medium mb-3">
                      <Building className="h-4 w-4" />
                      Categories
                    </h4>
                    <div className="grid grid-cols-2 gap-2">
                      {CATEGORIES.map(({ value, label }) => (
                        <div key={value} className="flex items-center space-x-2">
                          <Checkbox
                            id={`category-${value}`}
                            checked={filters.categories.includes(value)}
                            onCheckedChange={() => toggleCategory(value)}
                          />
                          <label htmlFor={`category-${value}`} className="text-sm font-medium">
                            {label}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Stages */}
                  <div>
                    <h4 className="flex items-center gap-2 font-medium mb-3">
                      <Tags className="h-4 w-4" />
                      Stages
                    </h4>
                    <div className="grid grid-cols-2 gap-2">
                      {STAGES.map(({ value, label }) => (
                        <div key={value} className="flex items-center space-x-2">
                          <Checkbox
                            id={`stage-${value}`}
                            checked={filters.stages.includes(value)}
                            onCheckedChange={() => toggleStage(value)}
                          />
                          <label htmlFor={`stage-${value}`} className="text-sm font-medium">
                            {label}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Managers */}
                  {/* <div>
                    <h4 className="flex items-center gap-2 font-medium mb-3">
                      <User className="h-4 w-4" />
                      Managers
                    </h4>
                    <div className="grid grid-cols-2 gap-2">
                      {PM_PC_NAMES.map((manager) => (
                        <div key={manager} className="flex items-center space-x-2">
                          <Checkbox
                            id={`manager-${manager}`}
                            checked={filters.managers.includes(manager)}
                            onCheckedChange={() => toggleManager(manager)}
                          />
                          <label htmlFor={`manager-${manager}`} className="text-sm font-medium">
                            {manager}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div> */}

                  {/* Ratings */}
                  <div>
                    <h4 className="font-medium mb-3">Rating (out of 5)</h4>
                    <div className="flex gap-2">
                      {RATING_OPTIONS.map((rating) => (
                        <Button
                          key={rating}
                          variant={filters.ratings.includes(rating) ? "default" : "outline"}
                          size="sm"
                          onClick={() => toggleRating(rating)}
                          className="w-10 h-10"
                        >
                          {rating}
                        </Button>
                      ))}
                    </div>
                  </div>

                  {/* Clear Filters */}
                  {activeFilterCount > 0 && (
                    <Button 
                      variant="ghost" 
                      onClick={clearAllFilters}
                      className="w-full text-destructive hover:bg-destructive/10"
                    >
                      <X className="h-4 w-4 mr-2" />
                      Clear All Filters
                    </Button>
                  )}
                </CardContent>
              </Card>
            </PopoverContent>
          </Popover>

          {activeFilterCount > 0 && (
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={clearAllFilters}
              className="text-muted-foreground hover:text-destructive"
            >
              <X className="h-4 w-4 mr-1" />
              Clear
            </Button>
          )}
        </div>

        <div className="text-sm text-muted-foreground">
          {projectCount} project{projectCount !== 1 ? 's' : ''} found
        </div>
      </div>

      {/* Active Filters Display */}
      {activeFilterCount > 0 && (
        <div className="flex flex-wrap gap-2">
          {filters.searchTerm && (
            <Badge variant="secondary" className="gap-1">
              Search: {filters.searchTerm}
              <X 
                className="h-3 w-3 cursor-pointer" 
                onClick={() => updateFilters({ searchTerm: "" })}
              />
            </Badge>
          )}
          {filters.categories.map(category => (
            <Badge key={category} variant="secondary" className="gap-1">
              {category}
              <X 
                className="h-3 w-3 cursor-pointer" 
                onClick={() => toggleCategory(category)}
              />
            </Badge>
          ))}
          {filters.stages.map(stage => (
            <Badge key={stage} variant="secondary" className="gap-1">
              {stage}
              <X 
                className="h-3 w-3 cursor-pointer" 
                onClick={() => toggleStage(stage)}
              />
            </Badge>
          ))}
          {filters.managers.map(manager => (
            <Badge key={manager} variant="secondary" className="gap-1">
              {manager}
              <X 
                className="h-3 w-3 cursor-pointer" 
                onClick={() => toggleManager(manager)}
              />
            </Badge>
          ))}
          {filters.ratings.map(rating => (
            <Badge key={rating} variant="secondary" className="gap-1">
              Rating: {rating}
              <X 
                className="h-3 w-3 cursor-pointer" 
                onClick={() => toggleRating(rating)}
              />
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
};