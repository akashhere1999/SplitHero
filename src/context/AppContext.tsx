import React, { createContext, useState, useContext, ReactNode, useCallback } from 'react';
import { Screen, Group, AppState, AppContextType, Expense, Settlement, AppStorage, CURRENCIES, LogEntry } from '../types';
import { 
  createGroup as createGroupFirestore,
  getGroup,
  addExpenseToGroup,
  updateExpenseInGroup,
  addSettlementToGroup,
  updateSettlementInGroup,
  getUserGroups,
  addGroupToUser,
  saveUserProfile,
  updateGroupMembers
} from '../services/firestoreService';
import { v4 as uuidv4 } from 'uuid';

const AppContext = createContext<AppContextType | undefined>(undefined);

interface AppProviderProps {
    children: ReactNode;
}

const STORAGE_KEY = 'splitHeroData_vEmailLogin';
const SESSION_KEY = 'splitHeroCurrentUserEmail';

const getStorage = (): AppStorage => {
    const data = localStorage.getItem(STORAGE_KEY);
    try {
        if (data) return JSON.parse(data);
    } catch (e) {
        console.error("Failed to parse storage data:", e);
    }
    return { users: {}, groups: {} };
};

const setStorage = (data: AppStorage) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
};

const createLogEntry = (text: string): LogEntry => ({
  id: `log_${new Date().getTime()}_${Math.random()}`,
  timestamp: new Date().getTime(),
  text,
});

const getInitialState = (): AppState => {
    const currentUserEmail = localStorage.getItem(SESSION_KEY);
    if (!currentUserEmail) {
        return { email: null, username: null, currentScreen: Screen.SPLASH, groups: {}, activeGroupId: null, emailForPasswordReset: null };
    }

    const storage = getStorage();
    const userData = storage.users[currentUserEmail];
    if (!userData) {
        localStorage.removeItem(SESSION_KEY);
        return { email: null, username: null, currentScreen: Screen.SPLASH, groups: {}, activeGroupId: null, emailForPasswordReset: null };
    }
    
    const userGroups: { [key: string]: Group } = {};
    userData.groups.forEach(groupId => {
        if (storage.groups[groupId]) {
            userGroups[groupId] = storage.groups[groupId];
        }
    });

    return {
        email: currentUserEmail,
        username: userData.username,
        currentScreen: Screen.SPLASH,
        groups: userGroups,
        activeGroupId: null,
        emailForPasswordReset: null,
    };
};

