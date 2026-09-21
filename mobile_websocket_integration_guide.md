# Renta Mobile WebSocket Integration & Real-Time Messaging Guide

> **Target Audience**: Mobile Engineers (React Native / iOS / Android), Frontend Developers, and Backend QA Testers.  
> **Backend Base WS URL**:
> - **Local Development**: `ws://localhost:8080/api/v1/ws/chat`
> - **Staging / Production**: `wss://api.renta.ng/api/v1/ws/chat`

---

## 1. System Architecture Overview

The Renta In-App Messaging Subsystem uses a **hybrid WebSocket + REST** architecture:
1. **REST API (`/api/v1/conversations`)**: Used for idempotent bootstrapping, fetching paginated chat histories, retrieving room metadata, and offline sync.
2. **WebSocket Engine (`/api/v1/ws/chat`)**: A persistent, bidirectional, low-latency connection delivering instant message delivery, live typing indicators, real-time read receipts, and user presence notifications.
3. **Cloudinary Direct Media Architecture**: **The Renta backend never stores media files (images, PDFs, videos) on local disk**. The mobile client uploads media directly to Cloudinary, receives the HTTPS CDN URL, and passes that URL to the backend in the message payload. This keeps the backend server completely stateless and horizontally scalable.

```
+---------------+                    +---------------+                    +---------------+
| Mobile Client | -- (1) Upload File -> |  Cloudinary   |                    |               |
| (RN)| <- (2) Secure URL --- |      CDN      |                    |               |
|               |                                                            |               |
|               | -- (3) WS: send_message(media_urls) ---------------------> | Renta Backend |
|               |                                                            |  (WebSocket   |
|               | <-- (4) WS Broadcast: message:new ------------------------ |     Hub)      |
+---------------+                                                            +---------------+
                                                                                     |
                                                                         +-----------v-----------+
                                                                         | PostgreSQL (messages) |
                                                                         +-----------------------+
```

---

## 2. WebSocket Handshake & Authentication

### 2.1 Connection URL & Authentication Options
All connections to `GET /api/v1/ws/chat` require a valid JWT access token for an authenticated, contact-verified user (`is_email_verified = true` or `is_phone_verified = true`).

You can authenticate using **either** of the following two methods:

#### Method A: URL Query Parameter (Recommended for Mobile & Web)
Most mobile and web WebSocket clients cannot customize HTTP headers during the initial WebSocket handshake upgrade. Passing the token via query parameter is fully supported and recommended:

