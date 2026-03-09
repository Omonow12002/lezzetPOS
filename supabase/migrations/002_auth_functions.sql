-- ============================================================
-- Authentication helper functions
-- ============================================================

-- Hash a PIN code using bcrypt
CREATE OR REPLACE FUNCTION hash_pin(p_pin TEXT)
RETURNS TEXT AS $$
BEGIN
    RETURN crypt(p_pin, gen_salt('bf'));
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Check a PIN against a stored hash
CREATE OR REPLACE FUNCTION check_pin_hash(p_pin TEXT, p_hash TEXT)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN crypt(p_pin, p_hash) = p_hash;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Check a password against a stored hash
CREATE OR REPLACE FUNCTION check_password(p_password TEXT, p_hash TEXT)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN crypt(p_password, p_hash) = p_hash;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Verify PIN for a restaurant and return matching staff
CREATE OR REPLACE FUNCTION verify_pin(p_restaurant_id UUID, p_pin TEXT)
RETURNS TABLE(id UUID, restaurant_id UUID, name VARCHAR, role staff_role) AS $$
BEGIN
    RETURN QUERY
    SELECT s.id, s.restaurant_id, s.name, s.role
    FROM staff s
    WHERE s.restaurant_id = p_restaurant_id
      AND s.is_active = true
      AND crypt(p_pin, s.pin_hash) = s.pin_hash
    LIMIT 1;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
