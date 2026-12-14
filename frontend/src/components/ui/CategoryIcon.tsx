import {
  Utensils,
  Car,
  ShoppingBag,
  Gamepad2,
  HeartPulse,
  BookOpen,
  Lightbulb,
  Plane,
  Shirt,
  Tag,
  Briefcase,
  Gift,
  Laptop,
  TrendingUp,
  Coins,
  type LucideIcon,
} from 'lucide-react';

interface CategoryIconProps {
  icon?: string | null;
  categoryName?: string | null;
  size?: number;
  className?: string;
}

const EMOJI_TO_ICON: Record<string, LucideIcon> = {
  '🍜': Utensils,
  '🚗': Car,
  '🛒': ShoppingBag,
  '🎮': Gamepad2,
  '🏥': HeartPulse,
  '📚': BookOpen,
  '💡': Lightbulb,
  '✈️': Plane,
  '👕': Shirt,
  '📌': Tag,
  '💼': Briefcase,
  '🎁': Gift,
  '💻': Laptop,
  '📈': TrendingUp,
  '💰': Coins,
};

const NAME_TO_ICON: Record<string, LucideIcon> = {
  'ăn uống': Utensils,
  'di chuyển': Car,
  'mua sắm': ShoppingBag,
  'giải trí': Gamepad2,
  'sức khỏe': HeartPulse,
  'học tập': BookOpen,
  'hóa đơn': Lightbulb,
  'du lịch': Plane,
  'quần áo': Shirt,
  'khác (chi)': Tag,
  'lương': Briefcase,
  'thưởng': Gift,
  'freelance': Laptop,
  'đầu tư': TrendingUp,
  'khác (thu)': Coins,
};

export default function CategoryIcon({
  icon,
  categoryName,
  size = 16,
  className,
}: CategoryIconProps) {
  const byEmoji = icon ? EMOJI_TO_ICON[icon] : undefined;
  const byName = categoryName ? NAME_TO_ICON[categoryName.trim().toLowerCase()] : undefined;
  const IconComponent = byEmoji ?? byName ?? Tag;

  return <IconComponent size={size} strokeWidth={1.75} className={className} aria-hidden="true" />;
}
