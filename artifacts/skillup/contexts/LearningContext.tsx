import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export interface QuizQuestion {
  question: string;
  options: string[];
  correct: number;
  explanation: string;
}

export interface Module {
  id: string;
  title: string;
  type: "video" | "reading" | "quiz";
  duration: number;
  xpReward: number;
  content: string;
  quiz?: QuizQuestion[];
}

export interface Course {
  id: string;
  title: string;
  description: string;
  category: string;
  categoryColor: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  duration: number;
  totalXP: number;
  skills: string[];
  instructor: string;
  rating: number;
  enrolled: number;
  modules: Module[];
}

interface LearningContextType {
  courses: Course[];
  bookmarks: string[];
  toggleBookmark: (courseId: string) => void;
  isBookmarked: (courseId: string) => boolean;
  getCourse: (id: string) => Course | undefined;
}

const STORAGE_KEY = "@skillup_learning";

const COURSES: Course[] = [
  {
    id: "ai-fundamentals",
    title: "AI Fundamentals",
    description:
      "Master core concepts of Artificial Intelligence and understand how modern AI systems work.",
    category: "AI & ML",
    categoryColor: "#6C47FF",
    difficulty: "Beginner",
    duration: 35,
    totalXP: 400,
    skills: ["Machine Learning", "Neural Networks", "AI Ethics"],
    instructor: "Dr. Sarah Chen",
    rating: 4.8,
    enrolled: 12453,
    modules: [
      {
        id: "ai-m1",
        title: "What is Artificial Intelligence?",
        type: "reading",
        duration: 5,
        xpReward: 50,
        content:
          "Artificial Intelligence (AI) refers to the simulation of human intelligence in machines. AI systems are designed to perform tasks that typically require human intelligence — such as visual perception, speech recognition, decision-making, and language understanding.\n\nModern AI is powered by large datasets and sophisticated algorithms. There are three main types:\n\n**Narrow AI** focuses on specific tasks like image recognition or playing chess. This is what most current AI systems are.\n\n**General AI** would have human-level intelligence across all domains — this doesn't exist yet.\n\n**Super AI** would surpass human intelligence — this is theoretical.\n\nThe foundations of AI were laid in the 1950s by pioneers like Alan Turing, who proposed the famous Turing Test as a measure of machine intelligence.",
      },
      {
        id: "ai-m2",
        title: "How Machine Learning Works",
        type: "video",
        duration: 8,
        xpReward: 75,
        content:
          "Machine Learning (ML) is a subset of AI that enables systems to learn from data without being explicitly programmed. Instead of writing rules manually, we feed the machine examples and let it figure out the patterns.\n\n**The ML Process:**\n\n1. **Collect Data** — Gather relevant training examples (e.g., thousands of labeled images of cats and dogs)\n\n2. **Prepare Data** — Clean, normalize, and split into training/validation/test sets\n\n3. **Choose a Model** — Select an algorithm suited to your problem (linear regression, decision trees, neural networks)\n\n4. **Train** — The model iteratively adjusts its internal parameters to minimize prediction errors\n\n5. **Evaluate** — Test accuracy on unseen data\n\n6. **Deploy** — Integrate the model into real applications\n\nNeural networks, inspired by the human brain, are particularly powerful. They consist of layers of artificial neurons that transform input data through learned weight parameters.",
      },
      {
        id: "ai-m3",
        title: "AI Applications Quiz",
        type: "quiz",
        duration: 5,
        xpReward: 100,
        content: "",
        quiz: [
          {
            question: "Which of the following is an example of Narrow AI?",
            options: [
              "A robot that can do everything a human can",
              "A spam email filter",
              "A conscious machine",
              "A self-aware computer",
            ],
            correct: 1,
            explanation:
              "Spam filters are narrow AI — they're trained specifically to classify emails, not perform other tasks.",
          },
          {
            question:
              "What does a machine learning model do during the training phase?",
            options: [
              "It memorizes all the training data",
              "It adjusts internal parameters to minimize errors",
              "It downloads more data from the internet",
              "It asks humans for the correct answers",
            ],
            correct: 1,
            explanation:
              "During training, the model iteratively adjusts its weights and biases to minimize the prediction error on training data.",
          },
          {
            question: "Who proposed the famous Turing Test?",
            options: ["Alan Turing", "John McCarthy", "Marvin Minsky", "Claude Shannon"],
            correct: 0,
            explanation:
              "Alan Turing proposed the Turing Test in 1950 as a measure of a machine's ability to exhibit intelligent behavior equivalent to a human.",
          },
        ],
      },
    ],
  },
  {
    id: "python-crash-course",
    title: "Python Crash Course",
    description:
      "Go from zero to writing real Python scripts in just 35 minutes of bite-sized lessons.",
    category: "Programming",
    categoryColor: "#3B82F6",
    difficulty: "Beginner",
    duration: 35,
    totalXP: 400,
    skills: ["Python", "Programming Logic", "Scripting"],
    instructor: "Marcus Johnson",
    rating: 4.9,
    enrolled: 18902,
    modules: [
      {
        id: "py-m1",
        title: "Python Basics: Variables & Types",
        type: "reading",
        duration: 6,
        xpReward: 60,
        content:
          "Python is a high-level, readable programming language loved by data scientists, web developers, and AI researchers worldwide.\n\n**Variables** store data for later use:\n```python\nname = 'Alex'\nage = 21\ngpa = 3.7\nis_student = True\n```\n\n**Data Types in Python:**\n• `str` — Text: `'Hello World'`\n• `int` — Whole numbers: `42`\n• `float` — Decimals: `3.14`\n• `bool` — True/False\n• `list` — Collection: `[1, 2, 3]`\n• `dict` — Key-value pairs: `{'name': 'Alex', 'age': 21}`\n\nPython uses **indentation** (not curly braces) to define code blocks — this forces clean, readable code.\n\nYou can check a variable's type with `type(variable)` and print output with `print()`. These two functions will be your best friends as a beginner!",
      },
      {
        id: "py-m2",
        title: "Functions & Control Flow",
        type: "video",
        duration: 8,
        xpReward: 80,
        content:
          "Control flow lets your program make decisions. Functions let you reuse code.\n\n**If/Else Statements:**\n```python\nif grade >= 90:\n    print('A — Excellent!')\nelif grade >= 70:\n    print('B — Good work')\nelse:\n    print('Keep studying!')\n```\n\n**Loops:**\n```python\n# For loop — iterate over a list\nfor subject in ['Maths', 'CS', 'Biology']:\n    print(f'Studying {subject}')\n\n# While loop — repeat while condition is true\ncount = 0\nwhile count < 5:\n    count += 1\n```\n\n**Functions** — reusable code blocks:\n```python\ndef calculate_gpa(grades):\n    return sum(grades) / len(grades)\n\nmy_gpa = calculate_gpa([85, 90, 78, 92])\nprint(f'GPA: {my_gpa:.1f}')\n```\n\nFunctions take parameters (inputs) and optionally return values. They're the building blocks of any program.",
      },
      {
        id: "py-m3",
        title: "Python Fundamentals Quiz",
        type: "quiz",
        duration: 5,
        xpReward: 100,
        content: "",
        quiz: [
          {
            question: "What is the correct way to define a function in Python?",
            options: [
              "function myFunc():",
              "def myFunc():",
              "void myFunc():",
              "func myFunc():",
            ],
            correct: 1,
            explanation:
              "In Python, functions are defined with the `def` keyword followed by the function name and parentheses.",
          },
          {
            question: "Which data type would you use to store a student's name?",
            options: ["int", "bool", "str", "float"],
            correct: 2,
            explanation:
              "Strings (`str`) store text data like names, sentences, or any sequence of characters.",
          },
          {
            question: "What does `len([1, 2, 3, 4, 5])` return?",
            options: ["4", "5", "6", "Error"],
            correct: 1,
            explanation:
              "The `len()` function returns the number of items in a list. The list [1, 2, 3, 4, 5] has 5 items.",
          },
        ],
      },
    ],
  },
  {
    id: "ux-design-basics",
    title: "UX Design Thinking",
    description:
      "Learn how to design digital products users actually love using human-centred design principles.",
    category: "Design",
    categoryColor: "#EC4899",
    difficulty: "Beginner",
    duration: 30,
    totalXP: 350,
    skills: ["User Research", "Wireframing", "Prototyping"],
    instructor: "Priya Sharma",
    rating: 4.7,
    enrolled: 9871,
    modules: [
      {
        id: "ux-m1",
        title: "The Design Thinking Process",
        type: "reading",
        duration: 6,
        xpReward: 60,
        content:
          "Design Thinking is a human-centred approach to problem-solving used by leading companies like Apple, Airbnb, and Google. It focuses on understanding users deeply before building solutions.\n\n**The 5 Stages:**\n\n1. **Empathise** — Understand your users through interviews, observation, and empathy mapping. Never assume you know what users want.\n\n2. **Define** — Synthesise your research into a clear problem statement. A good problem statement focuses on the user's need, not a technical solution.\n\n3. **Ideate** — Generate as many creative solutions as possible without judgment. Quantity over quality at this stage.\n\n4. **Prototype** — Build quick, cheap representations of your best ideas. Paper sketches, clickable mockups, or simple models.\n\n5. **Test** — Put your prototype in front of real users. Observe how they interact with it. Iterate based on feedback.\n\nDesign Thinking is not linear — you'll move back and forth between stages as you learn more about your users.",
      },
      {
        id: "ux-m2",
        title: "UX Research Methods",
        type: "video",
        duration: 8,
        xpReward: 80,
        content:
          "Good design starts with understanding real users. UX Research gives you the evidence to make informed design decisions rather than guessing.\n\n**Key Research Methods:**\n\n**User Interviews** — One-on-one conversations to understand motivations, pain points, and behaviours. Ask open-ended questions. Listen more than you talk.\n\n**Surveys** — Quantitative data from many users quickly. Good for validating hypotheses but lacks the depth of interviews.\n\n**Usability Testing** — Watch real users complete tasks with your product. You'll quickly discover what's confusing or broken.\n\n**Card Sorting** — Helps organise information architecture. Users group content cards, revealing their mental models.\n\n**A/B Testing** — Compare two versions of a design with real traffic. Data-driven way to validate improvements.\n\n**Heatmaps & Analytics** — See where users click, scroll to, and spend time on your pages.\n\n**The golden rule:** Talk to at least 5 users before designing. You'll identify 85% of usability problems this way.",
      },
      {
        id: "ux-m3",
        title: "UX Design Quiz",
        type: "quiz",
        duration: 5,
        xpReward: 100,
        content: "",
        quiz: [
          {
            question: "What is the first stage of the Design Thinking process?",
            options: ["Prototype", "Test", "Empathise", "Define"],
            correct: 2,
            explanation:
              "Empathise comes first — you must deeply understand your users' needs before attempting to solve any problem.",
          },
          {
            question:
              "Which research method involves watching real users complete tasks with your product?",
            options: [
              "A/B Testing",
              "Usability Testing",
              "Card Sorting",
              "Survey",
            ],
            correct: 1,
            explanation:
              "Usability Testing involves observing real users as they interact with your product, revealing pain points you might not anticipate.",
          },
          {
            question:
              "According to research, how many users do you need to test with to identify 85% of usability problems?",
            options: ["1", "3", "5", "20"],
            correct: 2,
            explanation:
              "Research by Jakob Nielsen found that testing with 5 users identifies approximately 85% of usability issues. More testing adds diminishing returns.",
          },
        ],
      },
    ],
  },
  {
    id: "digital-marketing",
    title: "Digital Marketing 101",
    description:
      "Grow brands and drive results with the essential frameworks, channels, and tools of modern marketing.",
    category: "Marketing",
    categoryColor: "#F59E0B",
    difficulty: "Beginner",
    duration: 35,
    totalXP: 400,
    skills: ["SEO", "Social Media", "Content Strategy"],
    instructor: "James Liu",
    rating: 4.6,
    enrolled: 15234,
    modules: [
      {
        id: "dm-m1",
        title: "The Digital Marketing Landscape",
        type: "reading",
        duration: 7,
        xpReward: 70,
        content:
          "Digital marketing encompasses all marketing efforts that use electronic devices and the internet. It's how modern brands connect with customers where they spend most of their time — online.\n\n**Key Digital Marketing Channels:**\n\n**Search Engine Optimisation (SEO)** — Improving your website's visibility in organic search results. Long-term strategy with compounding returns.\n\n**Pay-Per-Click (PPC)** — Paid ads on Google, Bing, etc. Instant visibility, but costs money per click.\n\n**Social Media Marketing** — Building brand awareness and engagement on platforms like Instagram, LinkedIn, TikTok, and X.\n\n**Content Marketing** — Creating valuable content (blogs, videos, podcasts) that attracts and retains your target audience.\n\n**Email Marketing** — Direct communication with subscribers. Still one of the highest ROI channels in digital marketing.\n\n**Influencer Marketing** — Partnering with creators who have established trust with your target audience.\n\nThe best digital marketers don't use all channels — they pick 2-3 that align with their audience and goals, then master them.",
      },
      {
        id: "dm-m2",
        title: "SEO Fundamentals",
        type: "video",
        duration: 8,
        xpReward: 80,
        content:
          "SEO (Search Engine Optimisation) is the practice of improving your website to rank higher in search results, driving more organic (free) traffic.\n\n**How Search Engines Work:**\nSearch engines like Google use bots called 'crawlers' to discover and index web pages. Then algorithms rank pages based on hundreds of signals to serve the most relevant results.\n\n**The 3 Pillars of SEO:**\n\n1. **Technical SEO** — Making your site fast, mobile-friendly, and easy for search engines to crawl.\n   - Page speed (under 3 seconds)\n   - Mobile responsiveness\n   - Clean URL structure\n   - SSL certificate (HTTPS)\n\n2. **On-Page SEO** — Optimising the content on each page.\n   - Target keywords in titles, headings, and content\n   - Write helpful, comprehensive content\n   - Optimise images with alt text\n   - Internal linking between related pages\n\n3. **Off-Page SEO** — Building your site's authority through backlinks from other websites.\n   - Guest posting\n   - Digital PR\n   - Creating link-worthy resources\n\nSEO is a long-term investment — expect 3-6 months before seeing significant results.",
      },
      {
        id: "dm-m3",
        title: "Digital Marketing Quiz",
        type: "quiz",
        duration: 5,
        xpReward: 100,
        content: "",
        quiz: [
          {
            question: "What does PPC stand for in digital marketing?",
            options: [
              "Page Position Click",
              "Pay-Per-Click",
              "Platform Partner Campaign",
              "Paid Promotion Channel",
            ],
            correct: 1,
            explanation:
              "PPC (Pay-Per-Click) is an advertising model where you pay a fee each time one of your ads is clicked. Google Ads is the most popular PPC platform.",
          },
          {
            question: "Which of these is a pillar of SEO?",
            options: [
              "Viral marketing",
              "Influencer partnerships",
              "Technical SEO",
              "Cold emailing",
            ],
            correct: 2,
            explanation:
              "Technical SEO is one of the three pillars of SEO, focusing on site speed, mobile-friendliness, and crawlability.",
          },
          {
            question:
              "Approximately how long should you wait to see significant SEO results?",
            options: ["1-2 days", "1-2 weeks", "3-6 months", "2-3 years"],
            correct: 2,
            explanation:
              "SEO is a long-term strategy. Most experts recommend expecting 3-6 months before seeing meaningful improvements in organic rankings.",
          },
        ],
      },
    ],
  },
  {
    id: "cybersecurity-essentials",
    title: "Cybersecurity Essentials",
    description:
      "Understand the threats, defences, and best practices that keep digital systems safe in 2024.",
    category: "Security",
    categoryColor: "#10B981",
    difficulty: "Intermediate",
    duration: 40,
    totalXP: 500,
    skills: ["Threat Analysis", "Network Security", "Ethical Hacking"],
    instructor: "Dr. Aisha Patel",
    rating: 4.9,
    enrolled: 8234,
    modules: [
      {
        id: "cs-m1",
        title: "The Cybersecurity Landscape",
        type: "reading",
        duration: 7,
        xpReward: 80,
        content:
          "Cybersecurity is the practice of protecting systems, networks, and programs from digital attacks. As our world becomes more connected, the importance of cybersecurity has never been greater.\n\n**The CIA Triad — Core Principles:**\n\n**Confidentiality** — Ensuring information is accessible only to those authorised to access it. Methods: encryption, access controls, passwords.\n\n**Integrity** — Maintaining accuracy and trustworthiness of data. Methods: hashing, checksums, digital signatures.\n\n**Availability** — Ensuring authorised users can access information when needed. Methods: backups, redundancy, DDoS protection.\n\n**Common Threat Types:**\n\n• **Malware** — Malicious software (viruses, ransomware, spyware)\n• **Phishing** — Deceptive emails/messages to steal credentials\n• **Man-in-the-Middle** — Intercepting communications between two parties\n• **SQL Injection** — Inserting malicious code into database queries\n• **Social Engineering** — Manipulating humans rather than systems\n\nThe weakest link in any security system is often the human element. Security awareness training is as important as technical controls.",
      },
      {
        id: "cs-m2",
        title: "Protecting Your Digital Identity",
        type: "video",
        duration: 8,
        xpReward: 90,
        content:
          "Your digital identity is the collection of data that exists about you online. Protecting it is a critical personal and professional skill.\n\n**Password Security:**\n• Use a passphrase of 4+ random words: `coffee-umbrella-planet-jazz`\n• Never reuse passwords across accounts\n• Use a password manager (1Password, Bitwarden)\n• Enable Multi-Factor Authentication (MFA) everywhere\n\n**Recognising Phishing:**\n• Check sender email addresses carefully (paypa1.com ≠ paypal.com)\n• Hover over links before clicking\n• Urgent language is a red flag ('Act now or your account will be deleted!')\n• Call the organisation directly if unsure\n\n**Secure Browsing:**\n• Look for HTTPS and the padlock icon\n• Use a reputable VPN on public Wi-Fi\n• Keep browser and extensions updated\n• Be cautious about permissions apps request\n\n**Data Hygiene:**\n• Regularly review what apps have access to your data\n• Delete accounts you no longer use\n• Be careful what you share on social media\n• Use privacy-focused alternatives (DuckDuckGo, Signal)",
      },
      {
        id: "cs-m3",
        title: "Cybersecurity Quiz",
        type: "quiz",
        duration: 5,
        xpReward: 120,
        content: "",
        quiz: [
          {
            question:
              "What does the 'I' in the CIA triad stand for in cybersecurity?",
            options: ["Intelligence", "Integrity", "Infrastructure", "Identity"],
            correct: 1,
            explanation:
              "Integrity ensures that data is accurate, complete, and hasn't been tampered with. Methods include hashing and digital signatures.",
          },
          {
            question:
              "Which of these is the strongest password?",
            options: [
              "Password123!",
              "P@ssw0rd",
              "coffee-umbrella-planet-jazz",
              "MyNameIs1990",
            ],
            correct: 2,
            explanation:
              "A passphrase of random words is both long (high entropy) and memorable. Length matters more than complexity for password strength.",
          },
          {
            question:
              "What should you do if you receive an urgent email asking you to verify your bank details?",
            options: [
              "Click the link immediately",
              "Reply with your details",
              "Call the bank directly using their official number",
              "Forward it to friends as a warning",
            ],
            correct: 2,
            explanation:
              "Urgency is a phishing red flag. Always contact organisations through their official channels, never through links or numbers in suspicious emails.",
          },
        ],
      },
    ],
  },
  {
    id: "data-analysis",
    title: "Data Analysis Foundations",
    description:
      "Turn raw data into clear insights using spreadsheets, statistics, and visualisation techniques.",
    category: "Data",
    categoryColor: "#8B5CF6",
    difficulty: "Beginner",
    duration: 30,
    totalXP: 350,
    skills: ["Statistics", "Excel/Sheets", "Data Visualisation"],
    instructor: "Dr. Wei Zhang",
    rating: 4.7,
    enrolled: 11567,
    modules: [
      {
        id: "da-m1",
        title: "Understanding Data",
        type: "reading",
        duration: 6,
        xpReward: 60,
        content:
          "Data is raw, unorganised facts and figures. Analysis transforms it into actionable insight. In a data-driven world, the ability to analyse data is one of the most valuable skills you can have.\n\n**Types of Data:**\n\n**Quantitative (Numerical)**\n• Discrete — Countable values (students in a class: 23, 24, 25...)\n• Continuous — Any value in a range (temperature: 21.5°C)\n\n**Qualitative (Categorical)**\n• Nominal — No order (colours, nationalities)\n• Ordinal — Ordered categories (satisfaction: low/medium/high)\n\n**Levels of Measurement:**\n1. Nominal — Categories with no order\n2. Ordinal — Ordered categories\n3. Interval — Equal intervals, no true zero (temperature in Celsius)\n4. Ratio — Equal intervals with a true zero (weight, height)\n\n**Key Descriptive Statistics:**\n• **Mean** — Average value\n• **Median** — Middle value (less affected by outliers)\n• **Mode** — Most common value\n• **Standard Deviation** — Spread of data around the mean\n• **Range** — Difference between max and min",
      },
      {
        id: "da-m2",
        title: "Data Visualisation Essentials",
        type: "video",
        duration: 8,
        xpReward: 80,
        content:
          "The right chart can make complex data instantly understandable. The wrong chart can mislead or confuse. Choosing wisely matters.\n\n**Choosing the Right Chart:**\n\n**Bar Chart** — Compare categories\n• Best for: Product sales by category, population by country\n• Tip: Use horizontal bars when category names are long\n\n**Line Chart** — Show trends over time\n• Best for: Stock prices, monthly revenue, temperature changes\n• Tip: Don't use more than 5 lines or it becomes unreadable\n\n**Pie/Donut Chart** — Show proportions\n• Best for: Market share, budget allocation\n• Tip: Limit to 5 slices max. Never use 3D pie charts.\n\n**Scatter Plot** — Show relationships between two variables\n• Best for: Correlation analysis (height vs weight, study hours vs grades)\n\n**Histogram** — Show distribution of one variable\n• Best for: Age distribution, test score distribution\n\n**Data Visualisation Principles:**\n1. Remove chartjunk (gridlines, borders, backgrounds)\n2. Label axes clearly\n3. Use colour purposefully, not decoratively\n4. Start bar charts at zero\n5. Tell a clear story with a descriptive title",
      },
      {
        id: "da-m3",
        title: "Data Analysis Quiz",
        type: "quiz",
        duration: 5,
        xpReward: 100,
        content: "",
        quiz: [
          {
            question: "Which measure of central tendency is least affected by extreme outliers?",
            options: ["Mean", "Median", "Mode", "Range"],
            correct: 1,
            explanation:
              "The median (middle value) is resistant to outliers. A single extreme value can dramatically shift the mean, but barely affects the median.",
          },
          {
            question: "Which chart type is best for showing trends over time?",
            options: ["Pie Chart", "Bar Chart", "Line Chart", "Scatter Plot"],
            correct: 2,
            explanation:
              "Line charts are ideal for time series data — they clearly show upward/downward trends and seasonal patterns.",
          },
          {
            question: "What type of data is a satisfaction rating (Low/Medium/High)?",
            options: ["Nominal", "Ordinal", "Interval", "Ratio"],
            correct: 1,
            explanation:
              "Ordinal data has a meaningful order but the gaps between categories aren't necessarily equal — 'High' satisfaction isn't twice 'Medium'.",
          },
        ],
      },
    ],
  },
];

