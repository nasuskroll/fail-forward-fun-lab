import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/contexts/AuthContext";
import { useLessonProgress } from "@/hooks/useLessonProgress";
import { useChallengeProgress } from "@/hooks/useChallengeProgress";
import { ChallengeSubmissionModal } from "@/components/Challenges/ChallengeSubmissionModal";
import { ChallengePeerGallery } from "@/components/Challenges/ChallengePeerGallery";
import { 
  Target, 
  Zap, 
  Users, 
  Heart, 
  Play, 
  CheckCircle, 
  Lock,
  Clock,
  Trophy,
  Lightbulb,
  DollarSign,
  Rocket,
  Handshake,
  TrendingUp,
  Megaphone,
  BookOpen,
  Crown,
  Cog,
  Upload,
  X,
  Camera,
  Video,
  FileText,
  Share2,
  CheckCircle2
} from "lucide-react";

const challengeCategories = {
  sales: {
    title: "Sales & Revenue",
    description: "Master the art of selling and generating revenue",
    icon: DollarSign,
    color: "success",
    required: 4,
    challenges: [
      {
        id: 1,
        title: "Turn $20 into $200 in 1 Hour",
        description: "Take a single $20 bill and attempt to grow it into $200 in just 1 hour",
        icon: DollarSign,
        duration: "1 hour",
        difficulty: "Advanced",
        color: "success",
        requiredLessons: [1],
        skills: ["ROI Thinking", "Fast Decision Making", "Opportunity Recognition"],
        mission: "Take a single $20 bill and attempt to grow it into $200 in just 1 hour. You might buy and flip items, offer a service on the spot, or partner with others for a creative hustle.",
        why: "This simulates rapid ideation and action under pressure. It teaches how to think lean, identify opportunities quickly, and make fast financial decisions — a critical startup skill.",
        document: "Take photos or video of each trade or transaction. Share your final tally and reflect: What worked? What didn't? How close did you get to your goal?"
      },
      {
        id: 2,
        title: "Sell Lemonade & Then the Empty Cups",
        description: "Set up a lemonade stand, then try to sell the empty cups for more than the lemonade",
        icon: TrendingUp,
        duration: "2 days",
        difficulty: "Beginner",
        color: "success",
        requiredLessons: [1],
        skills: ["Value Perception", "Creative Thinking", "Sales Strategy"],
        mission: "Set up a mini lemonade stand and try to turn a profit. Once you sell the lemonade, try to sell the empty cups and containers for more than the lemonade itself.",
        why: "Challenges assumptions about what has value. Teaches students to look for hidden or unconventional opportunities and emphasizes how presentation and storytelling can turn \"trash\" into cash.",
        document: "Document the setup, your signage or pitch, your profits from both lemonade and leftovers, and your conclusion on which made more money. Reflect on what this teaches you about unexpected value in business."
      },
      {
        id: 3,
        title: "Trade a Paperclip Up",
        description: "Begin with a paperclip and trade it up for something of greater value within an hour",
        icon: Handshake,
        duration: "1 hour",
        difficulty: "Intermediate",
        color: "success",
        requiredLessons: [1, 3],
        skills: ["Negotiation", "Value Creation", "Bartering"],
        mission: "Begin with a simple item like a paperclip and trade it with strangers for something of slightly greater value, repeating the process for one hour. Each trade should be strategic.",
        why: "Inspired by the famous \"One Red Paperclip\" story, this teaches value perception, bartering, and negotiation. Students learn that value is often subjective and can be increased with persuasion and creativity.",
        document: "Take photos or video of each item traded and keep a log. Submit a before-and-after photo, a trade list, and a reflection on negotiation and value perception."
      },
      {
        id: 4,
        title: "Barter a Pack of Starburst for Breakfast",
        description: "Use social skills to trade candy until you've earned a full breakfast",
        icon: Heart,
        duration: "1-2 hours",
        difficulty: "Intermediate",
        color: "success",
        requiredLessons: [1, 3],
        skills: ["Social Capital", "Persuasion", "Creative Trading"],
        mission: "Use your social skills to trade a pack of candy (or something equally small) until you've built up enough value to be \"paid\" a full breakfast by someone.",
        why: "Encourages boldness and unconventional thinking. It teaches the power of social capital and narrative — that something small can be traded up when presented compellingly.",
        document: "Capture the trade or persuasive pitch with video or photos. Submit proof of your final meal and reflect on what strategies helped your bartering succeed."
      },
      {
        id: 5,
        title: "Thrift Store Flip",
        description: "Buy a thrift store item under $10 and resell it for profit within 24 hours",
        icon: TrendingUp,
        duration: "24 hours",
        difficulty: "Beginner",
        color: "success",
        requiredLessons: [1],
        skills: ["Market Research", "Value Recognition", "Quick Sales"],
        mission: "Go to a local thrift store, find something under $10, and attempt to flip it for a profit within a day.",
        why: "This exercise teaches market arbitrage — buying low and selling high. Students learn how presentation, timing, and platform choice affect perceived value and sales potential.",
        document: "Submit before and after images of the item and your sale. Reflect on your choice, marketing, and timing."
      },
      {
        id: 6,
        title: "Create & Sell a Simple Product",
        description: "Design and produce a low-cost product, then market and sell it",
        icon: Cog,
        duration: "1 week",
        difficulty: "Intermediate",
        color: "success",
        requiredLessons: [1, 2],
        skills: ["Product Development", "Branding", "Customer Service"],
        mission: "Design and produce a low-cost product, then market and sell it to friends, family, or online.",
        why: "This is a basic lesson in product development, production costs, branding, and customer service. It allows students to experience a full business cycle in a low-risk environment.",
        document: "Document the creation process and sales experience with photos or videos. Include proof of earnings and reflect on scalability and creativity."
      },
      {
        id: 7,
        title: "Commission Partnership",
        description: "Partner with a local business to sell their product on commission",
        icon: Handshake,
        duration: "1 week",
        difficulty: "Advanced",
        color: "success",
        requiredLessons: [1, 3],
        skills: ["Partnership", "Professional Sales", "Collaboration"],
        mission: "Approach a small business and offer to help sell a specific product in exchange for commission.",
        why: "Teaches partnership, salesmanship, and professionalism. It simulates working as a brand rep or affiliate and builds communication and collaboration skills.",
        document: "Submit a short video of your pitch or a summary of the partnership, photos of the product being sold, and a reflection on collaboration and responsibility."
      },
        {
          id: 8,
          title: "Service for $50+",
          description: "Offer a skill-based service and generate at least $50 in one week",
          icon: DollarSign,
          duration: "1 week",
          difficulty: "Intermediate",
          color: "success",
          requiredLessons: [1],
          skills: ["Service Delivery", "Time Management", "Customer Relations"],
          mission: "Decide on a skill-based or labor-based service you can offer and earn at least $50 in a week.",
          why: "Students learn how to monetize their time, skills, or effort. It encourages hard work, customer engagement, and service delivery — all central to entrepreneurship.",
          document: "Submit a breakdown of hours, pricing, and marketing, along with customer testimonials if possible. Reflect on time vs. value."
        },
        {
          id: 9,
          title: "Food Donation Party",
          description: "Collect as many food donations as possible in an hour and host a party",
          icon: Heart,
          duration: "Collect: 1 hour / Host: within 3 days",
          difficulty: "Intermediate",
          color: "success",
          requiredLessons: [1],
          skills: ["Resourcefulness", "Persuasion", "Community Building"],
          mission: "Go door to door or use your network to collect non-perishable food donations for one hour. Use the collected food to host a mini-event or party.",
          why: "Combines resourcefulness, persuasion, and community-building. Students learn that value can be created through connection and shared purpose, even without money.",
          document: "Take a video tour of your donation haul, include photos from the event, and reflect on your pitch and ability to generate community support."
        },
        {
          id: 10,
          title: "Used Item Sale",
          description: "Sell an item you own but no longer use, documenting how price negotiation played a role",
          icon: TrendingUp,
          duration: "48 hours",
          difficulty: "Beginner",
          color: "success",
          requiredLessons: [1],
          skills: ["Pricing Strategy", "Negotiation", "Value Framing"],
          mission: "Choose something from your home that you no longer use and list it online or try to sell it in person. Engage in at least one negotiation.",
          why: "Introduces core sales concepts like price anchoring, urgency, and value framing. It also encourages students to find value in overlooked resources.",
          document: "Submit screenshots or videos from your listing and negotiation. Reflect on the pricing strategy and how the negotiation changed the final outcome."
        },
        {
          id: 11,
          title: "Digital Product Creation",
          description: "Sell digital products (e.g., a guide, template, or printable)",
          icon: Rocket,
          duration: "Launch product within 1 week",
          difficulty: "Intermediate",
          color: "success",
          requiredLessons: [1, 2],
          skills: ["Digital Marketing", "Product Creation", "Scalability"],
          mission: "Create something useful (resume template, printable planner, etc.) and sell it online through a digital platform.",
          why: "Introduces students to passive income and scalable products. They learn how to identify a niche audience, create content of value, and sell it digitally.",
          document: "Include screenshots of the product listing and any sales data. Reflect on digital value creation and scalability."
        },
        {
          id: 12,
          title: "Cause Donation Campaign",
          description: "Try to get people to donate to a cause of your choice using only your pitch",
          icon: Heart,
          duration: "48 hours",
          difficulty: "Advanced",
          color: "success",
          requiredLessons: [1, 2],
          skills: ["Persuasive Communication", "Emotional Appeal", "Cause Marketing"],
          mission: "Choose a cause you care about and create a compelling pitch. Convince others to donate using social media or in-person outreach.",
          why: "This builds persuasive communication and emotional appeal. It shows that successful sales are often more about connection than the product itself.",
          document: "Submit your pitch video or social media screenshots, along with donation proof. Reflect on persuasion and passion."
        }
      ]
    },
  marketing: {
    title: "Social Media Marketing",
    description: "Create compelling content and marketing campaigns",
    icon: Megaphone,
    color: "primary",
    required: 5,
    challenges: [
      {
        id: 9,
        title: "Daily Content for a Week",
        description: "Post content daily for a week, analyzing engagement and making data-driven adjustments",
        icon: Zap,
        duration: "7 days",
        difficulty: "Beginner",
        color: "primary",
        requiredLessons: [2],
        skills: ["Content Planning", "Analytics", "Consistency"],
        mission: "Create a content theme (ex, daily motivational quotes, short skits, product reviews.) Post at least one piece of content per day for 7 consecutive days on your social media platform of choice. Experiment with different formats: videos, memes, reels, stories, carousels, etc.",
        why: "Teaches consistency, content planning, and analytics. Students experience the iterative process of posting → measuring → improving — a key cycle in all digital marketing.",
        document: "Track your engagement (likes, comments, shares, views) daily. At the end of the week, reflect on what types of content worked best and why."
      },
      {
        id: 10,
        title: "Celebrity Response Challenge",
        description: "Attempt to get a verified celebrity to respond to your social media post in an hour",
        icon: Crown,
        duration: "1 hour",
        difficulty: "Advanced",
        color: "primary",
        requiredLessons: [2],
        skills: ["Creative Outreach", "Timing", "Engagement Strategy"],
        mission: "Choose one or more verified celebrities to target with creative, funny, or heartfelt posts. Your goal is to get a response (comment, like, repost, DM, etc.) within 60 minutes. Use hashtags, tags, and trends to boost visibility.",
        why: "Promotes bold outreach, clever engagement strategies, and timing. Also shows how creativity or humor can break through noise to reach big audiences.",
        document: "Take screenshots or screen recordings showing your post and any response you received. If you don't get a response, reflect on what you might try differently next time."
      },
      {
        id: 11,
        title: "Create a Viral Challenge",
        description: "Create a viral challenge and get as many people as possible to participate",
        icon: Rocket,
        duration: "3 days",
        difficulty: "Intermediate",
        color: "primary",
        requiredLessons: [2],
        skills: ["Trend Creation", "Shareability", "Community Building"],
        mission: "Design a fun, unique, or meaningful challenge that others can easily do and want to share. Make a catchy hashtag. Post a video or instructions and recruit friends or followers to participate.",
        why: "Builds understanding of how trends spread. Students learn about simplicity, shareability, and emotional or cultural relevance — the elements of virality.",
        document: "Document your original post and all the ways people responded. You may use screenshots, a montage video, or written observations. Reflect on what made your challenge work or what held it back."
      },
      {
        id: 12,
        title: "One-Day Contest",
        description: "Run a one-day contest to grow social media engagement",
        icon: Target,
        duration: "1 day",
        difficulty: "Beginner",
        color: "primary",
        requiredLessons: [2],
        skills: ["Promotional Tactics", "Call-to-Action", "Engagement"],
        mission: "Design a fun and simple social media contest (e.g., giveaway, trivia, best comment) to drive engagement.",
        why: "Introduces promotional tactics and incentivization. Students practice call-to-action writing and learn how giveaways and deadlines can spike interaction.",
        document: "Document the rules, the post, and the outcome. Reflect on participation and what worked."
      },
      {
        id: 13,
        title: "Stranger Selfie Campaign",
        description: "Get as many strangers as possible to take selfies with you and post with a set hashtag",
        icon: Users,
        duration: "1 hour",
        difficulty: "Intermediate",
        color: "primary",
        requiredLessons: [2, 3],
        skills: ["Guerrilla Marketing", "Personal Branding", "Social Proof"],
        mission: "Hit the streets and challenge yourself to collect selfies with strangers under a unique campaign hashtag.",
        why: "Teaches guerrilla marketing and social proof. Students must use charm and persuasion while promoting a brand message, hashtag, or identity.",
        document: "Take a video of your approach, post screenshots of the selfies, and reflect on confidence and personal branding."
      },
      {
        id: 14,
        title: "Entrepreneurship Meme",
        description: "Create a meme related to entrepreneurship and track its shares",
        icon: BookOpen,
        duration: "2 days",
        difficulty: "Beginner",
        color: "primary",
        requiredLessons: [2],
        skills: ["Humor Marketing", "Cultural Relevance", "Viral Content"],
        mission: "Make a clever or funny meme that communicates something true about entrepreneurship.",
        why: "Combines humor and marketing. Students learn how culturally resonant, low-effort content can achieve big reach if it taps into a common truth or emotion.",
        document: "Submit the meme and screenshots of its spread or insights. Reflect on humor, relatability, and audience connection."
      },
      {
        id: 15,
        title: "A/B Test Content",
        description: "Make two advertisement videos for the same product and compare engagement",
        icon: TrendingUp,
        duration: "3 days",
        difficulty: "Intermediate",
        color: "primary",
        requiredLessons: [2],
        skills: ["A/B Testing", "Video Production", "Marketing Psychology"]
      },
        {
          id: 16,
          title: "100 Engagements in 24h",
          description: "Generate 100 likes/comments on a single post within 24 hours",
          icon: Heart,
          duration: "24 hours",
          difficulty: "Intermediate",
          color: "primary",
          requiredLessons: [2],
          skills: ["Viral Content", "Timing", "Audience Engagement"],
          mission: "Post something meaningful, funny, or controversial and try to hit 100 engagements in one day.",
          why: "Teaches about timing, caption writing, platform algorithms, and audience engagement. Students must strategize to reach beyond their usual followers.",
          document: "Submit screenshots and a reflection on post timing, topic, and approach."
        },
        {
          id: 17,
          title: "Shirt Trading Chain",
          description: "Get people to trade shirts with you (goal: trade five times)",
          icon: Users,
          duration: "Complete in 1–2 hours",
          difficulty: "Intermediate",
          color: "primary",
          requiredLessons: [2, 3],
          skills: ["Confidence", "Negotiation", "Social Proof"],
          mission: "Attempt to swap shirts with five different people. Bonus: document how you pitch each trade.",
          why: "Tests confidence, negotiation, and storytelling. Also gives students a fun, visual way to generate social media buzz and show progress.",
          document: "Submit before-and-after photos and a log of trades. Reflect on persuasion and comfort with awkward requests."
        },
        {
          id: 18,
          title: "Rapid Account Growth",
          description: "Grow a brand-new social media account to 1000+ followers within a week",
          icon: TrendingUp,
          duration: "Within 7 days",
          difficulty: "Advanced",
          color: "primary",
          requiredLessons: [2],
          skills: ["Audience Targeting", "Content Strategy", "Growth Hacking"],
          mission: "Start from 0 and hustle your way to 1k followers. Use hashtags, collaborations, and trends.",
          why: "Teaches audience targeting, niche content creation, consistency, and promotional tactics. Highlights how much intentional effort it takes to grow a brand.",
          document: "Screenshot growth metrics. Reflect on which strategies worked and how you attracted followers."
        },
        {
          id: 19,
          title: "Entrepreneur Interview Series",
          description: "Interview a local entrepreneur and post it as a short-form video",
          icon: Video,
          duration: "Complete in 3 days",
          difficulty: "Beginner",
          color: "primary",
          requiredLessons: [2, 3],
          skills: ["Content Creation", "Storytelling", "Interviewing"],
          mission: "Find someone who runs a business and ask them three questions about risk, failure, and success.",
          why: "Develops content creation and storytelling through someone else's experience. Encourages authenticity and value-driven posts.",
          document: "Record and post the video. Reflect on their insights and what surprised you."
        },
        {
          id: 20,
          title: "Daily Entrepreneur Tips",
          description: "Create a series of 'entrepreneur tip of the day' posts for one week",
          icon: Lightbulb,
          duration: "7 days",
          difficulty: "Beginner",
          color: "primary",
          requiredLessons: [2],
          skills: ["Value Creation", "Consistency", "Educational Content"],
          mission: "Share daily wisdom, quotes, or ideas to inspire entrepreneurs.",
          why: "Teaches value-based content strategy. Students learn that giving advice or sharing lessons builds credibility and encourages follower engagement.",
          document: "Submit your 7 posts and note which one had the most engagement. Reflect on consistency and your evolving message."
        },
        {
          id: 21,
          title: "Content A/B Testing",
          description: "A/B test two pieces of content and compare the results",
          icon: TrendingUp,
          duration: "3 days (1 day per post + 1 day for analysis)",
          difficulty: "Intermediate",
          color: "primary",
          requiredLessons: [2],
          skills: ["Data Analysis", "Testing", "Marketing Psychology"],
          mission: "Post two similar but slightly different pieces of content and compare performance.",
          why: "Introduces real-world marketing experimentation. Students learn how small changes (image, caption, post time) can impact engagement, and how to use data to improve results.",
          document: "Submit both posts and analyze the results. Reflect on audience behavior and messaging tweaks."
        }
      ]
    },
  networking: {
    title: "Networking & Negotiation",
    description: "Build meaningful professional relationships and negotiation skills",
    icon: Users,
    color: "secondary",
    required: 3,
    challenges: [
      {
        id: 17,
        title: "Celebrity Phone Challenge",
        description: "Get as many verified celebrities on the phone as possible in an hour",
        icon: Crown,
        duration: "1 hour",
        difficulty: "Advanced",
        color: "secondary",
        requiredLessons: [3],
        skills: ["Bold Outreach", "Persistence", "Creative Contact"]
      },
      {
        id: 18,
        title: "Store Discount Negotiation",
        description: "Negotiate a discount at a store and document the experience",
        icon: Handshake,
        duration: "1 day",
        difficulty: "Beginner",
        color: "secondary",
        requiredLessons: [3],
        skills: ["Negotiation", "Persuasion", "Value Framing"]
      },
      {
        id: 19,
        title: "Stranger Item Borrowing",
        description: "Convince a stranger to lend you a unique item for 24 hours",
        icon: Heart,
        duration: "1 hour",
        difficulty: "Intermediate",
        color: "secondary",
        requiredLessons: [3],
        skills: ["Trust Building", "Communication", "Relationship Formation"]
      },
      {
        id: 20,
        title: "Ridiculous Item Collection",
        description: "Collect ten semi-ridiculous items from strangers (green sock, shoelace, etc.)",
        icon: Target,
        duration: "1 hour",
        difficulty: "Intermediate",
        color: "secondary",
        requiredLessons: [3],
        skills: ["Confidence", "People Skills", "Creative Requests"]
      },
      {
        id: 21,
        title: "Business Event Sponsorship",
        description: "Convince a local business to sponsor a mini-event or giveaway",
        icon: Handshake,
        duration: "5 days",
        difficulty: "Advanced",
        color: "secondary",
        requiredLessons: [3, 1],
        skills: ["Partnership Pitching", "Value Proposition", "Event Planning"]
      },
      {
        id: 22,
        title: "Influencer Collaboration",
        description: "Partner with an influencer or small business to cross-promote on social media",
        icon: Users,
        duration: "3-5 days",
        difficulty: "Intermediate",
        color: "secondary",
        requiredLessons: [3, 2],
        skills: ["Collaboration", "Brand Alignment", "Mutual Benefits"]
      },
        {
          id: 23,
          title: "Mentor Interview",
          description: "Find a mentor and document a 15-minute conversation about entrepreneurship",
          icon: Heart,
          duration: "3 days",
          difficulty: "Beginner",
          color: "secondary",
          requiredLessons: [3],
          skills: ["Mentorship", "Active Listening", "Professional Relationships"],
          mission: "Reach out to someone you admire in business—a family friend, coach, teacher, or community leader. Ask if you can interview them for 15 minutes about lessons they've learned through failure.",
          why: "Encourages students to seek wisdom and build authentic relationships. Highlights the role of mentorship in growth and the value of asking good questions and listening actively.",
          document: "Record the conversation (with permission), or take detailed notes. Share key takeaways in a social post or journal entry."
        },
        {
          id: 24,
          title: "Platform Feature Pitch",
          description: "Pitch yourself to be featured on someone else's platform (blog, podcast, YouTube channel)",
          icon: Megaphone,
          duration: "Pitch + post within 5 days",
          difficulty: "Advanced",
          color: "secondary",
          requiredLessons: [3, 2],
          skills: ["Pitching", "Personal Branding", "Media Outreach"],
          mission: "Craft a brief pitch about why your entrepreneurial journey is worth featuring. Identify 2–3 platforms that accept guest content or interviews. Submit your pitch and follow up.",
          why: "Teaches students to see themselves as valuable contributors. They learn how to write a compelling pitch, identify relevant platforms, and build professional confidence and visibility.",
          document: "Share your pitch, any replies you received, and the final feature if accepted."
        }
      ]
    },
  creativity: {
    title: "Creativity & Problem-Solving",
    description: "Unleash innovation and creative problem-solving skills",
    icon: Lightbulb,
    color: "warning",
    required: 3,
    challenges: [
      {
        id: 24,
        title: "1000-Piece Puzzle in One Hour",
        description: "Complete a 1000-piece puzzle in one hour using only teamwork and strategy",
        icon: Target,
        duration: "1 hour",
        difficulty: "Advanced",
        color: "warning",
        requiredLessons: [4],
        skills: ["Team Collaboration", "Strategic Planning", "Time Management"]
      },
      {
        id: 25,
        title: "AI Business Idea Generator",
        description: "Use AI tools to generate an innovative business idea and pitch it",
        icon: Lightbulb,
        duration: "2 days",
        difficulty: "Intermediate",
        color: "warning",
        requiredLessons: [4],
        skills: ["AI Integration", "Innovation", "Pitch Development"]
      },
      {
        id: 26,
        title: "Failed Campaign Redesign",
        description: "Reverse-engineer a failed social media campaign and improve it",
        icon: TrendingUp,
        duration: "2-3 days",
        difficulty: "Intermediate",
        color: "warning",
        requiredLessons: [4, 2],
        skills: ["Critical Analysis", "Campaign Optimization", "Strategic Thinking"]
      },
      {
        id: 27,
        title: "Attention-Grabbing Marketing Stunt",
        description: "Design and launch a one-day marketing stunt that captures attention",
        icon: Zap,
        duration: "2 days",
        difficulty: "Advanced",
        color: "warning",
        requiredLessons: [4, 2],
        skills: ["Bold Marketing", "Creative Stunts", "Attention Generation"]
      },
      {
        id: 28,
        title: "Pop-up Imaginary Product",
        description: "Host a pop-up experience that markets an imaginary product",
        icon: Rocket,
        duration: "2-3 days",
        difficulty: "Advanced",
        color: "warning",
        requiredLessons: [4, 2],
        skills: ["Immersive Branding", "Storytelling", "Experience Design"]
      },
      {
        id: 29,
        title: "Fake Product Commercial",
        description: "Create a humorous fake product and make a commercial for it",
        icon: BookOpen,
        duration: "2 days",
        difficulty: "Beginner",
        color: "warning",
        requiredLessons: [4],
        skills: ["Humor Marketing", "Video Production", "Creative Storytelling"]
      },
        {
          id: 30,
          title: "Mini Escape Room",
          description: "Build a mini escape room experience using items from your house",
          icon: Cog,
          duration: "2 days",
          difficulty: "Intermediate",
          color: "warning",
          requiredLessons: [4],
          skills: ["Experience Design", "Logical Thinking", "User Experience"],
          mission: "Create a simple escape room with 3–5 puzzles, a backstory, and a theme. Test it out with friends or classmates and time how long it takes them to escape.",
          why: "Pushes problem-solving through physical and creative design. Students must think logically, engineer a narrative, and anticipate user experience — just like in product design or app creation.",
          document: "Record participants trying it, take photos of your setup, and reflect on how they solved the puzzles."
        }
    ]
  }
};

