-- Clear all submitted data for user reimer13@yahoo.com (ID: 2e3b1bd8-9c11-4ca9-8125-4f20ce9fbe21)
-- while keeping their profile/account intact

-- 1. Delete portfolio shares
DELETE FROM portfolio_shares 
WHERE user_id = '2e3b1bd8-9c11-4ca9-8125-4f20ce9fbe21';

-- 2. Delete portfolio items
DELETE FROM portfolios 
WHERE user_id = '2e3b1bd8-9c11-4ca9-8125-4f20ce9fbe21';

-- 3. Delete lesson reflections
DELETE FROM lesson_reflections 
WHERE user_id = '2e3b1bd8-9c11-4ca9-8125-4f20ce9fbe21';

-- 4. Delete lesson completions
DELETE FROM lesson_completions 
WHERE user_id = '2e3b1bd8-9c11-4ca9-8125-4f20ce9fbe21';

-- 5. Delete challenge completions
DELETE FROM challenge_completions 
WHERE user_id = '2e3b1bd8-9c11-4ca9-8125-4f20ce9fbe21';