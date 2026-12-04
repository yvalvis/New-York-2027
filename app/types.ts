export type TabId =
  | 'tickets'
  | 'travelers'
  | 'schedule'
  | 'transit'
  | 'tasks'
  | 'ideas'
  | 'chat';

export interface AppSettings {
  id?: number;
  site_title: string;
  site_subtitle: string;
  date_badge: string;
}

export interface Ticket {
  id: number;
  category: string;
  date_info: string;
  title: string;
  code: string;
  details: string;
}

export interface Traveler {
  id: number;
  full_name: string;
  eticket_number: string;
  role_label: string;
  seat_outbound: string;
  seat_return: string;
  baggage_info: string;
  esta_status: string;
}

export interface ScheduleItem {
  id: number;
  sort_order?: number;
  day_title: string;
  time_slot: string;
  activity: string;
  notes: string;
}

export interface TransitItem {
  id: number;
  mode_badge: string;
  duration_cost: string;
  route_title: string;
  instructions: string;
  map_url?: string | null;
}

export interface TaskItem {
  id: number;
  title: string;
  assignee: string;
  due_date: string;
  is_done: boolean;
}

export interface IdeaItem {
  id: number;
  title: string;
  author: string;
  note: string;
  photo_url?: string | null;
  votes: number;
}

export interface MessageItem {
  id: number;
  sender: string;
  text: string;
  created_at?: string;
}

export interface CountdownState {
  days: number;
  hours: number;
  mins: number;
  secs: number;
}
