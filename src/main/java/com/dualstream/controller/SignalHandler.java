package com.dualstream.controller;

import java.io.IOException;
import java.util.Set;
import java.util.concurrent.CopyOnWriteArraySet;

import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.TextWebSocketHandler;

public class SignalHandler extends TextWebSocketHandler {

    private static final Set<WebSocketSession> sessions =
            new CopyOnWriteArraySet<>();

    @Override
    public void afterConnectionEstablished(
            WebSocketSession session
    ) throws Exception {

        sessions.add(session);

        System.out.println(
                "Client Connected : "
                + session.getId()
        );
    }

    @Override
    protected void handleTextMessage(
            WebSocketSession session,
            TextMessage message
    ) throws Exception {

        System.out.println(
                "Message Received: "
                + message.getPayload()
        );

        /*
            SEND MESSAGE TO ALL OTHER CLIENTS
        */

        for (WebSocketSession s : sessions) {

            if (
                    s.isOpen()
                    &&
                    !s.getId().equals(session.getId())
            ) {

                s.sendMessage(
                        new TextMessage(
                                message.getPayload()
                        )
                );
            }
        }
    }

    @Override
    public void afterConnectionClosed(
            WebSocketSession session,
            CloseStatus status
    ) throws Exception {

        sessions.remove(session);

        System.out.println(
                "Client Disconnected : "
                + session.getId()
        );
    }
}