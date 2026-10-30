import {
  LayoutDashboard, FileText, Newspaper, Briefcase, Users, Image as ImageIcon,
  Puzzle, Palette, Menu as MenuIcon, Settings, LogOut, Plus, Trash2, Edit,
  Search, Eye, Save, Globe, ChevronDown, ChevronRight, ChevronLeft, X,
  Check, AlertCircle, Clock, Calendar, ExternalLink, Folder, Upload,
  Download, Copy, ArrowUp, ArrowDown, MoreVertical, Lock, Mail, User as UserIcon,
  Building2, Zap, Shield, Heart, Star, Award, TrendingUp, Rocket,
  type LucideProps,
} from 'lucide-react';
import type { ComponentType } from 'react';

const iconMap: Record<string, ComponentType<LucideProps>> = {
  LayoutDashboard, FileText, Newspaper, Briefcase, Users, ImageIcon,
  Puzzle, Palette, MenuIcon, Settings, LogOut, Plus, Trash2, Edit,
  Search, Eye, Save, Globe, ChevronDown, ChevronRight, ChevronLeft, X,
  Check, AlertCircle, Clock, Calendar, ExternalLink, Folder, Upload,
  Download, Copy, ArrowUp, ArrowDown, MoreVertical, Lock, Mail, UserIcon,
  Building2, Zap, Shield, Heart, Star, Award, TrendingUp, Rocket,
};

export function DynamicIcon({ name, ...props }: { name: string } & LucideProps) {
  const Icon = iconMap[name] ?? FileText;
  return <Icon {...props} />;
}
