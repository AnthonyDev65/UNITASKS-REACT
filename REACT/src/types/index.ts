export interface User {
  id: string;
  email: string;
  username?: string;
  avatar_url?: string;
  bio?: string;
  location?: string;
  website?: string;
  birth_date?: string;
  created_at: string;
  updated_at?: string;
}

export interface Profile {
  id: string;
  username: string;
  avatar_url?: string;
  bio?: string;
  location?: string;
  website?: string;
  birth_date?: string;
  created_at: string;
  updated_at?: string;
}

export interface Group {
  id: string;
  name: string;
  code: string;
  description?: string;
  president_id: string;
  created_at: string;
}

export interface GroupMember {
  id: string;
  group_id: string;
  user_id: string;
  role: 'president' | 'member';
  joined_at: string;
}

export interface Post {
  id: string;
  group_id: string;
  user_id: string;
  content: string;
  image_url?: string;
  created_at: string;
  updated_at?: string;
  // Campos de eventos
  is_event?: boolean;
  event_title?: string;
  event_date?: string;
  event_location?: string;
  event_description?: string;
  // Datos relacionados
  author?: Profile;
  group?: Group;
  likes_count?: number;
  comments_count?: number;
  is_liked?: boolean;
}

export interface Comment {
  id: string;
  post_id: string;
  user_id: string;
  content: string;
  created_at: string;
  // Datos relacionados
  author?: Profile;
}

export interface Like {
  post_id: string;
  user_id: string;
  created_at: string;
}

export interface Follower {
  follower_id: string;
  following_id: string;
  created_at: string;
}

export interface Follow {
  id: string;
  follower_id: string;
  following_id: string;
  created_at: string;
}

export interface Friend {
  id: string;
  username: string;
  avatar_url?: string;
  friendship_started: string;
  is_online?: boolean;
  last_activity?: string;
}

export interface FollowStats {
  followers_count: number;
  following_count: number;
  friends_count: number;
}

export interface FollowRelationship {
  is_following: boolean;
  is_followed_by: boolean;
  are_friends: boolean;
}

export interface Notification {
  id: string;
  user_id: string;
  type: 'like' | 'comment' | 'follow' | 'group_invite';
  title: string;
  message: string;
  data?: Record<string, any>;
  follow_id?: string;
  read: boolean;
  created_at: string;
}

export interface Event {
  id: string;
  group_id: string;
  user_id: string;
  title: string;
  description?: string;
  date: string;
  location?: string;
  created_at: string;
}

// Tipos para formularios
export interface LoginFormData {
  email: string;
  password: string;
}

export interface SignupFormData {
  email: string;
  password: string;
  username: string;
}

export interface CreatePostFormData {
  content: string;
  group_id: string;
  image?: File;
  // Campos de eventos
  is_event?: boolean;
  event_title?: string;
  event_date?: string;
  event_location?: string;
  event_description?: string;
}

export interface CreateGroupFormData {
  name: string;
  description?: string;
  code: string;
}

export interface EditProfileFormData {
  username: string;
  bio?: string;
  location?: string;
  website?: string;
  avatar?: File;
}

// Tipos para respuestas de API
export interface ApiResponse<T> {
  data?: T;
  error?: string;
}

// Tipos para el estado de la aplicación
export interface AuthState {
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  error: string | null;
}

export interface PostsState {
  posts: Post[];
  loading: boolean;
  error: string | null;
}

export interface GroupsState {
  groups: Group[];
  currentGroup: Group | null;
  loading: boolean;
  error: string | null;
}

export interface NotificationsState {
  notifications: Notification[];
  unreadCount: number;
  loading: boolean;
}

// Tipos para eventos de realtime
export interface RealtimeEvent {
  type: string;
  payload: any;
}

export interface LikeEvent {
  post_id: string;
  user_id: string;
  action: 'insert' | 'delete';
}

export interface CommentEvent {
  post_id: string;
  comment: Comment;
  action: 'insert' | 'delete';
}

export interface PostEvent {
  post: Post;
  action: 'insert' | 'update' | 'delete';
}

export interface NotificationEvent {
  notification: Notification;
  action: 'insert' | 'update';
}

// Tipos para componentes
export interface ComponentProps {
  className?: string;
  children?: React.ReactNode;
}

export interface ModalProps extends ComponentProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
}

export interface ButtonProps extends ComponentProps {
  variant?: 'primary' | 'secondary' | 'icon';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
}

export interface AvatarProps extends ComponentProps {
  src?: string;
  alt?: string;
  size?: 'sm' | 'md' | 'lg';
  initials?: string;
}

export interface CardProps extends ComponentProps {
  variant?: 'default' | 'hover' | 'glass';
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

// Tipos para hooks
export interface UseAuthReturn {
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, username: string) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (data: Partial<Profile>) => Promise<void>;
}

export interface UsePostsReturn {
  posts: Post[];
  loading: boolean;
  error: string | null;
  createPost: (data: CreatePostFormData) => Promise<void>;
  likePost: (postId: string) => Promise<void>;
  unlikePost: (postId: string) => Promise<void>;
  deletePost: (postId: string) => Promise<void>;
  loadPosts: (groupId?: string) => Promise<void>;
}

export interface UseGroupsReturn {
  groups: Group[];
  currentGroup: Group | null;
  loading: boolean;
  error: string | null;
  createGroup: (data: CreateGroupFormData) => Promise<void>;
  joinGroup: (code: string) => Promise<void>;
  leaveGroup: (groupId: string) => Promise<void>;
  loadGroups: () => Promise<void>;
  loadGroup: (groupId: string) => Promise<void>;
}

export interface UseNotificationsReturn {
  notifications: Notification[];
  unreadCount: number;
  loading: boolean;
  markAsRead: (notificationId: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  loadNotifications: () => Promise<void>;
}

// Tipos para servicios
export interface SupabaseService {
  auth: any;
  from: (table: string) => any;
  storage: any;
  realtime: any;
}

export interface RealtimeManager {
  initialize: () => void;
  cleanup: () => void;
  subscribeToNotifications: (userId: string) => void;
  subscribeToLikes: () => void;
  subscribeToComments: () => void;
  subscribeToGroupPosts: (groupId: string) => void;
}

// Tipos para utilidades
export interface DateFormatOptions {
  locale?: string;
  addSuffix?: boolean;
}

export interface ToastOptions {
  type?: 'success' | 'error' | 'warning' | 'info';
  duration?: number;
  position?: 'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right';
}

// Tipos para rutas
export interface RouteParams {
  id?: string;
  groupId?: string;
  userId?: string;
}

export interface NavigationItem {
  path: string;
  label: string;
  icon: string;
  badge?: number;
}

// Tipos para temas
export type Theme = 'light' | 'dark';

export interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
}

// Tipos para estadísticas
export interface UserStats {
  posts_count: number;
  likes_count: number;
  followers_count: number;
  following_count: number;
  groups_count: number;
}

export interface GroupStats {
  members_count: number;
  posts_count: number;
  created_at: string;
}

// Tipos para búsqueda
export interface SearchResult {
  type: 'user' | 'group' | 'post';
  id: string;
  title: string;
  subtitle?: string;
  avatar?: string;
}

export interface SearchFilters {
  type?: 'all' | 'users' | 'groups' | 'posts';
  query: string;
}

// Tipos para paginación
export interface PaginationOptions {
  page: number;
  limit: number;
  offset?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  count: number;
  page: number;
  limit: number;
  hasMore: boolean;
}