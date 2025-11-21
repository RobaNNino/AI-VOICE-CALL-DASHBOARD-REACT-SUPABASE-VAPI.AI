require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const { createClient } = require('@supabase/supabase-js');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// Connessione a Supabase
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

app.use(cors());
app.use(bodyParser.json());

// Endpoint Webhook per Vapi
app.post('/api/webhook/vapi', async (req, res) => {
  console.log('📞 Webhook ricevuto da Vapi');
  console.log('Payload:', JSON.stringify(req.body, null, 2));
  
  try {
    const { message } = req.body;

    if (message && message.type === 'end-of-call-report') {
      console.log('📝 Salvataggio report chiamata...');

      const callData = {
        call_id: message.call.id,
        caller_number: message.customer.number || 'Sconosciuto',
        transcript: message.artifact.transcript, 
        summary: message.analysis.summary,
        sentiment: message.analysis.sentiment,
        recording_url: message.artifact.recordingUrl,
        duration: message.durationSeconds + 's',
        cost: message.cost
      };

      const { error } = await supabase.from('calls').insert([callData]);

      if (error) {
        console.error('❌ Errore Supabase:', error);
        return res.status(500).send('DB Error');
      }
      console.log('✅ Chiamata salvata!');
    }
    res.status(200).send('OK');
  } catch (err) {
    console.error('Errore:', err);
    res.status(500).send('Server Error');
  }
});

app.listen(PORT, () => console.log(`🚀 Backend attivo su porta ${PORT}`));