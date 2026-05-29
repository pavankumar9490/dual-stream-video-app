const socket =
new WebSocket("ws://localhost:9090/signal");

/*
====================================
VIDEOS
====================================
*/

const webcamVideo =
document.getElementById("webcamVideo");

const screenVideo =
document.getElementById("screenVideo");

const webcamTimestamp =
document.getElementById(
    "webcamTimestamp"
);

const screenTimestamp =
document.getElementById(
    "screenTimestamp"
);

/*
====================================
BUTTONS
====================================
*/


const startBtn =
document.getElementById("startBtn");

const stopBtn =
document.getElementById("stopBtn");

/*
====================================
STATUS
====================================
*/

const status =
document.getElementById("status");

/*
====================================
STREAMS
====================================
*/

let webcamStream;
let screenStream;

/*
====================================
PEERS
====================================
*/

let webcamPeer;
let screenPeer;

/*
====================================
SOCKET CONNECT
====================================
*/

socket.onopen = () => {

    console.log("Socket Connected");
    startTimestamps();
};

/*
====================================
START STREAMING
====================================
*/
function startTimestamps() {

    setInterval(() => {

        const now =
        new Date();

        const time =
        now.toLocaleString();

        webcamTimestamp.innerText =
        time;

        screenTimestamp.innerText =
        time;

    }, 1000);
}

startBtn.onclick =
async () => {

    try {

        /*
        ====================================
        GET WEBCAM
        ====================================
        */

        webcamStream =
        await navigator.mediaDevices
        .getUserMedia({

            video: true,
            audio: false
        });

        webcamVideo.srcObject =
        webcamStream;

        webcamVideo.muted = true;

        await webcamVideo.play();

        /*
        ====================================
        GET SCREEN
        ====================================
        */

        screenStream =
        await navigator.mediaDevices
        .getDisplayMedia({

            video: true,
            audio: false
        });

        screenVideo.srcObject =
        screenStream;

        await screenVideo.play();

        /*
        ====================================
        CREATE WEBCAM PEER
        ====================================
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
====================================
WEBCAM CANVAS
====================================
*/

const webcamCanvas =
document.getElementById(
    "webcamCanvas"
);

const webcamCtx =
webcamCanvas.getContext("2d");

webcamCanvas.width = 650;
webcamCanvas.height = 420;

function drawWebcam() {

    webcamCtx.drawImage(
        webcamVideo,
        0,
        0,
        650,
        420
    );

    /*
    TIMESTAMP
    */

    webcamCtx.fillStyle =
    "rgba(0,0,0,0.7)";

    webcamCtx.fillRect(
        10,
        10,
        220,
        50
    );

    webcamCtx.fillStyle =
    "white";

    webcamCtx.font =
    "bold 28px Arial";

    webcamCtx.fillText(

        new Date()
        .toLocaleTimeString(),

        20,
        45
    );

    requestAnimationFrame(
        drawWebcam
    );
}

drawWebcam();

/*
====================================
SEND CANVAS STREAM
====================================
*/

const webcamCanvasStream =
webcamCanvas.captureStream(30);

webcamCanvasStream
.getTracks()
.forEach(track => {

    webcamPeer.addTrack(
        track,
        webcamCanvasStream
    );
});

        /*
        ====================================
        WEBCAM ICE
        ====================================
        */

        webcamPeer.onicecandidate =
        (event) => {

            if (event.candidate) {

                socket.send(JSON.stringify({

                    type:
                    "webcam-candidate",

                    candidate:
                    event.candidate
                }));
            }
        };

        /*
        ====================================
        CREATE SCREEN PEER
        ====================================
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
====================================
SCREEN CANVAS
====================================
*/

const screenCanvas =
document.getElementById(
    "screenCanvas"
);

const screenCtx =
screenCanvas.getContext("2d");

screenCanvas.width = 650;
screenCanvas.height = 420;

function drawScreen() {

    screenCtx.drawImage(
        screenVideo,
        0,
        0,
        650,
        420
    );

    /*
    TIMESTAMP
    */

    screenCtx.fillStyle =
    "rgba(0,0,0,0.7)";

    screenCtx.fillRect(
        10,
        10,
        220,
        50
    );

    screenCtx.fillStyle =
    "white";

    screenCtx.font =
    "bold 28px Arial";

    screenCtx.fillText(

        new Date()
        .toLocaleTimeString(),

        20,
        45
    );

    requestAnimationFrame(
        drawScreen
    );
}

drawScreen();

/*
====================================
SEND SCREEN CANVAS STREAM
====================================
*/

const screenCanvasStream =
screenCanvas.captureStream(30);

screenCanvasStream
.getTracks()
.forEach(track => {

    screenPeer.addTrack(
        track,
        screenCanvasStream
    );
});
        /*
        ====================================
        SCREEN ICE
        ====================================
        */

        screenPeer.onicecandidate =
        (event) => {

            if (event.candidate) {

                socket.send(JSON.stringify({

                    type:
                    "screen-candidate",

                    candidate:
                    event.candidate
                }));
            }
        };

        /*
        ====================================
        CREATE WEBCAM OFFER
        ====================================
        */

        const webcamOffer =
        await webcamPeer.createOffer();

        await webcamPeer
        .setLocalDescription(
            webcamOffer
        );

        socket.send(JSON.stringify({

            type:
            "webcam-offer",

            offer:
            webcamOffer
        }));

        /*
        ====================================
        CREATE SCREEN OFFER
        ====================================
        */

        const screenOffer =
        await screenPeer.createOffer();

        await screenPeer
        .setLocalDescription(
            screenOffer
        );

        socket.send(JSON.stringify({

            type:
            "screen-offer",

            offer:
            screenOffer
        }));

        status.innerText =
        "Streaming Active";

    } catch (error) {

        console.log(error);

        alert(
            "Streaming Error: "
            + error.message
        );
    }
};

/*
====================================
STOP STREAMING
====================================
*/

stopBtn.onclick = () => {

    if (webcamStream) {

        webcamStream
        .getTracks()
        .forEach(track => track.stop());
    }

    if (screenStream) {

        screenStream
        .getTracks()
        .forEach(track => track.stop());
    }

    if (webcamPeer) {

        webcamPeer.close();
    }

    if (screenPeer) {

        screenPeer.close();
    }

    webcamVideo.srcObject = null;
    screenVideo.srcObject = null;

    status.innerText =
    "Streaming Stopped";
};

/*
====================================
SOCKET MESSAGE
====================================
*/

socket.onmessage =
async (event) => {

    const data =
    JSON.parse(event.data);

    console.log(
        "CLIENT RECEIVED:",
        data
    );

    /*
    ====================================
    WEBCAM ANSWER
    ====================================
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
    ====================================
    SCREEN ANSWER
    ====================================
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
    ====================================
    WEBCAM ICE
    ====================================
    */

    if (
        data.type ===
        "webcam-candidate"
        &&
        webcamPeer
    ) {

        await webcamPeer
        .addIceCandidate(

            new RTCIceCandidate(
                data.candidate
            )
        );
    }

    /*
    ====================================
    SCREEN ICE
    ====================================
    */

    if (
        data.type ===
        "screen-candidate"
        &&
        screenPeer
    ) {

        await screenPeer
        .addIceCandidate(

            new RTCIceCandidate(
                data.candidate
            )
        );
    }
};