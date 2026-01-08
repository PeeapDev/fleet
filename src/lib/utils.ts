import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: string | Date) {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(new Date(date))
}

export function formatDateTime(date: string | Date) {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date))
}

export function formatCurrency(amount: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount)
}

export function formatNumber(num: number) {
  return new Intl.NumberFormat('en-US').format(num)
}

export function getStatusColor(status: string) {
  const colors: Record<string, string> = {
    active: 'badge-success',
    available: 'badge-success',
    completed: 'badge-success',
    on_duty: 'badge-info',
    in_progress: 'badge-info',
    scheduled: 'badge-info',
    maintenance: 'badge-warning',
    off_duty: 'badge-warning',
    on_leave: 'badge-warning',
    suspended: 'badge-warning',
    out_of_service: 'badge-danger',
    retired: 'badge-danger',
    cancelled: 'badge-danger',
    discontinued: 'badge-danger',
    inactive: 'badge-gray',
  }
  return colors[status] || 'badge-gray'
}
