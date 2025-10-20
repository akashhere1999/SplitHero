export enum Screen {
  SPLASH,
  AUTH,
  LOGIN,
  SIGNUP,
  FORGOT_PASSWORD,
  RESET_PASSWORD,
  GROUP_CHOICE,
  CREATE_GROUP,
  JOIN_GROUP,
  GROUP_PAGE,
}

export interface Expense {
  id: string;
  description: string;
  amount: number;
  paidBy: string; // user's username
  splitAmong: string[]; // array of usernames included in this expense
  timestamp: number;
}

export interface Settlement {
  id: string;
  from: string; // user's username
  to: string; // user's username
  amount: number;
  timestamp: number;
}

export interface LogEntry {
  id: string;
  timestamp: number;
  text: string;
}

export interface Group {
  id: string;
  name: string;
  currency: string;
  members: string[]; // array of usernames
  expenses: Expense[];
  settlements: Settlement[];
  logs: LogEntry[];
}

export interface UserData {
  username: string;
  password: string;
  groups: string[]; // List of group IDs
}

export interface AppStorage {
  users: { [email: string]: UserData };
  groups: { [key: string]: Group };
}

export interface AppState {
  email: string | null;
  username: string | null;
  currentScreen: Screen;
  groups: { [key: string]: Group };
  activeGroupId: string | null;
  emailForPasswordReset: string | null;
}

export interface AppContextType extends AppState {
  signup: (username: string, email: string, password: string) => Promise<{ success: boolean; message?: string }>;
  login: (email: string, password: string) => Promise<{ success: boolean; message?: string }>;
  logout: () => void;
  navigateTo: (screen: Screen) => void;
  initiatePasswordReset: (email: string) => Promise<{ success: boolean; message?: string }>;
  resetPassword: (password: string) => Promise<{ success: boolean; message?: string }>;
  createGroup: (groupName: string, currency: string) => void;
  joinGroup: (groupId: string) => boolean;
  addExpense: (expense: Omit<Expense, 'id' | 'timestamp'>) => void;
  addSettlement: (settlement: Omit<Settlement, 'id' | 'timestamp'>) => void;
  updateExpense: (expense: Expense) => void;
  updateSettlement: (settlement: Settlement) => void;
  returnToGroupList: () => void;
  selectGroup: (groupId: string) => void;
}

export const CURRENCIES = [
    { code: 'USD', symbol: '$' },
    { code: 'EUR', symbol: '€' },
    { code: 'JPY', symbol: '¥' },
    { code: 'GBP', symbol: '£' },
    { code: 'INR', symbol: '₹' },
    { code: 'AUD', symbol: 'A$' },
    { code: 'CAD', symbol: 'C$' },
];