const LearningContext = createContext<LearningContextType | null>(null);

export function LearningProvider({ children }: { children: React.ReactNode }) {
  const [bookmarks, setBookmarks] = useState<string[]>([]);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((raw) => {
      if (raw) {
        try {
          const saved = JSON.parse(raw) as { bookmarks: string[] };
          setBookmarks(saved.bookmarks ?? []);
        } catch {
          setBookmarks([]);
        }
      }
    });
  }, []);

  const persist = useCallback((bm: string[]) => {
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ bookmarks: bm }));
  }, []);

  const toggleBookmark = useCallback(
    (courseId: string) => {
      setBookmarks((prev) => {
        const next = prev.includes(courseId)
          ? prev.filter((id) => id !== courseId)
          : [...prev, courseId];
        persist(next);
        return next;
      });
    },
    [persist]
  );

  const isBookmarked = useCallback(
    (courseId: string) => bookmarks.includes(courseId),
    [bookmarks]
  );

  const getCourse = useCallback(
    (id: string) => COURSES.find((c) => c.id === id),
    []
  );

  return (
    <LearningContext.Provider
      value={{ courses: COURSES, bookmarks, toggleBookmark, isBookmarked, getCourse }}
    >
      {children}
    </LearningContext.Provider>
  );
}

export function useLearning(): LearningContextType {
  const ctx = useContext(LearningContext);
  if (!ctx) throw new Error("useLearning must be used within LearningProvider");
  return ctx;
}
