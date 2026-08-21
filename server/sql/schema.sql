-- ============================================================
-- Estate Management App
-- PostgreSQL 13+
--
-- Current MVP:
--   Landlords
--   Properties
--   Units
--   Tenants
--
-- Future-ready:
--   Leases
--   Rent payments
--
-- Main relationship:
--
-- Landlord
--   └── Properties
--         └── Units
--               └── Leases
--                     └── Tenant
--
-- ============================================================


-- ============================================================
-- Extensions
-- ============================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;


-- ============================================================
-- ENUMS
-- ============================================================

CREATE TYPE property_type AS ENUM (
    'apartment_building',
    'single_family',
    'multi_family',
    'condo',
    'townhouse',
    'commercial',
    'other'
);

CREATE TYPE lease_status AS ENUM (
    'active',
    'pending',
    'ended',
    'terminated'
);

CREATE TYPE payment_frequency AS ENUM (
    'weekly',
    'biweekly',
    'monthly',
    'quarterly',
    'annually'
);

CREATE TYPE payment_status AS ENUM (
    'paid',
    'partial',
    'late',
    'unpaid'
);


-- ============================================================
-- LANDLORDS
-- ============================================================

CREATE TABLE landlords (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    full_name       VARCHAR(255) NOT NULL,
    company_name    VARCHAR(255),

    email           VARCHAR(255) NOT NULL UNIQUE,
    phone           VARCHAR(50),

    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);


-- ============================================================
-- PROPERTIES
--
-- A physical property/building.
--
-- Examples:
--
-- "Sunrise Apartments"
-- "12 Chilanzar Street"
--
-- A property can contain one or many units.
-- ============================================================

CREATE TABLE properties (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    landlord_id     UUID NOT NULL
                    REFERENCES landlords(id)
                    ON DELETE CASCADE,

    name            VARCHAR(255),

    address_line1   VARCHAR(255) NOT NULL,
    address_line2   VARCHAR(255),

    city            VARCHAR(120) NOT NULL,
    state_region    VARCHAR(120),
    postal_code     VARCHAR(30),

    country         VARCHAR(100) NOT NULL DEFAULT 'Uzbekistan',

    property_type   property_type NOT NULL
                    DEFAULT 'apartment_building',

    year_built      SMALLINT,

    notes           TEXT,

    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),

    CHECK (
        year_built IS NULL
        OR year_built BETWEEN 1800 AND 2200
    )
);

CREATE INDEX idx_properties_landlord
    ON properties(landlord_id);


-- ============================================================
-- UNITS
--
-- The actual rentable unit.
--
-- Occupancy is NOT stored here.
--
-- Occupancy is determined by whether the unit has an
-- active lease.
--
-- This prevents having two sources of truth:
--
-- units.status = occupied
-- leases.status = active
--
-- Instead:
--
-- active lease = occupied
-- no active lease = vacant
-- ============================================================

CREATE TABLE units (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    property_id     UUID NOT NULL
                    REFERENCES properties(id)
                    ON DELETE CASCADE,

    unit_number     VARCHAR(50) NOT NULL,

    floor           VARCHAR(20),

    bedrooms        SMALLINT,
    bathrooms       NUMERIC(3,1),

    square_footage  NUMERIC(10,2),

    -- Current asking/base rent.
    --
    -- Historical contractual rent lives on leases.rent_amount.
    base_rent       NUMERIC(12,2),

    -- ISO 4217 currency code.
    --
    -- Example:
    -- USD
    -- UZS
    currency        CHAR(3) NOT NULL DEFAULT 'USD',

    notes           TEXT,

    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),

    UNIQUE (property_id, unit_number),

    CHECK (
        bedrooms IS NULL
        OR bedrooms >= 0
    ),

    CHECK (
        bathrooms IS NULL
        OR bathrooms >= 0
    ),

    CHECK (
        square_footage IS NULL
        OR square_footage > 0
    ),

    CHECK (
        base_rent IS NULL
        OR base_rent >= 0
    )
);

CREATE INDEX idx_units_property
    ON units(property_id);


-- ============================================================
-- TENANTS
-- ============================================================

