require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

async function test() {
  console.log('Testing Supabase connection...');
  const { data, error } = await supabase.from('calls').select('*').limit(1);
  
  if (error) {
    console.error('❌ Error connecting to Supabase:', error);
  } else {
    console.log('✅ Connection successful. Data:', data);
  }
}

test();
