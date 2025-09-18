// Test script to verify API integration with real Stacks transaction
const fetch = require('node-fetch');

const TEST_TX_ID = '0x06c85ea83d2b1c99ae3c4d4f364fb504398f52b026b6b33a01f938de9a5c242f';
const HIRO_API_URL = 'https://api.hiro.so/extended/v1';

async function testApi() {
  console.log('🧪 Testing Stacks API Integration...');
  console.log(`📋 Transaction ID: ${TEST_TX_ID}`);
  console.log(`🌐 API URL: ${HIRO_API_URL}`);
  console.log('');

  try {
    const url = `${HIRO_API_URL}/tx/${TEST_TX_ID}`;
    console.log(`🔗 Fetching: ${url}`);
    
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      }
    });

    console.log(`📊 Response Status: ${response.status} ${response.statusText}`);
    console.log(`📋 Response Headers:`);
    console.log(`   - Content-Type: ${response.headers.get('content-type')}`);
    console.log(`   - Content-Length: ${response.headers.get('content-length')}`);
    console.log(`   - Rate Limit: ${response.headers.get('x-ratelimit-limit') || 'N/A'}`);
    console.log(`   - Rate Remaining: ${response.headers.get('x-ratelimit-remaining') || 'N/A'}`);
    console.log('');

    if (response.ok) {
      const data = await response.json();
      console.log('✅ SUCCESS: Transaction data received');
      console.log('');
      console.log('📄 Transaction Details:');
      console.log(`   - Transaction ID: ${data.tx_id}`);
      console.log(`   - Type: ${data.tx_type}`);
      console.log(`   - Status: ${data.tx_status}`);
      console.log(`   - Fee: ${data.fee} microSTX`);
      console.log(`   - Sender: ${data.sender_address}`);
      console.log(`   - Block Height: ${data.block_height}`);
      console.log(`   - Block Time: ${data.block_time_iso}`);
      console.log(`   - Canonical: ${data.canonical}`);
      
      if (data.token_transfer) {
        console.log('');
        console.log('💰 Token Transfer Details:');
        console.log(`   - Recipient: ${data.token_transfer.recipient_address}`);
        console.log(`   - Amount: ${data.token_transfer.amount} ${data.token_transfer.asset_identifier}`);
        console.log(`   - Memo: ${data.token_transfer.memo || 'None'}`);
      }
      
      if (data.smart_contract) {
        console.log('');
        console.log('📜 Smart Contract Details:');
        console.log(`   - Contract ID: ${data.smart_contract.contract_id}`);
        console.log(`   - Clarity Version: ${data.smart_contract.clarity_version}`);
      }
      
      if (data.contract_call) {
        console.log('');
        console.log('🔧 Contract Call Details:');
        console.log(`   - Contract ID: ${data.contract_call.contract_id}`);
        console.log(`   - Function: ${data.contract_call.function_name}`);
        console.log(`   - Signature: ${data.contract_call.function_signature}`);
      }
      
      console.log('');
      console.log('🎉 API Integration Test PASSED!');
      
    } else {
      const errorText = await response.text();
      console.log('❌ ERROR: API request failed');
      console.log(`   Status: ${response.status}`);
      console.log(`   Response: ${errorText}`);
    }

  } catch (error) {
    console.log('💥 EXCEPTION: Network or parsing error');
    console.log(`   Error: ${error.message}`);
    console.log(`   Type: ${error.name}`);
  }
}

testApi();