```text
ws://localhost:8080/api/v1/ws/chat?token=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

#### Method B: Standard Authorization Header (Postman & Native Clients)
If your mobile networking library supports custom headers during the upgrade handshake:

```http
GET /api/v1/ws/chat HTTP/1.1
Host: localhost:8080
Upgrade: websocket
Connection: Upgrade
Sec-WebSocket-Version: 13
Sec-WebSocket-Key: YZA2L5Nf7r3XxM3Tt70+RQ==
Authorization: Bearer <jwt_access_token>
```

### 2.2 Handshake Response
- **Success (`101 Switching Protocols`)**: The connection is upgraded to WebSocket. You will immediately receive a `user:presence` broadcast confirming your online status.
- **`401 Unauthorized`**: Missing, invalid, or expired JWT access token.
- **`403 Forbidden`**: User has not verified their email or phone number.

---

## 3. Connection Lifecycle, Heartbeats & Reconnection

### 3.1 Ping / Pong Heartbeat
- **Server Ping**: The backend server sends a standard RFC 6455 `Ping` control frame to the client every **54 seconds**.
- **Client Pong**: Standard mobile WebSocket libraries (Flutter `web_socket_channel`, React Native `WebSocket`, OkHttp, URLSession) automatically reply with a `Pong` frame in the background.
- **Timeout**: If the client fails to respond to pings within **60 seconds**, the backend terminates the dead socket and frees resources.

### 3.2 Mobile Reconnection Strategy
Mobile network connectivity fluctuates when switching between Wi-Fi and Cellular. Implement an **exponential backoff with jitter**:

```text
Interval = min(InitialInterval * (2 ^ attemptCount) + randomJitter, MaxInterval)
- InitialInterval: 1.0 second
- MaxInterval: 30.0 seconds
- Jitter: random between 0 and 500ms
```

### 3.3 State Recovery Upon Reconnect
When the connection is re-established:
1. Re-authenticate via the new WebSocket connection.
2. Re-send `subscribe` for the active conversation screen.
3. Fetch any messages missed while disconnected using REST:
   ```http
   GET /api/v1/conversations/{id}/messages?after_id=<last_known_message_id>
   ```

---

## 4. Room Subscription & Channel Isolation

The backend WebSocket Hub isolates chat traffic by room (`conversation_id`). Connecting to the WebSocket alone does not flood the client with every message across the platform.

### 4.1 Subscribe to Room
When the user opens a chat screen in the mobile app, send a `subscribe` frame:

```json
{
  "action": "subscribe",
  "conversation_id": "cnv_a1b2c3d4e5f6"
}
```

Once subscribed:
- You will receive real-time `message:new`, `message:edited`, `message:deleted`, `user:typing`, and `user:read` events for this conversation.

### 4.2 Unsubscribe from Room
When the user exits the chat screen or navigates back to the conversation list:

```json
{
  "action": "unsubscribe",
  "conversation_id": "cnv_a1b2c3d4e5f6"
}
```

---

## 5. Client Action Events (Client $\rightarrow$ Server)

The WebSocket engine accepts **both** `"action"` and `"type"` keys, and parameters can be passed **either directly at the root level OR nested** inside `"payload": { ... }` / `"data": { ... }`.

### Flexible Inbound Envelope:
```json
{
  "action": "<action_name>",          // Alternatively: "type": "<action_name>"
  "conversation_id": "<conversation_id>",
  "message_type": "<text | image | document>",
  "content": "<string_content>",
  "media_urls": ["<url1>", "<url2>"],
  "last_message_id": "<message_id>",
  "payload": { ... }                  // Optional: parameters can be nested or flat
}
```

---

### 5.1 Send Message (`send_message` or `message:new`)
Sends a new message to the conversation. Content or at least one media URL is required.

> **Supported Aliases**: Either `"action": "send_message"`, `"type": "send_message"`, OR `"type": "message:new"`.

#### Option A: Direct Flat Format
```json
{
  "type": "send_message",
  "conversation_id": "cnv_54a32b109c8d",
  "message_type": "text",
  "content": "Hello, is the 2-bedroom flat in Lekki still available for inspection?"
}
```

#### Option B: Nested Payload Format
```json
{
  "type": "send_message",
  "conversation_id": "cnv_54a32b109c8d",
  "payload": {
    "content": "Hello, is the 2-bedroom flat in Lekki still available for inspection?",
    "message_type": "text"
  }
}
```

#### Option C: Image Message (with Cloudinary URLs):
```json
{
  "type": "send_message",
  "conversation_id": "cnv_54a32b109c8d",
  "message_type": "image",
  "content": "Here is a photo of the plumbing leak under the sink",
  "media_urls": [
    "https://res.cloudinary.com/renta/image/upload/v1726778400/chat/leak_sink_01.jpg"
  ]
}
```

### 5.2 Typing Indicators (`typing_start` / `typing_stop`)
Broadcasts typing presence to other participants currently subscribed to the room.

> **Best Practice**: Debounce typing events on the client!
> - Send `typing_start` on the first key stroke.
> - Reset a 3-second timer on subsequent keystrokes.
> - Send `typing_stop` when the timer expires or when the user taps Send.

#### Start Typing:
```json
{
  "type": "typing_start",
  "conversation_id": "cnv_54a32b109c8d"
}
```

#### Stop Typing:
```json
{
  "type": "typing_stop",
  "conversation_id": "cnv_54a32b109c8d"
}
```

### 5.3 Mark As Read (`mark_read`)
Notifies participants and updates the database that messages up to `last_message_id` have been viewed.

```json
{
  "type": "mark_read",
  "conversation_id": "cnv_54a32b109c8d",
  "last_message_id": "msg_f7e6d5c4b3a2"
}
```

---

## 6. Server Event Broadcasts (Server $\rightarrow$ Client)

Outbound server frames populate **both** `"event"` and `"type"`, as well as **both** `"data"` and `"payload"`, so your client-side listener can check whichever key it prefers:

```json
{
  "event": "<event_name>",
  "type": "<event_name>",
  "conversation_id": "<conversation_id>",
  "data": { ... },
  "payload": { ... }
}
```

### 6.1 `message:new`
Broadcast to all subscribed participants in the room when a new message is posted.

```json
{
  "event": "message:new",
  "type": "message:new",
  "conversation_id": "cnv_a1b2c3d4e5f6",
  "data": {
    "id": "msg_9a8b7c6d5e4f",
    "conversation_id": "cnv_a1b2c3d4e5f6",
    "sender_id": "usr_tenant_01",
    "message_type": "image",
    "content": "Here is the bathroom view",
    "media_urls": [
      "https://res.cloudinary.com/renta/image/upload/v1726778400/chat/bathroom.jpg"
    ],
    "is_edited": false,
    "edited_at": null,
    "is_deleted": false,
    "deleted_at": null,
    "created_at": "2026-09-19T21:05:00Z",
    "sender": {
      "user_id": "usr_tenant_01",
      "full_name": "Tunde Bakare",
      "email": "tunde@example.com",
      "phone_number": "+2348012345678",
      "role": "tenant",
      "avatar_url": "https://res.cloudinary.com/renta/avatars/tunde.jpg"
    }
  }
}
```

### 6.2 `message:edited`
Broadcast when the author edits a message within the allowable 15-minute window.

```json
{
  "event": "message:edited",
  "conversation_id": "cnv_a1b2c3d4e5f6",
  "data": {
    "id": "msg_9a8b7c6d5e4f",
    "conversation_id": "cnv_a1b2c3d4e5f6",
    "sender_id": "usr_tenant_01",
    "message_type": "text",
    "content": "Can we reschedule the inspection to 3:00 PM?",
    "media_urls": [],
    "is_edited": true,
    "edited_at": "2026-09-19T21:12:30Z",
    "is_deleted": false,
    "created_at": "2026-09-19T21:05:00Z"
  }
}
```

### 6.3 `message:deleted`
Broadcast when the author soft-deletes a message. The mobile UI should replace the bubble content with `"This message was deleted"`.

```json
{
  "event": "message:deleted",
  "conversation_id": "cnv_a1b2c3d4e5f6",
  "data": {
    "conversation_id": "cnv_a1b2c3d4e5f6",
    "message_id": "msg_9a8b7c6d5e4f"
  }
}
```

### 6.4 `user:typing`
Real-time indicator showing when the other party is typing.

```json
{
  "event": "user:typing",
  "conversation_id": "cnv_a1b2c3d4e5f6",
  "data": {
    "conversation_id": "cnv_a1b2c3d4e5f6",
    "user_id": "usr_agent_02",
    "is_typing": true
  }
}
```

### 6.5 `user:read`
Read receipt indicating that the other party has read messages up to `last_message_id`.

```json
{
  "event": "user:read",
  "conversation_id": "cnv_a1b2c3d4e5f6",
  "data": {
    "conversation_id": "cnv_a1b2c3d4e5f6",
    "user_id": "usr_agent_02",
    "last_message_id": "msg_9a8b7c6d5e4f",
    "read_at": "2026-09-19T21:06:15Z"
  }
}
```

### 6.6 `user:presence`
Sent directly to the user when their online status changes across devices.

```json
{
  "event": "user:presence",
  "data": {
    "user_id": "usr_agent_02",
    "status": "online"
  }
}
```

### 6.7 `error`
Sent to the client when a WebSocket action encounters a validation or permission failure.

```json
{
  "event": "error",
  "data": {
    "code": "BAD_REQUEST",
    "message": "message content or media attachment is required"
  }
}
```

---

## 7. Cloudinary Media Upload Architecture

To ensure speed and reliability, image uploads follow this direct client-to-Cloudinary workflow:

```
[Camera / Gallery]
       |
       v
