import { DSAProblem, StudentRecord, CollegeWorkspace } from '../models/types.js';

export const DSA_PROBLEMS: DSAProblem[] = [
  {
    id: 'two-sum',
    title: 'Two Sum',
    difficulty: 'Easy',
    companyTags: ['Google', 'Amazon', 'Microsoft', 'TCS Digital', 'Infosys'],
    description: `Given an array of integers \`nums\` and an integer \`target\`, return indices of the two numbers such that they add up to \`target\`.
You may assume that each input would have exactly one solution, and you may not use the same element twice. You can return the answer in any order.`,
    examples: [
      {
        input: 'nums = [2,7,11,15], target = 9',
        output: '[0,1]',
        explanation: 'Because nums[0] + nums[1] == 9, we return [0, 1].'
      },
      {
        input: 'nums = [3,2,4], target = 6',
        output: '[1,2]',
        explanation: 'nums[1] + nums[2] == 6, so we return [1, 2].'
      }
    ],
    constraints: [
      '2 <= nums.length <= 10^4',
      '-10^9 <= nums[i] <= 10^9',
      'Only one valid answer exists.'
    ],
    starterCode: {
      javascript: `/**
 * @param {number[]} nums
 * @param {number} target
 * @return {number[]}
 */
function twoSum(nums, target) {
  // Your optimal O(N) solution using a Hash Map
  const map = new Map();
  for (let i = 0; i < nums.length; i++) {
    const diff = target - nums[i];
    if (map.has(diff)) {
      return [map.get(diff), i];
    }
    map.set(nums[i], i);
  }
  return [];
}`,
      python: `def two_sum(nums, target):
    # Optimal O(n) solution using dictionary
    seen = {}
    for i, num in enumerate(nums):
        diff = target - num
        if diff in seen:
            return [seen[diff], i]
        seen[num] = i
    return []`,
      cpp: `#include <vector>
#include <unordered_map>
using namespace std;

vector<int> twoSum(vector<int>& nums, int target) {
    unordered_map<int, int> seen;
    for (int i = 0; i < nums.size(); ++i) {
        int diff = target - nums[i];
        if (seen.find(diff) != seen.end()) {
            return {seen[diff], i};
        }
        seen[nums[i]] = i;
    }
    return {};
}`,
      java: `import java.util.HashMap;

class Solution {
    public int[] twoSum(int[] nums, int target) {
        HashMap<Integer, Integer> map = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            int complement = target - nums[i];
            if (map.containsKey(complement)) {
                return new int[] { map.get(complement), i };
            }
            map.put(nums[i], i);
        }
        return new int[0];
    }
}`
    },
    testCases: [
      { input: '{"nums": [2,7,11,15], "target": 9}', expected: '[0,1]' },
      { input: '{"nums": [3,2,4], "target": 6}', expected: '[1,2]' },
      { input: '{"nums": [3,3], "target": 6}', expected: '[0,1]' },
      { input: '{"nums": [1,5,7,12,19], "target": 20}', expected: '[0,4]', isHidden: true },
      { input: '{"nums": [-3,4,3,90], "target": 0}', expected: '[0,2]', isHidden: true }
    ]
  },
  {
    id: 'valid-parentheses',
    title: 'Valid Parentheses',
    difficulty: 'Easy',
    companyTags: ['Amazon', 'Microsoft', 'Goldman Sachs', 'Uber'],
    description: `Given a string \`s\` containing just the characters '(', ')', '{', '}', '[' and ']', determine if the input string is valid.
An input string is valid if:
1. Open brackets must be closed by the same type of brackets.
2. Open brackets must be closed in the correct order.
3. Every close bracket has a corresponding open bracket of the same type.`,
    examples: [
      { input: 's = "()"', output: 'true' },
      { input: 's = "()[]{}"', output: 'true' },
      { input: 's = "(]"', output: 'false' }
    ],
    constraints: [
      '1 <= s.length <= 10^4',
      's consists of parentheses only "()[]{}"'
    ],
    starterCode: {
      javascript: `function isValid(s) {
  const stack = [];
  const map = { ')': '(', '}': '{', ']': '[' };
  for (let char of s) {
    if (char === '(' || char === '{' || char === '[') {
      stack.push(char);
    } else {
      if (stack.pop() !== map[char]) return false;
    }
  }
  return stack.length === 0;
}`,
      python: `def is_valid(s: str) -> bool:
    stack = []
    mapping = {")": "(", "}": "{", "]": "["}
    for char in s:
        if char in mapping:
            top = stack.pop() if stack else '#'
            if mapping[char] != top:
                return False
        else:
            stack.append(char)
    return not stack`,
      cpp: `#include <string>
#include <stack>
using namespace std;

bool isValid(string s) {
    stack<char> st;
    for (char c : s) {
        if (c == '(' || c == '{' || c == '[') st.push(c);
        else {
            if (st.empty()) return false;
            char top = st.top(); st.pop();
            if (c == ')' && top != '(') return false;
            if (c == '}' && top != '{') return false;
            if (c == ']' && top != '[') return false;
        }
    }
    return st.empty();
}`,
      java: `import java.util.Stack;

class Solution {
    public boolean isValid(String s) {
        Stack<Character> stack = new Stack<>();
        for (char c : s.toCharArray()) {
            if (c == '(') stack.push(')');
            else if (c == '{') stack.push('}');
            else if (c == '[') stack.push(']');
            else if (stack.isEmpty() || stack.pop() != c) return false;
        }
        return stack.isEmpty();
    }
}`
    },
    testCases: [
      { input: '{"s": "()"}', expected: 'true' },
      { input: '{"s": "()[]{}"}', expected: 'true' },
      { input: '{"s": "(]"}', expected: 'false' },
      { input: '{"s": "([)]"}', expected: 'false', isHidden: true },
      { input: '{"s": "{[]}"}', expected: 'true', isHidden: true }
    ]
  },
  {
    id: 'best-time-to-buy-and-sell-stock',
    title: 'Best Time to Buy and Sell Stock',
    difficulty: 'Easy',
    companyTags: ['Goldman Sachs', 'Amazon', 'Flipkart', 'Uber'],
    description: `You are given an array \`prices\` where \`prices[i]\` is the price of a given stock on the \`i\`th day.
You want to maximize your profit by choosing a single day to buy one stock and choosing a different day in the future to sell that stock.
Return the maximum profit you can achieve from this transaction. If you cannot achieve any profit, return 0.`,
    examples: [
      {
        input: 'prices = [7,1,5,3,6,4]',
        output: '5',
        explanation: 'Buy on day 2 (price = 1) and sell on day 5 (price = 6), profit = 6-1 = 5.'
      },
      {
        input: 'prices = [7,6,4,3,1]',
        output: '0',
        explanation: 'In this case, no transactions are done and max profit = 0.'
      }
    ],
    constraints: [
      '1 <= prices.length <= 10^5',
      '0 <= prices[i] <= 10^4'
    ],
    starterCode: {
      javascript: `function maxProfit(prices) {
  let minPrice = Infinity;
  let maxProfit = 0;
  for (let price of prices) {
    if (price < minPrice) minPrice = price;
    else if (price - minPrice > maxProfit) maxProfit = price - minPrice;
  }
  return maxProfit;
}`,
      python: `def max_profit(prices):
    min_price = float('inf')
    max_p = 0
    for p in prices:
        if p < min_price:
            min_price = p
        elif p - min_price > max_p:
            max_p = p - min_price
    return max_p`,
      cpp: `#include <vector>
#include <algorithm>
using namespace std;

int maxProfit(vector<int>& prices) {
    int minPrice = 1e9, maxProf = 0;
    for (int p : prices) {
        minPrice = min(minPrice, p);
        maxProf = max(maxProf, p - minPrice);
    }
    return maxProf;
}`,
      java: `class Solution {
    public int maxProfit(int[] prices) {
        int minPrice = Integer.MAX_VALUE;
        int maxProfit = 0;
        for (int price : prices) {
            if (price < minPrice) minPrice = price;
            else if (price - minPrice > maxProfit) maxProfit = price - minPrice;
        }
        return maxProfit;
    }
}`
    },
    testCases: [
      { input: '{"prices": [7,1,5,3,6,4]}', expected: '5' },
      { input: '{"prices": [7,6,4,3,1]}', expected: '0' },
      { input: '{"prices": [2,4,1]}', expected: '2', isHidden: true },
      { input: '{"prices": [1,2,3,4,5]}', expected: '4', isHidden: true }
    ]
  }
];

