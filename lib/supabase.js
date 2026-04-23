import { createClient } from '@supabase/supabase-js'

const supabaseUrl = "https://pkparixzvvcntztzxesy.supabase.co"
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBrcGFyaXh6dnZjbnR6dHp4ZXN5Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3Njg3MzY1NiwiZXhwIjoyMDkyNDQ5NjU2fQ.aWkXwt5EqfIIfv89BRBpNq0S7ihXm3OSyQLS08WSEV8"

export const supabase = createClient(supabaseUrl, supabaseKey)