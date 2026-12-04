'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { createClient, type Session } from '@supabase/supabase-js';
import { BoardingPassCard } from './components/BoardingPassCard';
import { CountdownGrid } from './components/CountdownGrid';
import {
  ArrowUpRightIcon,
  CalendarIcon,
  CheckIcon,
  CheckSquareIcon,
  CopyIcon,
  LightbulbIcon,
  LogOutIcon,
  LuggageIcon,
  MapPinIcon,
  MessageCircleIcon,
  PlaneIcon,
  PlusIcon,
  RefreshIcon,
  SendIcon,
  ShieldCheckIcon,
  SparklesIcon,
  TrainIcon,
  UsersIcon,
} from './components/Icons';
import { LoginScreen } from './components/LoginScreen';
import {
  FALLBACK_IDEA_PHOTOS,
  FAMILY_MEMBERS,
  getValidIdeaPhoto,
  IDEA_PHOTO_PRESETS,
  NYC_HERO_IMAGE,
  NYC_LANDMARK_GALLERY,
} from './constants';
import type {
  AppSettings,
  CountdownState,
  IdeaItem,
  MessageItem,
  ScheduleItem,
  TabId,
  TaskItem,
  Ticket,
  TransitItem,
  Traveler,
} from './types';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabase =
  supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;

const DEFAULT_SETTINGS: AppSettings = {
  site_title: 'New York Family Trip 2027',
  site_subtitle: 'United Airlines • Κράτηση ELQW4T',
  date_badge: '22 – 29 ΜΑΪΟΥ 2027',
};

const TARGET_DEPARTURE_MS = new Date('2027-05-22T10:25:00+03:00').getTime();

function computeCountdown(): CountdownState {
  const diff = Math.max(0, TARGET_DEPARTURE_MS - Date.now());
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    mins: Math.floor((diff / 1000 / 60) % 60),
    secs: Math.floor((diff / 1000) % 60),
  };
}

