import { useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Heart, MessageCircle, Share2, Trophy, Flame, Users } from "lucide-react";
import { cn } from "@/lib/utils";

interface SocialPost {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  userLevel: number;
  challengeTitle: string;
  challengeCategory: string;
  content: string;
  mediaUrl?: string;
  mediaType?: "image" | "video";
  likes: number;
  comments: number;
  shares: number;
  isLiked: boolean;
  createdAt: string;
  badges: string[];
}

const mockPosts: SocialPost[] = [
  {
    id: "1",
    userId: "user1",
    userName: "Sarah Chen",
    userAvatar: "",
    userLevel: 5,
    challengeTitle: "Turned $20 into $200 in 1 Hour",
    challengeCategory: "Sales & ROI",
    content: "Just completed the $20 challenge and WOW! I failed the first 3 attempts but learned so much about quick decision-making. The key was finding a busy farmer's market and offering to help vendors carry heavy items for tips. Sometimes the best opportunities are right in front of us! 💪",
    likes: 34,
    comments: 12,
    shares: 8,
    isLiked: false,
    createdAt: "2024-01-15T10:00:00Z",
    badges: ["First Steps", "Sales Master"]
  },
  {
    id: "2",
    userId: "user2",
    userName: "Mike Johnson",
    userAvatar: "",
    userLevel: 3,
    challengeTitle: "Created a Viral TikTok Challenge",
    challengeCategory: "Social Media",
    content: "My #FailForwardChallenge didn't go viral (yet!), but I learned SO much about timing, hashtags, and audience engagement. The 'failure' taught me more than any success could have. Ready to try again with better strategy! 🚀",
    likes: 28,
    comments: 15,
    shares: 5,
    isLiked: true,
    createdAt: "2024-01-14T15:30:00Z",
    badges: ["Creative Genius"]
  },
  {
    id: "3",
    userId: "user3",
    userName: "Emma Rodriguez",
    userAvatar: "",
    userLevel: 7,
    challengeTitle: "Negotiated Free Coffee for a Week",
    challengeCategory: "Networking",
    content: "Walked into 8 coffee shops today. Got rejected 7 times. But that ONE yes taught me that asking is the only way to get what you want. Plus, I now have free coffee for a week and made a new friend! The barista turned out to be a fellow entrepreneur 😊",
    likes: 42,
    comments: 18,
    shares: 12,
    isLiked: false,
    createdAt: "2024-01-13T12:00:00Z",
    badges: ["Network Ninja", "Fail Forward Champion"]
  }
];

export const SocialFeed = () => {
  const [posts, setPosts] = useState<SocialPost[]>(mockPosts);
  const [activeTab, setActiveTab] = useState("all");

  const handleLike = (postId: string) => {
    setPosts(posts.map(post => 
      post.id === postId 
        ? { ...post, isLiked: !post.isLiked, likes: post.isLiked ? post.likes - 1 : post.likes + 1 }
        : post
    ));
  };

  const filteredPosts = posts.filter(post => {
    if (activeTab === "all") return true;
    return post.challengeCategory === activeTab;
  });

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold flex items-center justify-center gap-2">
          <Users className="h-6 w-6 text-primary" />
          Community Feed
        </h2>
        <p className="text-muted-foreground">
          See what others are learning from their challenges
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="Sales & ROI">Sales</TabsTrigger>
          <TabsTrigger value="Social Media">Social</TabsTrigger>
          <TabsTrigger value="Networking">Network</TabsTrigger>
          <TabsTrigger value="Creativity">Creative</TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="space-y-4">
          {filteredPosts.map((post) => (
            <Card key={post.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={post.userAvatar} />
                      <AvatarFallback>{post.userName[0]}</AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-semibold">{post.userName}</h4>
                        <Badge variant="secondary" className="text-xs">
                          Level {post.userLevel}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Trophy className="h-3 w-3" />
                        {post.challengeTitle}
                      </div>
                    </div>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    {post.challengeCategory}
                  </Badge>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                <p className="text-sm leading-relaxed">{post.content}</p>

                {post.badges.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {post.badges.map((badge) => (
                      <Badge key={badge} variant="secondary" className="text-xs">
                        🏆 {badge}
                      </Badge>
                    ))}
                  </div>
                )}

                <div className="flex items-center justify-between pt-2 border-t">
                  <div className="flex items-center gap-6 text-sm text-muted-foreground">
                    <span>{post.likes} likes</span>
                    <span>{post.comments} comments</span>
                    <span>{post.shares} shares</span>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {new Date(post.createdAt).toLocaleDateString()}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleLike(post.id)}
                      className={cn(
                        "hover:text-red-500",
                        post.isLiked && "text-red-500"
                      )}
                    >
                      <Heart className={cn("h-4 w-4", post.isLiked && "fill-current")} />
                      Like
                    </Button>
                    <Button variant="ghost" size="sm">
                      <MessageCircle className="h-4 w-4" />
                      Comment
                    </Button>
                  </div>
                  <Button variant="ghost" size="sm">
                    <Share2 className="h-4 w-4" />
                    Share
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>
      </Tabs>
    </div>
  );
};