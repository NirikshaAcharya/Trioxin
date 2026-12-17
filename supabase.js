import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://dqxdehuktnlwupsdyzbx.supabase.co'
const supabaseKey = 'sb_publishable_GM7qd4wqaAJ80UfFI3PVqA_d8U7z...'

export const supabase = createClient(supabaseUrl, supabaseKey)