function formatMessageTime(iso?: string): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString('el-GR', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function FamilyTripApp() {
  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [isSubmittingAuth, setIsSubmittingAuth] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');

  const [activeTab, setActiveTab] = useState<TabId>('tickets');
  const [selectedDay, setSelectedDay] = useState<string>('ALL');
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [countdown, setCountdown] = useState<CountdownState>({
    days: 0,
    hours: 0,
    mins: 0,
    secs: 0,
  });

  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [travelers, setTravelers] = useState<Traveler[]>([]);
  const [schedule, setSchedule] = useState<ScheduleItem[]>([]);
  const [transit, setTransit] = useState<TransitItem[]>([]);
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [ideas, setIdeas] = useState<IdeaItem[]>([]);
  const [messages, setMessages] = useState<MessageItem[]>([]);

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [dataError, setDataError] = useState('');
  const [copiedEticketId, setCopiedEticketId] = useState<number | null>(null);

  const [showAddTicketForm, setShowAddTicketForm] = useState(false);
  const [newTicketCategory, setNewTicketCategory] = useState('Πτήση');
  const [newTicketDateInfo, setNewTicketDateInfo] = useState('');
  const [newTicketTitle, setNewTicketTitle] = useState('');
  const [newTicketCode, setNewTicketCode] = useState('');
  const [newTicketDetails, setNewTicketDetails] = useState('');
  const [ticketError, setTicketError] = useState('');
  const [isSavingTicket, setIsSavingTicket] = useState(false);

  const [showAddTravelerForm, setShowAddTravelerForm] = useState(false);
  const [newTravelerName, setNewTravelerName] = useState('');
  const [newTravelerRole, setNewTravelerRole] = useState('');
  const [newTravelerEticket, setNewTravelerEticket] = useState('');
  const [newTravelerOutbound, setNewTravelerOutbound] = useState('');
  const [newTravelerReturn, setNewTravelerReturn] = useState('');
  const [newTravelerBaggage, setNewTravelerBaggage] = useState('');
  const [newTravelerEsta, setNewTravelerEsta] = useState('');
  const [travelerError, setTravelerError] = useState('');
  const [isSavingTraveler, setIsSavingTraveler] = useState(false);

  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDue, setNewTaskDue] = useState('');
  const [newIdeaTitle, setNewIdeaTitle] = useState('');
  const [newIdeaNote, setNewIdeaNote] = useState('');
  const [newIdeaPhoto, setNewIdeaPhoto] = useState(IDEA_PHOTO_PRESETS[0].url);
  const [chatInput, setChatInput] = useState('');
  const [senderName, setSenderName] = useState<string>(FAMILY_MEMBERS[0]);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem('nyc2027_sender');
      if (saved && FAMILY_MEMBERS.includes(saved as (typeof FAMILY_MEMBERS)[number])) {
        setSenderName(saved);
      }
    } catch {
      // Ignore storage access restrictions
    }
  }, []);

  const handleSenderChange = (member: string) => {
    setSenderName(member);
    try {
      window.localStorage.setItem('nyc2027_sender', member);
    } catch {
      // Ignore storage access restrictions
    }
  };

  useEffect(() => {
    setCountdown(computeCountdown());
    const timer = setInterval(() => {
      setCountdown(computeCountdown());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const fetchAllData = useCallback(async () => {
    if (!supabase) return;
    setIsRefreshing(true);
    setDataError('');

    try {
      const [
        cfgRes,
        tRes,
        trRes,
        sRes,
        trnRes,
        tskRes,
        iRes,
        mRes,
      ] = await Promise.all([
        supabase.from('app_settings').select('*').eq('id', 1).maybeSingle(),
        supabase.from('tickets').select('*').order('id'),
        supabase.from('travelers').select('*').order('id'),
        supabase.from('schedule').select('*').order('sort_order').order('id'),
        supabase.from('transit').select('*').order('id'),
        supabase.from('tasks').select('*').order('is_done').order('id'),
        supabase.from('ideas').select('*').order('votes', { ascending: false }),
        supabase
          .from('messages')
          .select('*')
          .order('created_at', { ascending: true }),
      ]);

      if (cfgRes.data) setSettings(cfgRes.data as AppSettings);
      if (tRes.data) setTickets(tRes.data as Ticket[]);
      if (trRes.data) setTravelers(trRes.data as Traveler[]);
      if (sRes.data) setSchedule(sRes.data as ScheduleItem[]);
      if (trnRes.data) setTransit(trnRes.data as TransitItem[]);
      if (tskRes.data) setTasks(tskRes.data as TaskItem[]);
      if (iRes.data) setIdeas(iRes.data as IdeaItem[]);
      if (mRes.data) setMessages(mRes.data as MessageItem[]);

      const firstError =
        cfgRes.error ||
        tRes.error ||
        trRes.error ||
        sRes.error ||
        trnRes.error ||
        tskRes.error ||
        iRes.error ||
        mRes.error;

      if (firstError) {
        setDataError('Κάποιοι πίνακες δεν φόρτωσαν πλήρως. Δοκίμασε ανανέωση.');
      }
    } catch {
      setDataError('Αδυναμία σύνδεσης με τη βάση δεδομένων.');
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false);
      return;
    }

    let mounted = true;
    supabase.auth
      .getSession()
      .then(({ data: { session: currentSession } }) => {
        if (!mounted) return;
        setSession(currentSession);
        setAuthLoading(false);
      })
      .catch(() => {
        if (!mounted) return;
        setAuthLoading(false);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      if (!nextSession) {
        setTickets([]);
        setTravelers([]);
        setSchedule([]);
        setTransit([]);
        setTasks([]);
        setIdeas([]);
        setMessages([]);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (session) {
      fetchAllData();
    }
  }, [session, fetchAllData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!supabase) {
      setAuthError('Η σύνδεση Supabase δεν έχει ρυθμιστεί.');
      return;
    }

    setIsSubmittingAuth(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        setAuthError('Λάθος email ή κωδικός πρόσβασης.');
      } else if (data.session) {
        setSession(data.session);
        setPassword('');
      }
    } catch {
      setAuthError('Παρουσιάστηκε σφάλμα κατά τη σύνδεση. Δοκίμασε ξανά.');
    } finally {
      setIsSubmittingAuth(false);
    }
  };

  const handleLogout = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setSession(null);
    setTickets([]);
    setTravelers([]);
    setSchedule([]);
    setTransit([]);
    setTasks([]);
    setIdeas([]);
    setMessages([]);
  };

  const handleAddTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTicketTitle.trim() || !supabase || !session) return;
    setTicketError('');
    setIsSavingTicket(true);

    try {
      const { error } = await supabase.from('tickets').insert([
        {
          category: newTicketCategory.trim() || 'Εισιτήριο',
          date_info: newTicketDateInfo.trim() || 'Μάιος 2027',
          title: newTicketTitle.trim(),
          code: newTicketCode.trim(),
          details: newTicketDetails.trim(),
        },
      ]);

      if (error) {
        setTicketError(
          'Δεν ήταν δυνατή η αποθήκευση του εισιτηρίου. Έλεγξε τα δικαιώματα (RLS) στον πίνακα tickets.'
        );
        return;
      }

      setNewTicketCategory('Πτήση');
      setNewTicketDateInfo('');
      setNewTicketTitle('');
      setNewTicketCode('');
      setNewTicketDetails('');
      setShowAddTicketForm(false);
      await fetchAllData();
    } catch {
      setTicketError('Παρουσιάστηκε σφάλμα κατά την αποθήκευση.');
    } finally {
      setIsSavingTicket(false);
    }
  };

  const handleAddTraveler = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTravelerName.trim() || !supabase || !session) return;
    setTravelerError('');
    setIsSavingTraveler(true);

    try {
      const { error } = await supabase.from('travelers').insert([
        {
          full_name: newTravelerName.trim(),
          role_label: newTravelerRole.trim() || 'Ταξιδιώτης',
          eticket_number: newTravelerEticket.trim() || '—',
          seat_outbound: newTravelerOutbound.trim() || '—',
          seat_return: newTravelerReturn.trim() || '—',
          baggage_info: newTravelerBaggage.trim() || '—',
          esta_status: newTravelerEsta.trim() || 'Εκκρεμεί έλεγχος',
        },
      ]);

      if (error) {
        setTravelerError(
          'Δεν ήταν δυνατή η αποθήκευση. Έλεγξε τα δικαιώματα (RLS) στον πίνακα travelers.'
        );
        return;
      }

      setNewTravelerName('');
      setNewTravelerRole('');
      setNewTravelerEticket('');
      setNewTravelerOutbound('');
      setNewTravelerReturn('');
      setNewTravelerBaggage('');
      setNewTravelerEsta('');
      setShowAddTravelerForm(false);
      await fetchAllData();
    } catch {
      setTravelerError('Παρουσιάστηκε σφάλμα κατά την αποθήκευση.');
    } finally {
      setIsSavingTraveler(false);
    }
  };

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim() || !supabase || !session) return;
    await supabase.from('tasks').insert([
      {
        title: newTaskTitle.trim(),
        assignee: senderName,
        due_date: newTaskDue.trim() || 'Πριν το ταξίδι',
        is_done: false,
      },
    ]);
    setNewTaskTitle('');
    setNewTaskDue('');
    fetchAllData();
  };

  const handleToggleTask = async (id: number, currentStatus: boolean) => {
    if (!supabase || !session) return;
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, is_done: !currentStatus } : t))
    );
    await supabase
      .from('tasks')
      .update({ is_done: !currentStatus })
      .eq('id', id);
    fetchAllData();
  };

  const handleAddIdea = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newIdeaTitle.trim() || !supabase || !session) return;
    await supabase.from('ideas').insert([
      {
        title: newIdeaTitle.trim(),
        author: senderName,
        note: newIdeaNote.trim(),
        photo_url: getValidIdeaPhoto(newIdeaPhoto, ideas.length),
        votes: 1,
      },
    ]);
    setNewIdeaTitle('');
    setNewIdeaNote('');
    setNewIdeaPhoto(IDEA_PHOTO_PRESETS[0].url);
    fetchAllData();
  };

  const handleVote = async (id: number, currentVotes: number) => {
    if (!supabase || !session) return;
    setIdeas((prev) =>
      prev.map((i) => (i.id === id ? { ...i, votes: currentVotes + 1 } : i))
    );
    await supabase
      .from('ideas')
      .update({ votes: currentVotes + 1 })
      .eq('id', id);
    fetchAllData();
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || !supabase || !session) return;
    await supabase
      .from('messages')
      .insert([{ sender: senderName, text: chatInput.trim() }]);
    setChatInput('');
    fetchAllData();
  };

  const handleCopyEticket = async (id: number, value: string) => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopiedEticketId(id);
      setTimeout(() => setCopiedEticketId(null), 1800);
    } catch {
      // Ignore clipboard restrictions
    }
  };

  const groupedSchedule = useMemo(() => {
    return schedule.reduce<Record<string, ScheduleItem[]>>((acc, item) => {
      const key = item.day_title || 'Πρόγραμμα';
      if (!acc[key]) acc[key] = [];
      acc[key].push(item);
      return acc;
    }, {});
  }, [schedule]);

  const scheduleDays = useMemo(
    () => Object.keys(groupedSchedule),
    [groupedSchedule]
  );

  const visibleScheduleDays =
    selectedDay === 'ALL' || !groupedSchedule[selectedDay]
      ? scheduleDays
      : [selectedDay];

  const completedTasksCount = useMemo(
    () => tasks.filter((t) => t.is_done).length,
    [tasks]
  );
  const pendingTasksCount = tasks.length - completedTasksCount;
  const tasksProgress =
    tasks.length > 0 ? Math.round((completedTasksCount / tasks.length) * 100) : 0;

  const navItems: Array<{
    id: TabId;
    label: string;
    shortLabel: string;
    badge?: number;
    icon: React.ReactNode;
  }> = [
    {
      id: 'tickets',
      label: 'Εισιτήρια',
      shortLabel: 'Εισιτήρια',
      badge: tickets.length || undefined,
      icon: <PlaneIcon className="h-4 w-4" />,
    },
    {
      id: 'travelers',
      label: 'Ταξιδιώτες',
      shortLabel: 'Άτομα',
      badge: travelers.length || undefined,
      icon: <UsersIcon className="h-4 w-4" />,
    },
    {
      id: 'schedule',
      label: 'Πρόγραμμα',
      shortLabel: 'Πρόγραμμα',
      icon: <CalendarIcon className="h-4 w-4" />,
    },
    {
      id: 'transit',
      label: 'Μετακινήσεις',
      shortLabel: 'Μετρό',
      icon: <TrainIcon className="h-4 w-4" />,
    },
    {
      id: 'tasks',
      label: 'Tasks',
      shortLabel: 'Tasks',
      badge: pendingTasksCount || undefined,
      icon: <CheckSquareIcon className="h-4 w-4" />,
    },
    {
      id: 'ideas',
      label: 'Ιδέες',
      shortLabel: 'Ιδέες',
      badge: ideas.length || undefined,
      icon: <LightbulbIcon className="h-4 w-4" />,
    },
    {
      id: 'chat',
      label: 'Chat',
      shortLabel: 'Chat',
      badge: messages.length || undefined,
      icon: <MessageCircleIcon className="h-4 w-4" />,
    },
  ];

  if (authLoading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#070b14] px-6 text-white">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-300/30 bg-amber-400/10 text-amber-300 shadow-lg">
          <PlaneIcon className="h-7 w-7 animate-pulse" />
        </div>
        <p className="mt-4 text-sm font-semibold tracking-wide text-slate-300">
          Φόρτωση New York Family Portal...
        </p>
      </div>
    );
  }

  if (!session) {
    return (
      <LoginScreen
        settings={settings}
        countdown={countdown}
        email={email}
        password={password}
        authError={authError}
        isSubmitting={isSubmittingAuth}
        hasSupabaseConfig={Boolean(supabase)}
        onEmailChange={(val) => {
          setEmail(val);
          if (authError) setAuthError('');
        }}
        onPasswordChange={(val) => {
          setPassword(val);
          if (authError) setAuthError('');
        }}
        onSubmit={handleLogin}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#f6f4ef] text-slate-900">
      {/* Luxury Panoramic NYC Hero */}
      <header
        className="relative overflow-hidden bg-[#070b14] text-white"
        style={{
          backgroundImage: `linear-gradient(180deg, rgba(7, 11, 20, 0.68) 0%, rgba(10, 19, 36, 0.80) 55%, rgba(7, 11, 20, 0.96) 100%), url('${NYC_HERO_IMAGE}')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center 38%',
        }}
      >
        <div className="mx-auto max-w-6xl px-4 pt-5 pb-14 sm:px-6 md:pt-7 md:pb-20">
          {/* Top Utility Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-slate-950/55 px-3 py-1.5 backdrop-blur-md">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-400/20 text-xs font-extrabold text-amber-300">
                {senderName[0]}
              </span>
              <select
                aria-label="Ενεργό μέλος οικογένειας"
                value={senderName}
                onChange={(e) => handleSenderChange(e.target.value)}
                className="bg-transparent pr-1 text-xs font-bold text-white outline-none sm:text-sm"
              >
                {FAMILY_MEMBERS.map((member) => (
                  <option
                    key={member}
                    value={member}
                    className="bg-slate-900 text-white"
                  >
                    {member}
                  </option>
                ))}
              </select>
              {session.user?.email && (
                <span className="hidden border-l border-white/15 pl-2.5 text-xs text-slate-300 lg:inline">
                  {session.user.email}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={fetchAllData}
                disabled={isRefreshing}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-slate-950/55 px-3.5 py-1.5 text-xs font-semibold text-slate-200 backdrop-blur-md transition hover:bg-white/15 disabled:opacity-60"
              >
                <RefreshIcon
                  className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`}
                />
                <span className="hidden sm:inline">Ανανέωση</span>
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-slate-950/55 px-3.5 py-1.5 text-xs font-semibold text-rose-200 backdrop-blur-md transition hover:border-rose-400/40 hover:bg-rose-500/20"
              >
                <LogOutIcon className="h-3.5 w-3.5" />
                <span>Έξοδος</span>
              </button>
            </div>
          </div>

          {/* Hero Copy + Countdown */}
          <div className="mt-7 flex flex-col justify-between gap-7 lg:mt-9 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-amber-300/35 bg-amber-400/10 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-amber-200 backdrop-blur-md">
                <SparklesIcon className="h-3.5 w-3.5 text-amber-300" />
                <span>{settings.date_badge}</span>
              </div>

              <h1 className="mt-4 text-3xl font-black tracking-tight text-white sm:text-5xl sm:leading-[1.06]">
                {settings.site_title}
              </h1>

              <p className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-200/90 sm:text-base">
                <span>{settings.site_subtitle}</span>
                <span className="text-amber-300">•</span>
                <span className="inline-flex items-center gap-1.5 font-medium text-white">
                  Αθήνα (ATH) <span className="text-amber-300">✈</span> Νέα Υόρκη (EWR)
                </span>
              </p>

              {/* Trip Highlight Chips */}
              <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold text-slate-200">
                <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 backdrop-blur-sm">
                  {travelers.length || 6} Ταξιδιώτες
                </span>
                <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 backdrop-blur-sm">
                  8 Ημέρες στο Manhattan
                </span>
                <span className="rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3 py-1 text-emerald-200 backdrop-blur-sm">
                  Protected Session
                </span>
              </div>
            </div>

            <div>
              <div className="mb-2 text-[11px] font-bold uppercase tracking-[0.18em] text-slate-300">
                Απογείωση σε
              </div>
              <CountdownGrid countdown={countdown} showSeconds />
            </div>
          </div>
        </div>
      </header>

      {/* Desktop Floating Glass Pill Navigation */}
      <div className="sticky top-3 z-30 mx-auto -mt-8 hidden max-w-6xl px-6 md:block">
        <nav
          aria-label="Κύρια πλοήγηση"
          className="flex items-center gap-1.5 overflow-x-auto rounded-2xl border border-slate-200/90 bg-white/95 p-2 shadow-[0_18px_40px_-15px_rgba(15,23,42,0.22)] backdrop-blur-xl no-scrollbar"
        >
          {navItems.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-3.5 py-2.5 text-sm font-bold transition ${
                  active
                    ? 'bg-[#09111e] text-white shadow-md'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <span className={active ? 'text-amber-300' : 'text-slate-400'}>
                  {tab.icon}
                </span>
                <span>{tab.label}</span>
                {tab.badge !== undefined && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-extrabold ${
                      active
                        ? 'bg-amber-400/20 text-amber-200'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-4 pt-6 pb-28 sm:px-6 md:pt-8 md:pb-16">
        {dataError && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            <span>{dataError}</span>
            <button
              type="button"
              onClick={fetchAllData}
              className="rounded-xl bg-amber-900 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-amber-800"
            >
              Επανάληψη
            </button>
          </div>
        )}

        {/* TAB 1: TICKETS (Boarding Pass Cards + NYC Photo Strip) */}
        {activeTab === 'tickets' && (
          <section className="space-y-8">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <div className="text-xs font-bold uppercase tracking-[0.16em] text-amber-700">
                  Flight & Stay Concierge
                </div>
                <h2 className="mt-1 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
                  Εισιτήρια & Κρατήσεις
                </h2>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-600 shadow-sm">
                  {tickets.length} καταχωρήσεις
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setShowAddTicketForm((prev) => !prev);
                    setTicketError('');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#09111e] px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-slate-800 active:scale-[0.98]"
                >
                  <PlusIcon className="h-3.5 w-3.5 text-amber-300" />
                  <span>{showAddTicketForm ? 'Κλείσιμο' : 'Νέο Εισιτήριο'}</span>
                </button>
              </div>
            </div>

            {showAddTicketForm && (
              <form
                onSubmit={handleAddTicket}
                className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-[0_14px_35px_-12px_rgba(15,23,42,0.12)] sm:p-6"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-amber-700">
                      Ξεχωριστή Κράτηση
                    </div>
                    <h3 className="mt-0.5 text-lg font-extrabold text-slate-900">
                      Προσθήκη Εισιτηρίου
                    </h3>
                  </div>
                </div>

                {ticketError && (
                  <div className="mt-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700">
                    {ticketError}
                  </div>
                )}

                <div className="mt-4 flex flex-wrap gap-2">
                  {[
                    'Πτήση',
                    'Ξενοδοχείο',
                    'Αξιοθέατο',
                    'Broadway / Event',
                    'Μεταφορά',
                    'Άλλο',
                  ].map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setNewTicketCategory(cat)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                        newTicketCategory === cat
                          ? 'bg-[#09111e] text-amber-300 shadow-sm'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    required
                    placeholder="Τίτλος (π.χ. Ξεχωριστή Πτήση / Top of the Rock)..."
                    value={newTicketTitle}
                    onChange={(e) => setNewTicketTitle(e.target.value)}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-base text-slate-900 outline-none transition focus:border-slate-900 focus:bg-white sm:col-span-2"
                  />
                  <input
                    type="text"
                    placeholder="Ημερομηνία / Ώρα (π.χ. 24 Μαΐου 2027 • 19:00)"
                    value={newTicketDateInfo}
                    onChange={(e) => setNewTicketDateInfo(e.target.value)}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-base text-slate-900 outline-none transition focus:border-slate-900 focus:bg-white"
                  />
                  <input
                    type="text"
                    placeholder="Κωδικός Κράτησης / Ref (προαιρετικό)"
                    value={newTicketCode}
                    onChange={(e) => setNewTicketCode(e.target.value)}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 font-mono text-base text-slate-900 outline-none transition focus:border-slate-900 focus:bg-white"
                  />
                  <textarea
                    rows={3}
                    placeholder="Λεπτομέρειες (επιβάτης, πτήση, θέσεις, σημειώσεις)..."
                    value={newTicketDetails}
                    onChange={(e) => setNewTicketDetails(e.target.value)}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-base text-slate-900 outline-none transition focus:border-slate-900 focus:bg-white sm:col-span-2"
                  />
                </div>

                <div className="mt-4 flex flex-wrap justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => setShowAddTicketForm(false)}
                    className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-600 transition hover:bg-slate-50"
                  >
                    Ακύρωση
                  </button>
                  <button
                    type="submit"
                    disabled={isSavingTicket}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#09111e] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-slate-800 disabled:opacity-60"
                  >
                    <PlusIcon className="h-4 w-4 text-amber-300" />
                    <span>
                      {isSavingTicket ? 'Αποθήκευση...' : 'Αποθήκευση Εισιτηρίου'}
                    </span>
                  </button>
                </div>
              </form>
            )}

            {tickets.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-slate-300 bg-white/80 p-10 text-center text-sm text-slate-500">
                Δεν βρέθηκαν εισιτήρια ή κρατήσεις αυτή τη στιγμή.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                {tickets.map((t) => (
                  <BoardingPassCard key={t.id} ticket={t} />
                ))}
              </div>
            )}

            {/* NYC Visual Inspiration Strip */}
            <div className="pt-2">
              <div className="mb-3.5 flex items-center justify-between">
                <h3 className="text-sm font-extrabold uppercase tracking-[0.14em] text-slate-500">
                  Προορισμός • New York City
                </h3>
                <button
                  type="button"
                  onClick={() => setActiveTab('ideas')}
                  className="text-xs font-bold text-sky-700 hover:text-sky-900"
                >
                  Όλες οι ιδέες →
                </button>
              </div>
              <div className="flex gap-4 overflow-x-auto pb-2 no-scrollbar sm:grid sm:grid-cols-2 lg:grid-cols-4 sm:overflow-visible">
                {NYC_LANDMARK_GALLERY.map((spot) => (
                  <div
                    key={spot.title}
                    className="group relative h-44 w-64 shrink-0 overflow-hidden rounded-2xl bg-slate-900 shadow-md sm:w-auto"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={spot.image}
                      alt={spot.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/25 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-3.5 text-white">
                      <div className="text-[10px] font-bold uppercase tracking-[0.14em] text-amber-300">
                        {spot.subtitle}
                      </div>
                      <div className="mt-0.5 text-sm font-extrabold">
                        {spot.title}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* TAB 2: TRAVELERS */}
        {activeTab === 'travelers' && (
          <section className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <div className="text-xs font-bold uppercase tracking-[0.16em] text-amber-700">
                  Passenger Manifest
                </div>
                <h2 className="mt-1 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
                  Ταξιδιώτες Οικογένειας
                </h2>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-600 shadow-sm">
                  {travelers.length} επιβάτες
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setShowAddTravelerForm((prev) => !prev);
                    setTravelerError('');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#09111e] px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-slate-800 active:scale-[0.98]"
                >
                  <PlusIcon className="h-3.5 w-3.5 text-amber-300" />
                  <span>{showAddTravelerForm ? 'Κλείσιμο' : 'Νέος Ταξιδιώτης'}</span>
                </button>
              </div>
            </div>

            {showAddTravelerForm && (
              <form
                onSubmit={handleAddTraveler}
                className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-[0_14px_35px_-12px_rgba(15,23,42,0.12)] sm:p-6"
              >
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-amber-700">
                    Νέο Μέλος
                  </div>
                  <h3 className="mt-0.5 text-lg font-extrabold text-slate-900">
                    Προσθήκη Ταξιδιώτη
                  </h3>
                </div>

                {travelerError && (
                  <div className="mt-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700">
                    {travelerError}
                  </div>
                )}

                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    required
                    placeholder="Ονοματεπώνυμο (π.χ. Φωκίων Βαλβής)"
                    value={newTravelerName}
                    onChange={(e) => setNewTravelerName(e.target.value)}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-base text-slate-900 outline-none transition focus:border-slate-900 focus:bg-white"
                  />
                  <input
                    type="text"
                    placeholder="Ρόλος / Ετικέτα (π.χ. Οικογένεια)"
                    value={newTravelerRole}
                    onChange={(e) => setNewTravelerRole(e.target.value)}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-base text-slate-900 outline-none transition focus:border-slate-900 focus:bg-white"
                  />
                  <input
                    type="text"
                    placeholder="eTicket / Κράτηση (π.χ. EFMMSZ)"
                    value={newTravelerEticket}
                    onChange={(e) => setNewTravelerEticket(e.target.value)}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 font-mono text-base text-slate-900 outline-none transition focus:border-slate-900 focus:bg-white"
                  />
                  <input
                    type="text"
                    placeholder="ESTA (π.χ. Approved / Εκκρεμεί)"
                    value={newTravelerEsta}
                    onChange={(e) => setNewTravelerEsta(e.target.value)}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-base text-slate-900 outline-none transition focus:border-slate-900 focus:bg-white"
                  />
                  <input
                    type="text"
                    placeholder="Μετάβαση (π.χ. AA 1625 AMS→JFK • Economy)"
                    value={newTravelerOutbound}
                    onChange={(e) => setNewTravelerOutbound(e.target.value)}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-base text-slate-900 outline-none transition focus:border-slate-900 focus:bg-white"
                  />
                  <input
                    type="text"
                    placeholder="Επιστροφή (π.χ. AA 1624 JFK→AMS • Economy)"
                    value={newTravelerReturn}
                    onChange={(e) => setNewTravelerReturn(e.target.value)}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-base text-slate-900 outline-none transition focus:border-slate-900 focus:bg-white"
                  />
                  <input
                    type="text"
                    placeholder="Αποσκευές (π.χ. Economy (B))"
                    value={newTravelerBaggage}
                    onChange={(e) => setNewTravelerBaggage(e.target.value)}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-base text-slate-900 outline-none transition focus:border-slate-900 focus:bg-white sm:col-span-2"
                  />
                </div>

                <div className="mt-4 flex flex-wrap justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => setShowAddTravelerForm(false)}
                    className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-600 transition hover:bg-slate-50"
                  >
                    Ακύρωση
                  </button>
                  <button
                    type="submit"
                    disabled={isSavingTraveler}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#09111e] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-slate-800 disabled:opacity-60"
                  >
                    <PlusIcon className="h-4 w-4 text-amber-300" />
                    <span>
                      {isSavingTraveler ? 'Αποθήκευση...' : 'Αποθήκευση Ταξιδιώτη'}
                    </span>
                  </button>
                </div>
              </form>
            )}

            {travelers.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-slate-300 bg-white/80 p-10 text-center text-sm text-slate-500">
                Δεν βρέθηκαν στοιχεία ταξιδιωτών.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {travelers.map((tr) => {
                  const initial = (tr.full_name || '?').trim()[0] || '?';
                  const estaOk = /approved|ok|έγκριση|εγκρίθηκε|valid|ready/i.test(
                    tr.esta_status || ''
                  );
                  return (
                    <article
                      key={tr.id}
                      className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-[0_12px_32px_-12px_rgba(15,23,42,0.1)] sm:p-6"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3.5">
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#09111e] to-[#1e3a5f] text-lg font-black text-amber-300 ring-2 ring-amber-300/40">
                            {initial}
                          </div>
                          <div>
                            <h3 className="text-lg font-extrabold text-slate-900">
                              {tr.full_name}
                            </h3>
                            <button
                              type="button"
                              onClick={() =>
                                handleCopyEticket(tr.id, tr.eticket_number)
                              }
                              className="mt-0.5 inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-slate-500 transition hover:text-slate-900"
                            >
                              <span>eTicket: {tr.eticket_number || '—'}</span>
                              {copiedEticketId === tr.id ? (
                                <CheckIcon className="h-3.5 w-3.5 text-emerald-600" />
                              ) : (
                                <CopyIcon className="h-3 w-3 text-slate-400" />
                              )}
                            </button>
                          </div>
                        </div>

                        <span className="shrink-0 rounded-full bg-amber-50 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-amber-800 ring-1 ring-amber-200/80">
                          {tr.role_label}
                        </span>
                      </div>

                      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div className="rounded-2xl bg-slate-50 p-3.5 ring-1 ring-slate-100">
                          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                            <PlaneIcon className="h-3.5 w-3.5 text-sky-600" />
                            <span>Μετάβαση</span>
                          </div>
                          <div className="mt-1 text-sm font-bold text-slate-800">
                            {tr.seat_outbound || '—'}
                          </div>
                        </div>

                        <div className="rounded-2xl bg-slate-50 p-3.5 ring-1 ring-slate-100">
                          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                            <PlaneIcon className="h-3.5 w-3.5 rotate-180 text-indigo-600" />
                            <span>Επιστροφή</span>
                          </div>
                          <div className="mt-1 text-sm font-bold text-slate-800">
                            {tr.seat_return || '—'}
                          </div>
                        </div>

                        <div className="rounded-2xl bg-slate-50 p-3.5 ring-1 ring-slate-100">
                          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                            <LuggageIcon className="h-3.5 w-3.5 text-amber-600" />
                            <span>Αποσκευές</span>
                          </div>
                          <div className="mt-1 text-sm font-bold text-slate-800">
                            {tr.baggage_info || '—'}
                          </div>
                        </div>

                        <div
                          className={`rounded-2xl p-3.5 ring-1 ${
                            estaOk
                              ? 'bg-emerald-50/70 ring-emerald-200/70'
                              : 'bg-amber-50/70 ring-amber-200/70'
                          }`}
                        >
                          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                            <ShieldCheckIcon
                              className={`h-3.5 w-3.5 ${
                                estaOk ? 'text-emerald-600' : 'text-amber-600'
                              }`}
                            />
                            <span>ESTA</span>
                          </div>
                          <div
                            className={`mt-1 text-sm font-bold ${
                              estaOk ? 'text-emerald-800' : 'text-amber-900'
                            }`}
                          >
                            {tr.esta_status || '—'}
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* TAB 3: SCHEDULE */}
        {activeTab === 'schedule' && (
          <section className="space-y-6">
            <div>
              <div className="text-xs font-bold uppercase tracking-[0.16em] text-amber-700">
                Manhattan Itinerary
              </div>
              <h2 className="mt-1 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
                Ημερήσιο Πρόγραμμα
              </h2>
            </div>

            {scheduleDays.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                <button
                  type="button"
                  onClick={() => setSelectedDay('ALL')}
                  className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition ${
                    selectedDay === 'ALL'
                      ? 'bg-[#09111e] text-white shadow-sm'
                      : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  Όλες οι ημέρες ({scheduleDays.length})
                </button>
                {scheduleDays.map((day) => (
                  <button
                    key={day}
                    type="button"
                    onClick={() => setSelectedDay(day)}
                    className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition ${
                      selectedDay === day
                        ? 'bg-[#09111e] text-white shadow-sm'
                        : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {day}
                  </button>
                ))}
              </div>
            )}

            {visibleScheduleDays.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-slate-300 bg-white/80 p-10 text-center text-sm text-slate-500">
                Δεν έχουν προστεθεί δραστηριότητες στο πρόγραμμα.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                {visibleScheduleDays.map((dayTitle) => (
                  <article
                    key={dayTitle}
                    className="overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-[0_12px_32px_-12px_rgba(15,23,42,0.1)]"
                  >
                    <div className="flex items-center justify-between border-b border-slate-100 bg-gradient-to-r from-[#09111e] to-[#13233d] px-5 py-4 text-white sm:px-6">
                      <h3 className="text-base font-extrabold tracking-tight sm:text-lg">
                        {dayTitle}
                      </h3>
                      <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-amber-200">
                        {groupedSchedule[dayTitle].length} στάσεις
                      </span>
                    </div>

                    <div className="p-5 sm:p-6">
                      <div className="relative space-y-5 before:absolute before:left-[7px] before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
                        {groupedSchedule[dayTitle].map((item) => (
                          <div key={item.id} className="relative flex gap-4 pl-6">
                            <span className="absolute left-0 top-1.5 h-3.5 w-3.5 rounded-full border-2 border-white bg-amber-500 shadow-sm ring-2 ring-amber-200" />
                            <div className="min-w-0 flex-1">
                              <span className="inline-block rounded-lg bg-sky-50 px-2.5 py-0.5 font-mono text-xs font-bold text-sky-800">
                                {item.time_slot}
                              </span>
                              <div className="mt-1.5 text-sm font-extrabold text-slate-900 sm:text-base">
                                {item.activity}
                              </div>
                              {item.notes && (
                                <p className="mt-1 text-xs leading-relaxed text-slate-500 sm:text-sm">
                                  {item.notes}
                                </p>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {/* TAB 4: TRANSIT */}
        {activeTab === 'transit' && (
          <section className="space-y-6">
            <div>
              <div className="text-xs font-bold uppercase tracking-[0.16em] text-amber-700">
                Subway • AirTrain • Transfers
              </div>
              <h2 className="mt-1 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
                Μετακινήσεις & Οδηγίες
              </h2>
            </div>

            {transit.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-slate-300 bg-white/80 p-10 text-center text-sm text-slate-500">
                Δεν υπάρχουν καταχωρημένες διαδρομές.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {transit.map((item) => (
                  <article
                    key={item.id}
                    className="flex flex-col justify-between rounded-3xl border border-slate-200/90 bg-white p-5 shadow-[0_12px_32px_-12px_rgba(15,23,42,0.1)] sm:p-6"
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-300">
                          <TrainIcon className="h-3.5 w-3.5" />
                          <span>{item.mode_badge}</span>
                        </span>
                        <span className="rounded-full bg-sky-50 px-3 py-1 text-xs font-bold text-sky-800">
                          {item.duration_cost}
                        </span>
                      </div>

                      <h3 className="mt-4 text-lg font-extrabold text-slate-900">
                        {item.route_title}
                      </h3>
                      <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600">
                        {item.instructions}
                      </p>
                    </div>

                    {item.map_url && (
                      <div className="mt-5 pt-2">
                        <a
                          href={item.map_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 rounded-xl bg-[#09111e] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-slate-800"
                        >
                          <MapPinIcon className="h-4 w-4 text-amber-300" />
                          <span>Άνοιγμα σε Χάρτες</span>
                          <ArrowUpRightIcon className="h-3.5 w-3.5 text-slate-300" />
                        </a>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {/* TAB 5: TASKS */}
        {activeTab === 'tasks' && (
          <section className="mx-auto max-w-3xl space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <div className="text-xs font-bold uppercase tracking-[0.16em] text-amber-700">
                  Pre-Departure Checklist
                </div>
                <h2 className="mt-1 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
                  Εκκρεμότητες Ταξιδιού
                </h2>
              </div>
              <span className="rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-600 shadow-sm">
                {completedTasksCount}/{tasks.length} έτοιμα
              </span>
            </div>

            {/* Progress Card */}
            <div className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between text-xs font-bold text-slate-600">
                <span>Πρόοδος προετοιμασίας</span>
                <span className="font-mono text-slate-900">{tasksProgress}%</span>
              </div>
              <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-400 via-amber-500 to-emerald-500 transition-all duration-300"
                  style={{ width: `${tasksProgress}%` }}
                />
              </div>
            </div>

            {/* Add Task Form */}
            <form
              onSubmit={handleAddTask}
              className="rounded-3xl border border-slate-200/90 bg-white p-4 shadow-sm sm:p-5"
            >
              <div className="flex flex-col gap-3 sm:flex-row">
                <input
                  type="text"
                  placeholder="Νέο task (π.χ. Έλεγχος διαβατηρίων)..."
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  className="flex-[2] rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-base text-slate-900 outline-none transition focus:border-slate-900 focus:bg-white"
                />
                <input
                  type="text"
                  placeholder="Προθεσμία"
                  value={newTaskDue}
                  onChange={(e) => setNewTaskDue(e.target.value)}
                  className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-base text-slate-900 outline-none transition focus:border-slate-900 focus:bg-white"
                />
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#09111e] px-5 py-3 text-sm font-bold text-white transition hover:bg-slate-800 active:scale-[0.98]"
                >
                  <PlusIcon className="h-4 w-4 text-amber-300" />
                  <span>Προσθήκη</span>
                </button>
              </div>
            </form>

            {/* Task List */}
            <div className="space-y-2.5">
              {tasks.length === 0 ? (
                <div className="rounded-3xl border border-dashed border-slate-300 bg-white/80 p-10 text-center text-sm text-slate-500">
                  Δεν υπάρχουν tasks. Πρόσθεσε το πρώτο!
                </div>
              ) : (
                tasks.map((tsk) => (
                  <button
                    key={tsk.id}
                    type="button"
                    onClick={() => handleToggleTask(tsk.id, tsk.is_done)}
                    className={`flex w-full items-center justify-between gap-3 rounded-2xl border p-4 text-left transition ${
                      tsk.is_done
                        ? 'border-slate-200/70 bg-white/60 opacity-65'
                        : 'border-slate-200/90 bg-white shadow-sm hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border transition ${
                          tsk.is_done
                            ? 'border-emerald-600 bg-emerald-600 text-white'
                            : 'border-slate-300 bg-white'
                        }`}
                      >
                        {tsk.is_done && <CheckIcon className="h-3.5 w-3.5" />}
                      </span>
                      <div className="min-w-0">
                        <div
                          className={`text-sm font-bold sm:text-base ${
                            tsk.is_done
                              ? 'text-slate-500 line-through'
                              : 'text-slate-900'
                          }`}
                        >
                          {tsk.title}
                        </div>
                        <div className="mt-0.5 text-xs text-slate-500">
                          Υπεύθυνος: <strong className="text-slate-700">{tsk.assignee}</strong> • {tsk.due_date}
                        </div>
                      </div>
                    </div>

                    <span
                      className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider ${
                        tsk.is_done
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {tsk.is_done ? 'Έτοιμο' : 'Εκκρεμεί'}
                    </span>
                  </button>
                ))
              )}
            </div>
          </section>
        )}

        {/* TAB 6: IDEAS */}
        {activeTab === 'ideas' && (
          <section className="space-y-6">
            <div>
              <div className="text-xs font-bold uppercase tracking-[0.16em] text-amber-700">
                Curated NYC Wishlist
              </div>
              <h2 className="mt-1 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
                Ιδέες & Εμπειρίες
              </h2>
            </div>

            <form
              onSubmit={handleAddIdea}
              className="rounded-3xl border border-slate-200/90 bg-white p-4 shadow-sm sm:p-6"
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <input
                  type="text"
                  placeholder="Τίτλος πρότασης (π.χ. Top of the Rock)..."
                  value={newIdeaTitle}
                  onChange={(e) => setNewIdeaTitle(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-base text-slate-900 outline-none transition focus:border-slate-900 focus:bg-white"
                />
                <input
                  type="text"
                  placeholder="Περιγραφή / περιοχή"
                  value={newIdeaNote}
                  onChange={(e) => setNewIdeaNote(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-base text-slate-900 outline-none transition focus:border-slate-900 focus:bg-white"
                />
                <div className="flex gap-2">
                  <input
                    type="url"
                    placeholder="URL φωτογραφίας (προαιρετικό)"
                    value={newIdeaPhoto}
                    onChange={(e) => setNewIdeaPhoto(e.target.value)}
                    className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-base text-slate-900 outline-none transition focus:border-slate-900 focus:bg-white"
                  />
                  <button
                    type="submit"
                    className="shrink-0 rounded-xl bg-[#09111e] px-5 py-3 text-sm font-bold text-white transition hover:bg-slate-800"
                  >
                    Προσθήκη
                  </button>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-slate-400">
                  Γρήγορη επιλογή εικόνας:
                </span>
                {IDEA_PHOTO_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => setNewIdeaPhoto(preset.url)}
                    className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                      newIdeaPhoto === preset.url
                        ? 'bg-amber-100 text-amber-900 ring-1 ring-amber-300'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </form>

            {ideas.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-slate-300 bg-white/80 p-10 text-center text-sm text-slate-500">
                Δεν υπάρχουν προτάσεις ακόμα. Πρόσθεσε μια ιδέα για τη Νέα Υόρκη!
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {ideas.map((idea, idx) => (
                  <article
                    key={idea.id}
                    className="group flex flex-col overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-[0_12px_30px_-12px_rgba(15,23,42,0.12)] transition duration-200 hover:-translate-y-0.5"
                  >
                    <div className="relative h-48 w-full overflow-hidden bg-slate-900">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={getValidIdeaPhoto(idea.photo_url, idx)}
                        alt={idea.title}
                        loading="lazy"
                        onError={(e) => {
                          const img = e.currentTarget;
                          if (!img.dataset.fallbackApplied) {
                            img.dataset.fallbackApplied = 'true';
                            img.src =
                              FALLBACK_IDEA_PHOTOS[
                                idx % FALLBACK_IDEA_PHOTOS.length
                              ];
                          }
                        }}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />
                      <span className="absolute bottom-3 left-3 rounded-full bg-slate-950/70 px-3 py-1 text-[11px] font-bold text-white backdrop-blur-md">
                        Από: {idea.author}
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-5">
                      <div>
                        <h3 className="text-lg font-extrabold text-slate-900">
                          {idea.title}
                        </h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                          {idea.note || 'Πρόταση δραστηριότητας στη Νέα Υόρκη'}
                        </p>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3.5">
                        <span className="text-xs font-semibold text-slate-400">
                          Family Vote
                        </span>
                        <button
                          type="button"
                          onClick={() => handleVote(idea.id, idea.votes)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-amber-50 px-3.5 py-2 text-xs font-extrabold text-amber-900 ring-1 ring-amber-200 transition hover:bg-amber-100 active:scale-95"
                        >
                          <span>▲</span>
                          <span>{idea.votes}</span>
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {/* TAB 7: CHAT */}
        {activeTab === 'chat' && (
          <section className="mx-auto max-w-3xl space-y-4">
            <div>
              <div className="text-xs font-bold uppercase tracking-[0.16em] text-amber-700">
                Family Concierge Lounge
              </div>
              <h2 className="mt-1 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
                Family Chat
              </h2>
            </div>

            {/* Member Chip Switcher */}
            <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
              {FAMILY_MEMBERS.map((member) => (
                <button
                  key={member}
                  type="button"
                  onClick={() => handleSenderChange(member)}
                  className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                    senderName === member
                      ? 'bg-[#09111e] text-amber-300 shadow-sm'
                      : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {member}
                </button>
              ))}
            </div>

            <div className="flex h-[380px] flex-col gap-3 overflow-y-auto rounded-3xl border border-slate-200/90 bg-white p-4 shadow-sm sm:h-[420px] sm:p-5">
              {messages.length === 0 ? (
                <div className="m-auto text-center text-sm text-slate-400">
                  Δεν υπάρχουν μηνύματα ακόμα. Ξεκίνησε τη συζήτηση!
                </div>
              ) : (
                messages.map((m) => {
                  const isMe = m.sender === senderName;
                  return (
                    <div
                      key={m.id}
                      className={`flex flex-col ${
                        isMe ? 'items-end' : 'items-start'
                      }`}
                    >
                      <div
                        className={`max-w-[84%] rounded-2xl px-4 py-2.5 shadow-sm sm:max-w-[75%] ${
                          isMe
                            ? 'rounded-br-sm bg-[#09111e] text-white'
                            : 'rounded-bl-sm border border-slate-200 bg-slate-50 text-slate-900'
                        }`}
                      >
                        <div
                          className={`text-[11px] font-bold ${
                            isMe ? 'text-amber-300' : 'text-sky-700'
                          }`}
                        >
                          {m.sender}
                        </div>
                        <div className="mt-0.5 text-sm leading-relaxed">
                          {m.text}
                        </div>
                      </div>
                      {m.created_at && (
                        <span className="mt-1 px-1 text-[10px] text-slate-400">
                          {formatMessageTime(m.created_at)}
                        </span>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            <form onSubmit={handleSendMessage} className="flex gap-2.5">
              <input
                type="text"
                placeholder={`Μήνυμα ως ${senderName}...`}
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                className="min-w-0 flex-1 rounded-2xl border border-slate-200 bg-white px-4 py-3.5 text-base text-slate-900 shadow-sm outline-none transition focus:border-slate-900"
              />
              <button
                type="submit"
                className="inline-flex shrink-0 items-center gap-2 rounded-2xl bg-[#09111e] px-5 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-slate-800 active:scale-[0.98]"
              >
                <SendIcon className="h-4 w-4 text-amber-300" />
                <span className="hidden sm:inline">Αποστολή</span>
              </button>
            </form>
          </section>
        )}
      </main>

      {/* iPhone / Mobile Bottom Dock Navigation */}
      <nav
        aria-label="Πλοήγηση κινητού"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200/90 bg-white/95 backdrop-blur-xl pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        <div className="flex items-stretch overflow-x-auto px-1.5 py-1.5 no-scrollbar">
          {navItems.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex min-w-[64px] flex-1 flex-col items-center justify-center gap-1 rounded-xl px-1.5 py-2 text-[10px] font-bold transition ${
                  active
                    ? 'bg-[#09111e] text-white shadow-sm'
                    : 'text-slate-500 active:bg-slate-100'
                }`}
              >
                <span className={active ? 'text-amber-300' : 'text-slate-400'}>
                  {tab.icon}
                </span>
                <span className="truncate">{tab.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
