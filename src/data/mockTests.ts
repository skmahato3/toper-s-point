export interface MockQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface MockTestPaper {
  id: string;
  title: string;
  category: string;
  durationMinutes: number;
  questions: MockQuestion[];
}

export const MOCK_TESTS: MockTestPaper[] = [
  {
    id: 'mt-aptitude',
    title: 'Quantitative Aptitude Sprint',
    category: 'Government Exams',
    durationMinutes: 8,
    questions: [
      {
        id: 'q1',
        question: 'If a train 180 m long passes a pole in 9 seconds, what is its speed in km/h?',
        options: ['54 km/h', '64 km/h', '72 km/h', '80 km/h'],
        correctIndex: 2,
        explanation: 'Speed = 180 / 9 = 20 m/s. Converting to km/h: 20 × (18/5) = 72 km/h.',
      },
      {
        id: 'q2',
        question: 'A product is marked 40% above cost price and sold at a 20% discount. What is the net profit percent?',
        options: ['12%', '16%', '20%', '10%'],
        correctIndex: 0,
        explanation: 'Let CP = 100. MP = 140. SP = 140 × 0.8 = 112. Net profit = 12%.',
      },
      {
        id: 'q3',
        question: 'The ratio of two numbers is 4:7 and their sum is 165. What is the larger number?',
        options: ['60', '95', '105', '115'],
        correctIndex: 2,
        explanation: '11 parts = 165 → 1 part = 15. Larger number = 7 × 15 = 105.',
      },
      {
        id: 'q4',
        question: 'What is the compound interest on ₹10,000 at 10% per annum for 2 years compounded annually?',
        options: ['₹2,000', '₹2,100', '₹2,200', '₹1,950'],
        correctIndex: 1,
        explanation: 'Amount = 10000 × (1.1)² = 12100. CI = 12100 − 10000 = ₹2,100.',
      },
      {
        id: 'q5',
        question: 'A alone completes a job in 12 days and B alone in 18 days. Together they finish in how many days?',
        options: ['7.2 days', '8 days', '6.5 days', '7.5 days'],
        correctIndex: 0,
        explanation: 'Combined rate = 1/12 + 1/18 = 5/36. Time = 36/5 = 7.2 days.',
      },
    ],
  },
  {
    id: 'mt-ai-code',
    title: 'AI & Programming Foundations',
    category: 'AI & Programming',
    durationMinutes: 10,
    questions: [
      {
        id: 'aq1',
        question: 'Which data structure operates on the Last-In, First-Out (LIFO) principle?',
        options: ['Queue', 'Stack', 'Linked List', 'Binary Heap'],
        correctIndex: 1,
        explanation: 'A Stack pushes and pops elements from the same end, enforcing LIFO order.',
      },
      {
        id: 'aq2',
        question: 'In machine learning, overfitting occurs when a model:',
        options: [
          'Has too few parameters to capture patterns',
          'Memorizes training noise and generalizes poorly',
          'Trains exclusively on unlabeled datasets',
          'Stops converging before epoch 1',
        ],
        correctIndex: 1,
        explanation: 'Overfitting results in high training accuracy but noticeably weaker validation performance.',
      },
      {
        id: 'aq3',
        question: 'What is the average time complexity of binary search on a sorted array of size n?',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
        correctIndex: 1,
        explanation: 'Binary search halves the remaining search interval each step, giving O(log n).',
      },
      {
        id: 'aq4',
        question: 'In HTTP, which status code indicates a resource was newly created successfully?',
        options: ['200 OK', '201 Created', '204 No Content', '302 Found'],
        correctIndex: 1,
        explanation: '201 Created confirms that a POST request resulted in a newly persisted resource.',
      },
      {
        id: 'aq5',
        question: 'Which technique reduces variance in predictions by training an ensemble on bootstrapped samples?',
        options: ['Bagging', 'Gradient Clipping', 'Tokenization', 'One-Hot Encoding'],
        correctIndex: 0,
        explanation: 'Bagging (Bootstrap Aggregating), used in Random Forests, averages models trained on resampled subsets.',
      },
    ],
  },
];
