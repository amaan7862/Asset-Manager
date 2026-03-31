import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export interface Expense {
  id: string;
  amount: number;
  description: string;
  paidBy: string;
  splitAmong: string[];
  createdAt: number;
}

export interface Group {
  id: string;
  name: string;
  members: string[];
  expenses: Expense[];
  createdAt: number;
}

interface GroupsContextValue {
  groups: Group[];
  addGroup: (name: string, members: string[]) => Group;
  deleteGroup: (id: string) => void;
  getGroup: (id: string) => Group | undefined;
  addExpense: (
    groupId: string,
    expense: Omit<Expense, "id" | "splitAmong" | "createdAt">
  ) => void;
  deleteExpense: (groupId: string, expenseId: string) => void;
  calculateBalances: (
    group: Group
  ) => { from: string; to: string; amount: number }[];
}

const GroupsContext = createContext<GroupsContextValue | null>(null);

const STORAGE_KEY = "expense_splitter_groups";

function generateId(): string {
  return Date.now().toString() + Math.random().toString(36).substring(2, 9);
}

export function GroupsProvider({ children }: { children: React.ReactNode }) {
  const [groups, setGroups] = useState<Group[]>([]);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((data) => {
      if (data) {
        try {
          setGroups(JSON.parse(data));
        } catch {}
      }
    });
  }, []);

  const persist = useCallback((updated: Group[]) => {
    setGroups(updated);
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  }, []);

  const addGroup = useCallback(
    (name: string, members: string[]): Group => {
      const group: Group = {
        id: generateId(),
        name,
        members,
        expenses: [],
        createdAt: Date.now(),
      };
      persist([...groups, group]);
      return group;
    },
    [groups, persist]
  );

  const deleteGroup = useCallback(
    (id: string) => {
      persist(groups.filter((g) => g.id !== id));
    },
    [groups, persist]
  );

  const getGroup = useCallback(
    (id: string) => groups.find((g) => g.id === id),
    [groups]
  );

  const addExpense = useCallback(
    (
      groupId: string,
      expense: Omit<Expense, "id" | "splitAmong" | "createdAt">
    ) => {
      const group = groups.find((g) => g.id === groupId);
      if (!group) return;
      const newExpense: Expense = {
        ...expense,
        id: generateId(),
        splitAmong: group.members,
        createdAt: Date.now(),
      };
      persist(
        groups.map((g) =>
          g.id === groupId
            ? { ...g, expenses: [...g.expenses, newExpense] }
            : g
        )
      );
    },
    [groups, persist]
  );

  const deleteExpense = useCallback(
    (groupId: string, expenseId: string) => {
      persist(
        groups.map((g) =>
          g.id === groupId
            ? { ...g, expenses: g.expenses.filter((e) => e.id !== expenseId) }
            : g
        )
      );
    },
    [groups, persist]
  );

  const calculateBalances = useCallback(
    (group: Group): { from: string; to: string; amount: number }[] => {
      // Track net balance per person (positive = gets money, negative = owes money)
      const net: Record<string, number> = {};
      group.members.forEach((m) => (net[m] = 0));

      group.expenses.forEach((expense) => {
        const share = expense.amount / expense.splitAmong.length;
        // Payer gets credit
        net[expense.paidBy] = (net[expense.paidBy] ?? 0) + expense.amount;
        // Everyone in split owes their share
        expense.splitAmong.forEach((member) => {
          net[member] = (net[member] ?? 0) - share;
        });
      });

      // Simplify: create debts list
      const creditors = Object.entries(net)
        .filter(([, v]) => v > 0.01)
        .map(([name, amount]) => ({ name, amount }))
        .sort((a, b) => b.amount - a.amount);

      const debtors = Object.entries(net)
        .filter(([, v]) => v < -0.01)
        .map(([name, amount]) => ({ name, amount: -amount }))
        .sort((a, b) => b.amount - a.amount);

      const result: { from: string; to: string; amount: number }[] = [];

      let ci = 0;
      let di = 0;

      while (ci < creditors.length && di < debtors.length) {
        const creditor = creditors[ci];
        const debtor = debtors[di];
        const amount = Math.min(creditor.amount, debtor.amount);

        if (amount > 0.01) {
          result.push({
            from: debtor.name,
            to: creditor.name,
            amount: Math.round(amount * 100) / 100,
          });
        }

        creditor.amount -= amount;
        debtor.amount -= amount;

        if (creditor.amount < 0.01) ci++;
        if (debtor.amount < 0.01) di++;
      }

      return result;
    },
    []
  );

  return (
    <GroupsContext.Provider
      value={{
        groups,
        addGroup,
        deleteGroup,
        getGroup,
        addExpense,
        deleteExpense,
        calculateBalances,
      }}
    >
      {children}
    </GroupsContext.Provider>
  );
}

export function useGroups(): GroupsContextValue {
  const ctx = useContext(GroupsContext);
  if (!ctx) throw new Error("useGroups must be used inside GroupsProvider");
  return ctx;
}
