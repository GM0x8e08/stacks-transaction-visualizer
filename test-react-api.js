// Test script to verify React API integration with real Stacks transaction
const fetch = require('node-fetch');

const TEST_TX_ID = '0x06c85ea83d2b1c99ae3c4d4f364fb504398f52b026b6b33a01f938de9a5c242f';

async function testReactApi() {
  console.log('🧪 Testing React API Integration...');
  console.log(`📋 Transaction ID: ${TEST_TX_ID}`);
  console.log('');

  try {
    // Test the API endpoint that our React app will use
    const url = `https://api.hiro.so/extended/v1/tx/${TEST_TX_ID}`;
    console.log(`🔗 Fetching: ${url}`);
    
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      }
    });

    console.log(`📊 Response Status: ${response.status} ${response.statusText}`);
    console.log('');

    if (response.ok) {
      const data = await response.json();
      console.log('✅ SUCCESS: Transaction data received');
      console.log('');
      console.log('📄 Transaction Summary:');
      console.log(`   - ID: ${data.tx_id}`);
      console.log(`   - Type: ${data.tx_type}`);
      console.log(`   - Status: ${data.tx_status}`);
      console.log(`   - Sender: ${data.sender_address}`);
      console.log(`   - Block Height: ${data.block_height}`);
      console.log(`   - Block Time: ${data.block_time_iso}`);
      console.log(`   - Canonical: ${data.canonical}`);
      
      if (data.token_transfer) {
        console.log('');
        console.log('💰 Token Transfer:');
        console.log(`   - Recipient: ${data.token_transfer.recipient_address}`);
        console.log(`   - Amount: ${data.token_transfer.amount}`);
        console.log(`   - Asset: ${data.token_transfer.asset_identifier || 'STX'}`);
        console.log(`   - Memo: ${data.token_transfer.memo || 'None'}`);
      }
      
      console.log('');
      console.log('🎉 React API Integration Test PASSED!');
      console.log('✅ The transaction data is ready for display in the React app');
      
    } else {
      const errorText = await response.text();
      console.log('❌ ERROR: API request failed');
      console.log(`   Status: ${response.status}`);
      console.log(`   Response: ${errorText}`);
    }

  } catch (error) {
    console.log('💥 EXCEPTION: Network or parsing error');
    console.log(`   Error: ${error.message}`);
  }
}

testReactApi();
