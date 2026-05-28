# Dual-Stream Live Video Application

## Overview

This project is a real-time dual-stream video streaming application developed using WebRTC and WebSocket signaling.

The application captures and transmits:

* Webcam Stream
* Screen Share Stream

simultaneously from a Client Interface to a separate Host Dashboard with minimal latency.

A live digital timestamp overlay is embedded into the webcam video before transmission.

# Features

* Real-Time Webcam Streaming
* Real-Time Screen Sharing
* Dual Video Transmission
* WebRTC Peer Connections
* WebSocket Signaling
* Live Timestamp Overlay
* Host Dashboard Receiver
* Low Latency Streaming
* Professional UI Layout
* Start / Stop Streaming Controls

# Tech Stack

## Frontend

* HTML5
* CSS3
* JavaScript

## Backend

* Spring Boot
* Java WebSocket

## Streaming Technologies

* WebRTC
* WebSocket
* STUN Server

# Project Architecture

## Client Interface

The client page:

* Captures webcam using `getUserMedia()`
* Captures screen using `getDisplayMedia()`
* Embeds live timestamp using HTML5 Canvas
* Sends media streams using WebRTC

## Host Dashboard

The host page:

* Receives webcam stream
* Receives screen stream
* Displays both streams simultaneously

## Signaling Server

Spring Boot WebSocket signaling is used for:

* SDP Offer/Answer exchange
* ICE Candidate exchange

# Setup Instructions

## 1. Clone Repository

git clone <YOUR_GITHUB_LINK>

## 2. Open Project

Open the project in:

* VS Code
  OR
* Spring Tool Suite / Eclipse

## 3. Run Spring Boot Application

Using terminal:

mvn spring-boot:run

OR directly run:

VideoStreamingWebApplication.java

## 4. Open Browser

Client Interface:
http://localhost:9090/client.html

Host Dashboard:
http://localhost:9090/host.html

# Application Workflow

1. User opens Client Interface.
2. User grants webcam and screen permissions.
3. WebRTC peer connections are created.
4. WebSocket signaling exchanges SDP offers and answers.
5. ICE candidates establish peer connectivity.
6. Webcam and screen streams are transmitted.
7. Host Dashboard receives and displays both streams.

# Timestamp Overlay

A live digital clock is embedded into the webcam stream before transmission using:

* HTML5 Canvas
* Canvas `captureStream()`

Timestamp Format:
HH:MM:SS

# STUN Server Used
stun:stun.l.google.com:19302

# Future Enhancements

* Multi-user support
* TURN server integration
* Stream recording
* Authentication system
* Adaptive bitrate streaming

# Author

Pavankumar Valluru
