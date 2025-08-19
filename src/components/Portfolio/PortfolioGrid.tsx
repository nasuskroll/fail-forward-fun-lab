import { useState } from "react";
import { PortfolioCard } from "./PortfolioCard";
import { PortfolioDetailModal } from "./PortfolioDetailModal";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Search, Filter } from "lucide-react";
import { usePortfolio } from "@/hooks/usePortfolio";
import { useAuth } from "@/contexts/AuthContext";

// Import challenge titles
const getChallengeTitle = (challengeId: number): string => {
  const challengeCategories = {
    sales: {
      title: "Sales & Revenue",
      challenges: [
        { id: 1, title: "Turn $20 into $200 in 1 Hour" },
        { id: 2, title: "Sell Lemonade & Then the Empty Cups" },
        { id: 3, title: "Trade a paperclip up as many times as possible within an hour" },
        { id: 4, title: "Barter a pack of Starburst for a full breakfast" },
        { id: 5, title: "Collect as many food donations as possible in an hour and host a party" },
        { id: 6, title: "Sell an item you own but no longer use, documenting how price negotiation played a role" },
        { id: 7, title: "Buy a thrift store item and resell it for a profit within 24 hours" },
        { id: 8, title: "Create and sell a simple product (stickers, keychains, handmade bracelets, etc.)" },
        { id: 9, title: "Partner with a local business to sell their product on commission" },
        { id: 10, title: "Sell digital products (e.g., a guide, template, or printable)" },
        { id: 11, title: "Try to get people to donate to a cause of your choice using only your pitch" },
        { id: 12, title: "Offer a service (e.g., car wash, dog walking, tutoring) and generate at least $50" }
      ]
    },
    marketing: {
      title: "Social Media Marketing",
      challenges: [
        { id: 13, title: "Post content daily for a week, analyzing engagement and making data-driven adjustments" },
        { id: 14, title: "Attempt to get a verified celebrity to respond to your social media post in an hour" },
        { id: 15, title: "Create a viral challenge and get as many people as possible to participate" },
        { id: 16, title: "Run a one-day contest to grow social media engagement" },
        { id: 17, title: "Get as many strangers as possible to take selfies with you and post with a set hashtag" },
        { id: 18, title: "Create a meme related to entrepreneurship and track its shares" },
        { id: 19, title: "Make a product advertisement video and compare engagement between different styles" },
        { id: 20, title: "Get people to trade shirts with you (goal: trade five times)" },
        { id: 21, title: "Generate 100 likes/comments on a single post within 24 hours" },
        { id: 22, title: "Grow a brand-new social media account to 1000+ followers within a week" },
        { id: 23, title: "Interview a local entrepreneur and post it as a short-form video" },
        { id: 24, title: "Create a series of \"entrepreneur tip of the day\" posts for one week" },
        { id: 25, title: "A/B test two pieces of content and compare the results" }
      ]
    },
    networking: {
      title: "Networking & Negotiation",
      challenges: [
        { id: 26, title: "Get as many verified celebrities on the phone as possible in an hour" },
        { id: 27, title: "Negotiate a discount at a store and document the experience" },
        { id: 28, title: "Convince a stranger to lend you a unique item for 24 hours" },
        { id: 29, title: "Collect ten semi-ridiculous items from strangers" },
        { id: 30, title: "Convince a local business to sponsor a mini-event or giveaway" },
        { id: 31, title: "Partner with an influencer or small business to cross-promote on social media" },
        { id: 32, title: "Find a mentor and document a 15-minute conversation with them about entrepreneurship" },
        { id: 33, title: "Pitch yourself to be featured on someone else's platform" }
      ]
    },
    creativity: {
      title: "Creativity & Problem-Solving",
      challenges: [
        { id: 34, title: "Complete a 1000-piece puzzle in one hour using only teamwork and strategy" },
        { id: 35, title: "Use AI tools to generate an innovative business idea and pitch it" },
        { id: 36, title: "Reverse-engineer a failed social media campaign and improve it" },
        { id: 37, title: "Design and launch a one-day marketing stunt that captures attention" },
        { id: 38, title: "Host a pop-up experience that markets an imaginary product" },
        { id: 39, title: "Create a humorous fake product and make a commercial for it" },
        { id: 40, title: "Build a mini escape room experience using items from your house" }
      ]
    }
  };

  for (const category of Object.values(challengeCategories)) {
    const challenge = category.challenges.find(c => c.id === challengeId);
    if (challenge) {
      return challenge.title;
    }
  }
  return `Challenge ${challengeId}`;
};

export const PortfolioGrid = () => {
  const { portfolioItems, loading } = usePortfolio();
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
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-64 bg-muted/50 rounded-lg animate-pulse" />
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

      {filteredPortfolios.length === 0 && (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">🔍</div>
          <h3 className="text-xl font-semibold mb-2">No portfolios found</h3>
          <p className="text-muted-foreground">
            Try adjusting your search or filter criteria
          </p>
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