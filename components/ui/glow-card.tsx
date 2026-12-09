"use client"

import { motion } from "framer-motion"
import { cn } from "@/lib/utils"
import { Skeleton } from "@/components/ui/skeleton"

interface GlowCardProps {
  children: React.ReactNode
  className?: string
  glowColor?: string
  delay?: number
}

export function GlowCard({ 
  children, 
  className, 
  glowColor = "rgba(59, 130, 246, 0.3)",
  delay = 0 
}: GlowCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      whileHover={{ 
        scale: 1.01,
        boxShadow: `0 0 40px ${glowColor}`,
        transition: { duration: 0.2 }
      }}
      className={cn(
        "relative overflow-hidden rounded-xl border border-border/50 bg-card/80 backdrop-blur-xl p-6",
        "transition-all duration-300",
        "hover:border-primary/50",
        className
      )}
    >
      {/* Animated gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5 pointer-events-none" />
      
      {/* Shine effect on hover */}
      <motion.div 
        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent pointer-events-none"
        initial={{ x: '-100%' }}
        whileHover={{ x: '100%' }}
        transition={{ duration: 0.5 }}
      />
      
      <div className="relative z-10">{children}</div>
    </motion.div>
  )
}

export function StatCard({ 
  title, 
  value, 
  icon: Icon, 
  trend, 
  trendValue,
  delay = 0,
  iconColor = "text-primary",
  iconBgColor = "bg-primary/10"
}: {
  title: string
  value: string | number
  icon: React.ComponentType<{ className?: string }>
  trend?: "up" | "down"
  trendValue?: string
  delay?: number
  iconColor?: string
  iconBgColor?: string
}) {
  return (
    <GlowCard delay={delay}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-muted-foreground">{title}</p>
          <motion.p 
            className="text-3xl font-bold mt-1 bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text"
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: delay + 0.2, type: "spring" }}
          >
            {value}
          </motion.p>
          {trendValue && (
            <motion.p 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: delay + 0.3 }}
              className={cn(
                "text-xs mt-2 flex items-center gap-1 font-medium",
                trend === "up" ? "text-green-500" : "text-red-500"
              )}
            >
              <span className="text-base">{trend === "up" ? "↑" : "↓"}</span> 
              {trendValue}
            </motion.p>
          )}
        </div>
        <motion.div 
          className={cn("p-3 rounded-xl", iconBgColor)}
          whileHover={{ rotate: [0, -10, 10, 0], scale: 1.1 }}
          transition={{ duration: 0.3 }}
        >
          <Icon className={cn("h-6 w-6", iconColor)} />
        </motion.div>
      </div>
    </GlowCard>
  )
}

export function StatCardSkeleton() {
  return (
    <div className="rounded-xl border border-border/50 bg-card/80 backdrop-blur-xl p-6">
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-8 w-16" />
          <Skeleton className="h-3 w-20" />
        </div>
        <Skeleton className="h-12 w-12 rounded-xl" />
      </div>
    </div>
  )
}

export function ChartCardSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn("rounded-xl border border-border/50 bg-card/80 backdrop-blur-xl p-6", className)}>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-3 w-32" />
          </div>
          <Skeleton className="h-8 w-20" />
        </div>
        <Skeleton className="h-[250px] w-full rounded-lg" />
      </div>
    </div>
  )
}

export function ActivityCardSkeleton() {
  return (
    <div className="rounded-xl border border-border/50 bg-card/80 backdrop-blur-xl p-6">
      <Skeleton className="h-5 w-32 mb-4" />
      <div className="space-y-4">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="flex items-start gap-3">
            <Skeleton className="h-8 w-8 rounded-lg" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-3 w-20" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