[Mobile App] --- Upload directly to Cloudinary ---> [Cloudinary CDN]
       |                                                    |
       | <------------ Returns Secure HTTPS URL ------------+
       |
       +--- Sends WS frame with media_urls: ["https://..."] ---> [Renta Backend]
                                                                      |
                                                                (Stores in DB &
                                                                 broadcasts to room)
```

### Step 1: Mobile Client Uploads to Cloudinary
Upload the media file directly from the device to Cloudinary using an **Unsigned Upload Preset** (e.g. `renta_chat`):

- **Upload URL**: `https://api.cloudinary.com/v1_1/<CLOUDINARY_CLOUD_NAME>/image/upload`
- **HTTP Method**: `POST`
- **Request Body (Multipart Form-Data)**:
  - `file`: `<Binary File Data>`
  - `upload_preset`: `renta_chat`
  - `folder`: `chat_media`

#### Sample Cloudinary Response:
```json
{
  "asset_id": "d8e3c4b1a2f5",
  "public_id": "chat_media/xyz123abc",
  "version": 1726778400,
  "width": 1080,
  "height": 720,
  "format": "jpg",
  "resource_type": "image",
  "created_at": "2026-09-19T21:04:12Z",
  "bytes": 341200,
  "secure_url": "https://res.cloudinary.com/renta/image/upload/v1726778400/chat_media/xyz123abc.jpg"
}
```

