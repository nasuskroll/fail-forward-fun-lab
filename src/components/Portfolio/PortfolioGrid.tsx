import { useState } from "react";
import { PortfolioCard } from "./PortfolioCard";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Search, Filter } from "lucide-react";

interface Portfolio {
  id: string;
  title: string;
  category: string;
  evidenceType: "video" | "photo" | "social" | "written";
  evidenceUrl?: string;
  reflection: string;
  completedAt: string;
  likes: number;
  views: number;
  isOwner: boolean;
  userAvatar?: string;
  userName: string;
}

// Mock data for demonstration
const mockPortfolios: Portfolio[] = [
  {
    id: "1",
    title: "Turned $20 into $200 in 1 Hour",
    category: "Sales & ROI",
    evidenceType: "video",
    evidenceUrl: "https://example.com/video1",
    reflection: "This challenge taught me the importance of quick decision-making and recognizing opportunities. I failed my first three attempts but learned that persistence and creativity are key to entrepreneurial success.",
    completedAt: "2024-01-15T10:00:00Z",
    likes: 23,
    views: 156,
    isOwner: false,
    userAvatar: "",
    userName: "Sarah Chen"
  },
  {
    id: "2",
    title: "Created a Viral TikTok Challenge",
    category: "Social Media",
    evidenceType: "social",
    evidenceUrl: "https://tiktok.com/@user/video123",
    reflection: "The challenge didn't go as viral as I hoped, but I learned about timing, hashtags, and audience engagement. My second attempt got 10x more views by changing just the caption!",
    completedAt: "2024-01-14T15:30:00Z",
    likes: 45,
    views: 289,
    isOwner: true,
    userAvatar: "",
    userName: "You"
  },
  {
    id: "3",
    title: "Negotiated Free Coffee for a Week",
    category: "Networking",
    evidenceType: "photo",
    evidenceUrl: "Photo gallery of coffee negotiations",
    reflection: "I was terrified to ask for discounts, but this challenge pushed me out of my comfort zone. The key was finding win-win scenarios and being genuinely friendly.",
    completedAt: "2024-01-13T12:00:00Z",
    likes: 18,
    views: 94,
    isOwner: false,
    userAvatar: "",
    userName: "Mike Johnson"
  }
];

export const PortfolioGrid = () => {
  const [portfolios] = useState<Portfolio[]>(mockPortfolios);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");

  const filteredPortfolios = portfolios.filter((portfolio) => {
    const matchesSearch = portfolio.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         portfolio.reflection.toLowerCase().includes(searchTerm.toLowerCase());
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

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filteredPortfolios.map((portfolio) => (
          <PortfolioCard key={portfolio.id} {...portfolio} />
        ))}
      </div>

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