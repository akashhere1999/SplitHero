
import { useMemo } from 'react';
import { Group } from '../types';

export interface Payout {
  from: string;
  to: string;
  amount: number;
}

export const useSettlement = (group: Group | null): { payouts: Payout[], balances: Record<string, number> } => {
  return useMemo(() => {
    if (!group || group.members.length === 0) {
      return { payouts: [], balances: {} };
    }

    const balances: Record<string, number> = {};
    group.members.forEach(member => {
      balances[member] = 0;
    });

    // Process expenses
    group.expenses.forEach(expense => {
      // For backward compatibility, if splitAmong is not present, assume all members are included.
      const splitMembers = (expense.splitAmong && expense.splitAmong.length > 0) ? expense.splitAmong : group.members;
      const share = expense.amount / splitMembers.length;
      
      splitMembers.forEach(member => {
        if (balances[member] !== undefined) {
          balances[member] -= share;
        }
      });

      // Credit the payer for the full amount they paid
      if (balances[expense.paidBy] !== undefined) {
        balances[expense.paidBy] += expense.amount;
      }
    });
    
    // Process settlements
    group.settlements.forEach(settlement => {
        if (balances[settlement.from] !== undefined) {
            balances[settlement.from] += settlement.amount;
        }
        if (balances[settlement.to] !== undefined) {
            balances[settlement.to] -= settlement.amount;
        }
    });

    const finalBalances = { ...balances };

    const debtors = Object.entries(balances)
      .filter(([, amount]) => amount < -0.01) // Use a small threshold
      .map(([person, amount]) => ({ person, amount: -amount }))
      .sort((a, b) => b.amount - a.amount);

    const creditors = Object.entries(balances)
      .filter(([, amount]) => amount > 0.01) // Use a small threshold
      .map(([person, amount]) => ({ person, amount }))
      .sort((a, b) => b.amount - a.amount);
      
    const payouts: Payout[] = [];
    let debtorIndex = 0;
    let creditorIndex = 0;

    while (debtorIndex < debtors.length && creditorIndex < creditors.length) {
      const debtor = debtors[debtorIndex];
      const creditor = creditors[creditorIndex];
      const amount = Math.min(debtor.amount, creditor.amount);
      
      payouts.push({
          from: debtor.person,
          to: creditor.person,
          amount: amount,
      });

      debtors[debtorIndex].amount -= amount;
      creditors[creditorIndex].amount -= amount;

      if (debtors[debtorIndex].amount < 0.01) {
        debtorIndex++;
      }
      if (creditors[creditorIndex].amount < 0.01) {
        creditorIndex++;
      }
    }

    return { payouts, balances: finalBalances };
  }, [group]);
};