export const MOCK_COLLEGE: CollegeWorkspace = {
  id: 'mit-pune-engineering',
  name: 'MIT World Peace University (Placement Cell)',
  code: 'MITWPU-2026',
  licenseType: 'Institutional Unlimited',
  totalLicensedSeats: 1200,
  activeStudents: 842,
  completedSessions: 3120,
  batchReadinessPercent: 78.4,
  departments: ['Computer Science & Engineering', 'Information Technology', 'Electronics & Telecommunication'],
  batches: ['Batch 2026', 'Batch 2027'],
  renewalDate: '2027-08-31'
};

export const SEED_STUDENTS: StudentRecord[] = [
  {
    id: 'std-101',
    name: 'Aarav Sharma',
    collegeId: 'mit-pune-engineering',
    batch: 'Batch 2026',
    branch: 'Computer Science & Engineering',
    cgpa: 9.12,
    email: 'aarav.sharma@mitwpu.edu.in',
    interviewsCompleted: 6,
    latestScore: 92,
    averageScore: 89,
    dsaScore: 95,
    hrScore: 88,
    clarityScore: 91,
    readinessTier: 'Tier 1 Ready',
    targetCompany: 'Google',
    targetRole: 'Software Engineer',
    lastInterviewDate: '2026-11-24'
  },
  {
    id: 'std-102',
    name: 'Ananya Deshmukh',
    collegeId: 'mit-pune-engineering',
    batch: 'Batch 2026',
    branch: 'Computer Science & Engineering',
    cgpa: 8.84,
    email: 'ananya.d@mitwpu.edu.in',
    interviewsCompleted: 5,
    latestScore: 88,
    averageScore: 85,
    dsaScore: 86,
    hrScore: 92,
    clarityScore: 89,
    readinessTier: 'Tier 1 Ready',
    targetCompany: 'Amazon',
    targetRole: 'SDE-1',
    lastInterviewDate: '2026-11-25'
  },
  {
    id: 'std-103',
    name: 'Rohan Verma',
    collegeId: 'mit-pune-engineering',
    batch: 'Batch 2026',
    branch: 'Information Technology',
    cgpa: 8.21,
    email: 'rohan.v@mitwpu.edu.in',
    interviewsCompleted: 4,
    latestScore: 78,
    averageScore: 76,
    dsaScore: 72,
    hrScore: 82,
    clarityScore: 79,
    readinessTier: 'Tier 2 Ready',
    targetCompany: 'Microsoft',
    targetRole: 'Frontend Engineer',
    lastInterviewDate: '2026-11-22'
  },
  {
    id: 'std-104',
    name: 'Pooja Iyer',
    collegeId: 'mit-pune-engineering',
    batch: 'Batch 2026',
    branch: 'Electronics & Telecommunication',
    cgpa: 7.95,
    email: 'pooja.iyer@mitwpu.edu.in',
    interviewsCompleted: 3,
    latestScore: 74,
    averageScore: 72,
    dsaScore: 68,
    hrScore: 80,
    clarityScore: 76,
    readinessTier: 'Tier 2 Ready',
    targetCompany: 'Goldman Sachs',
    targetRole: 'Analyst - Engineering',
    lastInterviewDate: '2026-11-20'
  },
  {
    id: 'std-105',
    name: 'Vikram Joshi',
    collegeId: 'mit-pune-engineering',
    batch: 'Batch 2026',
    branch: 'Computer Science & Engineering',
    cgpa: 7.42,
    email: 'vikram.j@mitwpu.edu.in',
    interviewsCompleted: 2,
    latestScore: 65,
    averageScore: 63,
    dsaScore: 58,
    hrScore: 70,
    clarityScore: 66,
    readinessTier: 'Mass Recruiter Ready',
    targetCompany: 'TCS Digital',
    targetRole: 'Systems Engineer',
    lastInterviewDate: '2026-11-18'
  },
  {
    id: 'std-106',
    name: 'Sneha Kulkarni',
    collegeId: 'mit-pune-engineering',
    batch: 'Batch 2026',
    branch: 'Information Technology',
    cgpa: 6.89,
    email: 'sneha.k@mitwpu.edu.in',
    interviewsCompleted: 1,
    latestScore: 54,
    averageScore: 54,
    dsaScore: 45,
    hrScore: 62,
    clarityScore: 58,
    readinessTier: 'At Risk',
    targetCompany: 'Infosys',
    targetRole: 'Specialist Programmer',
    lastInterviewDate: '2026-11-15'
  },
  {
    id: 'std-107',
    name: 'Aditya Patel',
    collegeId: 'mit-pune-engineering',
    batch: 'Batch 2026',
    branch: 'Computer Science & Engineering',
    cgpa: 8.65,
    email: 'aditya.p@mitwpu.edu.in',
    interviewsCompleted: 4,
    latestScore: 84,
    averageScore: 82,
    dsaScore: 85,
    hrScore: 81,
    clarityScore: 84,
    readinessTier: 'Tier 1 Ready',
    targetCompany: 'Uber',
    targetRole: 'Software Engineer - Backend',
    lastInterviewDate: '2026-11-23'
  },
  {
    id: 'std-108',
    name: 'Meera Nair',
    collegeId: 'mit-pune-engineering',
    batch: 'Batch 2026',
    branch: 'Computer Science & Engineering',
    cgpa: 8.40,
    email: 'meera.nair@mitwpu.edu.in',
    interviewsCompleted: 3,
    latestScore: 81,
    averageScore: 79,
    dsaScore: 80,
    hrScore: 84,
    clarityScore: 82,
    readinessTier: 'Tier 2 Ready',
    targetCompany: 'Flipkart',
    targetRole: 'UI Engineer',
    lastInterviewDate: '2026-11-21'
  }
];
