-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create custom types
CREATE TYPE user_role AS ENUM ('admin', 'dispatcher', 'driver', 'mechanic');
CREATE TYPE user_status AS ENUM ('active', 'inactive', 'suspended');
CREATE TYPE driver_status AS ENUM ('available', 'on_duty', 'off_duty', 'on_leave');
CREATE TYPE bus_status AS ENUM ('active', 'maintenance', 'out_of_service', 'retired');
CREATE TYPE fuel_type AS ENUM ('diesel', 'electric', 'hybrid', 'cng');
CREATE TYPE route_status AS ENUM ('active', 'suspended', 'discontinued');
CREATE TYPE assignment_status AS ENUM ('scheduled', 'in_progress', 'completed', 'cancelled');
CREATE TYPE maintenance_type AS ENUM ('routine', 'repair', 'inspection', 'emergency');
CREATE TYPE maintenance_status AS ENUM ('scheduled', 'in_progress', 'completed', 'cancelled');

-- Profiles table (extends Supabase auth.users)
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  phone TEXT,
  role user_role DEFAULT 'dispatcher',
  status user_status DEFAULT 'active',
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Depots table
CREATE TABLE depots (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  address TEXT NOT NULL,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  capacity INTEGER NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Buses table
CREATE TABLE buses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  bus_number TEXT UNIQUE NOT NULL,
  license_plate TEXT UNIQUE NOT NULL,
  make TEXT NOT NULL,
  model TEXT NOT NULL,
  year INTEGER NOT NULL,
  capacity INTEGER NOT NULL,
  fuel_type fuel_type NOT NULL,
  status bus_status DEFAULT 'active',
  current_mileage INTEGER DEFAULT 0,
  depot_id UUID NOT NULL REFERENCES depots(id) ON DELETE RESTRICT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Drivers table
CREATE TABLE drivers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID UNIQUE NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  license_number TEXT UNIQUE NOT NULL,
  license_expiry DATE NOT NULL,
  hire_date DATE NOT NULL,
  status driver_status DEFAULT 'available',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Routes table
CREATE TABLE routes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  route_number TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  depot_id UUID NOT NULL REFERENCES depots(id) ON DELETE RESTRICT,
  status route_status DEFAULT 'active',
  distance_km DOUBLE PRECISION NOT NULL,
  estimated_duration INTEGER NOT NULL, -- in minutes
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Route stops table
CREATE TABLE route_stops (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  route_id UUID NOT NULL REFERENCES routes(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  sequence INTEGER NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(route_id, sequence)
);

-- Assignments table
CREATE TABLE assignments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  bus_id UUID NOT NULL REFERENCES buses(id) ON DELETE RESTRICT,
  driver_id UUID NOT NULL REFERENCES drivers(id) ON DELETE RESTRICT,
  route_id UUID NOT NULL REFERENCES routes(id) ON DELETE RESTRICT,
  scheduled_start TIMESTAMPTZ NOT NULL,
  scheduled_end TIMESTAMPTZ NOT NULL,
  actual_start TIMESTAMPTZ,
  actual_end TIMESTAMPTZ,
  status assignment_status DEFAULT 'scheduled',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Maintenance records table
CREATE TABLE maintenance_records (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  bus_id UUID NOT NULL REFERENCES buses(id) ON DELETE RESTRICT,
  type maintenance_type NOT NULL,
  description TEXT NOT NULL,
  mileage_at_service INTEGER NOT NULL,
  cost DECIMAL(10, 2) NOT NULL,
  performed_by_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  scheduled_date DATE NOT NULL,
  completed_date DATE,
  status maintenance_status DEFAULT 'scheduled',
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Parts inventory table
CREATE TABLE parts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  part_number TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  category TEXT NOT NULL,
  unit_cost DECIMAL(10, 2) NOT NULL,
  stock_quantity INTEGER DEFAULT 0,
  reorder_level INTEGER DEFAULT 10,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Maintenance parts junction table
CREATE TABLE maintenance_parts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  maintenance_record_id UUID NOT NULL REFERENCES maintenance_records(id) ON DELETE CASCADE,
  part_id UUID NOT NULL REFERENCES parts(id) ON DELETE RESTRICT,
  quantity INTEGER NOT NULL,
  unit_cost DECIMAL(10, 2) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Fuel records table
CREATE TABLE fuel_records (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  bus_id UUID NOT NULL REFERENCES buses(id) ON DELETE RESTRICT,
  liters DECIMAL(10, 2) NOT NULL,
  cost_per_liter DECIMAL(10, 2) NOT NULL,
  total_cost DECIMAL(10, 2) NOT NULL,
  mileage INTEGER NOT NULL,
  fueled_at TIMESTAMPTZ DEFAULT NOW(),
  fueled_by_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Bus locations table (for GPS tracking)
CREATE TABLE bus_locations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  bus_id UUID NOT NULL REFERENCES buses(id) ON DELETE CASCADE,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  speed DOUBLE PRECISION,
  heading DOUBLE PRECISION,
  accuracy DOUBLE PRECISION,
  recorded_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX idx_buses_depot ON buses(depot_id);
CREATE INDEX idx_buses_status ON buses(status);
CREATE INDEX idx_drivers_status ON drivers(status);
CREATE INDEX idx_drivers_user ON drivers(user_id);
CREATE INDEX idx_routes_depot ON routes(depot_id);
CREATE INDEX idx_routes_status ON routes(status);
CREATE INDEX idx_route_stops_route ON route_stops(route_id);
CREATE INDEX idx_assignments_bus ON assignments(bus_id);
CREATE INDEX idx_assignments_driver ON assignments(driver_id);
CREATE INDEX idx_assignments_route ON assignments(route_id);
CREATE INDEX idx_assignments_status ON assignments(status);
CREATE INDEX idx_assignments_scheduled ON assignments(scheduled_start, scheduled_end);
CREATE INDEX idx_maintenance_bus ON maintenance_records(bus_id);
CREATE INDEX idx_maintenance_status ON maintenance_records(status);
CREATE INDEX idx_fuel_records_bus ON fuel_records(bus_id);
CREATE INDEX idx_bus_locations_bus ON bus_locations(bus_id);
CREATE INDEX idx_bus_locations_time ON bus_locations(recorded_at DESC);

-- Updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at trigger to all tables
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_depots_updated_at BEFORE UPDATE ON depots FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_buses_updated_at BEFORE UPDATE ON buses FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_drivers_updated_at BEFORE UPDATE ON drivers FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_routes_updated_at BEFORE UPDATE ON routes FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_assignments_updated_at BEFORE UPDATE ON assignments FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_maintenance_updated_at BEFORE UPDATE ON maintenance_records FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_parts_updated_at BEFORE UPDATE ON parts FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Row Level Security (RLS)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE depots ENABLE ROW LEVEL SECURITY;
ALTER TABLE buses ENABLE ROW LEVEL SECURITY;
ALTER TABLE drivers ENABLE ROW LEVEL SECURITY;
ALTER TABLE routes ENABLE ROW LEVEL SECURITY;
ALTER TABLE route_stops ENABLE ROW LEVEL SECURITY;
ALTER TABLE assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE maintenance_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE parts ENABLE ROW LEVEL SECURITY;
ALTER TABLE maintenance_parts ENABLE ROW LEVEL SECURITY;
ALTER TABLE fuel_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE bus_locations ENABLE ROW LEVEL SECURITY;

-- RLS Policies

-- Profiles: Users can view all, but only admins can modify
CREATE POLICY "Profiles are viewable by authenticated users" ON profiles
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE TO authenticated USING (auth.uid() = id);

CREATE POLICY "Admins can insert profiles" ON profiles
  FOR INSERT TO authenticated WITH CHECK (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- Depots: Viewable by all, modifiable by admins
CREATE POLICY "Depots are viewable by authenticated users" ON depots
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admins can manage depots" ON depots
  FOR ALL TO authenticated USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- Buses: Viewable by all, modifiable by admins and dispatchers
CREATE POLICY "Buses are viewable by authenticated users" ON buses
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admins and dispatchers can manage buses" ON buses
  FOR ALL TO authenticated USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'dispatcher'))
  );

-- Drivers: Viewable by all, modifiable by admins
CREATE POLICY "Drivers are viewable by authenticated users" ON drivers
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admins can manage drivers" ON drivers
  FOR ALL TO authenticated USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- Routes: Viewable by all, modifiable by admins and dispatchers
CREATE POLICY "Routes are viewable by authenticated users" ON routes
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admins and dispatchers can manage routes" ON routes
  FOR ALL TO authenticated USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'dispatcher'))
  );

