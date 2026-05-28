# METHODOLOGY DOCUMENT

# Project Objective

The goal of this project was to design and implement a real-time dual-stream video application capable of simultaneously transmitting webcam and screen-share streams from a client interface to a separate host dashboard with minimal latency.

---

# Architecture Choice

## Why WebRTC?

WebRTC was selected because it provides:

* Real-time peer-to-peer media streaming
* Low latency communication
* Native browser support
* Built-in media handling

This made it ideal for live webcam and screen transmission.

---

## Why WebSocket?

WebRTC requires a signaling mechanism to exchange:

* SDP Offers
* SDP Answers
* ICE Candidates

WebSocket was used because it enables:

* Persistent bidirectional communication
* Fast message exchange
* Lightweight signaling architecture

---

## Why Spring Boot Backend?

Spring Boot was selected because:

* Fast WebSocket integration
* Easy deployment
* Lightweight backend architecture
* Strong Java ecosystem support

---

# Streaming Workflow

1. Client captures webcam using getUserMedia().
2. Client captures screen using getDisplayMedia().
3. Webcam stream is rendered through Canvas.
4. Timestamp overlay is embedded into webcam frames.
5. Canvas stream is transmitted through WebRTC.
6. Screen stream is transmitted directly.
7. Host receives both streams separately.

---

# Challenges Faced

## 1. Timestamp Overlay Not Visible

### Problem

Initially the timestamp was only visible on the client preview and not on the transmitted stream.

### Solution

Canvas rendering and captureStream() were used to permanently embed the timestamp into the transmitted webcam stream.

---

## 2. Screen Stream Loading Issue

### Problem

The host dashboard showed infinite loading for screen streams.

### Solution

The issue was caused by transmitting screen streams through canvas processing. The architecture was modified to transmit the screen stream directly using WebRTC tracks.

---

## 3. Multiple Peer Connection Handling

### Problem

Managing webcam and screen streams simultaneously caused signaling conflicts.

### Solution

Separate RTCPeerConnection instances were created for:

* Webcam Stream
* Screen Stream

This isolated the signaling flow and stabilized transmission.

---

# Engineering Decisions

## Separate Peer Architecture

Two independent peer connections improved:

* Stability
* Debugging
* Media synchronization

---

## STUN Server Usage

Google STUN server was used to establish NAT traversal for local peer communication.

```text
stun:stun.l.google.com:19302
```

---

# Future Enhancements

* TURN server support
* Stream recording
* Multi-client broadcasting
* Authentication system
* Dynamic bitrate optimization

---

# Conclusion

The project successfully demonstrates a stable real-time dual-stream architecture using WebRTC and WebSocket signaling with timestamp embedding and low-latency transmission.
