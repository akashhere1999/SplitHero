import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useAppContext } from '../context/AppContext';
import { useSettlement } from '../hooks/useSettlement';
import { CURRENCIES, Expense, Settlement, LogEntry } from '../types';
import { LogOutIcon, PlusCircleIcon, UsersIcon, HandshakeIcon, ShareIcon, ArrowRightIcon, EditIcon, ClipboardListIcon, BarChartIcon } from './icons';
import Button from './common/Button';
import Input from './common/Input';

type ModalType = 'expense' | 'settle' | 'invite' | 'none';
type ViewType = 'expenses' | 'settlements' | 'logs' | 'graph' | 'members';

const formatRelativeTime = (timestamp: number) => {
    const now = new Date();
    const seconds = Math.floor((now.getTime() - timestamp) / 1000);
    if (seconds < 5) return "Just now";
    
    let interval = seconds / 31536000;
    if (interval > 1) {
        const years = Math.floor(interval);
        return `${years} year${years > 1 ? 's' : ''} ago`;
    }
    interval = seconds / 2592000;
    if (interval > 1) {
        const months = Math.floor(interval);
        return `${months} month${months > 1 ? 's' : ''} ago`;
    }
    interval = seconds / 86400;
    if (interval > 1) {
        const days = Math.floor(interval);
        return `${days} day${days > 1 ? 's' : ''} ago`;
    }
    interval = seconds / 3600;
    if (interval > 1) {
        const hours = Math.floor(interval);
        return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    }
    interval = seconds / 60;
    if (interval > 1) {
        const minutes = Math.floor(interval);
        return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
    }
    return `${Math.floor(seconds)} second${seconds > 1 ? 's' : ''} ago`;
};