CREATE TABLE tenants (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    first_name              VARCHAR(120) NOT NULL,
    last_name               VARCHAR(120) NOT NULL,

    email                   VARCHAR(255),
    phone                   VARCHAR(50),

    national_id             VARCHAR(100),

    emergency_contact_name  VARCHAR(255),
    emergency_contact_phone VARCHAR(50),

    notes                   TEXT,

    created_at              TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_tenants_name
    ON tenants(last_name, first_name);

CREATE INDEX idx_tenants_phone
    ON tenants(phone);


-- ============================================================
-- LEASES
--
-- A unit can have many leases over time.
--
-- Example:
--
-- Unit 12
--
-- 2024 → Tenant A
-- 2025 → Tenant B
-- 2026 → Tenant C
--
-- Only ONE active lease can exist for a unit.
-- ============================================================

CREATE TABLE leases (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    unit_id             UUID NOT NULL
                        REFERENCES units(id)
                        ON DELETE CASCADE,

    tenant_id           UUID NOT NULL
                        REFERENCES tenants(id)
                        ON DELETE RESTRICT,

    start_date          DATE NOT NULL,

    end_date            DATE,

    rent_amount         NUMERIC(12,2) NOT NULL,

    currency            CHAR(3) NOT NULL DEFAULT 'USD',

    deposit_amount      NUMERIC(12,2),

    payment_frequency   payment_frequency NOT NULL
                        DEFAULT 'monthly',

    status              lease_status NOT NULL
                        DEFAULT 'pending',

    signed_date         DATE,

    notes               TEXT,

    created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT now(),

    CHECK (
        end_date IS NULL
        OR end_date >= start_date
    ),

    CHECK (
        rent_amount >= 0
    ),

    CHECK (
        deposit_amount IS NULL
        OR deposit_amount >= 0
    )
);

CREATE INDEX idx_leases_unit
    ON leases(unit_id);

CREATE INDEX idx_leases_tenant
    ON leases(tenant_id);

CREATE INDEX idx_leases_status
    ON leases(status);

CREATE INDEX idx_leases_dates
    ON leases(start_date, end_date);


-- ============================================================
-- ONLY ONE ACTIVE LEASE PER UNIT
-- ============================================================

CREATE UNIQUE INDEX idx_one_active_lease_per_unit
    ON leases(unit_id)
    WHERE status = 'active';


-- ============================================================
-- RENT PAYMENTS
--
-- Future functionality.
--
-- One row represents one expected payment.
--
-- Example:
--
-- Lease: Apartment 12
-- Due: 2026-09-01
-- Expected: $750
-- Paid: $750
-- Status: paid
-- ============================================================

CREATE TABLE rent_payments (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    lease_id        UUID NOT NULL
                    REFERENCES leases(id)
                    ON DELETE CASCADE,

    due_date        DATE NOT NULL,

    paid_date       DATE,

    amount_due      NUMERIC(12,2) NOT NULL,

    amount_paid     NUMERIC(12,2) NOT NULL DEFAULT 0,

    currency        CHAR(3) NOT NULL DEFAULT 'USD',

    status          payment_status NOT NULL DEFAULT 'unpaid',

    payment_method  VARCHAR(50),

    notes           TEXT,

    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),

    CHECK (
        amount_due >= 0
    ),

    CHECK (
        amount_paid >= 0
    ),

    CHECK (
        amount_paid <= amount_due
        OR status IN ('paid', 'partial', 'late', 'unpaid')
    )
);

CREATE INDEX idx_rent_payments_lease
    ON rent_payments(lease_id);

CREATE INDEX idx_rent_payments_due_date
    ON rent_payments(due_date);

CREATE INDEX idx_rent_payments_status
    ON rent_payments(status);


-- ============================================================
-- UPDATED_AT TRIGGER
--
-- Automatically updates updated_at whenever a row changes.
-- ============================================================

CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;


CREATE TRIGGER landlords_updated_at
BEFORE UPDATE ON landlords
FOR EACH ROW
EXECUTE FUNCTION update_updated_at();


CREATE TRIGGER properties_updated_at
BEFORE UPDATE ON properties
FOR EACH ROW
EXECUTE FUNCTION update_updated_at();


CREATE TRIGGER units_updated_at
BEFORE UPDATE ON units
FOR EACH ROW
EXECUTE FUNCTION update_updated_at();


CREATE TRIGGER tenants_updated_at
BEFORE UPDATE ON tenants
FOR EACH ROW
EXECUTE FUNCTION update_updated_at();


CREATE TRIGGER leases_updated_at
BEFORE UPDATE ON leases
FOR EACH ROW
EXECUTE FUNCTION update_updated_at();


CREATE TRIGGER rent_payments_updated_at
BEFORE UPDATE ON rent_payments
FOR EACH ROW
EXECUTE FUNCTION update_updated_at();


-- ============================================================
-- VIEW: PORTFOLIO UNITS
--
-- This is designed specifically for the main portfolio screen.
--
-- Returns:
--
-- Unit
-- Address
-- Occupancy
-- Tenant
-- Rent
-- Currency
-- ============================================================