export const AppProvider = ({ children }: AppProviderProps) => {
    const [state, setState] = useState<AppState>(getInitialState());
    const [isLoadingGroups, setIsLoadingGroups] = useState(false);

    const signup = useCallback(async (username: string, email: string, password: string): Promise<{ success: boolean; message?: string }> => {
        const user = username.trim();
        const mail = email.trim().toLowerCase();
        const pass = password.trim();
        if (!user || !mail || !pass) return { success: false, message: "Username, email, and password cannot be empty." };
        if (!/^\S+@\S+\.\S+$/.test(mail)) return { success: false, message: "Please enter a valid email address." };

        const storage = getStorage();
        if (storage.users[mail]) {
            return { success: false, message: "Email already used" };
        }

        if (Object.values(storage.users).some(u => u.username.toLowerCase() === user.toLowerCase())) {
            return { success: false, message: "Username already taken" };
        }

        storage.users[mail] = { username: user, password: pass, groups: [] };
        setStorage(storage);
        localStorage.setItem(SESSION_KEY, mail);

        // Save to Firestore
        try {
            await saveUserProfile(user, mail);
        } catch (error) {
            console.error('Error saving user profile to Firestore:', error);
        }
        
        setState(s => ({
            ...s,
            email: mail,
            username: user,
            groups: {},
            currentScreen: Screen.GROUP_CHOICE,
            activeGroupId: null,
        }));

        return { success: true };
    }, []);

    const login = useCallback(async (email: string, password: string): Promise<{ success: boolean; message?: string }> => {
        const mail = email.trim().toLowerCase();
        if (!mail || !password) return { success: false, message: "Email and password cannot be empty." };
        
        const storage = getStorage();
        const userData = storage.users[mail];

        if (!userData || userData.password !== password) {
            return { success: false, message: "Invalid email or password" };
        }

        localStorage.setItem(SESSION_KEY, mail);

        setState(s => ({
            ...s,
            email: mail,
            username: userData.username,
            groups: {},
            currentScreen: Screen.GROUP_CHOICE,
            activeGroupId: null,
        }));

        // Load groups from Firestore after login
        try {
            setIsLoadingGroups(true);
            console.log("Loading groups from Firestore for user:", userData.username);
            const firestoreGroups = await getUserGroups(userData.username);
            const userGroups: { [key: string]: Group } = {};
            
            firestoreGroups.forEach((group: any) => {
                userGroups[group.id] = {
                    id: group.id,
                    name: group.name,
                    members: group.members,
                    currency: group.currency,
                    expenses: group.expenses || [],
                    settlements: group.settlements || [],
                    logs: group.logs || [],
                };
            });

            setState(s => ({
                ...s,
                groups: userGroups,
            }));
            console.log("✅ Groups loaded from Firestore:", userGroups);
        } catch (error) {
            console.error("❌ Error loading groups from Firestore:", error);
        } finally {
            setIsLoadingGroups(false);
        }

        return { success: true };
    }, []);

    const logout = useCallback(() => {
        localStorage.removeItem(SESSION_KEY);
        setState({
            email: null,
            username: null,
            currentScreen: Screen.AUTH,
            groups: {},
            activeGroupId: null,
            emailForPasswordReset: null,
        });
    }, []);

    const initiatePasswordReset = useCallback(async (email: string): Promise<{ success: boolean; message?: string }> => {
        const mail = email.trim().toLowerCase();
        const storage = getStorage();
        if (storage.users[mail]) {
            setState(s => ({ ...s, emailForPasswordReset: mail, currentScreen: Screen.RESET_PASSWORD }));
            return { success: true };
        }
        return { success: false, message: "No account found with that email address." };
    }, []);
    
    const resetPassword = useCallback(async (password: string): Promise<{ success: boolean; message?: string }> => {
        if (!state.emailForPasswordReset) { 
            navigateTo(Screen.LOGIN);
            return { success: false, message: "Session expired. Please try again." };
        }
        
        const storage = getStorage();
        if (storage.users[state.emailForPasswordReset]) {
            storage.users[state.emailForPasswordReset].password = password;
            setStorage(storage);
            setState(s => ({ ...s, emailForPasswordReset: null, currentScreen: Screen.LOGIN }));
            return { success: true };
        }
        
        return { success: false, message: "An error occurred." };
    }, [state.emailForPasswordReset]);

    const navigateTo = useCallback((screen: Screen) => {
        setState(s => ({ ...s, currentScreen: screen }));
    }, []);
    
    const createGroup = useCallback((groupName: string, currency: string) => {
        if (!state.username || !state.email) {
            alert("Username or email is missing");
            return;
        }
        
        const storage = getStorage();
        
        let newId: string;
        do {
            newId = Math.floor(10000 + Math.random() * 90000).toString();
        } while (storage.groups[newId]);

        const newGroup: Group = {
            id: newId,
            name: groupName,
            currency,
            members: [state.username],
            expenses: [],
            settlements: [],
            logs: [createLogEntry(`${state.username} created the group "${groupName}".`)],
        };
        
        storage.groups[newId] = newGroup;
        storage.users[state.email].groups.push(newId);
        setStorage(storage);

        // Save to Firestore
        createGroupFirestore(newId, groupName, [state.username], state.username, currency)
            .then(() => {
                console.log("✅ Group created in Firestore:", newId);
            })
            .catch((err) => {
                console.error("❌ Error creating group in Firestore:", err.message);
                alert("Error saving group to Firestore: " + err.message);
            });

        setState(s => ({
            ...s,
            groups: { ...s.groups, [newId]: newGroup },
            activeGroupId: newId,
            currentScreen: Screen.GROUP_PAGE,
        }));
    }, [state.username, state.email]);

    const joinGroup = useCallback((groupId: string): boolean => {
        if (!state.username || !state.email) return false;
        
        const storage = getStorage();
        const group = storage.groups[groupId];
        
        if (group) {
            if (!group.members.includes(state.username)) {
                group.members.push(state.username);
                group.members.sort();
                if (!group.logs) group.logs = [];
                group.logs.unshift(createLogEntry(`${state.username} joined the group.`));
            }
            if (!storage.users[state.email].groups.includes(groupId)) {
                storage.users[state.email].groups.push(groupId);
            }
            setStorage(storage);

            // Update in Firestore
            updateGroupMembers(groupId, group.members)
                .then(() => {
                    console.log("✅ User added to group members in Firestore:", groupId);
                })
                .catch((err) => {
                    console.error("❌ Error updating group members:", err.message);
                });

            addGroupToUser(state.username, groupId)
                .then(() => {
                    console.log("✅ Group added to user in Firestore:", groupId);
                })
                .catch((err) => {
                    console.error("❌ Error adding group to user:", err.message);
                });
            
            setState(s => ({
                ...s,
                groups: { ...s.groups, [groupId]: group },
                activeGroupId: groupId,
                currentScreen: Screen.GROUP_PAGE,
            }));
            return true;
        }
        return false;
    }, [state.username, state.email]);

    const returnToGroupList = useCallback(() => {
        setState(s => ({ ...s, activeGroupId: null, currentScreen: Screen.GROUP_CHOICE }));
    }, []);

    const selectGroup = useCallback((groupId: string) => {
        if (state.groups[groupId]) {
            setState(s => ({
                ...s,
                activeGroupId: groupId,
                currentScreen: Screen.GROUP_PAGE
            }));
        }
    }, [state.groups]);

    const addExpense = useCallback((expense: Omit<Expense, 'id' | 'timestamp'>) => {
        if (!state.activeGroupId || !state.username) return;
        
        const newExpense: Expense = {
            ...expense,
            id: uuidv4(),
            timestamp: new Date().getTime(),
        };
        
        const storage = getStorage();
        const activeGroup = storage.groups[state.activeGroupId];
        
        if (activeGroup) {
            const currencySymbol = CURRENCIES.find(c => c.code === activeGroup.currency)?.symbol || '$';
            const logText = `${state.username} added expense "${newExpense.description}" for ${currencySymbol}${newExpense.amount.toFixed(2)}.`;
            
            if (!activeGroup.logs) activeGroup.logs = [];
            activeGroup.logs.unshift(createLogEntry(logText));
            activeGroup.expenses.push(newExpense);
            activeGroup.expenses.sort((a, b) => b.timestamp - a.timestamp);
            setStorage(storage);

            setState(s => ({ ...s, groups: { ...s.groups, [s.activeGroupId!]: { ...activeGroup } } }));

            // Save to Firestore
            addExpenseToGroup(state.activeGroupId, newExpense)
                .then(() => {
                    console.log("✅ Expense saved to Firestore");
                })
                .catch((err) => {
                    console.error("❌ Firestore error:", err.message);
                });
        }
    }, [state.activeGroupId, state.username]);

    const addSettlement = useCallback((settlement: Omit<Settlement, 'id' | 'timestamp'>) => {
        if (!state.activeGroupId || !state.username) return;
        const newSettlement: Settlement = {
            ...settlement,
            id: uuidv4(),
            timestamp: new Date().getTime(),
        };
        const storage = getStorage();
        const activeGroup = storage.groups[state.activeGroupId];
        if (activeGroup) {
            const currencySymbol = CURRENCIES.find(c => c.code === activeGroup.currency)?.symbol || '$';
            const logText = `${state.username} recorded a settlement: ${newSettlement.from} paid ${newSettlement.to} ${currencySymbol}${newSettlement.amount.toFixed(2)}.`;
            
            if (!activeGroup.logs) activeGroup.logs = [];
            activeGroup.logs.unshift(createLogEntry(logText));
            activeGroup.settlements.push(newSettlement);
            activeGroup.settlements.sort((a, b) => b.timestamp - a.timestamp);
            setStorage(storage);

            setState(s => ({ ...s, groups: { ...s.groups, [s.activeGroupId!]: { ...activeGroup } } }));

            // Save to Firestore
            addSettlementToGroup(state.activeGroupId, newSettlement)
                .then(() => {
                    console.log("✅ Settlement saved to Firestore");
                })
                .catch((err) => {
                    console.error("❌ Firestore error:", err.message);
                });
        }
    }, [state.activeGroupId, state.username]);

    const updateExpense = useCallback((updatedExpense: Expense) => {
        setState(s => {
            if (!s.activeGroupId || !s.username) return s;
            const group = s.groups[s.activeGroupId];
            if (!group) return s;

            const originalExpense = group.expenses.find(exp => exp.id === updatedExpense.id);
            const updatedExpenses = group.expenses.map(exp => exp.id === updatedExpense.id ? updatedExpense : exp);
            updatedExpenses.sort((a, b) => b.timestamp - a.timestamp);
            
            let updatedLogs = group.logs || [];
            if (originalExpense) {
                const currencySymbol = CURRENCIES.find(c => c.code === group.currency)?.symbol || '$';
                const logText = `${s.username} edited an expense (originally "${originalExpense.description}" for ${currencySymbol}${originalExpense.amount.toFixed(2)}).`;
                updatedLogs = [createLogEntry(logText), ...updatedLogs];
            }

            const updatedGroup = { ...group, expenses: updatedExpenses, logs: updatedLogs };
            const updatedGroups = { ...s.groups, [s.activeGroupId]: updatedGroup };
            
            const storage = getStorage();
            if (storage.groups[s.activeGroupId]) {
                storage.groups[s.activeGroupId] = updatedGroup;
                setStorage(storage);
            }

            if (originalExpense) {
                updateExpenseInGroup(s.activeGroupId, originalExpense, updatedExpense)
                    .catch(err => console.error('Error updating expense in Firestore:', err));
            }

            return { ...s, groups: updatedGroups };
        });
    }, []);

    const updateSettlement = useCallback((updatedSettlement: Settlement) => {
        setState(s => {
            if (!s.activeGroupId || !s.username) return s;
            const group = s.groups[s.activeGroupId];
            if (!group) return s;
            
            const originalSettlement = group.settlements.find(set => set.id === updatedSettlement.id);
            const updatedSettlements = group.settlements.map(set => set.id === updatedSettlement.id ? updatedSettlement : set);
            updatedSettlements.sort((a, b) => b.timestamp - a.timestamp);

            let updatedLogs = group.logs || [];
            if (originalSettlement) {
                const currencySymbol = CURRENCIES.find(c => c.code === group.currency)?.symbol || '$';
                const logText = `${s.username} edited a settlement from ${originalSettlement.from} to ${originalSettlement.to} (${currencySymbol}${originalSettlement.amount.toFixed(2)}).`;
                updatedLogs = [createLogEntry(logText), ...updatedLogs];
            }

            const updatedGroup = { ...group, settlements: updatedSettlements, logs: updatedLogs };
            const updatedGroups = { ...s.groups, [s.activeGroupId]: updatedGroup };

            const storage = getStorage();
            if (storage.groups[s.activeGroupId]) {
                storage.groups[s.activeGroupId] = updatedGroup;
                setStorage(storage);
            }

            if (originalSettlement) {
                updateSettlementInGroup(s.activeGroupId, originalSettlement, updatedSettlement)
                    .catch(err => console.error('Error updating settlement in Firestore:', err));
            }
            
            return { ...s, groups: updatedGroups };
        });
    }, []);

    const value = { ...state, signup, login, logout, navigateTo, createGroup, joinGroup, addExpense, addSettlement, updateExpense, updateSettlement, returnToGroupList, selectGroup, initiatePasswordReset, resetPassword, isLoadingGroups };

    return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useAppContext = () => {
    const context = useContext(AppContext);
    if (context === undefined) {
        throw new Error('useAppContext must be used within an AppProvider');
    }
    return context;
};