import React from 'react';
import * as LucideIcons from 'lucide-react';

interface DynamicIconProps {
  name: string;
  className?: string;
}

export default function DynamicIcon({ name, className }: DynamicIconProps) {
  // Lookup the icon in the Lucide library by name
  // Standardize naming slightly to match Lucide naming conventions
  const formattedName = name.charAt(0).toUpperCase() + name.slice(1);
  const IconComponent = (LucideIcons as any)[formattedName] || LucideIcons.BookOpen;
  
  return <IconComponent className={className} aria-hidden="true" />;
}
