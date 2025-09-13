// Centralized challenge title mapping for performance
export const getChallengeTitle = (challengeId: number): string => {
  const challengeMap: Record<number, string> = {
    // Sales & Revenue
    1: "Turn $20 into $200 in 1 Hour",
    2: "Sell Lemonade & Then the Empty Cups",
    3: "Trade a paperclip up as many times as possible within an hour",
    4: "Barter a pack of Starburst for a full breakfast",
    5: "Collect as many food donations as possible in an hour and host a party",
    6: "Sell an item you own but no longer use, documenting how price negotiation played a role",
    7: "Buy a thrift store item and resell it for a profit within 24 hours",
    8: "Create and sell a simple product (stickers, keychains, handmade bracelets, etc.)",
    9: "Partner with a local business to sell their product on commission",
    10: "Sell digital products (e.g., a guide, template, or printable)",
    11: "Try to get people to donate to a cause of your choice using only your pitch",
    12: "Offer a service (e.g., car wash, dog walking, tutoring) and generate at least $50",
    
    // Social Media Marketing
    13: "Post content daily for a week, analyzing engagement and making data-driven adjustments",
    14: "Attempt to get a verified celebrity to respond to your social media post in an hour",
    15: "Create a viral challenge and get as many people as possible to participate",
    16: "Run a one-day contest to grow social media engagement",
    17: "Get as many strangers as possible to take selfies with you and post with a set hashtag",
    18: "Create a meme related to entrepreneurship and track its shares",
    19: "Make a product advertisement video and compare engagement between different styles",
    20: "Get people to trade shirts with you (goal: trade five times)",
    21: "Generate 100 likes/comments on a single post within 24 hours",
    22: "Grow a brand-new social media account to 1000+ followers within a week",
    23: "Interview a local entrepreneur and post it as a short-form video",
    24: "Create a series of \"entrepreneur tip of the day\" posts for one week",
    25: "A/B test two pieces of content and compare the results",
    
    // Networking & Negotiation
    26: "Get as many verified celebrities on the phone as possible in an hour",
    27: "Negotiate a discount at a store and document the experience",
    28: "Convince a stranger to lend you a unique item for 24 hours",
    29: "Collect ten semi-ridiculous items from strangers",
    30: "Convince a local business to sponsor a mini-event or giveaway",
    31: "Partner with an influencer or small business to cross-promote on social media",
    32: "Find a mentor and document a 15-minute conversation with them about entrepreneurship",
    33: "Pitch yourself to be featured on someone else's platform",
    
    // Creativity & Problem-Solving
    34: "Complete a 1000-piece puzzle in one hour using only teamwork and strategy",
    35: "Use AI tools to generate an innovative business idea and pitch it",
    36: "Reverse-engineer a failed social media campaign and improve it",
    37: "Design and launch a one-day marketing stunt that captures attention",
    38: "Host a pop-up experience that markets an imaginary product",
    39: "Create a humorous fake product and make a commercial for it",
    40: "Build a mini escape room experience using items from your house"
  };

  return challengeMap[challengeId] || `Challenge ${challengeId}`;
};

export const getChallengeCategory = (challengeId: number): string => {
  if (challengeId >= 1 && challengeId <= 12) return "Sales & Revenue";
  if (challengeId >= 13 && challengeId <= 25) return "Social Media Marketing";
  if (challengeId >= 26 && challengeId <= 33) return "Networking & Negotiation";
  if (challengeId >= 34 && challengeId <= 40) return "Creativity & Problem-Solving";
  return "Other";
};