export type QuestionCategory =
  | "HR"
  | "Technical"
  | "Behavioral"
  | "Aptitude"
  | "Communication";

export interface InterviewQuestion {
  id: string;
  category: QuestionCategory;
  text: string;
}

export const QUESTION_CATEGORIES: QuestionCategory[] = [
  "HR",
  "Technical",
  "Behavioral",
  "Aptitude",
  "Communication",
];

export const QUESTIONS: InterviewQuestion[] = [
  // HR
  { id: "hr-1", category: "HR", text: "Tell me about yourself and your background." },
  { id: "hr-2", category: "HR", text: "Why do you want to work at our company?" },
  { id: "hr-3", category: "HR", text: "What are your greatest strengths and weaknesses?" },
  { id: "hr-4", category: "HR", text: "Where do you see yourself in five years?" },
  { id: "hr-5", category: "HR", text: "Why should we hire you over other candidates?" },
  { id: "hr-6", category: "HR", text: "What are your salary expectations and why?" },
  { id: "hr-7", category: "HR", text: "Why are you leaving your current role?" },
  { id: "hr-8", category: "HR", text: "What motivates you to do your best work?" },
  { id: "hr-9", category: "HR", text: "How do you handle criticism from a manager?" },
  { id: "hr-10", category: "HR", text: "Describe your ideal work environment." },

  // Technical
  { id: "tech-1", category: "Technical", text: "Explain the difference between SQL and NoSQL databases." },
  { id: "tech-2", category: "Technical", text: "What happens when you type a URL into a browser and press enter?" },
  { id: "tech-3", category: "Technical", text: "Explain the concept of REST APIs and their core principles." },
  { id: "tech-4", category: "Technical", text: "What is the difference between processes and threads?" },
  { id: "tech-5", category: "Technical", text: "Explain time and space complexity with an example." },
  { id: "tech-6", category: "Technical", text: "Walk me through how you would design a URL shortener." },
  { id: "tech-7", category: "Technical", text: "What is the difference between authentication and authorization?" },
  { id: "tech-8", category: "Technical", text: "Explain the four pillars of Object-Oriented Programming." },
  { id: "tech-9", category: "Technical", text: "How does the JavaScript event loop work?" },
  { id: "tech-10", category: "Technical", text: "Compare TCP and UDP and when you would use each." },
  { id: "tech-11", category: "Technical", text: "What is database indexing and why does it matter?" },
  { id: "tech-12", category: "Technical", text: "Explain how Git rebase differs from Git merge." },

  // Behavioral
  { id: "beh-1", category: "Behavioral", text: "Tell me about a time you faced a major challenge at work and how you solved it." },
  { id: "beh-2", category: "Behavioral", text: "Describe a situation where you had a conflict with a teammate." },
  { id: "beh-3", category: "Behavioral", text: "Tell me about a time you failed and what you learned from it." },
  { id: "beh-4", category: "Behavioral", text: "Give an example of a goal you set and how you achieved it." },
  { id: "beh-5", category: "Behavioral", text: "Describe a time you had to learn something new under a tight deadline." },
  { id: "beh-6", category: "Behavioral", text: "Tell me about a time you led a team or took initiative." },
  { id: "beh-7", category: "Behavioral", text: "Describe a situation where you had to make a decision without full information." },
  { id: "beh-8", category: "Behavioral", text: "Tell me about a time you went above and beyond for a customer or stakeholder." },
  { id: "beh-9", category: "Behavioral", text: "Describe a time you received tough feedback and how you responded." },
  { id: "beh-10", category: "Behavioral", text: "Tell me about a time you had to prioritize between competing tasks." },

  // Aptitude / Problem-solving
  { id: "apt-1", category: "Aptitude", text: "How would you estimate the number of petrol stations in your city?" },
  { id: "apt-2", category: "Aptitude", text: "If a clock shows 3:15, what is the angle between the hour and minute hands?" },
  { id: "apt-3", category: "Aptitude", text: "You have 8 balls, one slightly heavier. Find it in two weighings." },
  { id: "apt-4", category: "Aptitude", text: "Explain how you would approach debugging a system you have never seen before." },
  { id: "apt-5", category: "Aptitude", text: "A train 200 m long crosses a pole in 10 seconds. What is its speed?" },
  { id: "apt-6", category: "Aptitude", text: "How would you design a fair queueing system for a popular service?" },
  { id: "apt-7", category: "Aptitude", text: "If you had to reduce app load time by 50%, where would you start?" },
  { id: "apt-8", category: "Aptitude", text: "Describe how you would prioritize bugs in a backlog of 200 issues." },
  { id: "apt-9", category: "Aptitude", text: "Two trains leave stations 300 km apart heading toward each other. When do they meet?" },
  { id: "apt-10", category: "Aptitude", text: "How would you decide whether to build or buy a software component?" },

  // Communication
  { id: "com-1", category: "Communication", text: "Explain a complex technical concept to a non-technical audience." },
  { id: "com-2", category: "Communication", text: "How do you ensure clear communication in a remote team?" },
  { id: "com-3", category: "Communication", text: "Describe how you would deliver bad news to a client or stakeholder." },
  { id: "com-4", category: "Communication", text: "How do you handle disagreements during a team discussion?" },
  { id: "com-5", category: "Communication", text: "Walk me through how you would run a project kickoff meeting." },
  { id: "com-6", category: "Communication", text: "How do you adjust your communication style for different audiences?" },
  { id: "com-7", category: "Communication", text: "Describe a time your written communication prevented a misunderstanding." },
  { id: "com-8", category: "Communication", text: "How do you give constructive feedback to a peer?" },
];

export function getRandomQuestions(
  count: number,
  categories?: QuestionCategory[]
): InterviewQuestion[] {
  const pool =
    categories && categories.length > 0
      ? QUESTIONS.filter((q) => categories.includes(q.category))
      : QUESTIONS;
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(count, shuffled.length));
}
