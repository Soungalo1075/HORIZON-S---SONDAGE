import React from 'react';
import * as Icons from 'lucide-react';

interface LucideIconProps {
  name: string;
  className?: string;
  size?: number;
}

export default function LucideIcon({ name, className = '', size = 24 }: LucideIconProps) {
  // Map safe fallbacks in case names mismatch
  const getIcon = () => {
    switch (name.toLowerCase()) {
      case 'shopping-cart':
      case 'cart':
      case 'sougou':
        return Icons.ShoppingCart;
      case 'briefcase':
      case 'nexjob':
      case 'job':
        return Icons.Briefcase;
      case 'book-open':
      case 'sujetbox':
      case 'book':
        return Icons.BookOpen;
      case 'trending-up':
      case 'sonkolive':
      case 'chart':
      case 'line-chart':
        return Icons.TrendingUp;
      case 'settings':
        return Icons.Settings;
      case 'users':
        return Icons.Users;
      case 'bar-chart':
      case 'stats':
        return Icons.BarChart3;
      case 'database':
        return Icons.Database;
      case 'message':
      case 'responses':
        return Icons.MessageSquare;
      default:
        // Dynamic lookup helper
        const DynamicIcon = (Icons as any)[name] || (Icons as any)[name.charAt(0).toUpperCase() + name.slice(1)];
        return DynamicIcon || Icons.Lightbulb;
    }
  };

  const IconComp = getIcon();
  return <IconComp className={className} size={size} />;
}
