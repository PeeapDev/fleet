export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type UserRole = 'admin' | 'dispatcher' | 'driver' | 'mechanic'
export type UserStatus = 'active' | 'inactive' | 'suspended'
export type DriverStatus = 'available' | 'on_duty' | 'off_duty' | 'on_leave'
export type BusStatus = 'active' | 'maintenance' | 'out_of_service' | 'retired'
export type FuelType = 'diesel' | 'electric' | 'hybrid' | 'cng'
export type RouteStatus = 'active' | 'suspended' | 'discontinued'
export type AssignmentStatus = 'scheduled' | 'in_progress' | 'completed' | 'cancelled'
export type MaintenanceType = 'routine' | 'repair' | 'inspection' | 'emergency'
export type MaintenanceStatus = 'scheduled' | 'in_progress' | 'completed' | 'cancelled'

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string
          first_name: string
          last_name: string
          phone: string | null
          role: UserRole
          status: UserStatus
          avatar_url: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          first_name: string
          last_name: string
          phone?: string | null
          role?: UserRole
          status?: UserStatus
          avatar_url?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          first_name?: string
          last_name?: string
          phone?: string | null
          role?: UserRole
          status?: UserStatus
          avatar_url?: string | null
          updated_at?: string
        }
      }
      depots: {
        Row: {
          id: string
          name: string
          address: string
          latitude: number
          longitude: number
          capacity: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          address: string
          latitude: number
          longitude: number
          capacity: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          name?: string
          address?: string
          latitude?: number
          longitude?: number
          capacity?: number
          updated_at?: string
        }
      }
      buses: {
        Row: {
          id: string
          bus_number: string
          license_plate: string
          make: string
          model: string
          year: number
          capacity: number
          fuel_type: FuelType
          status: BusStatus
          current_mileage: number
          depot_id: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          bus_number: string
          license_plate: string
          make: string
          model: string
          year: number
          capacity: number
          fuel_type: FuelType
          status?: BusStatus
          current_mileage?: number
          depot_id: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          bus_number?: string
          license_plate?: string
          make?: string
          model?: string
          year?: number
          capacity?: number
          fuel_type?: FuelType
          status?: BusStatus
          current_mileage?: number
          depot_id?: string
          updated_at?: string
        }
      }
      drivers: {
        Row: {
          id: string
          user_id: string
          license_number: string
          license_expiry: string
          hire_date: string
          status: DriverStatus
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          license_number: string
          license_expiry: string
          hire_date: string
          status?: DriverStatus
          created_at?: string
          updated_at?: string
        }
        Update: {
          license_number?: string
          license_expiry?: string
          hire_date?: string
          status?: DriverStatus
          updated_at?: string
        }
      }
      routes: {
        Row: {
          id: string
          route_number: string
          name: string
          description: string | null
          depot_id: string
          status: RouteStatus
          distance_km: number
          estimated_duration: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          route_number: string
          name: string
          description?: string | null
          depot_id: string
          status?: RouteStatus
          distance_km: number
          estimated_duration: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          route_number?: string
          name?: string
          description?: string | null
          depot_id?: string
          status?: RouteStatus
          distance_km?: number
          estimated_duration?: number
          updated_at?: string
        }
      }
      route_stops: {
        Row: {
          id: string
          route_id: string
          name: string
          latitude: number
          longitude: number
          sequence: number
          created_at: string
        }
        Insert: {
          id?: string
          route_id: string
          name: string
          latitude: number
          longitude: number
          sequence: number
          created_at?: string
        }
        Update: {
          name?: string
          latitude?: number
          longitude?: number
          sequence?: number
        }
      }
      assignments: {
        Row: {
          id: string
          bus_id: string
          driver_id: string
          route_id: string
          scheduled_start: string
          scheduled_end: string
          actual_start: string | null
          actual_end: string | null
          status: AssignmentStatus
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          bus_id: string
          driver_id: string
          route_id: string
          scheduled_start: string
          scheduled_end: string
          actual_start?: string | null
          actual_end?: string | null
          status?: AssignmentStatus
          created_at?: string
          updated_at?: string
        }
        Update: {
          bus_id?: string
          driver_id?: string
          route_id?: string
          scheduled_start?: string
          scheduled_end?: string
          actual_start?: string | null
          actual_end?: string | null
          status?: AssignmentStatus
          updated_at?: string
        }
      }
      maintenance_records: {
        Row: {
          id: string
          bus_id: string
          type: MaintenanceType
          description: string
          mileage_at_service: number
          cost: number
          performed_by_id: string | null
          scheduled_date: string
          completed_date: string | null
          status: MaintenanceStatus
          notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          bus_id: string
          type: MaintenanceType
          description: string
          mileage_at_service: number
          cost: number
          performed_by_id?: string | null
          scheduled_date: string
          completed_date?: string | null
          status?: MaintenanceStatus
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          type?: MaintenanceType
          description?: string
          mileage_at_service?: number
          cost?: number
          performed_by_id?: string | null
          scheduled_date?: string
          completed_date?: string | null
          status?: MaintenanceStatus
          notes?: string | null
          updated_at?: string
        }
      }
      parts: {
        Row: {
          id: string
          part_number: string
          name: string
          description: string | null
          category: string
          unit_cost: number
          stock_quantity: number
          reorder_level: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          part_number: string
          name: string
          description?: string | null
          category: string
          unit_cost: number
          stock_quantity?: number
          reorder_level?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          part_number?: string
          name?: string
          description?: string | null
          category?: string
          unit_cost?: number
          stock_quantity?: number
          reorder_level?: number
          updated_at?: string
        }
      }
      fuel_records: {
        Row: {
          id: string
          bus_id: string
          liters: number
          cost_per_liter: number
          total_cost: number
          mileage: number
          fueled_at: string
          fueled_by_id: string | null
          created_at: string
        }
        Insert: {
          id?: string
          bus_id: string
          liters: number
          cost_per_liter: number
          total_cost: number
          mileage: number
          fueled_at?: string
          fueled_by_id?: string | null
          created_at?: string
        }
        Update: {
          liters?: number
          cost_per_liter?: number
          total_cost?: number
          mileage?: number
          fueled_at?: string
          fueled_by_id?: string | null
        }
      }
      bus_locations: {
        Row: {
          id: string
          bus_id: string
          latitude: number
          longitude: number
          speed: number | null
          heading: number | null
          accuracy: number | null
          recorded_at: string
        }
        Insert: {
          id?: string
          bus_id: string
          latitude: number
          longitude: number
          speed?: number | null
          heading?: number | null
          accuracy?: number | null
          recorded_at?: string
        }
        Update: {
          latitude?: number
          longitude?: number
          speed?: number | null
          heading?: number | null
          accuracy?: number | null
          recorded_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      user_role: UserRole
      user_status: UserStatus
      driver_status: DriverStatus
      bus_status: BusStatus
      fuel_type: FuelType
      route_status: RouteStatus
      assignment_status: AssignmentStatus
      maintenance_type: MaintenanceType
      maintenance_status: MaintenanceStatus
    }
  }
}

export type Tables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Row']
export type InsertTables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Insert']
export type UpdateTables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Update']
