import { createContext, useContext } from 'react';

// Only the /demo tree opts in. Never impersonates a Supabase user.
export const StudentDemoContext = createContext(false);
export const useStudentDemo = () => useContext(StudentDemoContext);
