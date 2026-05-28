// ========================================
// CLIENT JAVASCRIPT
// ========================================

const socket =
new WebSocket(
    "ws://localhost:9090/signal"
);

/*
========================================
VIDEOS
========================================
*/

const webcamVideo =
document.getElementById(
    "webcamVideo"
);

const screenVideo =
document.getElementById(
    "screenVideo"
);

/*
========================================
SOURCE VIDEOS
========================================
*/

const webcamSourceVideo =
document.getElementById(
    "webcamSource"
);

/*
========================================
CANVAS
========================================
*/

const webcamCanvas =
document.getElementById(
    "webcamCanvas"
);

const webcamCtx =
webcamCanvas.getContext("2d");

/*
========================================
STATUS
========================================
*/

const statusText =
document.getElementById(
    "status"
);

/*
========================================
BUTTONS
========================================
*/

const startBtn =
document.getElementById(
    "startBtn"
);

const stopBtn =
document.getElementById(
    "stopBtn"
);

/*
========================================
PEERS
========================================
*/

let webcamPeer;
let screenPeer;

/*
========================================
STREAMS
========================================
*/

let webcamStream;
let screenStream;

let webcamProcessedStream;

/*
========================================
SOCKET CONNECT
========================================
*/

socket.onopen = () => {

    console.log(
        "Client Connected"
    );

    statusText.innerHTML =
    "Connected";
};

/*
========================================
SOCKET MESSAGE
========================================
*/

socket.onmessage = async (event) => {

    const data =
    JSON.parse(event.data);

    console.log(
        "Client Received:",
        data.type
    );

    /*
    ========================================
    WEBCAM ANSWER
    ========================================
    */

    if (
        data.type ===
        "webcam-answer"
    ) {

        await webcamPeer
        .setRemoteDescription(

            new RTCSessionDescription(
                data.answer
            )
        );
    }

    /*
    ========================================
    SCREEN ANSWER
    ========================================
    */

    if (
        data.type ===
        "screen-answer"
    ) {

        await screenPeer
        .setRemoteDescription(

            new RTCSessionDescription(
                data.answer
            )
        );
    }

    /*
    ========================================
    WEBCAM ICE
    ========================================
    */

    if (
        data.type ===
        "webcam-candidate"
    ) {

        if (webcamPeer) {

            await webcamPeer
            .addIceCandidate(

                new RTCIceCandidate(
                    data.candidate
                )
            );
        }
    }

    /*
    ========================================
    SCREEN ICE
    ========================================
    */

    if (
        data.type ===
        "screen-candidate"
    ) {

        if (screenPeer) {

            await screenPeer
            .addIceCandidate(

                new RTCIceCandidate(
                    data.candidate
                )
            );
        }
    }
};

/*
========================================
START STREAMING
========================================
*/