### Step 2: Send Message Over WebSocket
Take the `secure_url` from Cloudinary and send it in the WebSocket payload:

```json
{
  "action": "send_message",
  "conversation_id": "cnv_a1b2c3d4e5f6",
  "message_type": "image",
  "content": "Living room and balcony view",
  "media_urls": [
    "https://res.cloudinary.com/renta/image/upload/v1726778400/chat_media/xyz123abc.jpg"
  ]
}
```

---

## 8. Business Rules & Guardrails

| Rule | Details | Error Response |
| :--- | :--- | :--- |
| **15-Minute Edit Window** | Messages can only be edited within **15 minutes** of the `created_at` timestamp. After 15 minutes, edits are strictly rejected. | `400 Bad Request`: `"messages can only be edited within 15 minutes of sending"` |
| **Soft Delete Only** | Messages are marked as `is_deleted: true` with `deleted_at`. Deleted rows remain in PostgreSQL to preserve room history integrity and auditability. | N/A (`200 OK`, broadcast `message:deleted`) |
| **No Chatting With Self** | A user cannot initiate a conversation with their own `user_id`. | `400 Bad Request`: `"cannot initiate a conversation with yourself"` |
| **Property Context Guard** | For `property` conversations, `context_id` must match a valid property in the database, AND either the sender or recipient must be the verified owner or assigned agent of that property. | `403 Forbidden`: `"neither you nor the recipient is the owner or assigned agent of this property"` |
| **Non-Participant Access** | A user cannot view, send, edit, or delete messages in a conversation where they are not a registered participant. | `403 Forbidden`: `"Forbidden: you are not a participant in this conversation"` |
| **Verified Contact Guard** | Users must have at least one verified contact method (`email` or `phone`) before connecting to WebSocket or sending messages. | `403 Forbidden`: `"Forbidden: contact verification required"` |

---

## 9. Mobile Implementation Examples

### 9.1 Flutter / Dart Implementation

Add dependencies to `pubspec.yaml`:
```yaml
dependencies:
  web_socket_channel: ^3.0.1
  dio: ^5.7.0
  image_picker: ^1.1.2
```

