-- Performance optimization indexes for matrimonial profiles
-- These indexes will dramatically improve search query performance

-- Index for visibility and active status (most common filters)
CREATE INDEX IF NOT EXISTS idx_matrimonial_visibility_active 
ON matrimonial_profiles (is_visible, is_active);

-- Index for gender filtering (common search criteria)
CREATE INDEX IF NOT EXISTS idx_matrimonial_gender 
ON matrimonial_profiles (gender);

-- Index for marital status filtering
CREATE INDEX IF NOT EXISTS idx_matrimonial_marital_status 
ON matrimonial_profiles (marital_status);

-- Index for location searches (case-insensitive)
CREATE INDEX IF NOT EXISTS idx_matrimonial_location 
ON matrimonial_profiles (lower(location));

-- Index for education searches (case-insensitive)
CREATE INDEX IF NOT EXISTS idx_matrimonial_education 
ON matrimonial_profiles (lower(education));

-- Index for native place searches
CREATE INDEX IF NOT EXISTS idx_matrimonial_native_place 
ON matrimonial_profiles (lower(native_place));

-- Index for mosar place searches
CREATE INDEX IF NOT EXISTS idx_matrimonial_mosar_place 
ON matrimonial_profiles (lower(mosar_place));

-- Index for birth date (age filtering)
CREATE INDEX IF NOT EXISTS idx_matrimonial_birth_date 
ON matrimonial_profiles (birth_date);

-- Index for created_at ordering
CREATE INDEX IF NOT EXISTS idx_matrimonial_created_at 
ON matrimonial_profiles (created_at DESC);

-- Composite index for most common query pattern
CREATE INDEX IF NOT EXISTS idx_matrimonial_common_search 
ON matrimonial_profiles (is_visible, is_active, gender, created_at DESC);

-- Index for name searches (case-insensitive)
CREATE INDEX IF NOT EXISTS idx_matrimonial_name 
ON matrimonial_profiles (lower(name));

-- Index for contact searches (for admin/exact matches)
CREATE INDEX IF NOT EXISTS idx_matrimonial_contact 
ON matrimonial_profiles (contact);

-- Index for user_id lookups
CREATE INDEX IF NOT EXISTS idx_matrimonial_user_id 
ON matrimonial_profiles (user_id);

-- Index for unique_id lookups
CREATE INDEX IF NOT EXISTS idx_matrimonial_unique_id 
ON matrimonial_profiles (unique_id);

-- Indexes for profile_views table performance
CREATE INDEX IF NOT EXISTS idx_profile_views_profile_id 
ON profile_views (profile_id);

CREATE INDEX IF NOT EXISTS idx_profile_views_user_id 
ON profile_views (user_id);

CREATE INDEX IF NOT EXISTS idx_profile_views_composite 
ON profile_views (user_id, profile_id, viewed_at DESC);

-- Index for payment transactions
CREATE INDEX IF NOT EXISTS idx_payment_transactions_profile_id 
ON payment_transactions (profile_id);

-- Display completion message
SELECT 'Performance indexes created successfully!' as status;