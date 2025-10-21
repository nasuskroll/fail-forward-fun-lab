import { useState } from "react";
import { PortfolioCard } from "./PortfolioCard";
import { PortfolioDetailModal } from "./PortfolioDetailModal";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Search, Filter } from "lucide-react";
import { usePortfolio } from "@/hooks/usePortfolio";
import { useAuth } from "@/contexts/AuthContext";
import { PortfolioCardSkeleton } from "@/components/ui/skeleton";
import { getChallengeTitle } from "@/utils/challengeTitles";


export const PortfolioGrid = () => {
  const { portfolioItems, loading, hasMore, loadMore } = usePortfolio();
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [selectedPortfolio, setSelectedPortfolio] = useState<any>(null);
  const [showEvidenceByDefault, setShowEvidenceByDefault] = useState(false);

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
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <PortfolioCardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredPortfolios.map((portfolio) => {
            // Get challenge title if this is a challenge portfolio
            const displayTitle = portfolio.challenge_id ? 
              getChallengeTitle(portfolio.challenge_id) : 
              portfolio.title;

            return (
              <PortfolioCard 
                key={portfolio.id} 
                id={portfolio.id}
                title={displayTitle}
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
                onClick={() => {
                  setSelectedPortfolio({
                    ...portfolio,
                    title: displayTitle,
                    user_name: user?.user_metadata?.full_name || user?.email || "Unknown User",
                    user_avatar: user?.user_metadata?.avatar_url
                  });
                  setShowEvidenceByDefault(false);
                }}
                onEvidenceClick={() => {
                  setSelectedPortfolio({
                    ...portfolio,
                    title: displayTitle,
                    user_name: user?.user_metadata?.full_name || user?.email || "Unknown User",
                    user_avatar: user?.user_metadata?.avatar_url
                  });
                  setShowEvidenceByDefault(true);
                }}
              />
            );
          })}
        </div>
      )}

      {filteredPortfolios.length === 0 && !loading && (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">🔍</div>
          <h3 className="text-xl font-semibold mb-2">No portfolios found</h3>
          <p className="text-muted-foreground">
            Try adjusting your search or filter criteria
          </p>
        </div>
      )}

      {!loading && hasMore && filteredPortfolios.length > 0 && (
        <div className="flex justify-center mt-8">
          <Button 
            onClick={loadMore}
            variant="outline"
            size="lg"
          >
            Load More
          </Button>
        </div>
      )}

      {selectedPortfolio && (
        <PortfolioDetailModal
          isOpen={!!selectedPortfolio}
          onClose={() => {
            setSelectedPortfolio(null);
            setShowEvidenceByDefault(false);
          }}
          portfolio={selectedPortfolio}
          showEvidenceByDefault={showEvidenceByDefault}
        />
      )}
    </div>
  );
};