#### `chat_websocket_service.dart`:
```dart
import 'dart:async';
import 'dart:convert';
import 'dart:math';
import 'package:web_socket_channel/web_socket_channel.dart';
import 'package:dio/dio.dart';

class ChatWebSocketService {
  final String baseUrl;
  final String token;
  WebSocketChannel? _channel;
  StreamSubscription? _subscription;
  Timer? _reconnectTimer;
  int _reconnectAttempts = 0;
  String? _activeConversationId;

  // Stream controller to broadcast incoming events to Flutter UI
  final StreamController<Map<String, dynamic>> _eventController =
      StreamController<Map<String, dynamic>>.broadcast();

  Stream<Map<String, dynamic>> get events => _eventController.stream;

  ChatWebSocketService({required this.baseUrl, required this.token});

  void connect() {
    final uri = Uri.parse('$baseUrl/api/v1/ws/chat?token=$token');
    try {
      _channel = WebSocketChannel.connect(uri);
      _reconnectAttempts = 0;

      _subscription = _channel!.stream.listen(
        (data) {
          final decoded = jsonDecode(data as String) as Map<String, dynamic>;
          _eventController.add(decoded);
        },
        onError: (error) {
          _handleDisconnect();
        },
        onDone: () {
          _handleDisconnect();
        },
      );

      // Resubscribe if reconnecting into an active chat screen
      if (_activeConversationId != null) {
        subscribe(_activeConversationId!);
      }
    } catch (e) {
      _handleDisconnect();
    }
  }

  void _handleDisconnect() {
    _subscription?.cancel();
    _channel = null;

    final delay = min(pow(2, _reconnectAttempts) + Random().nextDouble(), 30).toInt();
    _reconnectAttempts++;
    _reconnectTimer?.cancel();
    _reconnectTimer = Timer(Duration(seconds: delay), connect);
  }

  void subscribe(String conversationId) {
    _activeConversationId = conversationId;
    _send({
      'action': 'subscribe',
      'conversation_id': conversationId,
    });
  }

  void unsubscribe(String conversationId) {
    if (_activeConversationId == conversationId) {
      _activeConversationId = null;
    }
    _send({
      'action': 'unsubscribe',
      'conversation_id': conversationId,
    });
  }

  void sendTextMessage(String conversationId, String text) {
    _send({
      'action': 'send_message',
      'conversation_id': conversationId,
      'message_type': 'text',
      'content': text,
    });
  }

  void sendImageMessage(String conversationId, String text, List<String> cloudinaryUrls) {
    _send({
      'action': 'send_message',
      'conversation_id': conversationId,
      'message_type': 'image',
      'content': text,
      'media_urls': cloudinaryUrls,
    });
  }

  void sendTyping(String conversationId, bool isTyping) {
    _send({
      'action': isTyping ? 'typing_start' : 'typing_stop',
      'conversation_id': conversationId,
    });
  }

  void markAsRead(String conversationId, String lastMessageId) {
    _send({
      'action': 'mark_read',
      'conversation_id': conversationId,
      'last_message_id': lastMessageId,
    });
  }

  void _send(Map<String, dynamic> data) {
    if (_channel != null) {
      _channel!.sink.add(jsonEncode(data));
    }
  }

  // Upload photo directly to Cloudinary
  static Future<String> uploadToCloudinary({
    required String filePath,
    required String cloudName,
    required String uploadPreset,
  }) async {
    final dio = Dio();
    final formData = FormData.fromMap({
      'file': await MultipartFile.fromFile(filePath),
      'upload_preset': uploadPreset,
      'folder': 'chat_media',
    });

    final response = await dio.post(
      'https://api.cloudinary.com/v1_1/$cloudName/image/upload',
      data: formData,
    );

    return response.data['secure_url'] as String;
  }

  void dispose() {
    _reconnectTimer?.cancel();
    _subscription?.cancel();
    _channel?.sink.close();
    _eventController.close();
  }
}
```

---

### 9.2 React Native / TypeScript Implementation