-- Route stops: Same as routes
CREATE POLICY "Route stops are viewable by authenticated users" ON route_stops
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admins and dispatchers can manage route stops" ON route_stops
  FOR ALL TO authenticated USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'dispatcher'))
  );

-- Assignments: Viewable by all, modifiable by admins and dispatchers
CREATE POLICY "Assignments are viewable by authenticated users" ON assignments
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admins and dispatchers can manage assignments" ON assignments
  FOR ALL TO authenticated USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'dispatcher'))
  );

-- Maintenance: Viewable by all, modifiable by admins and mechanics
CREATE POLICY "Maintenance records are viewable by authenticated users" ON maintenance_records
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admins and mechanics can manage maintenance" ON maintenance_records
  FOR ALL TO authenticated USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'mechanic'))
  );

-- Parts: Viewable by all, modifiable by admins and mechanics
CREATE POLICY "Parts are viewable by authenticated users" ON parts
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admins and mechanics can manage parts" ON parts
  FOR ALL TO authenticated USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'mechanic'))
  );

-- Maintenance parts: Same as maintenance
CREATE POLICY "Maintenance parts are viewable by authenticated users" ON maintenance_parts
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admins and mechanics can manage maintenance parts" ON maintenance_parts
  FOR ALL TO authenticated USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'mechanic'))
  );

-- Fuel records: Viewable by all, insertable by all authenticated
CREATE POLICY "Fuel records are viewable by authenticated users" ON fuel_records
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated users can insert fuel records" ON fuel_records
  FOR INSERT TO authenticated WITH CHECK (true);

-- Bus locations: Viewable by all, insertable by drivers and system
CREATE POLICY "Bus locations are viewable by authenticated users" ON bus_locations
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated users can insert bus locations" ON bus_locations
  FOR INSERT TO authenticated WITH CHECK (true);

-- Enable realtime for bus_locations
ALTER PUBLICATION supabase_realtime ADD TABLE bus_locations;

-- Function to create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, first_name, last_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'first_name', 'New'),
    COALESCE(NEW.raw_user_meta_data->>'last_name', 'User'),
    COALESCE((NEW.raw_user_meta_data->>'role')::user_role, 'dispatcher')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create profile on signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
