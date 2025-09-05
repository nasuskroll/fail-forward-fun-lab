// Helper hook to get reflection questions with their actual text
export const getLessonReflectionQuestions = (lessonId: number) => {
  const questionMaps: Record<number, Record<string, string>> = {
    1: { // Sales & ROI Lesson
      "surprise": "What surprised you about how sales and profits work?",
      "roi-learning": "What's something you learned about ROI and how you can use it?",
      "selling-perspective": "How did the videos and readings change your perspective on what it means to 'sell'?",
      "cuban-advice": "What pieces of selling advice from Mark Cuban did you find most helpful?"
    },
    2: { // Social Media Lesson 
      "recent-posts": "What are two posts you shared recently?",
      "shareability-factors": "What made them memorable, clever, emotional and ultimately shareable?",
      "limitations-creativity": "When have limitations helped you come up with a creative idea?", 
      "create-constraints": "Create constraints for a creative project of your choice."
    },
    3: { // Networking Lesson
      "afraid-to-ask": "What's something you've wanted to ask for but were afraid to?",
      "what-if-asked": "What would happen if you asked?",
      "ask-result": "Ask for it. What was the result?"
    },
    4: { // Creativity Lesson
      "limitations-creativity": "When have limitations helped you come up with a creative idea?",
      "create-constraints": "Create constraints for a creative project of your choice."
    }
  };

  return questionMaps[lessonId] || {};
};

export const getLessonTitle = (lessonId: number): string => {
  const titles: Record<number, string> = {
    1: "Sales & ROI Fundamentals",
    2: "Social Media Marketing",
    3: "Networking & Negotiation",
    4: "Creativity & Problem-Solving"
  };
  return titles[lessonId] || `Lesson ${lessonId}`;
};

export const getLessonCategory = (lessonId: number): string => {
  const categories: Record<number, string> = {
    1: "Sales & ROI",
    2: "Social Media",
    3: "Networking",
    4: "Creativity"
  };
  return categories[lessonId] || "Lesson";
};