#### `useChatWebSocket.ts`:
```typescript
import { useEffect, useRef, useState, useCallback } from 'react';

interface ChatEvent {
  event: string;
  conversation_id?: string;
  data: any;
}

export const useChatWebSocket = (jwtToken: string, activeConversationId?: string) => {
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [messages, setMessages] = useState<any[]>([]);
  const [isOtherUserTyping, setIsOtherUserTyping] = useState(false);

  const connect = useCallback(() => {
    if (!jwtToken) return;

    const wsUrl = `ws://localhost:8080/api/v1/ws/chat?token=${encodeURIComponent(jwtToken)}`;
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      setIsConnected(true);
      if (activeConversationId) {
        ws.send(JSON.stringify({ action: 'subscribe', conversation_id: activeConversationId }));
      }
    };

    ws.onmessage = (event) => {
      const message: ChatEvent = JSON.parse(event.data);

      switch (message.event) {
        case 'message:new':
          setMessages((prev) => [...prev, message.data]);
          break;
        case 'message:edited':
          setMessages((prev) =>
            prev.map((m) => (m.id === message.data.id ? { ...m, ...message.data } : m))
          );
          break;
        case 'message:deleted':
          setMessages((prev) =>
            prev.map((m) =>
              m.id === message.data.message_id
                ? { ...m, is_deleted: true, content: 'This message was deleted' }
                : m
            )
          );
          break;
        case 'user:typing':
          setIsOtherUserTyping(message.data.is_typing);
          break;
      }
    };

    ws.onclose = () => {
      setIsConnected(false);
      reconnectTimeoutRef.current = setTimeout(connect, 3000);
    };

    ws.onerror = () => {
      ws.close();
    };
  }, [jwtToken, activeConversationId]);

  useEffect(() => {
    connect();
    return () => {
      if (reconnectTimeoutRef.current) clearTimeout(reconnectTimeoutRef.current);
      wsRef.current?.close();
    };
  }, [connect]);

  const sendMessage = (text: string, mediaUrls: string[] = []) => {
    if (!wsRef.current || !activeConversationId) return;

    wsRef.current.send(
      JSON.stringify({
        action: 'send_message',
        conversation_id: activeConversationId,
        message_type: mediaUrls.length > 0 ? 'image' : 'text',
        content: text,
        media_urls: mediaUrls,
      })
    );
  };

  const sendTyping = (isTyping: boolean) => {
    if (!wsRef.current || !activeConversationId) return;

    wsRef.current.send(
      JSON.stringify({
        action: isTyping ? 'typing_start' : 'typing_stop',
        conversation_id: activeConversationId,
      })
    );
  };

  const markRead = (lastMessageId: string) => {
    if (!wsRef.current || !activeConversationId) return;

    wsRef.current.send(
      JSON.stringify({
        action: 'mark_read',
        conversation_id: activeConversationId,
        last_message_id: lastMessageId,
      })
    );
  };

  return { isConnected, messages, isOtherUserTyping, sendMessage, sendTyping, markRead };
};

// Helper: Upload directly to Cloudinary
export const uploadToCloudinary = async (
  fileUri: string,
  cloudName: string,
  uploadPreset: string
): Promise<string> => {
  const formData = new FormData();
  formData.append('file', {
    uri: fileUri,
    type: 'image/jpeg',
    name: 'upload.jpg',
  } as any);
  formData.append('upload_preset', uploadPreset);
  formData.append('folder', 'chat_media');

  const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
    method: 'POST',
    body: formData,
  });

  const data = await response.json();
  return data.secure_url;
};
```

---

## 10. Step-by-Step Manual Testing Walkthrough

Follow these exact steps to test WebSocket communication manually right now using Postman:

### Step 1: Login Two Separate Users
Use Postman or `curl` to login two users (e.g. Tenant and Agent):
1. **User A (Tenant)**:
   - Call `POST /api/v1/auth/login` with Tenant credentials.
   - Save the returned `access_token` as `TOKEN_A`.
2. **User B (Agent)**:
   - Call `POST /api/v1/auth/login` with Agent credentials.
   - Save the returned `access_token` as `TOKEN_B`.

### Step 2: Initialize Conversation
Using `TOKEN_A`, initiate a conversation with User B:
```http
POST /api/v1/conversations
Authorization: Bearer <TOKEN_A>
Content-Type: application/json

