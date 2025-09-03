export const knowledgeBase = {
  features: [
    "User Authentication: Sign up, log in, and log out securely.",
    "Home Feed: Browse a curated list of books shared by the community.",
    "Book Details: View detailed information, reviews, and ratings for each book.",
    "Create Book: Add a new book with title, author, description, and cover image.",
    "Profile Management: View and edit your profile and see your books.",
    "Search & Filter: Find books by category, title, or author.",
    "Ratings & Reviews: Rate and review books.",
    "Responsive UI: Mobile-friendly, smooth navigation, and beautiful design."
  ],
  faqs: [
    { q: "How do I create an account?", a: "Tap 'Sign Up' on the login screen, fill in your details, and submit.", keywords: ["create", "account", "sign up", "register"] },
    { q: "I forgot my password. How can I reset it?", a: "Currently, password reset is not available. Please contact support.", keywords: ["forgot", "password", "reset"] },
    { q: "How do I add a new book?", a: "Go to the Create tab, enter the book details, and tap 'Submit'.", keywords: ["add", "new", "book", "create"] },
    { q: "How do I log out?", a: "Go to your Profile tab and tap the logout button.", keywords: ["logout", "sign out", "exit"] },
    { q: "How do I rate or review a book?", a: "Open a book's detail page and submit your rating/review.", keywords: ["rate", "review", "feedback"] },
  ],
  tips: [
    "Keep the app updated for the latest features.",
    "Pull down on the Home screen to refresh book list.",
    "Use a stable internet connection for best performance."
  ]
};

// Simple FAQ matcher
export function matchFAQ(userQuestion) {
  const lowerQ = userQuestion.toLowerCase();
  return knowledgeBase.faqs.find(faq =>
    faq.keywords.some(k => lowerQ.includes(k))
  );
}

// System prompt generator for AI
export function generateSystemPrompt() {
  const featureList = knowledgeBase.features.map(f => `- ${f}`).join("\n");
  const faqList = knowledgeBase.faqs.map(f => `Q: ${f.q}\nA: ${f.a}`).join("\n\n");

  return `You are the in-app assistant for Givence_Book_store.
Your job is to help users navigate the app, explain features, and answer common questions.

Key Features:
${featureList}

FAQs:
${faqList}

Always answer based on this knowledge. 
If you don't know the answer, politely say so and suggest contacting support or checking the app help.`;
}