startBtn.addEventListener(
    "click",

    async () => {

        try {

            statusText.innerHTML =
            "Starting Streams...";

            /*
            ========================================
            WEBCAM STREAM
            ========================================
            */

            webcamStream =
            await navigator
            .mediaDevices
            .getUserMedia({

                video: true,
                audio: false
            });

            /*
            ========================================
            SOURCE VIDEO
            ========================================
            */

            webcamSourceVideo.srcObject =
            webcamStream;

            await webcamSourceVideo.play();

            /*
            ========================================
            CANVAS SIZE
            ========================================
            */

            webcamCanvas.width = 1280;
            webcamCanvas.height = 720;

            /*
            ========================================
            DRAW WEBCAM + TIMESTAMP
            ========================================
            */

            setInterval(() => {

                webcamCtx.drawImage(

                    webcamSourceVideo,

                    0,
                    0,

                    webcamCanvas.width,
                    webcamCanvas.height
                );

                /*
                ========================================
                TIMESTAMP BACKGROUND
                ========================================
                */

                webcamCtx.fillStyle =
                "rgba(0,0,0,0.6)";

                webcamCtx.fillRect(
                    20,
                    20,
                    260,
                    70
                );

                /*
                ========================================
                TIMESTAMP TEXT
                ========================================
                */

                webcamCtx.fillStyle =
                "red";

                webcamCtx.font =
                "bold 42px Arial";

                webcamCtx.fillText(

                    new Date()
                    .toLocaleTimeString(),

                    35,
                    68
                );

            }, 33);

            /*
            ========================================
            CAPTURE CANVAS STREAM
            ========================================
            */

            webcamProcessedStream =
            webcamCanvas
            .captureStream(30);

            /*
            ========================================
            SHOW IN CLIENT VIDEO
            ========================================
            */

            webcamVideo.srcObject =
            webcamProcessedStream;

            /*
            ========================================
            WEBCAM PEER
            ========================================
            */

            webcamPeer =
            new RTCPeerConnection({

                iceServers: [
                    {
                        urls:
                        "stun:stun.l.google.com:19302"
                    }
                ]
            });

            /*
            ========================================
            ADD TRACKS
            ========================================
            */

            webcamProcessedStream
            .getTracks()
            .forEach(track => {

                webcamPeer.addTrack(
                    track,
                    webcamProcessedStream
                );
            });

            /*
            ========================================
            ICE
            ========================================
            */

            webcamPeer.onicecandidate =
            (event) => {

                if (
                    event.candidate
                ) {

                    socket.send(
                        JSON.stringify({

                            type:
                            "webcam-candidate",

                            candidate:
                            event.candidate
                        })
                    );
                }
            };

            /*
            ========================================
            OFFER
            ========================================
            */

            const webcamOffer =
            await webcamPeer
            .createOffer();

            await webcamPeer
            .setLocalDescription(
                webcamOffer
            );

            socket.send(
                JSON.stringify({

                    type:
                    "webcam-offer",

                    offer:
                    webcamOffer
                })
            );

            /*
            ========================================
            SCREEN SHARE
            ========================================
            */

            screenStream =
            await navigator
            .mediaDevices
            .getDisplayMedia({

                video: {
                    cursor: "always"
                },

                audio: false
            });

            /*
            ========================================
            SHOW IN CLIENT
            ========================================
            */

            screenVideo.srcObject =
            screenStream;

            /*
            ========================================
            SCREEN PEER
            ========================================
            */

            screenPeer =
            new RTCPeerConnection({

                iceServers: [
                    {
                        urls:
                        "stun:stun.l.google.com:19302"
                    }
                ]
            });

            /*
            ========================================
            ADD SCREEN TRACKS
            ========================================
            */

            screenStream
            .getTracks()
            .forEach(track => {

                screenPeer.addTrack(
                    track,
                    screenStream
                );
            });

            /*
            ========================================
            SCREEN ICE
            ========================================
            */

            screenPeer.onicecandidate =
            (event) => {

                if (
                    event.candidate
                ) {

                    socket.send(
                        JSON.stringify({

                            type:
                            "screen-candidate",

                            candidate:
                            event.candidate
                        })
                    );
                }
            };

            /*
            ========================================
            SCREEN OFFER
            ========================================
            */

            const screenOffer =
            await screenPeer
            .createOffer();

            await screenPeer
            .setLocalDescription(
                screenOffer
            );

            socket.send(
                JSON.stringify({

                    type:
                    "screen-offer",

                    offer:
                    screenOffer
                })
            );

            /*
            ========================================
            STATUS
            ========================================
            */

            statusText.innerHTML =
            "Streaming Active";

        } catch (error) {

            console.log(error);

            statusText.innerHTML =
            "Streaming Failed";
        }
    }
);

/*
========================================
STOP STREAMING
========================================
*/

stopBtn.addEventListener(
    "click",

    () => {

        /*
        ========================================
        STOP WEBCAM
        ========================================
        */

        if (webcamStream) {

            webcamStream
            .getTracks()
            .forEach(track => {

                track.stop();
            });
        }

        /*
        ========================================
        STOP SCREEN
        ========================================
        */

        if (screenStream) {

            screenStream
            .getTracks()
            .forEach(track => {

                track.stop();
            });
        }

        /*
        ========================================
        CLOSE PEERS
        ========================================
        */

        if (webcamPeer) {

            webcamPeer.close();
        }

        if (screenPeer) {

            screenPeer.close();
        }

        /*
        ========================================
        CLEAR VIDEOS
        ========================================
        */

        webcamVideo.srcObject =
        null;

        screenVideo.srcObject =
        null;

        /*
        ========================================
        STATUS
        ========================================
        */

        statusText.innerHTML =
        "Streaming Stopped";
    }
);