{
  "recipient_id": "<USER_B_ID>",
  "context_type": "direct",
  "initial_message": "Hello, let's test real-time chat"
}
```
Copy the returned `data.id` (e.g. `"cnv_123456789abc"`).

---

### Step 3: Open Two WebSocket Connections in Postman
In Postman, click **New $\rightarrow$ WebSocket Request** (open two tabs side by side):

#### Tab 1 (User A — Tenant):
- **URL**: `ws://localhost:8080/api/v1/ws/chat?token=<TOKEN_A>`
- Click **Connect**.
- **Result**: Postman displays status `101 Switching Protocols` (Connected, green indicator).

#### Tab 2 (User B — Agent):
- **URL**: `ws://localhost:8080/api/v1/ws/chat?token=<TOKEN_B>`
- Click **Connect**.
- **Result**: Connected (`101 Switching Protocols`).

---

### Step 4: Subscribe Both Connections to the Conversation Room
In **both** Postman tabs, send this frame:
```json
{
  "action": "subscribe",
  "conversation_id": "cnv_123456789abc"
}
```

---

### Step 5: Test Live Typing Indicator
1. In **Tab 1 (Tenant)**, paste and click **Send**:
   ```json
   {
     "action": "typing_start",
     "conversation_id": "cnv_123456789abc"
   }
   ```
2. Look at **Tab 2 (Agent)**:
   - You will see the incoming event appear immediately:
     ```json
     {
       "event": "user:typing",
       "conversation_id": "cnv_123456789abc",
       "data": {
         "conversation_id": "cnv_123456789abc",
         "user_id": "<USER_A_ID>",
         "is_typing": true
       }
     }
     ```
3. In **Tab 1**, send:
   ```json
   {
     "action": "typing_stop",
     "conversation_id": "cnv_123456789abc"
   }
   ```
   **Tab 2** immediately receives `is_typing: false`.

---

### Step 6: Test Real-Time Message Sending (with Cloudinary URL)
In **Tab 1 (Tenant)**, send a message:
```json
{
  "action": "send_message",
  "conversation_id": "cnv_123456789abc",
  "message_type": "image",
  "content": "Here is the signed lease document preview",
  "media_urls": [
    "https://res.cloudinary.com/renta/image/upload/v1726778400/chat_media/lease_doc.jpg"
  ]
}
```

Look at **Tab 2 (Agent)**:
- Tab 2 receives the `message:new` event in real time containing:
  - `id`: Unique message ID (`msg_...`)
  - `media_urls`: Array containing the Cloudinary URL
  - `sender`: Full sender profile (name, email, role, avatar)
  - `created_at`: Timestamp

---

### Step 7: Test Real-Time Read Receipts
In **Tab 2 (Agent)**, send a read receipt acknowledging the message ID received in Step 6:
```json
{
  "action": "mark_read",
  "conversation_id": "cnv_123456789abc",
  "last_message_id": "<MSG_ID_FROM_STEP_6>"
}
```

Look at **Tab 1 (Tenant)**:
- Tab 1 receives the `user:read` event showing User B has read up to that message!

---

### Step 8: Test Editing and Soft Deletion
1. Edit the message via REST:
   ```http
   PATCH /api/v1/conversations/cnv_123456789abc/messages/<MSG_ID>
   Authorization: Bearer <TOKEN_A>
   Content-Type: application/json

   {
     "content": "Here is the updated lease document preview"
   }
   ```
   Both WebSocket tabs receive `message:edited` with the updated content and `is_edited: true`.

2. Delete the message via REST:
   ```http
   DELETE /api/v1/conversations/cnv_123456789abc/messages/<MSG_ID>
   Authorization: Bearer <TOKEN_A>
   ```
   Both WebSocket tabs receive `message:deleted`.
