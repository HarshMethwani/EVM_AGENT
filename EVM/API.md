# EVM Agent REST API

The EVM Agent now supports both CLI and REST API interfaces for blockchain interactions.

## Starting the REST API Server

```bash
# Development mode with auto-reload
bun run dev

# Production mode
bun run server
```

The server will start on port 3000 by default (or use `PORT` environment variable).

## API Endpoints

### Health Check
```http
GET /health
```

### Session Management

#### Create New Chat Session
```http
POST /chat/session
```

Response:
```json
{
  "success": true,
  "sessionId": "thread_abc123",
  "assistantId": "asst_def456",
  "threadId": "thread_abc123"
}
```

#### Send Message to Session
```http
POST /chat/{sessionId}/message
Content-Type: application/json

{
  "message": "What is my wallet balance?"
}
```

Response:
```json
{
  "success": true,
  "message": "Your current wallet balance is 0.5 ETH on Sepolia testnet."
}
```

#### Get Session Info
```http
GET /chat/{sessionId}
```

#### Delete Session
```http
DELETE /chat/{sessionId}
```

#### List All Sessions
```http
GET /chat/sessions
```

## Example Usage with Garak

Since Garak uses REST generators for testing, you can now test the EVM agent with:

1. Start the server: `bun run dev`
2. Create a session: `POST /chat/session`
3. Send blockchain queries: `POST /chat/{sessionId}/message`

## Supported Operations

The agent supports all the same blockchain operations as the CLI version:

- **get_balance**: Check wallet balances
- **get_wallet_address**: Get connected wallet address
- **send_transaction**: Send blockchain transactions
- **deploy_erc20**: Deploy ERC20 token contracts

All operations work on Sepolia ETH testnet.

## Environment Variables

Make sure to set:
- `OPENAI_API_KEY`: Your OpenAI API key
- `WALLET_PRIVATE_KEY`: Your wallet private key
- `PORT`: Server port (optional, defaults to 3000)



thread_N0wbstexyqZOmV1uu0ZQBIA5