const reflectionQuestions = [
  "What did you expect to happen, and what actually happened?",
  "What did you learn from your mistakes or missteps?",
  "What part of the challenge pushed you out of your comfort zone?",
  "How did your plan change as the challenge went on?",
  "What would you do differently next time — or not at all?",
  "How did others react to your idea or approach?",
  "What real-world skill did this challenge help you practice?",
  "What surprised you most — about people, or yourself?",
  "How did failure help you grow in this challenge?",
  "What personal insight did you gain from this experience?"
];

export const ChallengesSection = () => {
  const { user } = useAuth();
  const { isChallengeComplete } = useChallengeProgress();
  const navigate = useNavigate();
  const { completedLessons, loading } = useLessonProgress();
  const [selectedChallenge, setSelectedChallenge] = useState<any>(null);
  const [submissionModalOpen, setSubmissionModalOpen] = useState(false);
  const [peerGalleryOpen, setPeerGalleryOpen] = useState(false);
  const [showSubmissionForm, setShowSubmissionForm] = useState(false);
  const [submissionType, setSubmissionType] = useState('');
  const [submissionData, setSubmissionData] = useState({
    evidence: '',
    reflections: [] as string[],
    selectedQuestions: [] as number[]
  });
  
  // Calculate unlocked challenges per category
  const getCategoryStats = (categoryKey: string) => {
    const category = challengeCategories[categoryKey as keyof typeof challengeCategories];
    const unlockedChallenges = category.challenges.filter(challenge => 
      challenge.requiredLessons.every(lessonId => completedLessons.includes(lessonId))
    );
    return {
      total: category.challenges.length,
      unlocked: unlockedChallenges.length,
      required: category.required,
      category
    };
  };

  // Calculate stats for all categories
  const categoryStats = Object.keys(challengeCategories).map(key => ({
    key,
    ...getCategoryStats(key)
  }));

  const totalChallenges = categoryStats.reduce((acc, stat) => acc + stat.total, 0);
  const totalUnlocked = categoryStats.reduce((acc, stat) => acc + stat.unlocked, 0);
  const totalRequired = categoryStats.reduce((acc, stat) => acc + stat.required, 0) + 5; // +5 for free choice

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "Beginner": return "bg-success/10 text-success border-success/20";
      case "Intermediate": return "bg-warning/10 text-warning border-warning/20";
      case "Advanced": return "bg-destructive/10 text-destructive border-destructive/20";
      default: return "bg-muted/10 text-muted-foreground border-muted/20";
    }
  };

  const isLocked = (challenge: any) => {
    return !challenge.requiredLessons.every((lessonId: number) => completedLessons.includes(lessonId));
  };

  const getRequiredLessonNames = (requiredLessons: number[]) => {
    const lessonNames = {
      1: "Sales & ROI",
      2: "Social Media", 
      3: "Networking",
      4: "Creativity"
    };
    return requiredLessons.map(id => lessonNames[id as keyof typeof lessonNames]).join(", ");
  };

  if (!user) {
    return (
      <div className="text-center py-12">
        <Trophy className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
        <h3 className="text-2xl font-heading font-bold mb-2">Unlock Challenges</h3>
        <p className="text-muted-foreground mb-6">
          Sign in to access entrepreneurial challenges and track your progress.
        </p>
        <Button onClick={() => navigate('/auth')} size="lg">
          Sign In to Start Challenges
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <div className="flex items-center justify-center gap-2 mb-4">
          <Trophy className="h-8 w-8 text-primary" />
          <h2 className="text-3xl font-heading font-bold">Entrepreneurial Challenges</h2>
        </div>
        <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
          Choose challenges to complete from each category, then explore additional challenges freely. You need to complete a minimum from each category plus 2 free choice challenges.
        </p>
        
        {/* Overall Progress */}
        <div className="bg-card rounded-lg p-6 border border-border/50 max-w-md mx-auto">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Total Progress</h3>
            <span className="text-sm text-muted-foreground">{totalUnlocked}/{totalChallenges} unlocked</span>
          </div>
          <Progress value={(totalUnlocked / totalChallenges) * 100} className="h-3 mb-2" />
          <p className="text-sm text-muted-foreground">
            Complete lessons to unlock more challenges
          </p>
        </div>
      </div>

      {/* Category Progress Bars */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {categoryStats.map((stat) => {
          const IconComponent = stat.category.icon;
          return (
            <div key={stat.key} className="bg-card rounded-lg p-4 border border-border/50">
              <div className="flex items-center gap-3 mb-3">
                <div className={`p-2 rounded-full bg-${stat.category.color}/20`}>
                  <IconComponent className={`h-5 w-5 text-${stat.category.color}`} />
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-sm">{stat.category.title}</h4>
                  <p className="text-xs text-muted-foreground">
                    Need {stat.required} • {stat.unlocked}/{stat.total} unlocked
                  </p>
                </div>
              </div>
              <Progress value={(stat.unlocked / stat.total) * 100} className="h-2" />
            </div>
          );
        })}
        
        {/* Free Choice Progress */}
        <div className="bg-card rounded-lg p-4 border border-border/50 md:col-span-2">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 rounded-full bg-primary/20">
              <Target className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1">
              <h4 className="font-semibold text-sm">Free Choice</h4>
              <p className="text-xs text-muted-foreground">
                Complete 5 additional challenges from any category
              </p>
            </div>
          </div>
          <Progress value={0} className="h-2" />
        </div>
      </div>

      {/* Challenge Categories */}
      {categoryStats.map((stat) => {
        const IconComponent = stat.category.icon;
        
        return (
          <div key={stat.key} className="space-y-4">
            {/* Category Header */}
            <div className="flex items-center gap-4">
              <div className={`p-3 rounded-full bg-${stat.category.color}/20`}>
                <IconComponent className={`h-6 w-6 text-${stat.category.color}`} />
              </div>
              <div>
                <h3 className="text-xl font-heading font-bold">{stat.category.title}</h3>
                <p className="text-muted-foreground text-sm">{stat.category.description}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Complete {stat.required} challenge{stat.required > 1 ? 's' : ''} from this category
                </p>
              </div>
            </div>

            {/* Challenges Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {stat.category.challenges.map((challenge) => {
                const ChallengeIcon = challenge.icon;
                const locked = isLocked(challenge);
                
                return (
                  <Card 
                    key={challenge.id} 
                    className={`relative overflow-hidden hover-lift transition-all duration-300 ${
                      locked 
                        ? 'border-border/30 bg-muted/20' 
                        : 'border-border/50 hover:border-primary/50 cursor-pointer'
                    }`}
                  >
                    {locked && (
                      <div className="absolute top-3 right-3">
                        <div className="p-1 rounded-full bg-muted">
                          <Lock className="h-3 w-3 text-muted-foreground" />
                        </div>
                      </div>
                    )}

                    <CardHeader className="pb-3">
                      <div className="flex items-start gap-3">
                        <div className={`p-2 rounded-full ${
                          locked 
                            ? 'bg-muted/50' 
                            : `bg-${challenge.color}/20`
                        }`}>
                          <ChallengeIcon className={`h-5 w-5 ${
                            locked 
                              ? 'text-muted-foreground' 
                              : `text-${challenge.color}`
                          }`} />
                        </div>
                        <div className="flex-1">
                          <CardTitle className={`text-base ${locked ? 'text-muted-foreground' : ''}`}>
                            {challenge.title}
                          </CardTitle>
                          <CardDescription className="text-sm mt-1 line-clamp-2">
                            {challenge.description}
                          </CardDescription>
                          <div className="flex items-center gap-3 mt-2">
                            <div className="flex items-center gap-1">
                              <Clock className="h-3 w-3 text-muted-foreground" />
                              <span className="text-xs text-muted-foreground">{challenge.duration}</span>
                            </div>
                            <Badge className={getDifficultyColor(challenge.difficulty)}>
                              {challenge.difficulty}
                            </Badge>
                          </div>
                        </div>
                      </div>
                    </CardHeader>

                    <CardContent className="pt-0">
                      <div className="space-y-3">
                        {/* Skills */}
                        <div className="flex flex-wrap gap-1">
                          {challenge.skills.map((skill, index) => (
                            <Badge 
                              key={index} 
                              variant="outline" 
                              className={`text-xs ${locked ? "opacity-50" : ""}`}
                            >
                              {skill}
                            </Badge>
                          ))}
                        </div>

                        {/* Required Lessons */}
                        {locked && (
                          <div className="bg-muted/30 rounded-lg p-2">
                            <p className="text-xs font-medium text-muted-foreground mb-1">
                              Required Lessons:
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {getRequiredLessonNames(challenge.requiredLessons)}
                            </p>
                          </div>
                        )}

        {/* Action Button */}
                        <div className="flex gap-2">
                          <Button 
                            className="flex-1" 
                            variant={locked ? "outline" : "default"}
                            disabled={locked}
                            size="sm"
                            onClick={() => !locked && setSelectedChallenge(challenge)}
                          >
                            {locked ? (
                              <>
                                <Lock className="h-3 w-3 mr-2" />
                                Complete Lessons
                              </>
                            ) : isChallengeComplete(challenge.id) ? (
                              <>
                                <CheckCircle2 className="h-3 w-3 mr-2" />
                                View Details
                              </>
                            ) : (
                              <>
                                <Play className="h-3 w-3 mr-2" />
                                Start Challenge
                              </>
                            )}
                          </Button>
                          {!locked && isChallengeComplete(challenge.id) && (
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => {
                                setSelectedChallenge(challenge);
                                setPeerGalleryOpen(true);
                              }}
                            >
                              <Users className="h-3 w-3" />
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        );
      })}

      {/* Encouragement Section */}
      <div className="text-center bg-gradient-to-r from-primary/10 to-secondary/10 rounded-lg p-8 border border-primary/20">
        <Trophy className="h-12 w-12 text-primary mx-auto mb-4" />
        <h3 className="text-xl font-heading font-bold mb-4">
          🎯 Your Challenge Journey Awaits!
        </h3>
        <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
          Complete the required number of challenges from each category, then choose 2 additional challenges that interest you most. Each challenge builds real entrepreneurial skills through hands-on practice.
        </p>
        {totalUnlocked === 0 && (
          <Button 
            size="lg" 
            className="hover-lift"
            onClick={() => navigate('/')}
          >
            Complete Mini-Lessons First
          </Button>
        )}
        {totalUnlocked > 0 && (
          <Button 
            size="lg" 
            className="hover-lift"
            onClick={() => {
              const element = document.getElementById('challenges-section');
              element?.scrollIntoView({ behavior: 'smooth' });
            }}
          >
            See All Challenges
          </Button>
        )}
      </div>

      {/* Challenge Detail Modal */}
      <Dialog open={!!selectedChallenge} onOpenChange={() => setSelectedChallenge(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          {selectedChallenge && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-3">
                  <selectedChallenge.icon className={`h-6 w-6 text-${selectedChallenge.color}`} />
                  {selectedChallenge.title}
                </DialogTitle>
                <div className="flex items-center gap-3 mt-2">
                  <Badge className={getDifficultyColor(selectedChallenge.difficulty)}>
                    {selectedChallenge.difficulty}
                  </Badge>
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">{selectedChallenge.duration}</span>
                  </div>
                </div>
              </DialogHeader>

              <div className="space-y-6">
                {/* Skills */}
                <div>
                  <h4 className="font-semibold mb-2">Skills You'll Practice:</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedChallenge.skills.map((skill: string, index: number) => (
                      <Badge key={index} variant="outline">{skill}</Badge>
                    ))}
                  </div>
                </div>

                {/* Mission */}
                <div>
                  <h4 className="font-semibold mb-2">Mission:</h4>
                  <p className="text-muted-foreground">{selectedChallenge.mission || selectedChallenge.description}</p>
                </div>

                {/* Why */}
                {selectedChallenge.why && (
                  <div>
                    <h4 className="font-semibold mb-2">Why:</h4>
                    <p className="text-muted-foreground">{selectedChallenge.why}</p>
                  </div>
                )}

                {/* Document */}
                {selectedChallenge.document && (
                  <div>
                    <h4 className="font-semibold mb-2">Document:</h4>
                    <p className="text-muted-foreground">{selectedChallenge.document}</p>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex gap-3 pt-4 border-t">
                  <Button 
                    className="flex-1"
                    onClick={() => setShowSubmissionForm(true)}
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    Submit Challenge
                  </Button>
                  <Button 
                    variant="outline"
                    onClick={() => setSelectedChallenge(null)}
                  >
                    Close
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Submission Form Modal */}
      <Dialog open={showSubmissionForm} onOpenChange={setShowSubmissionForm}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Submit Your Challenge</DialogTitle>
            <DialogDescription>
              Submit your evidence and reflection for: {selectedChallenge?.title}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6">
            {/* Submission Type Selection */}
            <div>
              <Label className="text-base font-semibold">Choose Your Evidence Type:</Label>
              <p className="text-sm text-muted-foreground mb-3">
                You must use each type at least 3 times throughout the course
              </p>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { type: 'video', icon: Video, label: 'Video Recording', desc: 'Record your process or reflection' },
                  { type: 'photo', icon: Camera, label: 'Photo Journal', desc: '3-5 images with captions' },
                  { type: 'social', icon: Share2, label: 'Social Media Post', desc: 'Screenshot with engagement data' },
                  { type: 'written', icon: FileText, label: 'Written Journal', desc: '200-300 word summary' }
                ].map(({ type, icon: Icon, label, desc }) => (
                  <Button
                    key={type}
                    variant={submissionType === type ? "default" : "outline"}
                    className="h-auto p-4 flex flex-col items-start"
                    onClick={() => setSubmissionType(type)}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <Icon className="h-4 w-4" />
                      <span className="font-medium">{label}</span>
                    </div>
                    <span className="text-xs text-left opacity-75">{desc}</span>
                  </Button>
                ))}
              </div>
            </div>

            {/* Evidence Upload */}
            {submissionType && (
              <div>
                <Label htmlFor="evidence" className="text-base font-semibold">
                  Upload Your Evidence:
                </Label>
                <Input
                  id="evidence"
                  type="file"
                  accept={submissionType === 'video' ? 'video/*' : submissionType === 'photo' ? 'image/*' : '*/*'}
                  className="mt-2"
                />
                <Textarea
                  placeholder="Describe your evidence or add captions..."
                  className="mt-2"
                  value={submissionData.evidence}
                  onChange={(e) => setSubmissionData(prev => ({ ...prev, evidence: e.target.value }))}
                />
              </div>
            )}

            {/* Reflection Questions */}
            <div>
              <Label className="text-base font-semibold">Choose 3-5 Reflection Questions:</Label>
              <p className="text-sm text-muted-foreground mb-3">
                Select the questions that best fit your experience
              </p>
              <div className="space-y-3 max-h-60 overflow-y-auto">
                {reflectionQuestions.map((question, index) => (
                  <div key={index} className="flex items-start space-x-3">
                    <Checkbox
                      id={`question-${index}`}
                      checked={submissionData.selectedQuestions.includes(index)}
                      onCheckedChange={(checked) => {
                        if (checked) {
                          setSubmissionData(prev => ({
                            ...prev,
                            selectedQuestions: [...prev.selectedQuestions, index]
                          }));
                        } else {
                          setSubmissionData(prev => ({
                            ...prev,
                            selectedQuestions: prev.selectedQuestions.filter(q => q !== index)
                          }));
                        }
                      }}
                      disabled={!submissionData.selectedQuestions.includes(index) && submissionData.selectedQuestions.length >= 5}
                    />
                    <Label 
                      htmlFor={`question-${index}`} 
                      className="text-sm cursor-pointer leading-relaxed"
                    >
                      {question}
                    </Label>
                  </div>
                ))}
              </div>
            </div>

            {/* Reflection Answers */}
            {submissionData.selectedQuestions.length > 0 && (
              <div>
                <Label className="text-base font-semibold">Your Reflections:</Label>
                <div className="space-y-4 mt-3">
                  {submissionData.selectedQuestions.map((questionIndex) => (
                    <div key={questionIndex}>
                      <Label className="text-sm font-medium">
                        {reflectionQuestions[questionIndex]}
                      </Label>
                      <Textarea
                        placeholder="Your reflection..."
                        className="mt-1"
                        value={submissionData.reflections[questionIndex] || ''}
                        onChange={(e) => {
                          const newReflections = [...submissionData.reflections];
                          newReflections[questionIndex] = e.target.value;
                          setSubmissionData(prev => ({ ...prev, reflections: newReflections }));
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Submit Button */}
            <div className="flex gap-3 pt-4 border-t">
              <Button 
                className="flex-1"
                disabled={!submissionType || submissionData.selectedQuestions.length < 3}
              >
                Submit Challenge
              </Button>
              <Button 
                variant="outline"
                onClick={() => setShowSubmissionForm(false)}
              >
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};