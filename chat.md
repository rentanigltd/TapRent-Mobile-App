userA Connection
ws://localhost:8080/api/v1/ws/chat
web socket request body:
{
  "type": "message:new",
  "conversation_id": "cnv_a602bc11-b45",
  "payload": {
    "content": "yo chattttt, W's",
    "message_type": "text"
  }
}

userB connection
ws://localhost:8080/api/v1/ws/chat
{
  "type": "message:new",
  "conversation_id": "cnv_a602bc11-b45",
  "payload": {
    "content": "You there chat?",
    "message_type": "text"
  }
}


response:
{"type": "message:new",
  "event": "message:new",
  "payload": {
    "id": "msg_d81e5a03-9a7",
    "conversation_id": "cnv_a602bc11-b45",
    "sender_id": "usr_20260901233234",
    "message_type": "text",
    "content": "yo chattttt, W's",
    "media_urls": [],
    "is_edited": false,
    "is_deleted": false,
    "created_at": "2026-09-19T22:02:37.120689355+01:00",
    "sender": {
      "user_id": "usr_20260901233234",
      "full_name": "douglas hammes",
      "email": "jalyn_walsh59@gmail.com",
      "phone_number": "494-402-8781",
      "role": "tenant",
      "avatar_url": "http://placeimg.com/640/480/abstract"
    }
  },
  "data": {
    "id": "msg_d81e5a03-9a7",
    "conversation_id": "cnv_a602bc11-b45",
    "sender_id": "usr_20260901233234",
    "message_type": "text",
    "content": "yo chattttt, W's",
    "media_urls": [],
    "is_edited": false,
    "is_deleted": false,
    "created_at": "2026-09-19T22:02:37.120689355+01:00",
    "sender": {
      "user_id": "usr_20260901233234",
      "full_name": "douglas hammes",
      "email": "jalyn_walsh59@gmail.com",
      "phone_number": "494-402-8781",
      "role": "tenant",
      "avatar_url": "http://placeimg.com/640/480/abstract"
    }
  }

  {"type":"error","event":"error","payload":{"message":"you are not a participant in this conversation"},"data":{"message":"you are not a participant in this conversation"}}


  {
  "type": "message:new",
  "conversation_id": "cnv_a602bc11-b45",
  "payload": {
    "content": "You there chat?",
    "message_type": "text"
  }
}