CREATE VIEW v_portfolio_units AS
SELECT
    u.id AS unit_id,

    u.property_id,

    u.unit_number,

    p.name AS property_name,

    p.address_line1,
    p.address_line2,
    p.city,
    p.state_region,
    p.postal_code,
    p.country,

    CONCAT_WS(
        ', ',
        p.address_line1,
        p.address_line2,
        p.city
    ) AS address,

    CASE
        WHEN l.id IS NOT NULL THEN true
        ELSE false
    END AS is_occupied,

    CASE
        WHEN l.id IS NOT NULL
            THEN CONCAT_WS(' ', t.first_name, t.last_name)
        ELSE NULL
    END AS tenant_name,

    t.id AS tenant_id,

    t.phone AS tenant_phone,

    COALESCE(
        l.rent_amount,
        u.base_rent
    ) AS rent,

    COALESCE(
        l.currency,
        u.currency
    ) AS currency,

    u.created_at,
    u.updated_at

FROM units u

JOIN properties p
    ON p.id = u.property_id

LEFT JOIN leases l
    ON l.unit_id = u.id
    AND l.status = 'active'

LEFT JOIN tenants t
    ON t.id = l.tenant_id;


-- ============================================================
-- VIEW: UNIT OVERVIEW
--
-- This is designed for the Unit Details page.
--
-- Returns:
--
-- Address
-- Occupancy
-- Rent
-- Tenant
-- Basic unit information
-- ============================================================

CREATE VIEW v_unit_overview AS
SELECT
    u.id AS unit_id,

    u.property_id,

    p.name AS property_name,

    p.address_line1,
    p.address_line2,
    p.city,
    p.state_region,
    p.postal_code,
    p.country,

    p.property_type,

    u.unit_number,

    u.floor,

    u.bedrooms,

    u.bathrooms,

    u.square_footage,

    CASE
        WHEN l.id IS NOT NULL THEN true
        ELSE false
    END AS is_occupied,

    t.id AS tenant_id,

    CASE
        WHEN t.id IS NOT NULL
            THEN CONCAT_WS(' ', t.first_name, t.last_name)
        ELSE NULL
    END AS tenant_name,

    t.email AS tenant_email,

    t.phone AS tenant_phone,

    COALESCE(
        l.rent_amount,
        u.base_rent
    ) AS rent,

    COALESCE(
        l.currency,
        u.currency
    ) AS currency,

    l.start_date AS lease_start,

    l.end_date AS lease_end,

    u.notes,

    u.created_at,

    u.updated_at

FROM units u

JOIN properties p
    ON p.id = u.property_id

LEFT JOIN leases l
    ON l.unit_id = u.id
    AND l.status = 'active'

LEFT JOIN tenants t
    ON t.id = l.tenant_id;


-- ============================================================
-- VIEW: PORTFOLIO SUMMARY
--
-- Useful for the dashboard.
--
-- Example:
--
-- Total units: 50
-- Occupied: 44
-- Vacant: 6
-- ============================================================

CREATE VIEW v_portfolio_summary AS
SELECT
    p.id AS property_id,

    p.landlord_id,

    p.name AS property_name,

    COUNT(u.id) AS total_units,

    COUNT(
        CASE
            WHEN l.id IS NOT NULL THEN 1
        END
    ) AS occupied_units,

    COUNT(
        CASE
            WHEN l.id IS NULL THEN 1
        END
    ) AS vacant_units,

    COALESCE(
        SUM(
            CASE
                WHEN l.id IS NOT NULL
                    THEN l.rent_amount
                ELSE 0
            END
        ),
        0
    ) AS occupied_rent

FROM properties p

LEFT JOIN units u
    ON u.property_id = p.id

LEFT JOIN leases l
    ON l.unit_id = u.id
    AND l.status = 'active'

GROUP BY
    p.id,
    p.landlord_id,
    p.name;


-- ============================================================
-- OPTIONAL: COMBINED LANDLORD PORTFOLIO SUMMARY
--
-- Useful if one landlord owns multiple properties.
-- ============================================================

CREATE VIEW v_landlord_summary AS
SELECT
    l.id AS landlord_id,

    l.full_name,

    COUNT(DISTINCT p.id) AS total_properties,

    COUNT(u.id) AS total_units,

    COUNT(
        CASE
            WHEN lease.id IS NOT NULL THEN 1
        END
    ) AS occupied_units,

    COUNT(
        CASE
            WHEN lease.id IS NULL THEN 1
        END
    ) AS vacant_units,

    COALESCE(
        SUM(
            CASE
                WHEN lease.id IS NOT NULL
                    THEN lease.rent_amount
                ELSE 0
            END
        ),
        0
    ) AS monthly_rent

FROM landlords l

LEFT JOIN properties p
    ON p.landlord_id = l.id

LEFT JOIN units u
    ON u.property_id = p.id

LEFT JOIN leases lease
    ON lease.unit_id = u.id
    AND lease.status = 'active'

GROUP BY
    l.id,
    l.full_name;