const GroupPage = () => {
    const { activeGroupId, groups, username, returnToGroupList, addExpense, addSettlement, updateExpense, updateSettlement } = useAppContext();
    const [modal, setModal] = useState<ModalType>('none');
    const [view, setView] = useState<ViewType>('expenses');
    const [editingItem, setEditingItem] = useState<Expense | Settlement | null>(null);
    const [expandedExpenseId, setExpandedExpenseId] = useState<string | null>(null);
    const tabsRef = useRef<(HTMLButtonElement | null)[]>([]);
    const [sliderStyle, setSliderStyle] = useState({});

    const group = activeGroupId ? groups[activeGroupId] : null;
    const { payouts, balances } = useSettlement(group);
    
    const currencySymbol = useMemo(() => {
        return CURRENCIES.find(c => c.code === group?.currency)?.symbol || '$';
    }, [group?.currency]);

    useEffect(() => {
        const activeTabIndex = ['expenses', 'settlements', 'logs', 'graph', 'members'].indexOf(view);
        const activeTab = tabsRef.current[activeTabIndex];
        if (activeTab) {
            setSliderStyle({
                left: activeTab.offsetLeft,
                width: activeTab.offsetWidth
            });
        }
    }, [view]);
    
    if (!group || !username) {
        return (
            <div className="flex items-center justify-center h-screen text-white">
                <p>Group not found. Redirecting...</p>
            </div>
        );
    }
    
    const handleEditClick = (item: Expense | Settlement) => {
        setEditingItem(item);
        setModal('description' in item ? 'expense' : 'settle');
    };

    const closeModal = () => {
        setModal('none');
        setEditingItem(null);
    };

    const Modal = () => {
        const isEditing = !!editingItem;
        
        const [description, setDescription] = useState('');
        const [amount, setAmount] = useState('');
        const [paidBy, setPaidBy] = useState(username);
        const [from, setFrom] = useState(username);
        const [to, setTo] = useState(group.members.find(m => m !== username) || '');
        const [splitAmong, setSplitAmong] = useState<string[]>([...group.members]);

        useEffect(() => {
            if (isEditing && editingItem) {
                if ('description' in editingItem) { // It's an Expense
                    setDescription(editingItem.description);
                    setAmount(editingItem.amount.toString());
                    setPaidBy(editingItem.paidBy);
                    setSplitAmong(editingItem.splitAmong);
                } else { // It's a Settlement
                    setFrom(editingItem.from);
                    setTo(editingItem.to);
                    setAmount(editingItem.amount.toString());
                }
            } else { // Reset form for creation
                setDescription('');
                setAmount('');
                setPaidBy(username);
                setFrom(username);
                setTo(group.members.find(m => m !== username) || '');
                setSplitAmong([...group.members]);
            }
        }, [isEditing, editingItem, modal]);


        const handleSplitAmongChange = (member: string) => {
            setSplitAmong(prev =>
                prev.includes(member)
                    ? prev.filter(m => m !== member)
                    : [...prev, member]
            );
        };

        const handleSaveExpense = (e: React.FormEvent) => {
            e.preventDefault();
            const numAmount = parseFloat(amount);
            if (description.trim() && numAmount > 0 && splitAmong.length > 0) {
                if (isEditing && editingItem) {
                    updateExpense({ ...(editingItem as Expense), description: description.trim(), amount: numAmount, paidBy, splitAmong });
                } else {
                    addExpense({ description: description.trim(), amount: numAmount, paidBy, splitAmong });
                }
                closeModal();
            }
        };

        const handleFromChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
            const newFrom = e.target.value;
            setFrom(newFrom);
            if (newFrom === to) {
                const nextTo = group.members.find(m => m !== newFrom);
                setTo(nextTo || '');
            }
        };

        const handleSaveSettlement = (e: React.FormEvent) => {
            e.preventDefault();
            const numAmount = parseFloat(amount);
            if (from && to && from !== to && numAmount > 0) {
                 if (isEditing && editingItem) {
                    updateSettlement({ ...(editingItem as Settlement), from, to, amount: numAmount });
                } else {
                    addSettlement({ from, to, amount: numAmount });
                }
                closeModal();
            }
        };
        
        if (modal === 'none') return null;

        return (
            <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4 animate-fade-in">
                <div className="glass-card p-6 w-full max-w-md relative animate-slide-up">
                    <button onClick={closeModal} className="absolute top-4 right-4 text-slate-400 hover:text-white text-2xl">&times;</button>
                    {modal === 'invite' && (
                        <div>
                            <h2 className="text-xl font-bold mb-4">Invite Friends</h2>
                            <p className="text-slate-300 mb-4">Share this ID with your friends to join the group:</p>
                            <div className="bg-slate-900 p-4 rounded-lg text-center border border-slate-700">
                                <p className="text-3xl font-mono tracking-widest text-emerald-400">{group.id}</p>
                            </div>
                            <Button onClick={closeModal} className="mt-6">Done</Button>
                        </div>
                    )}
                    {(modal === 'expense' || modal === 'settle') && (
                        <form onSubmit={modal === 'expense' ? handleSaveExpense : handleSaveSettlement} className="space-y-4">
                            <h2 className="text-xl font-bold mb-2">{isEditing ? 'Edit' : 'Add'} {modal === 'expense' ? 'Expense' : 'Settlement'}</h2>
                            
                            {modal === 'expense' && (
                                <Input label="Description" id="description" value={description} onChange={e => setDescription(e.target.value)} placeholder="e.g., Dinner" required />
                            )}
                            
                            {modal === 'settle' && (
                                <div className="grid grid-cols-3 items-center gap-2">
                                     <select value={from} onChange={handleFromChange} className="w-full bg-slate-900/50 border-2 border-slate-600 text-white rounded-lg p-3 focus:outline-none focus:ring-0 focus:border-emerald-500 transition-all duration-300 input-glow appearance-none text-center">
                                        {group.members.map(m => <option className="bg-slate-800" key={m} value={m}>{m === username ? 'You' : m}</option>)}
                                    </select>
                                    <ArrowRightIcon className="mx-auto text-slate-400" />
                                    <select value={to} onChange={e => setTo(e.target.value)} className="w-full bg-slate-900/50 border-2 border-slate-600 text-white rounded-lg p-3 focus:outline-none focus:ring-0 focus:border-emerald-500 transition-all duration-300 input-glow appearance-none text-center">
                                        {group.members.filter(m => m !== from).map(m => <option className="bg-slate-800" key={m} value={m}>{m === username ? 'You' : m}</option>)}
                                    </select>
                                </div>
                            )}

                             <Input label="Amount" id="amount" type="number" step="0.01" value={amount} onChange={e => setAmount(e.target.value)} placeholder="0.00" required />

                            {modal === 'expense' && (
                                <>
                                    <div>
                                        <label htmlFor="paidBy" className="block text-sm font-semibold text-slate-300 mb-2">Paid by</label>
                                        <select id="paidBy" value={paidBy} onChange={e => setPaidBy(e.target.value)} className="w-full bg-slate-900/50 border-2 border-slate-600 text-white rounded-lg p-3 focus:outline-none focus:ring-0 focus:border-emerald-500 transition-all duration-300 input-glow appearance-none">
                                            {group.members.map(m => <option className="bg-slate-800" key={m} value={m}>{m === username ? "You" : m}</option>)}
                                        </select>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="block text-sm font-semibold text-slate-300">Split among (select at least one)</label>
                                        <div className="bg-slate-900/70 border border-slate-700 p-3 rounded-lg max-h-32 overflow-y-auto space-y-1">
                                            {group.members.map(member => (
                                                <div key={member} className="flex items-center justify-between py-1 px-2 rounded-md hover:bg-slate-700/50">
                                                    <label htmlFor={`split-${member}`} className="text-white select-none cursor-pointer flex-grow">{member === username ? "You" : member}</label>
                                                    <input
                                                        type="checkbox"
                                                        id={`split-${member}`}
                                                        checked={splitAmong.includes(member)}
                                                        onChange={() => handleSplitAmongChange(member)}
                                                        className="h-5 w-5 rounded bg-slate-700 border-slate-500 text-emerald-500 focus:ring-emerald-500 cursor-pointer"
                                                    />
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </>
                            )}
                            
                            <Button type="submit" disabled={
                                modal === 'expense' ? (!description.trim() || !amount || splitAmong.length === 0) : (!from || !to || from === to || !amount)
                            }>
                                {isEditing ? 'Update' : 'Add'} {modal === 'expense' ? 'Expense' : 'Settlement'}
                            </Button>
                        </form>
                    )}
                </div>
            </div>
        );
    };

    const TabButton = ({ aView, label, icon, index }: { aView: ViewType, label: string, icon: React.ReactNode, index: number }) => (
        <button
            // FIX: Ensure ref callback returns void. Wrap assignment in braces.
            ref={el => { tabsRef.current[index] = el }}
            onClick={() => setView(aView)}
            className={`flex-1 flex items-center justify-center p-3 text-sm font-semibold transition-colors z-10 relative ${view === aView ? 'text-white' : 'text-slate-400 hover:text-white'}`}
        >
            {icon}<span className="ml-2 hidden sm:inline">{label}</span>
        </button>
    );
    
    const renderPayer = (payer: string) => payer === username ? 'You' : payer;

    const List = <T extends { id?: string }>({ items, renderItem, emptyText, listItemClassName }: { items: T[], renderItem: (item: T) => React.ReactNode, emptyText: string, listItemClassName?: string }) => {
        const defaultClassName = "bg-slate-800/50 p-4 rounded-lg flex justify-between items-center group transition-all hover:bg-slate-700/50 border border-slate-700 hover:border-emerald-500";
        return (
            <div className="mt-4">
                {items.length > 0 ? (
                    <ul className="space-y-3">
                        {items.map((item, index) => (
                             <li 
                                key={item.id || index} 
                                className={listItemClassName ?? defaultClassName}
                                style={{ animation: `slideUp 0.5s ease-out ${0.05 * (index + 1)}s forwards`, opacity: 0 }}
                            >
                                {renderItem(item)}
                            </li>
                        ))}
                    </ul>
                ) : <p className="text-center text-slate-500 py-10">{emptyText}</p>}
            </div>
        );
    };

    const ExpenseGraph = () => {
        const [activePoint, setActivePoint] = useState<{ x: number; y: number; data: { date: string; total: number } } | null>(null);
    
        const processedData = useMemo(() => {
            if (!group?.expenses || group.expenses.length === 0) {
                return { dailyExpenses: [], maxAmount: 0 };
            }
            
            const totals: { [date: string]: number } = {};
            
            group.expenses.forEach(expense => {
                const date = new Date(expense.timestamp).toISOString().split('T')[0];
                totals[date] = (totals[date] || 0) + expense.amount;
            });
            
            const dailyExpenses = Object.entries(totals)
                .map(([date, total]) => ({ date, total }))
                .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
            
            const recentExpenses = dailyExpenses.slice(-30);
            const maxAmount = Math.ceil(Math.max(...recentExpenses.map(d => d.total), 0) / 10) * 10;
            return { dailyExpenses: recentExpenses, maxAmount: maxAmount > 0 ? maxAmount : 10 };
        }, [group?.expenses]);

        const { dailyExpenses, maxAmount } = processedData;

        const formatDateForLabel = (dateString: string) => {
             const date = new Date(dateString);
             return `${date.getUTCMonth() + 1}/${date.getUTCDate()}`;
        }
        
        const formatDateForTooltip = (dateString: string) => {
            return new Date(dateString).toLocaleDateString(undefined, { timeZone: 'UTC', month: 'short', day: 'numeric' });
        }
    
        if (dailyExpenses.length < 2) {
            return <p className="text-center text-slate-500 py-10">Log at least two days of expenses to see a graph.</p>;
        }

        const svgWidth = 500;
        const svgHeight = 200;
        const padding = { top: 20, right: 20, bottom: 30, left: 45 };
        const chartWidth = svgWidth - padding.left - padding.right;
        const chartHeight = svgHeight - padding.top - padding.bottom;
    
        const xScale = (index: number) => padding.left + (index / (dailyExpenses.length - 1 || 1)) * chartWidth;
        const yScale = (amount: number) => padding.top + chartHeight - (amount / maxAmount) * chartHeight;
    
        const linePath = dailyExpenses.map((point, index) => `${index === 0 ? 'M' : 'L'} ${xScale(index)},${yScale(point.total)}`).join(' ');
        const areaPath = `${linePath} L ${xScale(dailyExpenses.length - 1)},${yScale(0)} L ${xScale(0)},${yScale(0)} Z`;
    
        const yAxisLabels = [maxAmount, maxAmount * 0.75, maxAmount * 0.5, maxAmount * 0.25, 0];
        const xAxisLabels = dailyExpenses.filter((_, i) => dailyExpenses.length <= 10 || i % Math.ceil(dailyExpenses.length / 7) === 0 || i === dailyExpenses.length - 1);

        return (
            <div className="glass-card p-4 rounded-lg mt-4 relative">
                <h3 className="text-lg font-semibold text-white mb-4">Daily Expenses (Last 30 entries)</h3>
                <div className="w-full overflow-x-auto">
                    <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="min-w-[500px]" aria-label="Expense line graph">
                        {yAxisLabels.map((label, i) => (
                            <g key={`y-axis-${i}`} className="text-xs text-slate-500">
                                <text x={padding.left - 8} y={yScale(label) + 4} textAnchor="end">{currencySymbol}{Math.round(label)}</text>
                                <line x1={padding.left} y1={yScale(label)} x2={padding.left + chartWidth} y2={yScale(label)} stroke="currentColor" strokeDasharray="2,3" opacity="0.3"/>
                            </g>
                        ))}
    
                        {xAxisLabels.map((point) => {
                            const index = dailyExpenses.findIndex(p => p.date === point.date);
                            return <text key={`x-axis-${index}`} x={xScale(index)} y={svgHeight - 10} textAnchor="middle" className="text-xs text-slate-500">{formatDateForLabel(point.date)}</text>;
                        })}
    
                        <defs>
                            <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#10B981" stopOpacity="0.4" />
                                <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
                            </linearGradient>
                        </defs>
    
                        <path d={areaPath} fill="url(#areaGradient)" />
                        <path d={linePath} fill="none" stroke="#10B981" strokeWidth="2" className="path-animate" style={{ strokeDasharray: 500, strokeDashoffset: 500, animation: 'dash 1.5s ease-out forwards' }} />
                        <style>{`@keyframes dash { to { stroke-dashoffset: 0; } }`}</style>

                        {dailyExpenses.map((point, index) => {
                            const x = xScale(index);
                            const y = yScale(point.total);
                            return <circle key={`point-${index}`} cx={x} cy={y} r="8" fill="transparent" onMouseEnter={() => setActivePoint({ x, y, data: point })} onMouseLeave={() => setActivePoint(null)} className="cursor-pointer"/>;
                        })}
    
                        {activePoint && (
                            <g className="pointer-events-none">
                                <line x1={activePoint.x} y1={padding.top} x2={activePoint.x} y2={padding.top + chartHeight} stroke="#34D399" strokeDasharray="3,3" />
                                <circle cx={activePoint.x} cy={activePoint.y} r="4" fill="#10B981" stroke="#0F172A" strokeWidth="2"/>
                            </g>
                        )}
                    </svg>
                </div>
                {activePoint && (
                    <div className="absolute glass-card text-white text-sm rounded-lg px-3 py-2 pointer-events-none transition-opacity duration-200 shadow-lg"
                        style={{
                            left: activePoint.x,
                            top: activePoint.y - 10,
                            transform: `translate(-50%, -100%)`,
                        }}
                    >
                        <div className="font-bold">{formatDateForTooltip(activePoint.data.date)}</div>
                        <div>{currencySymbol}{activePoint.data.total.toFixed(2)}</div>
                    </div>
                )}
            </div>
        );
    };

    const renderContent = () => {
        switch (view) {
            case 'expenses':
                return (
                    <div>
                        <Button onClick={() => setModal('expense')} >
                            <span className="flex items-center justify-center">
                                <PlusCircleIcon className="mr-2 h-5 w-5" />
                                Add Expense
                            </span>
                        </Button>
                        <List<Expense> 
                            items={group.expenses} 
                            listItemClassName="bg-slate-800/50 rounded-lg group transition-all duration-300 hover:bg-slate-700/50 border border-slate-700 hover:border-emerald-500/50 overflow-hidden"
                            renderItem={(item) => (
                                <div className="w-full">
                                    <div
                                        className="p-4 cursor-pointer"
                                        onClick={() => setExpandedExpenseId(prevId => prevId === item.id ? null : item.id)}
                                        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setExpandedExpenseId(prevId => prevId === item.id ? null : item.id) }}
                                        role="button"
                                        tabIndex={0}
                                        aria-expanded={expandedExpenseId === item.id}
                                    >
                                        <div className="flex justify-between items-start">
                                            <div className="flex-grow mr-4">
                                                <p className="font-semibold text-white">{item.description}</p>
                                                <p className="text-sm text-slate-400">{renderPayer(item.paidBy)} paid {currencySymbol}{item.amount.toFixed(2)}</p>
                                                <p className="text-xs text-slate-500 mt-1">
                                                    Split among {item.splitAmong.length} {item.splitAmong.length === 1 ? 'person' : 'people'}
                                                </p>
                                            </div>
                                            <button 
                                                onClick={(e) => { e.stopPropagation(); handleEditClick(item); }} 
                                                className="p-2 text-slate-500 hover:text-emerald-400 rounded-full hover:bg-slate-900/50 transition-all opacity-0 group-hover:opacity-100 flex-shrink-0" 
                                                aria-label={`Edit expense: ${item.description}`}
                                            >
                                                <EditIcon className="w-5 h-5"/>
                                            </button>
                                        </div>
                                    </div>
                                    {expandedExpenseId === item.id && (
                                        <div className="bg-slate-900/50 px-4 pb-4 pt-2">
                                            <h4 className="text-sm font-semibold text-slate-300 mb-2 border-t border-slate-700 pt-3">Split with:</h4>
                                            <ul className="space-y-1 text-sm text-slate-400 list-disc list-inside">
                                                {item.splitAmong.map(member => (
                                                    <li key={member}>
                                                        {renderPayer(member)}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}
                                </div>
                            )}
                            emptyText="No expenses yet. Add one to get started."/>
                    </div>
                )
            case 'settlements':
                return (
                    <div>
                        <Button onClick={() => setModal('settle')} variant="secondary">
                            <span className="flex items-center justify-center">
                                <HandshakeIcon className="mr-2 h-5 w-5" />
                                Record Settlement
                            </span>
                        </Button>
                        <List<Settlement> 
                            items={group.settlements} 
                            renderItem={(item) => (
                                <>
                                    <div className="flex-grow mr-4">
                                        <p className="text-white">{renderPayer(item.from)} paid {renderPayer(item.to)}</p>
                                        <p className="text-sm font-semibold text-slate-400">{currencySymbol}{item.amount.toFixed(2)}</p>
                                    </div>
                                    <button 
                                        onClick={() => handleEditClick(item)} 
                                        className="p-2 text-slate-500 hover:text-emerald-400 rounded-full hover:bg-slate-900/50 transition-all opacity-0 group-hover:opacity-100" 
                                        aria-label={`Edit settlement from ${item.from} to ${item.to}`}
                                    >
                                        <EditIcon className="w-5 h-5"/>
                                    </button>
                                </>
                            )}
                            emptyText="No settlements recorded."/>
                    </div>
                )
            case 'logs':
                return (
                    <List<LogEntry>
                        items={group.logs || []}
                        listItemClassName="bg-slate-800/50 p-4 rounded-lg border border-slate-700"
                        renderItem={(item) => (
                            <div className="flex-grow">
                                <p className="text-white text-sm">{item.text}</p>
                                <p className="text-xs text-slate-500 mt-1">{formatRelativeTime(item.timestamp)}</p>
                            </div>
                        )}
                        emptyText="No activity logs yet."
                    />
                );
            case 'graph':
                return <ExpenseGraph />;
            case 'members':
                return <List 
                            items={group.members.map(m => ({name: m, id: m}))}
                            listItemClassName="bg-slate-800/50 p-4 rounded-lg mt-4 border border-slate-700"
                            renderItem={(item: { name: string; id: string; }) => <p className="text-slate-200">{renderPayer(item.name)}</p>} 
                            emptyText="No members found."
                        />
            default:
                return null;
        }
    };

    return (
        <div className="min-h-screen text-white pb-24 animate-fade-in">
            <Modal />
            <header className="px-4 pb-4 bg-slate-900/70 backdrop-blur-md sticky top-0 z-20 border-b border-slate-700/50 safe-area-header">
                <div className="flex justify-between items-center max-w-4xl mx-auto">
                    <div>
                        <h1 className="text-xl font-bold truncate">{group.name}</h1>
                        <p className="text-sm text-slate-400 font-mono">ID: {group.id}</p>
                    </div>
                    <div className="flex items-center space-x-2">
                        <button onClick={() => setModal('invite')} className="p-2 rounded-full hover:bg-slate-700 transition-colors"><ShareIcon className="w-5 h-5"/></button>
                        <button onClick={returnToGroupList} className="p-2 rounded-full hover:bg-slate-700 transition-colors"><LogOutIcon className="w-5 h-5 text-red-400"/></button>
                    </div>
                </div>
            </header>

            <main className="p-4 max-w-4xl mx-auto animate-slide-up" style={{ animationDelay: '0.2s' }}>
                <section className="glass-card p-4 mb-6">
                    <h2 className="text-lg font-bold mb-3 text-emerald-300">Who Owes Who?</h2>
                    {payouts.length > 0 ? (
                        <ul className="space-y-2">
                            {payouts.map((p, i) => (
                                <li key={i} className="flex items-center justify-between text-slate-200 text-sm md:text-base">
                                    <span>{renderPayer(p.from)} owes {renderPayer(p.to)}</span>
                                    <span className="font-semibold text-emerald-400">{currencySymbol}{p.amount.toFixed(2)}</span>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="text-center text-slate-400 p-4">Everyone is settled up!</p>
                    )}
                </section>

                <div className="w-full overflow-x-auto">
                    <div className="relative flex border-b border-slate-700 min-w-max">
                        <TabButton aView="expenses" label="Expenses" icon={<PlusCircleIcon className="w-5 h-5"/>} index={0} />
                        <TabButton aView="settlements" label="Settlements" icon={<HandshakeIcon className="w-5 h-5"/>} index={1} />
                        <TabButton aView="logs" label="Logs" icon={<ClipboardListIcon className="w-5 h-5" />} index={2} />
                        <TabButton aView="graph" label="Graph" icon={<BarChartIcon className="w-5 h-5" />} index={3} />
                        <TabButton aView="members" label="Members" icon={<UsersIcon className="w-5 h-5"/>} index={4} />
                        <div className="absolute bottom-[-1px] h-0.5 bg-emerald-400 rounded-full transition-all duration-300 ease-in-out" style={sliderStyle}></div>
                    </div>
                </div>
                
                <div className="mt-4">
                   {renderContent()}
                </div>
            </main>
        </div>
    );
};

export default GroupPage;