
import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = 'https://dqxdehuktnlwupsdyzbx.supabase.co'

const SUPABASE_KEY = 'sb_publishable_6M7qd4wqaAJ8OUfFI3PVqA_dBU7zbnU'

export const supabase = createClient(
  SUPABASE_URL,
  SUPABASE_KEY
)
