-- Update expenses table to allow negative amounts for income
ALTER TABLE expenses DROP CONSTRAINT IF EXISTS expenses_amount_check;
ALTER TABLE expenses ADD CONSTRAINT expenses_amount_check CHECK (amount != 0);

-- Update the check constraint for paid_by to ensure it's still valid
ALTER TABLE expenses DROP CONSTRAINT IF EXISTS expenses_paid_by_check;
ALTER TABLE expenses ADD CONSTRAINT expenses_paid_by_check CHECK (paid_by IN ('Thrisha', 'Rinshad', 'Ameen', 'Company')); 