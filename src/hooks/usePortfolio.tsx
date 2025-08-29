import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { getLessonReflectionQuestions, getLessonTitle, getLessonCategory } from '@/hooks/useLessonReflectionQuestions';

export interface PortfolioItem {
  id: string;
  user_id: string;
  title: string;
  description?: string;
  image_url?: string;
  category: string;
  challenge_id?: number;
  lesson_id?: number;
  is_featured: boolean;
  created_at: string;
  updated_at: string;
  evidence_type?: string;
  submission_images?: string[];
  reflection?: string;
  submission_files?: string[];
  submission_text?: string;
  reflection_questions?: Record<string, string>;
}

export const usePortfolio = (sharedUserId?: string, sharedPortfolioToken?: string) => {
  const [portfolioItems, setPortfolioItems] = useState<PortfolioItem[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { toast } = useToast();

  // Fetch portfolio items function - optimized for speed
  async function fetchPortfolioItems(userId?: string) {
    try {
      setLoading(true);
      
      // Fast query with minimal data for better performance
      console.log('Fetching challenge completions...');
      const { data: challengeData, error: challengeError } = await supabase
        .from('challenge_completions')
        .select('id, user_id, challenge_id, submission_text, evidence_type, completed_at, reflection, submission_images')
        .eq('user_id', userId || user?.id)
        .order('completed_at', { ascending: false })
        .limit(25);
        
      if (!challengeError && challengeData) {
        // Clean up any corrupted JSON data and transform to portfolio format
        const cleanedData = challengeData.map(item => {
          let cleanedImages: string[] = [];
          
          try {
            // Handle submission_images which might be corrupted JSON
            if (item.submission_images) {
              if (Array.isArray(item.submission_images)) {
                cleanedImages = item.submission_images;
               } else if (typeof item.submission_images === 'string') {
                 try {
                   cleanedImages = JSON.parse(item.submission_images);
                 } catch {
                   // If JSON parsing fails, check if it's a single URL
                   const strValue = item.submission_images as string;
                   if (strValue.startsWith('http') || strValue.startsWith('data:')) {
                     cleanedImages = [strValue];
                   } else {
                     cleanedImages = [];
                   }
                 }
               }
           }
         } catch (parseError) {
           console.warn('Failed to parse submission_images for item:', item.id, parseError);
           cleanedImages = [];
         }

          // Transform to portfolio format - use comprehensive challenge titles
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

          return {
            id: item.id,
            user_id: item.user_id,
            title: getChallengeTitle(item.challenge_id),
            description: item.submission_text || '',
            image_url: cleanedImages[0] || undefined,
            category: 'challenge',
            challenge_id: item.challenge_id,
            lesson_id: undefined,
            is_featured: false,
            created_at: item.completed_at,
            updated_at: item.completed_at,
            evidence_type: item.evidence_type,
            submission_images: cleanedImages,
            reflection: item.reflection,
            submission_files: cleanedImages,
            submission_text: item.submission_text,
            reflection_questions: {}
          };
       });
       
        // Also fetch lesson completions to include reflections
        console.log('Fetching lesson completions...');
        const { data: lessonData, error: lessonError } = await supabase
          .from('lesson_completions')
          .select('*')
          .eq('user_id', userId || user?.id)
          .order('completed_at', { ascending: false });
          
        let allPortfolioItems = cleanedData;
        
        if (!lessonError && lessonData && lessonData.length > 0) {
          // For each lesson completion, fetch reflection questions
          const lessonPortfolioItems = await Promise.all(lessonData.map(async (lessonItem) => {
            const { data: reflectionData, error: reflectionError } = await supabase
              .from('lesson_reflections')
              .select('question_id, response')
              .eq('user_id', lessonItem.user_id)
              .eq('lesson_id', lessonItem.lesson_id);
              
            const reflection_questions: Record<string, string> = {};
            
            if (!reflectionError && reflectionData) {
              const questionMap = getLessonReflectionQuestions(lessonItem.lesson_id);
              reflectionData.forEach(ref => {
                const questionText = questionMap[ref.question_id];
                if (questionText) {
                  reflection_questions[questionText] = ref.response;
                }
              });
            }
            
            return {
              id: lessonItem.id,
              user_id: lessonItem.user_id,
              title: getLessonTitle(lessonItem.lesson_id),
              description: 'Lesson reflection and learning outcomes',
              image_url: undefined,
              category: getLessonCategory(lessonItem.lesson_id),
              challenge_id: undefined,
              lesson_id: lessonItem.lesson_id,
              is_featured: false,
              created_at: lessonItem.completed_at,
              updated_at: lessonItem.completed_at,
              evidence_type: 'written',
              submission_images: [],
              reflection: '',
              submission_files: [],
              submission_text: '',
              reflection_questions
            };
          }));
          
          // Combine challenge completions and lesson completions
          allPortfolioItems = [...cleanedData, ...lessonPortfolioItems];
        }
        
        console.log('Fetched and cleaned portfolio items:', allPortfolioItems.length, 'items');
        setPortfolioItems(allPortfolioItems);
        return;
     }
     
     // Fallback to portfolios table
     console.log('Trying portfolios table...');
     const { data, error } = await supabase
       .from('portfolios')
       .select('*')
       .eq('user_id', userId || user?.id)
       .order('created_at', { ascending: false })
       .limit(50);
       
     if (error) throw error;
     
     console.log('Fetched portfolio items from portfolios table:', data?.length || 0, 'items');
     setPortfolioItems(data || []);
   } catch (error) {
     console.error('Error fetching portfolio items:', error);
     
     // Final fallback - try to get basic data without problematic fields
     try {
       console.log('Trying minimal query fallback...');
       const { data: fallbackData, error: fallbackError } = await supabase
         .from('challenge_completions')
         .select('id, user_id, challenge_id, submission_text, evidence_type, completed_at')
         .eq('user_id', userId || user?.id)
         .order('completed_at', { ascending: false })
         .limit(20);
         
       if (fallbackError) throw fallbackError;
       
       const minimalItems = fallbackData?.map(item => ({
         id: item.id,
         user_id: item.user_id,
         title: `Challenge ${item.challenge_id}`,
         description: item.submission_text || '',
         category: 'challenge',
         challenge_id: item.challenge_id,
         is_featured: false,
         created_at: item.completed_at,
         updated_at: item.completed_at,
         evidence_type: item.evidence_type,
         submission_images: [],
         reflection: '',
         submission_files: []
       })) || [];
       
       console.log('Fallback fetched:', minimalItems.length, 'items');
       setPortfolioItems(minimalItems);
     } catch (fallbackError) {
       console.error('All fetching methods failed:', fallbackError);
       toast({
         title: "Portfolio loading issue",
         description: "Try using 'Sync Missing Items' to rebuild your portfolio.",
         variant: "destructive",
       });
       setPortfolioItems([]);
     }
   } finally {
     setLoading(false);
   }
 }

  // Effect to load portfolio items when user changes
  useEffect(() => {
    if (sharedPortfolioToken) {
      // Handle shared portfolio via token
      fetchSharedPortfolio();
    } else {
      const targetUserId = sharedUserId || user?.id;
      if (targetUserId) {
        fetchPortfolioItems(targetUserId);
      } else {
        setLoading(false);
      }
    }
  }, [user?.id, sharedUserId, sharedPortfolioToken]);

  // Fetch shared portfolio by token
  async function fetchSharedPortfolio() {
    if (!sharedPortfolioToken) return;
    
    try {
      setLoading(true);
      const { data, error } = await supabase
        .rpc('get_portfolio_by_share_token', { share_token_param: sharedPortfolioToken });

      if (error) throw error;
      
      if (data && data.length > 0) {
        // Transform the shared portfolio data to match our interface
        const portfolioItem = data[0];
        
        // If it's a lesson portfolio item, fetch the reflections
        let reflection_questions: Record<string, string> = {};
        if (portfolioItem.lesson_id) {
          const { data: reflectionData, error: reflectionError } = await supabase
            .from('lesson_reflections')
            .select('question_id, response')
            .eq('user_id', portfolioItem.user_id)
            .eq('lesson_id', portfolioItem.lesson_id);
            
          if (!reflectionError && reflectionData) {
            const questionMap = getLessonReflectionQuestions(portfolioItem.lesson_id);
            reflectionData.forEach(ref => {
              const questionText = questionMap[ref.question_id];
              if (questionText) {
                reflection_questions[questionText] = ref.response;
              }
            });
          }
        }
        
        const transformedItem = {
          id: portfolioItem.portfolio_id,
          user_id: portfolioItem.user_id,
          title: portfolioItem.title,
          description: portfolioItem.description,
          image_url: portfolioItem.image_url,
          category: portfolioItem.category,
          challenge_id: portfolioItem.challenge_id,
          lesson_id: portfolioItem.lesson_id,
          is_featured: portfolioItem.is_featured,
          created_at: portfolioItem.created_at,
          updated_at: portfolioItem.created_at,
          evidence_type: portfolioItem.evidence_type,
          submission_images: portfolioItem.submission_images || [],
          reflection: portfolioItem.reflection,
          submission_files: portfolioItem.submission_images || [],
          submission_text: portfolioItem.submission_text,
          reflection_questions
        };
        
        setPortfolioItems([transformedItem]);
      } else {
        setPortfolioItems([]);
      }
    } catch (error) {
      console.error('Error fetching shared portfolio:', error);
      setPortfolioItems([]);
    } finally {
      setLoading(false);
    }
  }

 // Add to portfolio function
 async function addToPortfolio(
   title: string,
   description: string,
   imageUrl?: string,
   category: string = 'challenge',
   challengeId?: number,
   lessonId?: number,
   evidenceType?: string,
   submissionImages?: string[],
   reflection?: string
 ) {
   if (!user) {
     toast({
       title: "Authentication Required",
       description: "Please sign in to add to portfolio.",
       variant: "destructive",
     });
     return false;
   }

   try {
     // Check if this challenge is already in portfolio
     if (challengeId) {
       const { data: existing } = await supabase
         .from('portfolios')
         .select('id, submission_images')
         .eq('user_id', user.id)
         .eq('challenge_id', challengeId);
       
       if (existing && existing.length > 0) {
         // Update existing portfolio item with new submission images if they're provided
         if (submissionImages && submissionImages.length > 0) {
           const { error: updateError } = await supabase
             .from('portfolios')
             .update({
               description,
               image_url: imageUrl || submissionImages[0],
               evidence_type: evidenceType,
               submission_images: submissionImages,
               reflection: reflection,
               updated_at: new Date().toISOString()
             })
             .eq('id', existing[0].id);
           
           if (updateError) throw updateError;
           
           console.log('Updated existing portfolio item for challenge:', challengeId);
           await fetchPortfolioItems();
           return true;
         }
         console.log('Portfolio item already exists for challenge:', challengeId);
         return true; // Already exists, return success
       }
     }

     const { error } = await supabase
       .from('portfolios')
       .insert({
         user_id: user.id,
         title,
         description,
         image_url: imageUrl || (submissionImages && submissionImages.length > 0 ? submissionImages[0] : undefined),
         category,
         challenge_id: challengeId,
         lesson_id: lessonId,
         evidence_type: evidenceType,
         submission_images: submissionImages,
         reflection: reflection,
       });

     if (error) throw error;

     toast({
       title: "Added to Portfolio! 📁",
       description: "Your work has been added to your portfolio.",
     });
     
     await fetchPortfolioItems();
     return true;
   } catch (error) {
     console.error('Error adding to portfolio:', error);
     toast({
       title: "Error",
       description: "Failed to add to portfolio. Please try again.",
       variant: "destructive",
     });
     return false;
   }
 }

 // Toggle featured function
 async function toggleFeatured(portfolioId: string, isFeatured: boolean) {
   if (!user) return false;

   try {
     const { error } = await supabase
       .from('portfolios')
       .update({ is_featured: isFeatured })
       .eq('id', portfolioId)
       .eq('user_id', user.id);

     if (error) throw error;

     await fetchPortfolioItems();
     return true;
   } catch (error) {
     console.error('Error updating featured status:', error);
     return false;
   }
 }

 // Delete portfolio item function
 async function deletePortfolioItem(portfolioId: string) {
   if (!user) return false;

   try {
     const { error } = await supabase
       .from('portfolios')
       .delete()
       .eq('id', portfolioId)
       .eq('user_id', user.id);

     if (error) throw error;

     toast({
       title: "Removed from Portfolio",
       description: "Item has been removed from your portfolio.",
     });
     
     await fetchPortfolioItems();
     return true;
   } catch (error) {
     console.error('Error deleting portfolio item:', error);
     toast({
       title: "Error",
       description: "Failed to remove item. Please try again.",
       variant: "destructive",
     });
     return false;
   }
 }

 // Sync portfolio from challenges function
 async function syncPortfolioFromChallenges() {
   if (!user) return;

   try {
     console.log('Starting portfolio sync...');
     
     // Get all challenge completions with optimized query
     const { data: completions, error: completionsError } = await supabase
       .from('challenge_completions')
       .select('challenge_id, submission_text, reflection, evidence_type, challenge_category, submission_images')
       .eq('user_id', user.id)
       .limit(100); // Limit to prevent timeout

     if (completionsError) {
       console.error('Error fetching completions:', completionsError);
       throw completionsError;
     }

     console.log('Found completions:', completions?.length || 0, completions);

     // Get existing portfolio items
     const { data: existing, error: existingError } = await supabase
       .from('portfolios')
       .select('id, challenge_id, submission_images')
       .eq('user_id', user.id)
       .not('challenge_id', 'is', null);

     if (existingError) {
       console.error('Error fetching existing portfolio:', existingError);
       throw existingError;
     }

     console.log('Found existing portfolio items:', existing?.length || 0, existing);

     if (!completions || completions.length === 0) {
       toast({
         title: "No Completions Found",
         description: "No challenge completions found to sync.",
         variant: "destructive",
       });
       return;
     }

      const existingChallengeIds = existing?.map(item => item.challenge_id) || [];
      
      // Helper function to get challenge title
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

     let updatedCount = 0;
     let addedCount = 0;

     // Update existing portfolio items with missing submission images
     for (const portfolioItem of existing || []) {
       const completion = completions.find(c => c.challenge_id === portfolioItem.challenge_id);
       if (completion && completion.submission_images && completion.submission_images.length > 0) {
         // Check if portfolio item is missing submission images
         if (!portfolioItem.submission_images || portfolioItem.submission_images.length === 0) {
           const { error } = await supabase
             .from('portfolios')
             .update({ 
               submission_images: completion.submission_images,
               image_url: completion.submission_images[0]
             })
             .eq('id', portfolioItem.id)
             .eq('user_id', user.id);
           
           if (!error) {
             updatedCount++;
           }
         }
       }
     }

      // Add missing portfolio items
      for (const completion of completions) {
        if (!existingChallengeIds.includes(completion.challenge_id)) {
          const title = getChallengeTitle(completion.challenge_id);
          const success = await addToPortfolio(
            title,
            completion.submission_text || '',
            completion.submission_images?.[0],
            'challenge',
            completion.challenge_id,
            undefined,
            completion.evidence_type,
            completion.submission_images,
            completion.reflection
          );
          if (success) {
            addedCount++;
          }
        }
      }

     toast({
       title: "Portfolio Synced! 📁",
       description: `Updated ${updatedCount} existing items and added ${addedCount} new items to your portfolio.`,
     });
     
     // Refresh the portfolio after sync
     await fetchPortfolioItems();
   } catch (error) {
     console.error('Error syncing portfolio:', error);
   }
 }

 return {
   portfolioItems,
   loading,
   addToPortfolio,
   toggleFeatured,
   deletePortfolioItem,
   fetchPortfolioItems,
   syncPortfolioFromChallenges,
 };
};