import { useState } from "react";
import { PortfolioCard } from "./PortfolioCard";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Search, Filter } from "lucide-react";
import { usePortfolio } from "@/hooks/usePortfolio";
import { useAuth } from "@/contexts/AuthContext";

export const PortfolioGrid = () => {
  const { portfolioItems, loading } = usePortfolio();
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");

  const filteredPortfolios = portfolioItems.filter((portfolio) => {
    const matchesSearch = portfolio.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (portfolio.reflection || portfolio.description || "").toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === "all" || portfolio.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search portfolios..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-full sm:w-48">
            <Filter className="h-4 w-4 mr-2" />
            <SelectValue placeholder="Filter by category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            <SelectItem value="Sales & ROI">Sales & ROI</SelectItem>
            <SelectItem value="Social Media">Social Media</SelectItem>
            <SelectItem value="Networking">Networking</SelectItem>
            <SelectItem value="Creativity">Creativity</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-64 bg-muted/50 rounded-lg animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredPortfolios.map((portfolio) => (
            <PortfolioCard 
              key={portfolio.id} 
              id={portfolio.id}
              title={portfolio.title}
              category={portfolio.category}
              evidenceType={portfolio.evidence_type as "video" | "photo" | "social" | "written" || "written"}
              evidenceUrl={portfolio.image_url}
              submission_images={portfolio.submission_images}
              submission_files={portfolio.submission_files}
              reflection={portfolio.reflection || portfolio.description || "No reflection provided"}
              completedAt={portfolio.created_at}
              likes={0}
              views={0}
              isOwner={portfolio.user_id === user?.id}
              userName={user?.user_metadata?.full_name || user?.email || "Unknown User"}
            />
          ))}
        </div>
      )}

      {filteredPortfolios.length === 0 && (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">🔍</div>
          <h3 className="text-xl font-semibold mb-2">No portfolios found</h3>
          <p className="text-muted-foreground">
            Try adjusting your search or filter criteria
          </p>
        </div>
      )}
    </div>
  );
};