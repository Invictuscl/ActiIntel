import { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { cn } from '@/lib/utils';

interface MetricCardProps {
  title: string;
  value: string | number;
  change?: number;
  changeLabel?: string;
  icon?: ReactNode;
  gradient?: string;
  delay?: number;
}

export function MetricCard({
  title,
  value,
  change,
  changeLabel,
  icon,
  gradient = 'from-cyan-500 to-blue-500',
  delay = 0,
}: MetricCardProps) {
  const isPositive = change !== undefined && change >= 0;
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className="relative overflow-hidden rounded-2xl bg-slate-900 border border-slate-800 p-6 group hover:border-slate-700 transition-colors"
    >
      <div className={cn(
        'absolute top-0 right-0 w-32 h-32 opacity-10 blur-3xl bg-gradient-to-br',
        gradient
      )} />
      
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <p className="text-sm text-slate-400 font-medium">{title}</p>
          <motion.p
            initial={{ scale: 0.5 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 20, delay: delay + 0.2 }}
            className="text-3xl font-bold text-white"
          >
            {typeof value === 'number' ? value.toLocaleString() : value}
          </motion.p>
          
          {change !== undefined && (
            <div className="flex items-center gap-1.5">
              <div className={cn(
                'flex items-center gap-0.5 px-2 py-0.5 rounded-full text-xs font-medium',
                isPositive 
                  ? 'bg-emerald-500/20 text-emerald-400' 
                  : 'bg-red-500/20 text-red-400'
              )}>
                {isPositive ? (
                  <TrendingUp className="w-3 h-3" />
                ) : (
                  <TrendingDown className="w-3 h-3" />
                )}
                <span>{Math.abs(change)}%</span>
              </div>
              {changeLabel && (
                <span className="text-xs text-slate-500">{changeLabel}</span>
              )}
            </div>
          )}
        </div>
        
        {icon && (
          <div className={cn(
            'w-12 h-12 rounded-xl flex items-center justify-center bg-gradient-to-br',
            gradient
          )}>
            {icon}
          </div>
        )}
      </div>
    </motion.div>
  );
}
