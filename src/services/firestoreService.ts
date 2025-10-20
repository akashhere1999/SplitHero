import {
  collection,
  doc,
  setDoc,
  getDoc,
  updateDoc,
  arrayUnion,
  Timestamp,
  query,
  where,
  getDocs,
} from "firebase/firestore";
import { db } from "../firebase";
import { Expense, Settlement, LogEntry } from "../types";

// ==================== GROUP OPERATIONS ====================

export interface GroupData {
  name: string;
  id: string;
  members: string[];
  currency: string;
  createdAt: Timestamp;
  createdBy: string;
  expenses: Expense[];
  settlements: Settlement[];
  logs: LogEntry[];
}

// Create a new group
export const createGroup = async (
  groupId: string,
  groupName: string,
  members: string[],
  createdBy: string,
  currency: string = "INR"
): Promise<void> => {
  try {
    const groupRef = doc(db, "groups", groupId);
    const groupData: GroupData = {
      name: groupName,
      id: groupId,
      members: members,
      currency: currency,
      createdAt: Timestamp.now(),
      createdBy: createdBy,
      expenses: [],
      settlements: [],
      logs: [],
    };
    await setDoc(groupRef, groupData);
    console.log("Group created:", groupId);
  } catch (error) {
    console.error("Error creating group:", error);
    throw error;
  }
};

// Get a specific group
export const getGroup = async (groupId: string): Promise<GroupData | null> => {
  try {
    const groupRef = doc(db, "groups", groupId);
    const docSnap = await getDoc(groupRef);
    if (docSnap.exists()) {
      return docSnap.data() as GroupData;
    } else {
      console.log("Group not found:", groupId);
      return null;
    }
  } catch (error) {
    console.error("Error fetching group:", error);
    throw error;
  }
};

// Get all groups for a user
export const getUserGroups = async (username: string): Promise<GroupData[]> => {
  try {
    const q = query(
      collection(db, "groups"),
      where("members", "array-contains", username)
    );
    const querySnapshot = await getDocs(q);
    const groups: GroupData[] = [];
    querySnapshot.forEach((doc) => {
      groups.push(doc.data() as GroupData);
    });
    return groups;
  } catch (error) {
    console.error("Error fetching user groups:", error);
    throw error;
  }
};

// ==================== EXPENSE OPERATIONS ====================

// Add an expense to a group
export const addExpenseToGroup = async (
  groupId: string,
  expense: Expense
): Promise<void> => {
  try {
    const groupRef = doc(db, "groups", groupId);
    
    // Add expense to array
    await updateDoc(groupRef, {
      expenses: arrayUnion(expense),
    });

    // Add log entry
    const logEntry: LogEntry = {
      id: `log_${Date.now()}`,
      text: `${expense.paidBy} added expense: ${expense.description}`,
      timestamp: Date.now(),
    };
    await updateDoc(groupRef, {
      logs: arrayUnion(logEntry),
    });

    console.log("Expense added to group:", groupId);
  } catch (error) {
    console.error("Error adding expense:", error);
    throw error;
  }
};

// Update an expense in a group
export const updateExpenseInGroup = async (
  groupId: string,
  oldExpense: Expense,
  newExpense: Expense
): Promise<void> => {
  try {
    const groupRef = doc(db, "groups", groupId);
    const group = await getGroup(groupId);
    
    if (!group) throw new Error("Group not found");

    // Remove old expense and add new one
    const updatedExpenses = group.expenses.filter(
      (e) => e.id !== oldExpense.id
    );
    updatedExpenses.push(newExpense);

    await updateDoc(groupRef, {
      expenses: updatedExpenses,
    });

    console.log("Expense updated in group:", groupId);
  } catch (error) {
    console.error("Error updating expense:", error);
    throw error;
  }
};

// ==================== SETTLEMENT OPERATIONS ====================

// Add a settlement to a group
export const addSettlementToGroup = async (
  groupId: string,
  settlement: Settlement
): Promise<void> => {
  try {
    const groupRef = doc(db, "groups", groupId);

    // Add settlement to array
    await updateDoc(groupRef, {
      settlements: arrayUnion(settlement),
    });

    // Add log entry
    const logEntry: LogEntry = {
      id: `log_${Date.now()}`,
      text: `${settlement.from} paid ${settlement.to} ${settlement.amount}`,
      timestamp: Date.now(),
    };
    await updateDoc(groupRef, {
      logs: arrayUnion(logEntry),
    });

    console.log("Settlement added to group:", groupId);
  } catch (error) {
    console.error("Error adding settlement:", error);
    throw error;
  }
};

// Update a settlement in a group
export const updateSettlementInGroup = async (
  groupId: string,
  oldSettlement: Settlement,
  newSettlement: Settlement
): Promise<void> => {
  try {
    const groupRef = doc(db, "groups", groupId);
    const group = await getGroup(groupId);

    if (!group) throw new Error("Group not found");

    // Remove old settlement and add new one
    const updatedSettlements = group.settlements.filter(
      (s) => s.id !== oldSettlement.id
    );
    updatedSettlements.push(newSettlement);

    await updateDoc(groupRef, {
      settlements: updatedSettlements,
    });

    console.log("Settlement updated in group:", groupId);
  } catch (error) {
    console.error("Error updating settlement:", error);
    throw error;
  }
};

// ==================== USER OPERATIONS ====================

// Create or update user profile
export const saveUserProfile = async (
  username: string,
  email: string,
  groups: string[] = []
): Promise<void> => {
  try {
    const userRef = doc(db, "users", username);
    await setDoc(
      userRef,
      {
        username: username,
        email: email,
        createdAt: Timestamp.now(),
        groups: groups,
      },
      { merge: true }
    );
    console.log("User profile saved:", username);
  } catch (error) {
    console.error("Error saving user profile:", error);
    throw error;
  }
};

// Get user profile
export const getUserProfile = async (username: string) => {
  try {
    const userRef = doc(db, "users", username);
    const docSnap = await getDoc(userRef);
    if (docSnap.exists()) {
      return docSnap.data();
    } else {
      console.log("User not found:", username);
      return null;
    }
  } catch (error) {
    console.error("Error fetching user profile:", error);
    throw error;
  }
};

// Add a group to user's groups list
export const addGroupToUser = async (
  username: string,
  groupId: string
): Promise<void> => {
  try {
    const userRef = doc(db, "users", username);
    await updateDoc(userRef, {
      groups: arrayUnion(groupId),
    });
    console.log("Group added to user:", username, groupId);
  } catch (error) {
    console.error("Error adding group to user:", error);
    throw error;
  }
};

// Update group members
export const updateGroupMembers = async (
  groupId: string,
  members: string[]
): Promise<void> => {
  try {
    const groupRef = doc(db, "groups", groupId);
    await updateDoc(groupRef, {
      members: members,
    });
    console.log("Group members updated:", groupId);
  } catch (error) {
    console.error("Error updating group members:", error);
    throw error;
  }
};

// Update group document
export const updateGroup = async (
  groupId: string,
  updates: Partial<GroupData>
): Promise<void> => {
  try {
    const groupRef = doc(db, "groups", groupId);
    await updateDoc(groupRef, updates);
    console.log("Group updated:", groupId);
  } catch (error) {
    console.error("Error updating group:", error);
    throw error;
  }
};